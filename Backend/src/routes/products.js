import { Router } from 'express';
import multer from 'multer';
import { existsSync, mkdirSync } from 'fs';
import { join, dirname, resolve, extname } from 'path';
import { fileURLToPath } from 'url';
import Product from '../models/Product.js';
import { auth, manager } from '../middleware/auth.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const VIDEOS_DIR = join(__dirname, '../../uploads/videos');
if (!existsSync(VIDEOS_DIR)) mkdirSync(VIDEOS_DIR, { recursive: true });

const cache = {
  data: {},
  get(key) {
    if (this.data[key] && this.data[key].expire > Date.now()) return this.data[key].value;
    return null;
  },
  set(key, value, ttl = 300000) { 
    this.data[key] = { value, expire: Date.now() + ttl };
  },
  clear() {
    this.data = {};
  }
};

const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_, file, cb) => cb(null, file.mimetype.startsWith('image/')),
});

const ALLOWED_VIDEO_EXTS = new Set(['.mp4', '.webm', '.ogg', '.mov']);

const videoUpload = multer({
  storage: multer.diskStorage({
    destination: (_, __, cb) => cb(null, VIDEOS_DIR),
    filename: (_, file, cb) => {
      // Use only the extension from the original name, validated against allowlist
      const raw = extname(file.originalname).toLowerCase();
      const ext = ALLOWED_VIDEO_EXTS.has(raw) ? raw : '.mp4';
      const safe = `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`;
      // Confirm the resolved path stays inside VIDEOS_DIR (CWE-22 jail check)
      const finalPath = resolve(VIDEOS_DIR, safe);
      if (!finalPath.startsWith(resolve(VIDEOS_DIR) + '/') && finalPath !== resolve(VIDEOS_DIR)) {
        return cb(new Error('Invalid file path'));
      }
      cb(null, safe);
    },
  }),
  limits: { fileSize: 100 * 1024 * 1024 },
  fileFilter: (_, file, cb) => {
    const ext = extname(file.originalname).toLowerCase();
    cb(null, file.mimetype.startsWith('video/') && ALLOWED_VIDEO_EXTS.has(ext));
  },
});

// Validate URL is http/https OR data URI (blocks javascript: URIs)
const isSafeUrl = (u) => {
  try {
    // Allow data URIs (base64 images)
    if (u.startsWith('data:')) return u.startsWith('data:image/');
    // Allow http/https URLs and /uploads/ paths
    if (u.startsWith('/uploads/')) return true;
    const p = new URL(u);
    return p.protocol === 'https:' || p.protocol === 'http:';
  }
  catch { return false; }
};

// keep old name as alias for existing callers
const upload = imageUpload;

const router = Router();

// ─── GET TOP PICKS (Public) ─────────────────────
router.get('/top-picks', async (req, res) => {
  try {
    let products = await Product.find({ isActive: true, stock: { $gt: 0 }, topPick: true }).sort({ createdAt: -1 });
    
    // FILLER: If none flagged as topPick, get some popular products (or most recent)
    if (products.length === 0) {
      products = await Product.find({ isActive: true, stock: { $gt: 0 } }).sort({ stock: -1, createdAt: -1 }).limit(10);
    }
    res.json({ products });
  } catch (error) {
    console.error('Fetch top picks error:', error);
    res.status(500).json({ message: 'Server error fetching top picks.' });
  }
});

// ─── GET LATEST ARRIVALS (Public) ───────────────
router.get('/latest-arrivals', async (req, res) => {
  try {
    let products = await Product.find({ isActive: true, stock: { $gt: 0 }, latestArrival: true }).sort({ createdAt: -1 });
    
    // FILLER: If none flagged as latestArrival, just get most recent
    if (products.length === 0) {
      products = await Product.find({ isActive: true, stock: { $gt: 0 } }).sort({ createdAt: -1 }).limit(10);
    }
    res.json({ products });
  } catch (error) {
    console.error('Fetch latest arrivals error:', error);
    res.status(500).json({ message: 'Server error fetching latest arrivals.' });
  }
});

// ─── GET FEATURED PRODUCTS (Public) ──────────────────
router.get('/featured', async (req, res) => {
  try {
    const cacheKey = 'featured_products';
    const cached = cache.get(cacheKey);
    if (cached) return res.json(cached);

    let products = await Product.find({ isActive: true, stock: { $gt: 0 }, featured: true }).sort({ createdAt: -1 });
    
    // If fewer than 7, fill with most recent non-featured products
    if (products.length < 7) {
      const needed = 7 - products.length;
      const ids = products.map(p => p._id);
      const fillers = await Product.find({ 
        isActive: true, 
        stock: { $gt: 0 }, 
        _id: { $nin: ids } 
      }).sort({ createdAt: -1 }).limit(needed);
      products = [...products, ...fillers];
    }
    
    const totalProducts = await Product.countDocuments({ isActive: true, stock: { $gt: 0 } });

    cache.set(cacheKey, { products, totalProducts });
    res.json({ products, totalProducts });
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching featured products.' });
  }
});

// ─── GET ALL PRODUCTS (Public) ────────────────────────
router.get('/', async (req, res) => {
  try {
    const { cat, search, sort, all } = req.query;
    
    const cacheKey = `all_products_${cat || ''}_${search || ''}_${sort || ''}_${all || ''}`;
    const cached = cache.get(cacheKey);
    if (cached) return res.json({ products: cached });

    const filter = {};

    // `all=true` is only honoured by authenticated managers
    filter.isActive = true;
    filter.stock = { $gt: 0 };

    // Category filter
    if (cat && cat !== 'all') {
      filter.category = cat;
    }

    // Search filter — escape input to prevent ReDoS
    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { name: { $regex: escaped, $options: 'i' } },
        { nameIt: { $regex: escaped, $options: 'i' } },
        { description: { $regex: escaped, $options: 'i' } },
        { descriptionIt: { $regex: escaped, $options: 'i' } },
      ];
    }

    let query = Product.find(filter);

    // Sort
    if (sort === 'price-asc') query = query.sort({ price: 1 });
    else if (sort === 'price-desc') query = query.sort({ price: -1 });
    else if (sort === 'name') query = query.sort({ name: 1 });
    else query = query.sort({ createdAt: -1 });

    const products = await query;
    cache.set(cacheKey, products);
    res.json({ products });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ message: 'Server error fetching products.' });
  }
});

// ─── GET ALL PRODUCTS including inactive (Manager only) ─
router.get('/admin/all', auth, manager, async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json({ products });
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching products.' });
  }
});

// ─── GET SINGLE PRODUCT (Public) ──────────────────────
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate(
      'suggestedProducts',
      'name nameIt description descriptionIt price discountPercentage imageUrl badge category stock colors'
    );
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    res.json({ product });
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ message: 'Server error fetching product.' });
  }
});

// ─── UPLOAD IMAGE (Manager) ──────────────────────────
router.post('/upload-image', auth, manager, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No image provided.' });
    const base64 = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
    res.json({ imageUrl: base64 });
  } catch (error) {
    res.status(500).json({ message: 'Image upload failed.' });
  }
});

// ─── UPLOAD MULTIPLE IMAGES (Manager) ────────────────
router.post('/upload-images', auth, manager, imageUpload.array('images', 4), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) return res.status(400).json({ message: 'No images provided.' });
    const urls = req.files.map(f => `data:${f.mimetype};base64,${f.buffer.toString('base64')}`);
    res.json({ imageUrls: urls });
  } catch (error) {
    res.status(500).json({ message: 'Images upload failed.' });
  }
});

// ─── UPLOAD VIDEO (Manager) ───────────────────────────
router.post('/upload-video', auth, manager, videoUpload.single('video'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No video provided.' });
    const videoUrl = `/uploads/videos/${req.file.filename}`;
    res.json({ videoUrl });
  } catch (error) {
    res.status(500).json({ message: 'Video upload failed.' });
  }
});

// ─── CREATE PRODUCT (Manager) ─────────────────────────
router.post('/', auth, manager, async (req, res) => {
  try {
    const { category, name, nameIt, price, badge, imageUrl, images, videoUrl, description, descriptionIt, stock, discountPercentage, colors } = req.body;

    if (!category || !name || !nameIt || !price || !imageUrl || !description || !descriptionIt) {
      return res.status(400).json({ message: 'All required fields must be provided.' });
    }
    if (!isSafeUrl(imageUrl)) {
      return res.status(400).json({ message: 'Invalid imageUrl.' });
    }
    if (Array.isArray(images) && images.some(u => !isSafeUrl(u))) {
      return res.status(400).json({ message: 'One or more gallery image URLs are invalid.' });
    }

    const product = await Product.create({
      category, name, nameIt: nameIt || name, price, badge, imageUrl,
      images: images || [],
      videoUrl: videoUrl || '',
      description, descriptionIt, stock: stock || 100, discountPercentage: discountPercentage || 0,
      colors: colors || [],
      topPick: req.body.topPick || false,
      latestArrival: req.body.latestArrival || false,
      featured: req.body.featured || false,
    });

    cache.clear();
    res.status(201).json({ product, message: 'Product created successfully.' });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ message: 'Server error creating product.' });
  }
});

// ─── UPDATE PRODUCT (Manager) ─────────────────────────
router.put('/:id', auth, manager, async (req, res) => {
  try {
    const { category, name, nameIt, price, badge, imageUrl, images, videoUrl, description, descriptionIt, stock, discountPercentage, isActive, featured, topPick, latestArrival, warrantyMonths, colors } = req.body;
    if (imageUrl !== undefined && !isSafeUrl(imageUrl)) {
      return res.status(400).json({ message: 'Invalid imageUrl.' });
    }
    if (Array.isArray(images) && images.some(u => !isSafeUrl(u))) {
      return res.status(400).json({ message: 'One or more gallery image URLs are invalid.' });
    }
    const allowedUpdates = { category, name, nameIt, price, badge, imageUrl, images, videoUrl, description, descriptionIt, stock, discountPercentage, isActive, featured, topPick, latestArrival, warrantyMonths, colors };
    // Remove undefined keys so partial updates work correctly
    Object.keys(allowedUpdates).forEach(k => allowedUpdates[k] === undefined && delete allowedUpdates[k]);

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: allowedUpdates },
      { new: true, runValidators: true }
    );

    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    cache.clear();
    res.json({ product, message: 'Product updated successfully.' });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ message: 'Server error updating product.' });
  }
});

// ─── DELETE PRODUCT (Manager) ─────────────────────────
router.delete('/:id', auth, manager, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    
    cache.clear();
    res.json({ message: 'Product deleted successfully.' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ message: 'Server error deleting product.' });
  }
});

// ─── GET SUGGESTED PRODUCTS (Manager) ─────────────────
router.get('/:id/suggested', auth, manager, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('suggestedProducts');
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    res.json({ suggestedProducts: product.suggestedProducts });
  } catch (error) {
    console.error('Get suggested products error:', error);
    res.status(500).json({ message: 'Server error fetching suggested products.' });
  }
});

// ─── ADD SUGGESTED PRODUCTS (Manager) ─────────────────
router.post('/:id/suggested', auth, manager, async (req, res) => {
  try {
    const { productIds } = req.body;
    if (!Array.isArray(productIds)) {
      return res.status(400).json({ message: 'productIds must be an array.' });
    }

    // Validate that all productIds exist and are not the same as the current product
    const products = await Product.find({ _id: { $in: productIds } });
    if (products.length !== productIds.length) {
      return res.status(400).json({ message: 'One or more suggested products not found.' });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    // Add unique productIds, avoiding duplicates and self-reference
    const uniqueIds = [...new Set(productIds.filter(id => id !== req.params.id && !product.suggestedProducts.includes(id)))];
    product.suggestedProducts.push(...uniqueIds);
    await product.save();

    const updatedProduct = await Product.findById(req.params.id).populate('suggestedProducts');
    cache.clear();
    res.json({ product: updatedProduct, message: 'Suggested products added successfully.' });
  } catch (error) {
    console.error('Add suggested products error:', error);
    res.status(500).json({ message: 'Server error adding suggested products.' });
  }
});

// ─── REMOVE SUGGESTED PRODUCT (Manager) ──────────────
router.delete('/:id/suggested/:suggestedId', auth, manager, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    product.suggestedProducts = product.suggestedProducts.filter(id => id.toString() !== req.params.suggestedId);
    await product.save();

    const updatedProduct = await Product.findById(req.params.id).populate('suggestedProducts');
    cache.clear();
    res.json({ product: updatedProduct, message: 'Suggested product removed successfully.' });
  } catch (error) {
    console.error('Remove suggested product error:', error);
    res.status(500).json({ message: 'Server error removing suggested product.' });
  }
});

export default router;
