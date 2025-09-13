const express = require('express');
const Customer = require('../models/Customer');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// GET /api/customers/by-code/:customerCode - Find customer by customerCode
router.get('/by-code/:customerCode', authenticateToken, async (req, res) => {
  try {
    const { customerCode } = req.params;
    const customer = await Customer.findOne({ 
      customerCode: customerCode.toUpperCase(), 
      isActive: true 
    });
    
    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    
    const mapped = {
      id: customer.id,
      customerCode: customer.customerCode,
      firstName: customer.firstName,
      lastName: customer.lastName,
      fullName: `${customer.firstName} ${customer.lastName}`.trim(),
      phone: customer.phone || '',
      email: customer.email || '',
      address: customer.address || '',
      city: customer.city || '',
      district: customer.district || '',
      tcNumber: customer.tcNumber || '',
      balance: typeof customer.balance === 'number' ? customer.balance : 0,
      isActive: customer.isActive !== false,
      createdBy: customer.createdBy,
      createdAt: customer.createdAt,
      updatedAt: customer.updatedAt
    };
    
    res.json({ customer: mapped });
  } catch (error) {
    console.error('Customer by code error:', error);
    res.status(500).json({ error: 'Failed to fetch customer' });
  }
});

// GET /api/customers - with pagination, search, sorting
router.get('/', authenticateToken, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = (req.query.search || '').trim();
    const sortBy = req.query.sortBy || 'createdAt';
    const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;

    const searchQuery = {
      isActive: true,
      ...(search
        ? {
            $or: [
              { customerCode: { $regex: search, $options: 'i' } },
              { firstName: { $regex: search, $options: 'i' } },
              { lastName: { $regex: search, $options: 'i' } },
              { phone: { $regex: search, $options: 'i' } },
              { city: { $regex: search, $options: 'i' } },
              { district: { $regex: search, $options: 'i' } },
            ],
          }
        : {}),
    };

    const skip = (page - 1) * limit;

    const customers = await Customer.find({
      ...searchQuery,
      sort: { [sortBy]: sortOrder },
      skip,
      limit
    });

    const total = await Customer.countDocuments(searchQuery);
    const totalPages = Math.max(1, Math.ceil(total / limit));

    // Map to frontend shape
    const mapped = customers.map((c) => ({
      id: c.id,
      customerCode: c.customerCode,
      firstName: c.firstName,
      lastName: c.lastName,
      fullName: `${c.firstName} ${c.lastName}`.trim(),
      phone: c.phone || '',
      email: c.email || '',
      address: c.address || '',
      city: c.city || '',
      district: c.district || '',
      tcNumber: c.tcNumber || '',
      balance: typeof c.balance === 'number' ? c.balance : 0,
      isActive: c.isActive !== false,
      createdBy: c.createdBy,
      createdByUser: c.createdBy,
      createdAt: c.createdAt,
      updatedAt: c.updatedAt,
    }));

    res.json({
      customers: mapped,
      pagination: {
        currentPage: page,
        totalPages,
        totalCustomers: total,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
        limit,
      },
    });
  } catch (error) {
    res.status(500).json({ error: 'Müşteriler alınamadı' });
  }
});

// Static routes must be defined BEFORE dynamic ":id" route
// List deleted customers
router.get('/deleted', authenticateToken, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;
    const [deleted, total] = await Promise.all([
      Customer.find({ isActive: false, sort: { updatedAt: -1 }, skip, limit }),
      Customer.countDocuments({ isActive: false })
    ]);
    const mapped = deleted.map((c) => ({
      id: c.id,
      fullName: `${c.firstName} ${c.lastName}`.trim(),
      phone: c.phone || '',
      city: c.city || '',
      district: c.district || '',
      balance: typeof c.balance === 'number' ? c.balance : 0,
      updatedAt: c.updatedAt,
    }));
    const totalPages = Math.max(1, Math.ceil(total / limit));
    res.json({ customers: mapped, pagination: { currentPage: page, totalPages, totalCustomers: total, hasNextPage: page < totalPages, hasPrevPage: page > 1, limit } });
  } catch (error) {
    res.status(500).json({ error: 'Silinen müşteriler alınamadı' });
  }
});

// Stats overview
router.get('/stats/overview', authenticateToken, async (req, res) => {
  try {
    const totalCustomers = await Customer.countDocuments({ isActive: true });
    const startDate = req.query.startDate ? new Date(req.query.startDate) : new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const endDate = req.query.endDate ? new Date(req.query.endDate) : new Date();
    const newCustomers = await Customer.countDocuments({ isActive: true, createdAt: { $gte: startDate, $lte: endDate } });
    // Sum of positive balances (outstanding debt)
    const debtAgg = await Customer.aggregate([
      { $match: { isActive: true, balance: { $gt: 0 } } },
      { $group: { _id: null, total: { $sum: '$balance' } } }
    ]);
    const totalOutstandingDebt = debtAgg[0]?.total || 0;

    // Monthly total sales (resets each month) – placeholder since BalanceTransaction model is not implemented
    const totalRevenue = 0;

    res.json({ totalCustomers, newCustomers, totalOutstandingDebt, totalRevenue });
  } catch (error) {
    res.status(500).json({ error: 'İstatistikler alınamadı' });
  }
});

// Search by phone
router.get('/search/phone/:phone', authenticateToken, async (req, res) => {
  try {
    const customers = await Customer.find({ phone: { $regex: req.params.phone, $options: 'i' }, isActive: true });
    const mapped = customers.map((c) => ({ 
      id: c.id, 
      fullName: `${c.firstName} ${c.lastName}`.trim(), 
      phone: c.phone || '', 
      city: c.city || '',
      district: c.district || '',
      balance: typeof c.balance === 'number' ? c.balance : 0 
    }));
    res.json({ customers: mapped });
  } catch (error) {
    res.status(500).json({ error: 'Arama yapılamadı' });
  }
});

// GET /api/customers/filters/options
router.get('/filters/options', authenticateToken, async (req, res) => {
  try {
    // Get distinct cities and regions for filtering
    const cities = await Customer.distinct('address');
    const filteredCities = cities.filter(city => city && city.trim()).slice(0, 10);
    
    res.json({
      cities: filteredCities,
      balanceRanges: [
        { label: 'Borcu Olanlar', value: 'positive' },
        { label: 'Alacağı Olanlar', value: 'negative' },
        { label: 'Sıfır Bakiye', value: 'zero' }
      ]
    });
  } catch (error) {
    res.status(500).json({ error: 'Filtre seçenekleri alınamadı' });
  }
});

// GET /api/customers/:id/sales-summary
router.get('/:id/sales-summary', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Verify customer exists
    const customer = await Customer.findById(id);
    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    
    // Placeholder response since Sale model is not implemented yet
    const summary = {
      totalSales: 0,
      totalAmount: 0,
      monthlyAverage: 0,
      paymentMethods: {}
    };
    
    res.json({
      summary,
      sales: []
    });
  } catch (error) {
    console.error('Sales summary error:', error);
    res.status(500).json({ error: 'Sales summary could not be retrieved' });
  }
});

// GET /api/customers/:id
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) return res.status(404).json({ error: 'Customer not found' });
    const mapped = {
      id: customer.id,
      customerCode: customer.customerCode,
      firstName: customer.firstName,
      lastName: customer.lastName,
      fullName: `${customer.firstName} ${customer.lastName}`.trim(),
      phone: customer.phone || '',
      email: customer.email || '',
      address: customer.address || '',
      city: customer.city || '',
      district: customer.district || '',
      tcNumber: customer.tcNumber || '',
      balance: typeof customer.balance === 'number' ? customer.balance : 0,
      isActive: customer.isActive !== false,
      createdBy: customer.createdBy,
      createdAt: customer.createdAt,
      updatedAt: customer.updatedAt,
    };
    res.json({ customer: mapped });
  } catch (error) {
    res.status(500).json({ error: 'Müşteri alınamadı' });
  }
});

// POST /api/customers
router.post('/', authenticateToken, async (req, res) => {
  try {
    const payload = {
      firstName: req.body.firstName,
      lastName: req.body.lastName,
      phone: req.body.phone,
      email: req.body.email,
      address: req.body.address,
      city: req.body.city,
      district: req.body.district,
      tcNumber: req.body.tcNumber,
      createdBy: req.user.id
    };
    const customer = await Customer.create(payload);
    const mapped = {
      id: customer.id,
      customerCode: customer.customerCode,
      firstName: customer.firstName,
      lastName: customer.lastName,
      fullName: `${customer.firstName} ${customer.lastName}`.trim(),
      phone: customer.phone || '',
      email: customer.email || '',
      address: customer.address || '',
      city: customer.city || '',
      district: customer.district || '',
      tcNumber: customer.tcNumber || '',
      balance: typeof customer.balance === 'number' ? customer.balance : 0,
      isActive: customer.isActive !== false,
      createdBy: customer.createdBy,
      createdAt: customer.createdAt,
      updatedAt: customer.updatedAt,
    };
    res.status(201).json({ message: 'Müşteri oluşturuldu', customer: mapped });
  } catch (error) {
    res.status(500).json({ error: 'Müşteri oluşturulamadı' });
  }
});

// PUT /api/customers/:id
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const updatePayload = {
      firstName: req.body.firstName,
      lastName: req.body.lastName,
      phone: req.body.phone,
      email: req.body.email,
      address: req.body.address,
      city: req.body.city,
      district: req.body.district,
      tcNumber: req.body.tcNumber,
    };
    const customer = await Customer.findByIdAndUpdate(req.params.id, updatePayload, { new: true });
    if (!customer) return res.status(404).json({ error: 'Customer not found' });
    const mapped = {
      id: customer.id,
      firstName: customer.firstName,
      lastName: customer.lastName,
      fullName: `${customer.firstName} ${customer.lastName}`.trim(),
      phone: customer.phone || '',
      email: customer.email || '',
      address: customer.address || '',
      city: customer.city || '',
      district: customer.district || '',
      tcNumber: customer.tcNumber || '',
      balance: typeof customer.balance === 'number' ? customer.balance : 0,
      isActive: customer.isActive !== false,
      createdAt: customer.createdAt,
      updatedAt: customer.updatedAt,
    };
    res.json({ message: 'Müşteri güncellendi', customer: mapped });
  } catch (error) {
    res.status(500).json({ error: 'Müşteri güncellenemedi' });
  }
});

// DELETE /api/customers/:id
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const updated = await Customer.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!updated) return res.status(404).json({ error: 'Customer not found' });
    res.json({ message: 'Müşteri silindi' });
  } catch (error) {
    res.status(500).json({ error: 'Müşteri silinemedi' });
  }
});

module.exports = router;

// Restore a deleted customer
router.post('/:id/restore', authenticateToken, async (req, res) => {
  try {
    const customer = await Customer.findByIdAndUpdate(req.params.id, { isActive: true }, { new: true });
    if (!customer) return res.status(404).json({ error: 'Customer not found' });
    res.json({ message: 'Müşteri geri yüklendi' });
  } catch (error) {
    res.status(500).json({ error: 'Müşteri geri yüklenemedi' });
  }
});

// Permanently delete a customer
router.delete('/:id/permanent', authenticateToken, async (req, res) => {
  try {
    const found = await Customer.findById(req.params.id);
    if (!found) return res.status(404).json({ error: 'Customer not found' });
    await Customer.findByIdAndDelete(req.params.id);
    res.json({ message: 'Müşteri kalıcı olarak silindi' });
  } catch (error) {
    res.status(500).json({ error: 'Müşteri kalıcı olarak silinemedi' });
  }
});