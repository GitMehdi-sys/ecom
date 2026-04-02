import { Router } from 'express';
import Category from '../models/Category.js';
import { auth, manager } from '../middleware/auth.js';

const router = Router();

// ─── GET ALL CATEGORIES (Public) ───────────────────────
router.get('/', async (req, res) => {
  try {
    const categories = await Category.find().sort({ nameEn: 1 });
    res.json({ categories });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ message: 'Server error fetching categories.' });
  }
});

// ─── CREATE CATEGORY (Manager) ────────────────────────
router.post('/', auth, manager, async (req, res) => {
  try {
    const { slug, nameEn, nameIt, icon } = req.body;
    
    if (!slug || !nameEn || !nameIt || !icon) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    const existing = await Category.findOne({ slug });
    if (existing) {
      return res.status(400).json({ message: 'Category slug already exists.' });
    }

    const category = new Category({ slug, nameEn, nameIt, icon });
    await category.save();

    res.status(201).json({ category, message: 'Category created successfully.' });
  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({ message: 'Server error creating category.' });
  }
});

// ─── UPDATE CATEGORY (Manager) ────────────────────────
router.put('/:id', auth, manager, async (req, res) => {
  try {
    const { slug, nameEn, nameIt, icon } = req.body;

    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ message: 'Category not found.' });

    // Check if slug is being changed and if it conflicts
    if (slug !== category.slug) {
      const existing = await Category.findOne({ slug });
      if (existing) {
        return res.status(400).json({ message: 'Category slug already exists.' });
      }
    }

    category.slug = slug;
    category.nameEn = nameEn;
    category.nameIt = nameIt;
    category.icon = icon;

    await category.save();

    res.json({ category, message: 'Category updated successfully.' });
  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({ message: 'Server error updating category.' });
  }
});

// ─── DELETE CATEGORY (Manager) ────────────────────────
router.delete('/:id', auth, manager, async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ message: 'Category not found.' });

    await category.deleteOne();

    res.json({ message: 'Category deleted successfully.' });
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({ message: 'Server error deleting category.' });
  }
});

export default router;
