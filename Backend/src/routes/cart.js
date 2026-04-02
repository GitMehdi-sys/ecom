import { Router } from 'express';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import { auth } from '../middleware/auth.js';

const router = Router();

// Helper: get cart with populated products
const getPopulatedCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId }).populate('items.product');
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }
  const items = cart.items
    .filter(item => item.product) // filter out removed products
    .map(item => ({
      productId: item.product._id,
      name: item.product.name,
      nameIt: item.product.nameIt,
      price: item.product.price,
      imageUrl: item.product.imageUrl,
      quantity: item.quantity,
    }));
  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  return { items, total };
};

// ─── GET CART ─────────────────────────────────────────
router.get('/', auth, async (req, res) => {
  try {
    const cart = await getPopulatedCart(req.user._id);
    res.json(cart);
  } catch (error) {
    console.error('Get cart error:', error);
    res.status(500).json({ message: 'Server error fetching cart.' });
  }
});

// ─── ADD TO CART ──────────────────────────────────────
router.post('/', auth, async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const safeQty = Math.min(Math.max(parseInt(quantity) || 1, 1), 100);

    // Verify product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }

    // Check if product already in cart
    const existingItem = cart.items.find(i => i.product.toString() === productId);
    if (existingItem) {
      existingItem.quantity = Math.min(existingItem.quantity + safeQty, 100);
    } else {
      cart.items.push({ product: productId, quantity: safeQty });
    }

    await cart.save();
    const populated = await getPopulatedCart(req.user._id);
    res.json(populated);
  } catch (error) {
    console.error('Add to cart error:', error);
    res.status(500).json({ message: 'Server error adding to cart.' });
  }
});

// ─── UPDATE QUANTITY ──────────────────────────────────
router.put('/:productId', auth, async (req, res) => {
  try {
    const { quantity } = req.body;
    const cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      return res.status(404).json({ message: 'Cart not found.' });
    }

    if (quantity < 1) {
      // Remove item
      cart.items = cart.items.filter(i => i.product.toString() !== req.params.productId);
    } else {
      const item = cart.items.find(i => i.product.toString() === req.params.productId);
      if (item) item.quantity = Math.min(Math.max(parseInt(quantity) || 1, 1), 100);
    }

    await cart.save();
    const populated = await getPopulatedCart(req.user._id);
    res.json(populated);
  } catch (error) {
    console.error('Update cart error:', error);
    res.status(500).json({ message: 'Server error updating cart.' });
  }
});

// ─── REMOVE ITEM ──────────────────────────────────────
router.delete('/:productId', auth, async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (cart) {
      cart.items = cart.items.filter(i => i.product.toString() !== req.params.productId);
      await cart.save();
    }
    const populated = await getPopulatedCart(req.user._id);
    res.json(populated);
  } catch (error) {
    console.error('Remove from cart error:', error);
    res.status(500).json({ message: 'Server error removing from cart.' });
  }
});

// ─── CLEAR CART ───────────────────────────────────────
router.delete('/', auth, async (req, res) => {
  try {
    await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });
    res.json({ items: [], total: 0, message: 'Cart cleared.' });
  } catch (error) {
    console.error('Clear cart error:', error);
    res.status(500).json({ message: 'Server error clearing cart.' });
  }
});

export default router;
