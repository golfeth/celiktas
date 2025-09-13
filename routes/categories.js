const express = require('express');
const Category = require('../models/Category');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// GET /api/categories
router.get('/', authenticateToken, async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true, sort: { orderIndex: 1, name: 1 } });
    // Transform orderIndex to sortOrder for frontend compatibility
    const transformedCategories = categories.map(cat => {
      const catObj = cat.toObject();
      return {
        ...catObj,
        sortOrder: catObj.orderIndex || 0,
        // Ensure _id is available as id for frontend compatibility
        id: catObj.id
      };
    });
    res.json({ categories: transformedCategories });
  } catch (error) {
    res.status(500).json({ error: 'Kategoriler alınamadı' });
  }
});

// POST /api/categories
router.post('/', authenticateToken, async (req, res) => {
  try {
    const payload = {
      name: req.body.name,
      description: req.body.description,
      color: req.body.color || '#6B7280',
      // Support both sortOrder (frontend) and orderIndex (backend)
      orderIndex: typeof req.body.orderIndex === 'number' ? req.body.orderIndex : 
                  (typeof req.body.sortOrder !== 'undefined' ? parseInt(req.body.sortOrder) || 0 : 0),
      barcodeSequence: typeof req.body.barcodeSequence === 'number' ? req.body.barcodeSequence : 0,
      barcodePrefixLength: typeof req.body.barcodePrefixLength === 'number' ? req.body.barcodePrefixLength : 3,
      barcodeEnabled: req.body.barcodeEnabled !== false,
      categoryCode: typeof req.body.categoryCode === 'number' ? req.body.categoryCode : 0,
    };
    const category = await Category.create(payload);
    const categoryResponse = {
      ...category.toObject(),
      sortOrder: category.orderIndex || 0,
      id: category.id
    };
    res.status(201).json({ message: 'Kategori oluşturuldu', category: categoryResponse });
  } catch (error) {
    res.status(500).json({ error: 'Kategori oluşturulamadı' });
  }
});

// PUT /api/categories/:id
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    console.log('Category update request body:', req.body);
    const update = {
      name: req.body.name,
      description: req.body.description,
      color: req.body.color,
      isActive: req.body.isActive,
      // Support both sortOrder (frontend) and orderIndex (backend)
      orderIndex: typeof req.body.orderIndex === 'number' ? req.body.orderIndex : 
                  (typeof req.body.sortOrder !== 'undefined' ? parseInt(req.body.sortOrder) || 0 : undefined),
      barcodeSequence: req.body.barcodeSequence,
      barcodePrefixLength: req.body.barcodePrefixLength,
      barcodeEnabled: req.body.barcodeEnabled,
      categoryCode: req.body.categoryCode,
    };

    // Only include defined values in the update
    Object.keys(update).forEach(key => {
      if (update[key] === undefined) {
        delete update[key];
      }
    });
    const category = await Category.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!category) return res.status(404).json({ error: 'Category not found' });
    const categoryResponse = {
      ...category.toObject(),
      sortOrder: category.orderIndex || 0,
      id: category.id
    };
    res.json({ message: 'Kategori güncellendi', category: categoryResponse });
  } catch (error) {
    res.status(500).json({ error: 'Kategori güncellenemedi' });
  }
});

// Expose barcode config for categories
router.get('/config', authenticateToken, async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true });
    res.json({ categories });
  } catch (error) {
    res.status(500).json({ error: 'Kategori konfigürasyonu alınamadı' });
  }
});

// DELETE /api/categories/:id
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    await Category.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ message: 'Kategori silindi' });
  } catch (error) {
    res.status(500).json({ error: 'Kategori silinemedi' });
  }
});

module.exports = router;