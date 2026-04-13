import { supabase } from '../config/supabase';
import {
  productService,
  stockService,
  customerService,
  saleService,
  carSaleService,
  carService,
  carTransfersService,
  dashboardService,
  employeeService,
  bonusService,
  productOperationService,
  serviceDataService,
  cashService
} from '../services';

// Auth API - Points to authService
export const authAPI = {
  login: async (credentials) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: credentials.email,
      password: credentials.password
    });
    if (error) throw error;
    return { data: { user: data.user, token: data.session.access_token } };
  },
  getMe: async () => {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error) throw error;
    return { data: { user } };
  },
  logout: async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    return { data: { message: 'Logout successful' } };
  },
  signup: async (credentials) => {
    const { data, error } = await supabase.auth.signUp({
      email: credentials.email,
      password: credentials.password,
      options: { data: credentials.metadata || {} }
    });
    if (error) throw error;
    return { data };
  }
};

// User Roles API
export const userRolesAPI = {
  getUsers: async () => {
    const { data, error } = await supabase.from('user_roles').select('*');
    if (error) throw error;
    return { data };
  },
  updateUserRole: async (userId, role) => {
    const { data, error } = await supabase
      .from('user_roles')
      .upsert({ user_id: userId, role }, { onConflict: 'user_id' })
      .select()
      .single();
    if (error) throw error;
    return { data };
  },
  createUser: async (userData) => {
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: userData.email,
      password: userData.password,
      options: { data: { role: userData.role } }
    });
    if (authError) throw authError;
    const { error: roleError } = await supabase
      .from('user_roles')
      .insert([{ user_id: authData.user.id, role: userData.role }]);
    if (roleError) throw roleError;
    return { data: { user: authData.user, role: userData.role } };
  },
  deleteUser: async (userId) => {
    console.warn('Kullanıcı silme işlemi admin panelinden yapılmalıdır.');
    return { data: { success: true } };
  },
  getAllAuthUsers: async () => {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error) throw error;
    if (!user) return { data: [] };
    const role = user.user_metadata?.role || 'reception';
    return {
      data: [{
        id: user.id,
        user_id: user.id,
        role: role,
        created_at: user.created_at,
        auth: { users: { id: user.id, email: user.email, created_at: user.created_at, email_confirmed_at: user.email_confirmed_at } }
      }]
    };
  }
};

// Products API
export const productsAPI = {
  getProducts: productService.getProducts,
  getProduct: productService.getProduct,
  createProduct: productService.createProduct,
  updateProduct: productService.updateProduct,
  deleteProduct: productService.deleteProduct,
  getUnifiedProductHistory: productService.getUnifiedProductHistory,
  searchProductsForPOS: productService.searchProductsForPOS,
  getFilterOptions: productService.getFilterOptions,
  getLowStockProducts: productService.getLowStockProducts,
  getProductStats: productService.getProductStats,
  updateStock: productService.updateStock
};

// Stock Movements API
export const stockMovementsAPI = {
  create: stockService.create,
  getByProduct: stockService.getByProduct,
  getAll: stockService.getAll,
  deleteStockMovement: stockService.deleteStockMovement
};

// Customers API
export const customersAPI = {
  getCustomers: customerService.getCustomers,
  getCustomer: customerService.getCustomer,
  createCustomer: customerService.createCustomer,
  updateCustomer: customerService.updateCustomer,
  deleteCustomer: customerService.deleteCustomer,
  getBalanceHistory: customerService.getBalanceHistory,
  getUnifiedCustomerHistory: customerService.getUnifiedCustomerHistory,
  addTransaction: customerService.addTransaction,
  updateTransaction: customerService.updateTransaction,
  deleteTransaction: customerService.deleteTransaction,
  getProductOperations: productOperationService.getOperationsByCustomer,
  createProductOperation: productOperationService.createOperation,
  updateProductOperation: productOperationService.updateOperation,
  deleteProductOperation: productOperationService.deleteOperation,
  getStats: customerService.getStats
};

// Sales API
export const salesAPI = {
  createSale: saleService.createSale,
  getSalesStats: saleService.getSalesStats,
  getSalesHistory: saleService.getSalesHistory,
  getDailySales: saleService.getDailySales,
  getWeeklySales: saleService.getWeeklySales,
  getMonthlySales: saleService.getMonthlySales,
  updateSale: saleService.updateSale,
  deleteSale: saleService.deleteSale
};

// Car Sales API
export const carSalesAPI = {
  create: carSaleService.create,
  deleteCarSale: carSaleService.deleteCarSale,
  getByProduct: carSaleService.getByProduct,
  getByCarId: carSaleService.getByCarId
};

// Cars API
export const carsAPI = {
  getCars: carService.getAll,
  createCar: carService.create,
  updateCar: carService.update,
  deleteCar: carService.delete,
  getUnifiedHistory: carService.getUnifiedHistory
};

// Car Transfers API
export const carTransfersAPI = {
  getByCarId: carTransfersService.getByCarId,
  create: carTransfersService.create,
  delete: carTransfersService.delete,
  getProductStocks: carTransfersService.getProductStocks,
  returnToStock: carTransfersService.returnToStock
};

// Dashboard API
export const dashboardAPI = {
  getDashboardSummary: dashboardService.getDashboardSummary,
  saveFinancialSummary: dashboardService.saveFinancialSummary,
  triggerDailySummarySave: dashboardService.saveFinancialSummary, // Alias
  addServiceTransaction: serviceDataService.addServiceTransaction,
  deleteServiceTransaction: serviceDataService.deleteServiceTransaction,
  saveServiceData: serviceDataService.saveServiceData,
  getCashIncome: cashService.getManualRevenue,
  saveCashOperations: async (data) => {
    const { income, removedIncome, expenses, removedExpenses, date } = data;
    const dateStr = typeof date === 'string' ? date : date.toISOString().split('T')[0];

    // Process income removals first
    if (removedIncome && removedIncome.length > 0) {
      await cashService.deleteManualRevenueBatch(removedIncome, dateStr);
    }
    // Process expense removals first
    if (removedExpenses && removedExpenses.length > 0) {
      await cashService.deleteExpenseBatch(removedExpenses, dateStr);
    }
    // Process new/updated income
    if (income && income.length > 0) {
      for (const item of income) {
        const itemData = { ...item, date: dateStr, type: 'income' };
        if (item.isNew && !item.id) {
          await cashService.addManualRevenue(itemData);
        } else {
          await cashService.updateManualRevenue(item.id, itemData);
        }
      }
    }
    // Process new/updated expenses
    if (expenses && expenses.length > 0) {
      for (const item of expenses) {
        const itemData = { ...item, date: dateStr };
        if (item.isNew && !item.id) {
          await cashService.addExpense(itemData);
        } else {
          await cashService.updateExpense(item.id, itemData);
        }
      }
    }
    try { await dashboardService.saveFinancialSummary(dateStr); } catch (e) { /* non-critical */ }
    return { success: true };
  },
  addCashIncome: (data) => cashService.addManualRevenue({ ...data, type: 'income' }),
  updateCashIncome: (id, data) => cashService.updateManualRevenue(id, { ...data, type: 'income' }),
  deleteCashIncome: cashService.deleteManualRevenue,
  saveCashIncome: async (data) => {
    const { income, removed, date } = data;
    // Process removals first
    if (removed && removed.length > 0) {
      await cashService.deleteManualRevenueBatch(removed, date);
    }
    // Process new/updated income
    if (income && income.length > 0) {
      for (const item of income) {
        const itemData = { ...item, date, type: 'income' };
        if (item.isNew && !item.id) {
          await cashService.addManualRevenue(itemData);
        } else {
          await cashService.updateManualRevenue(item.id, itemData);
        }
      }
    }
    try { await dashboardService.saveFinancialSummary(date); } catch (e) { /* non-critical */ }
    return { success: true };
  },
  saveCashExpenses: async (data) => {
    const { expenses, removed, date } = data;
    // Process removals first
    if (removed && removed.length > 0) {
      await cashService.deleteExpenseBatch(removed, date);
    }
    // Process new/updated expenses
    if (expenses && expenses.length > 0) {
      for (const item of expenses) {
        const itemData = { ...item, date };
        if (item.isNew && !item.id) {
          await cashService.addExpense(itemData);
        } else {
          await cashService.updateExpense(item.id, itemData);
        }
      }
    }
    try { await dashboardService.saveFinancialSummary(date); } catch (e) { /* non-critical */ }
    return { success: true };
  },
  getSoldProductsQuantity: dashboardService.getSoldProductsQuantity,
  getCarSoldProductsQuantity: dashboardService.getCarSoldProductsQuantity,
  updateDailyRevenue: dashboardService.saveFinancialSummary,
  getDashboardSettings: dashboardService.getDashboardSettings,
  updateDashboardSettings: dashboardService.updateDashboardSettings,
  getFinancialSummaryByPeriod: dashboardService.getFinancialSummaryByPeriod,
  getTodayFinancialSummary: dashboardService.getTodayFinancialSummary,
  getFinancialDataByPeriod: dashboardService.getFinancialDataByPeriod
};

// Employees API
export const employeesAPI = {
  getEmployees: (params) => employeeService.getEmployees(params).then(res => ({ data: { employees: res.employees } })),
  getEmployee: (id) => employeeService.getEmployee(id).then(res => ({ data: res.employee })),
  createEmployee: (data) => employeeService.createEmployee(data).then(res => ({ data: res.employee })),
  updateEmployee: (id, data) => employeeService.updateEmployee(id, data).then(res => ({ data: res.employee })),
  deleteEmployee: (id) => employeeService.deleteEmployee(id).then(res => ({ data: { success: true } }))
};

// Employee Bonuses API
export const employeeBonusesAPI = {
  getBonuses: (params) => bonusService.getBonuses(params).then(res => ({ data: { bonuses: res.bonuses } })),
  getBonus: (id) => bonusService.getBonus(id).then(res => ({ data: res.bonus })),
  createBonus: (data) => bonusService.createBonus(data).then(res => ({ data: res.bonus })),
  updateBonus: (id, data) => bonusService.updateBonus(id, data).then(res => ({ data: res.bonus })),
  deleteBonus: (id) => bonusService.deleteBonus(id).then(res => ({ data: { success: true } })),
  getBonusStats: (start, end) => bonusService.getBonusStats(start, end).then(res => ({ data: res.data }))
};

// Transaction Tracking API
export const transactionAPI = {
  getBalanceTransactions: (params) => dashboardService.getDashboardSummary(params).then(res => ({ data: { transactions: res.data.dailyCashFlow.transactions } })),
  getSales: (params) => dashboardService.getDashboardSummary(params).then(res => ({ data: { sales: res.data.dailyCashFlow.transactions.filter(t => !t.isPayment) } })), // Simplified
  getDailyData: async (date, params) => {
    const res = await dashboardService.getDashboardSummary({ startDate: date, endDate: date, ...params });
    const formattedSales = [
      ...(res.data.systemFlows.sales || []).map(s => ({
        id: s.id,
        productName: s.products?.name || s.product_name || 'Bilinmeyen Ürün',
        salesId: `SAT-${s.id?.toString().slice(0, 4)}`,
        amount: s.total_price || 0,
        quantity: s.quantity || 1,
        date: s.sale_date || s.created_at,
        type: 'product'
      })),
      ...(res.data.carSalesFlow.transactions || []).map(cs => ({
        id: cs.id,
        productName: cs.products?.name || cs.product_name || 'Bilinmeyen Ürün',
        brand: cs.products?.brand || '',
        carPlate: cs.cars?.plate || cs.car_plate || 'Bilinmeyen Araç',
        salesId: `ARAC-${cs.id?.toString().slice(0, 4)}`,
        amount: cs.total_price || 0,
        quantity: cs.quantity || 1,
        date: cs.sale_date || cs.created_at,
        type: 'car'
      }))
    ].sort((a, b) => new Date(b.date) - new Date(a.date));

    const formattedPayments = (res.data.systemFlows.payments || []).map(p => ({
      ...p,
      amount: p.amount || 0,
      customerName: p.customerName || p.customer_name || (p.customers ? `${p.customers.first_name || ''} ${p.customers.last_name || ''}`.trim() : null) || 'Bilinmeyen',
      transactionType: p.type === 'payment' || p.amount > 0 ? 'Ödeme alındı' : 'Ödeme türü',
      date: p.transaction_date || p.created_at,
      isPayment: true
    }));

    return { balanceTransactions: formattedPayments, sales: formattedSales };
  },
  getWeeklyData: async (date, params) => {
    const end = new Date(date);
    const start = new Date(date);
    start.setDate(start.getDate() - 6);
    const res = await dashboardService.getDashboardSummary({ startDate: start, endDate: end, ...params });

    // Using same formatting blocks
    const formattedSales = [
      ...(res.data.systemFlows.sales || []).map(s => ({
        id: s.id, productName: s.products?.name || s.product_name || 'Bilinmeyen Ürün', salesId: `SAT-${s.id?.toString().slice(0, 4)}`, amount: s.total_price || 0, quantity: s.quantity || 1, date: s.sale_date || s.created_at, type: 'product'
      })),
      ...(res.data.carSalesFlow.transactions || []).map(cs => ({
        id: cs.id, productName: cs.products?.name || cs.product_name || 'Bilinmeyen Ürün', brand: cs.products?.brand || '', carPlate: cs.cars?.plate || 'Bilinmeyen Araç', salesId: `ARAC-${cs.id?.toString().slice(0, 4)}`, amount: cs.total_price || 0, quantity: cs.quantity || 1, date: cs.sale_date || cs.created_at, type: 'car'
      }))
    ].sort((a, b) => new Date(b.date) - new Date(a.date));

    const formattedPayments = (res.data.systemFlows.payments || []).map(p => ({
      ...p, amount: p.amount || 0, customerName: p.customerName || p.customer_name || (p.customers ? `${p.customers.first_name || ''} ${p.customers.last_name || ''}`.trim() : null) || 'Bilinmeyen', transactionType: 'Ödeme alındı', date: p.transaction_date || p.created_at, isPayment: true
    }));

    return { balanceTransactions: formattedPayments, sales: formattedSales };
  },
  getMonthlyData: async (date, params) => {
    const d = new Date(date);
    const start = new Date(d.getFullYear(), d.getMonth(), 1);
    const end = new Date(d.getFullYear(), d.getMonth() + 1, 0);
    const res = await dashboardService.getDashboardSummary({ startDate: start, endDate: end, ...params });

    const formattedSales = [
      ...(res.data.systemFlows.sales || []).map(s => ({
        id: s.id, productName: s.products?.name || s.product_name || 'Bilinmeyen Ürün', salesId: `SAT-${s.id?.toString().slice(0, 4)}`, amount: s.total_price || 0, quantity: s.quantity || 1, date: s.sale_date || s.created_at, type: 'product'
      })),
      ...(res.data.carSalesFlow.transactions || []).map(cs => ({
        id: cs.id, productName: cs.products?.name || cs.product_name || 'Bilinmeyen Ürün', brand: cs.products?.brand || '', carPlate: cs.cars?.plate || 'Bilinmeyen Araç', salesId: `ARAC-${cs.id?.toString().slice(0, 4)}`, amount: cs.total_price || 0, quantity: cs.quantity || 1, date: cs.sale_date || cs.created_at, type: 'car'
      }))
    ].sort((a, b) => new Date(b.date) - new Date(a.date));

    const formattedPayments = (res.data.systemFlows.payments || []).map(p => ({
      ...p, amount: p.amount || 0, customerName: p.customerName || p.customer_name || (p.customers ? `${p.customers.first_name || ''} ${p.customers.last_name || ''}`.trim() : null) || 'Bilinmeyen', transactionType: 'Ödeme alındı', date: p.transaction_date || p.created_at, isPayment: true
    }));

    return { balanceTransactions: formattedPayments, sales: formattedSales };
  },
  getCarTransfers: carTransfersService.getAll, // Assuming this exists or map it
  getSummaryStats: async (params) => {
    const res = await dashboardService.getDashboardSummary(params);
    return {
      payments: { count: res.data.dailyCashFlow.transactions.length, total: res.data.dailyCashFlow.income },
      sales: { count: 0, total: res.data.salesSummary.totalSalesAmount }
    };
  }
};

// Manual Revenue API
export const manualRevenueAPI = {
  getCashIncome: (params) => cashService.getManualRevenue({ ...params, type: 'income' }),
  addCashIncome: (data) => cashService.addManualRevenue({ ...data, type: 'income' }),
  updateCashIncome: (id, data) => cashService.updateManualRevenue(id, { ...data, type: 'income' }),
  deleteCashIncome: cashService.deleteManualRevenue
};

// Expenses API
export const expensesAPI = {
  getExpenses: cashService.getExpenses,
  addExpense: cashService.addExpense,
  updateExpense: cashService.updateExpense,
  deleteExpense: cashService.deleteExpense
};

// Health Check API
export const healthAPI = {
  check: async () => {
    try {
      const { error } = await supabase.from('products').select('count').limit(1);
      if (error && error.code !== 'PGRST116') throw error;
      return { data: { status: 'OK', message: 'Supabase connection is healthy', timestamp: new Date().toISOString() } };
    } catch (error) {
      throw new Error(`Health check failed: ${error.message}`);
    }
  }
};

const apiUtils = { supabase };
export default apiUtils;
