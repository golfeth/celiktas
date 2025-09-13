const express = require('express');
const Product = require('../models/Product');
const { authenticateToken } = require('../middleware/auth');
const Category = require('../models/Category');

const router = express.Router();

// GET /api/products
router.get('/', authenticateToken, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = (req.query.search || '').trim();
    const categoryFilter = (req.query.category || '').trim();
    const seasonFilter = (req.query.season || '').trim();
    const lowStock = String(req.query.lowStock || 'false').toLowerCase() === 'true';

    const query = { isActive: true };
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { barcode: { $regex: search, $options: 'i' } },
      ];
    }
    if (categoryFilter) {
      // Resolve category by id or various name normalizations (case-insensitive)
      const isObjectId = /^[a-fA-F0-9]{24}$/.test(categoryFilter);
      if (isObjectId) {
        query.category = categoryFilter;
      } else {
        const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const candidates = [categoryFilter, categoryFilter.normalize('NFC'), categoryFilter.normalize('NFD')];
        const regexes = Array.from(new Set(candidates)).map((c) => new RegExp(`^${esc(c)}$`, 'i'));
        const cats = await Category.find({ isActive: true, name: { $in: regexes } });
        if (cats.length === 0) {
          return res.json({ products: [], pagination: { currentPage: page, totalPages: 1, totalProducts: 0, hasNextPage: false, hasPrevPage: false, limit } });
        }
        query.category = { $in: cats.map((c) => c.id) };
      }
    }
    if (seasonFilter) {
      query.season = seasonFilter;
    }
    if (lowStock) {
      query.stock = { $lte: 0 };
    }

    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      Product.find({ ...query, skip, limit }),
      Product.countDocuments(query),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));
    const mapped = items.map((p) => ({
      id: p.id,
      name: p.name,
      barcode: p.barcode,
      category: p.category && p.category.name ? p.category.name : undefined,
      brand: p.brand || '',
      season: p.season || '',
      currentStock: typeof p.stock === 'number' ? p.stock : 0,
      costPrice: typeof p.cost === 'number' ? p.cost : 0,
      price: typeof p.price === 'number' ? p.price : 0,
      cashPrice: typeof p.cashPrice === 'number' ? p.cashPrice : (typeof p.price === 'number' ? p.price : 0),
      creditPrice: typeof p.creditPrice === 'number' ? p.creditPrice : (typeof p.price === 'number' ? p.price : 0),
    }));

    res.json({
      products: mapped,
      pagination: {
        currentPage: page,
        totalPages,
        totalProducts: total,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
        limit,
      },
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// GET /api/products/:id
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json({ product: product.toObject() });
  } catch (error) {
    res.status(500).json({ error: 'Ürün alınamadı' });
  }
});

// POST /api/products
router.post('/', authenticateToken, async (req, res) => {
  try {
    // Normalize incoming payload to match Product schema
    const normalizedPayload = {
      name: req.body.name,
      barcode: req.body.barcode,
      // Map various price fields from frontend to schema's price/cost
      price: req.body.price !== undefined ? Number(req.body.price) : (req.body.cashPrice !== undefined ? Number(req.body.cashPrice) : 0),
      cashPrice: req.body.cashPrice !== undefined ? Number(req.body.cashPrice) : (req.body.price !== undefined ? Number(req.body.price) : 0),
      creditPrice: req.body.creditPrice !== undefined ? Number(req.body.creditPrice) : (req.body.price !== undefined ? Number(req.body.price) : (req.body.cashPrice !== undefined ? Number(req.body.cashPrice) : 0)),
      cost: req.body.cost !== undefined ? req.body.cost : (req.body.costPrice !== undefined ? Number(req.body.costPrice) : 0),
      // Map stock fields
      stock: req.body.stock !== undefined ? req.body.stock : (req.body.currentStock !== undefined ? Number(req.body.currentStock) : 0),
      // Keep existing if provided
      minStock: req.body.minStock !== undefined ? req.body.minStock : 0,
      // Category mapping is optional here since frontend may send a string instead of ObjectId
      category: req.body.category,
      // Add brand and season fields
      brand: req.body.brand || '',
      season: req.body.season || ''
    };
    // Ensure legacy price mirrors cashPrice if not explicitly provided
    if (normalizedPayload.price === 0 && normalizedPayload.cashPrice) {
      normalizedPayload.price = normalizedPayload.cashPrice;
    }
    // Auto-generate barcode if missing
    if (!normalizedPayload.barcode) {
      normalizedPayload.barcode = await generateBarcodeSuggestion(normalizedPayload.category);
    }

    // If category is a name, convert to ObjectId
    if (normalizedPayload.category && typeof normalizedPayload.category === 'string') {
      const catByName = await Category.findOne({ name: normalizedPayload.category, isActive: true });
      if (catByName) normalizedPayload.category = catByName.id;
    }

    const product = await Product.create(normalizedPayload);
    res.status(201).json({ message: 'Ürün oluşturuldu', product: product.toObject() });
  } catch (error) {
    res.status(500).json({ error: 'Ürün oluşturulamadı' });
  }
});

// PUT /api/products/:id
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    // Normalize updatable fields
    const updatePayload = {
      ...req.body
    };
    // Normalize number fields
    if (updatePayload.cashPrice !== undefined) updatePayload.cashPrice = Number(updatePayload.cashPrice);
    if (updatePayload.creditPrice !== undefined) updatePayload.creditPrice = Number(updatePayload.creditPrice);
    if (req.body.cashPrice !== undefined && req.body.price === undefined) {
      updatePayload.price = Number(req.body.cashPrice);
    }
    if (req.body.price !== undefined) {
      // If legacy price provided without explicit cash/credit, mirror it
      if (updatePayload.cashPrice === undefined) updatePayload.cashPrice = Number(req.body.price);
      if (updatePayload.creditPrice === undefined) updatePayload.creditPrice = Number(req.body.price);
    }
    if (req.body.costPrice !== undefined && req.body.cost === undefined) {
      updatePayload.cost = Number(req.body.costPrice);
    }
    if (req.body.currentStock !== undefined && req.body.stock === undefined) {
      updatePayload.stock = Number(req.body.currentStock);
    }

    // If category name provided, map to ObjectId
    if (updatePayload.category && typeof updatePayload.category === 'string') {
      const catByName = await Category.findOne({ name: updatePayload.category, isActive: true });
      if (catByName) updatePayload.category = catByName.id;
    }

    const product = await Product.findByIdAndUpdate(req.params.id, updatePayload, { new: true });
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json({ message: 'Ürün güncellendi', product: product.toObject() });
  } catch (error) {
    res.status(500).json({ error: 'Ürün güncellenemedi' });
  }
});

// DELETE /api/products/:id
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    await Product.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ message: 'Ürün silindi' });
  } catch (error) {
    res.status(500).json({ error: 'Ürün silinemedi' });
  }
});

module.exports = router;

// Helpers and additional endpoints for frontend expectations
async function generateBarcodeSuggestion(categoryRef) {
  try {
    // Format: [country3] + [category2] + [sequence4] + [random3] + [check1] = 13 digits EAN-13
    
    // Türkiye ülke kodu (ilk 3 hane)
    const countryCode = '869';
    
    let catDoc = null;
    if (categoryRef) {
      catDoc = await (async () => {
        try { return await Category.findById(categoryRef); } catch { return await Category.findOne({ name: categoryRef }); }
      })();
    }
    
    // Kategori sıralaması (2 hane)
    const orderIndex = typeof catDoc?.orderIndex === 'number' && catDoc.orderIndex > 0 ? catDoc.orderIndex : 1;
    const categoryCode = String(orderIndex).padStart(2, '0');
    
    // Sıra numarası (4 hane) - sabit tutuyoruz, sadece son 3 hane değişecek
    const sequenceCode = '0000';
    
    // Random 3 hane - sadece bunlar değişecek
    const randomCode = String(Math.floor(Math.random() * 1000)).padStart(3, '0');
    
    // 12 haneli base oluştur (EAN-13 için 12 hane + 1 check digit)
    const twelve = `${countryCode}${categoryCode}${sequenceCode}${randomCode}`;
    
    // EAN-13 check digit hesapla
    let sum = 0;
    for (let i = 0; i < 12; i++) {
      const digit = parseInt(twelve.charAt(i));
      if (isNaN(digit)) {
        throw new Error(`Invalid digit at position ${i}: ${twelve.charAt(i)}`);
      }
      // EAN-13: çift pozisyonlar x3, tek pozisyonlar x1
      sum += digit * (i % 2 === 0 ? 1 : 3);
    }
    const checkDigit = (10 - (sum % 10)) % 10;
    const barcode = `${twelve}${checkDigit}`;
    
    return barcode;
  } catch (error) {
    console.error('Barcode generation error:', error);
    // Fallback: Türkiye kodu + random
    const fallbackBase = '869' + String(Math.floor(Math.random() * 1000000000)).padStart(9, '0');
    let sum = 0;
    for (let i = 0; i < 12; i++) {
      const digit = parseInt(fallbackBase.charAt(i));
      if (isNaN(digit)) {
        console.error(`Fallback barcode: Invalid digit at position ${i}: ${fallbackBase.charAt(i)}`);
        return '8690000000001'; // Ultimate fallback
      }
      sum += digit * (i % 2 === 0 ? 1 : 3);
    }
    const checkDigit = (10 - (sum % 10)) % 10;
    return `${fallbackBase}${checkDigit}`;
  }
}

// GET /api/products/low-stock
router.get('/low-stock', authenticateToken, async (req, res) => {
  try {
    const products = await Product.find({ isActive: true, stock: { $lte: 0 } });
    res.json({ products });
  } catch (error) {
    res.status(500).json({ error: 'Düşük stok listesi alınamadı' });
  }
});

// GET /api/products/filters/options
router.get('/filters/options', authenticateToken, async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true }).select('name');
    res.json({
      categories: categories.map((c) => c.name),
      seasons: ['Yaz', 'Kış', 'Dört Mevsim'],
      brands: [],
    });
  } catch (error) {
    res.status(500).json({ error: 'Filtre seçenekleri alınamadı' });
  }
});

// POST /api/products/suggest-barcode
router.post('/suggest-barcode', authenticateToken, async (req, res) => {
  try {
    const category = req.body.category;
    const barcode = await generateBarcodeSuggestion(category);
    res.json({ success: true, data: { barcode, formatted: barcode } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Barkod önerisi oluşturulamadı' });
  }
});

// GET /api/products/search/pos
router.get('/search/pos', authenticateToken, async (req, res) => {
  try {
    const search = (req.query.search || '').trim();
    const limit = Math.min(parseInt(req.query.limit) || 50, 200);
    if (!search) return res.json({ products: [] });
    const query = {
      isActive: true,
      $or: [
        { name: { $regex: search, $options: 'i' } },
        { barcode: { $regex: search, $options: 'i' } },
      ],
    };
    const products = await Product.find({ ...query, limit });
    const mapped = products.map((p) => ({
      id: p.id,
      name: p.name,
      barcode: p.barcode,
      category: p.category && p.category.name ? p.category.name : undefined,
      currentStock: typeof p.stock === 'number' ? p.stock : 0,
      hasDiscount: false,
      discountPrice: 0,
      cashPrice: typeof p.cashPrice === 'number' ? p.cashPrice : (typeof p.price === 'number' ? p.price : 0),
      creditPrice: typeof p.creditPrice === 'number' ? p.creditPrice : (typeof p.price === 'number' ? p.price : 0),
    }));
    res.json({ products: mapped });
  } catch (error) {
    res.status(500).json({ error: 'Arama yapılamadı' });
  }
});

// PATCH /api/products/:id/stock - update stock count
router.patch('/:id/stock', authenticateToken, async (req, res) => {
  try {
    const { stock, delta } = req.body || {};
    let update;
    if (typeof delta === 'number') {
      update = { $inc: { stock: delta } };
    } else if (typeof stock === 'number') {
      update = { stock };
    } else {
      return res.status(400).json({ error: 'Geçersiz istek' });
    }
    const product = await Product.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json({ message: 'Stok güncellendi', product: product.toObject() });
  } catch (error) {
    res.status(500).json({ error: 'Stok güncellenemedi' });
  }
});