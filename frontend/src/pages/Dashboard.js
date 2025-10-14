// Dashboard component - Updated to remove expense categories
import React, { useState, useEffect, useCallback, useRef } from 'react';
import DatePicker from 'react-datepicker';
import { tr } from 'date-fns/locale';
import 'react-datepicker/dist/react-datepicker.css';
import { 
  TrendingUp, 
  TrendingDown, 
  ShoppingBag,
  RefreshCw,
  Users,
  Package,
  X,
  Phone,
  Mail,
  Calendar,
  BarChart3,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  Minus,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { customersAPI, productsAPI, dashboardAPI, salesAPI } from '../utils/api';
import { supabase } from '../config/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';

const Dashboard = () => {
  const { userRole } = useAuth();
  const { showSuccess, showError } = useNotification();
  
  // Force cache refresh - v2.0
  
  // Ana dashboard state'leri
  const [stats, setStats] = useState({
    customers: {
      total: 0,
      newThisPeriod: 0,
      active: 0
    },
    products: {
      total: 0,
      lowStock: 0,
      outOfStock: 0,
      soldInPeriod: 0,
      newInPeriod: 0
    },
    sales: {
      period: 0,
      quantity: 0,
      total: 0,
      growth: 0
    }
  });

  // Admin dashboard için yeni state'ler
  const [dashboardData, setDashboardData] = useState({
    dailyCashFlow: {
      income: 0,
      expenses: 0,
      netFlow: 0,
      transactions: []
    },
    productProfits: {
      totalProfit: 0,
      profitMargin: 0,
      topProducts: []
    },
    revenue: {
      daily: 0,
      weekly: 0,
      monthly: 0,
      growth: 0
    },
    expenses: {
      daily: 0,
      weekly: 0,
      monthly: 0,
      categories: []
    },
    systemFlows: {
      sales: [],
      payments: [],
      transfers: [],
      returns: []
    }
  });

  // Elle beslenen servis verileri
  const [serviceData, setServiceData] = useState({
    income: [
      { id: 1, name: 'Servis Geliri', amount: 1350 },
      { id: 2, name: 'Diğer Gelir', amount: 750 }
    ],
    expenses: [
      { id: 1, name: 'Servis Gideri', amount: 3750 },
      { id: 2, name: 'Diğer Gider', amount: 1500 }
    ]
  });

  const [loading, setLoading] = useState(true);
  const [showActiveCustomersModal, setShowActiveCustomersModal] = useState(false);
  const [activeCustomers, setActiveCustomers] = useState([]);
  const [loadingActiveCustomers, setLoadingActiveCustomers] = useState(false);
  const [loadingExpense, setLoadingExpense] = useState(false);
  const [loadingService, setLoadingService] = useState(false);
  
  // Tarih filtreleme
  const [dateFilter, setDateFilter] = useState('today');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());

  // Date range handlers
  const handleStartDateChange = (date) => {
    setStartDate(date);
    setSelectedDate(date);
  };

  const handleEndDateChange = (date) => {
    setEndDate(date);
  };

  // Haftanın başını ve sonunu hesaplayan yardımcı fonksiyon
  const getWeekRange = (date) => {
    const current = new Date(date);
    const day = current.getDay(); // 0 = Pazar, 1 = Pazartesi, ..., 6 = Cumartesi
    
    // Pazartesi'yi bulmak için: Pazar ise 6 gün geri, diğerleri (day-1) gün geri
    const mondayOffset = day === 0 ? 6 : day - 1;
    
    const monday = new Date(current);
    monday.setDate(current.getDate() - mondayOffset);
    
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    
    return { start: monday, end: sunday };
  };

  const handleDateFilterChange = (filter) => {
    setDateFilter(filter);
    const today = new Date();
    setSelectedDate(today);
    
    switch (filter) {
      case 'today':
        setStartDate(today);
        setEndDate(today);
        break;
      case 'week':
        const weekRange = getWeekRange(today);
        setStartDate(weekRange.start);
        setEndDate(weekRange.end);
        break;
      case 'month':
        const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
        const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);
        setStartDate(monthStart);
        setEndDate(monthEnd);
        break;
      default:
        setStartDate(today);
        setEndDate(today);
    }
  };

  // Tarih değiştirme fonksiyonları
  const handleDateChange = useCallback((direction) => {
    const currentDate = new Date(selectedDate);
    
    switch (dateFilter) {
      case 'today':
        currentDate.setDate(currentDate.getDate() + direction);
        setSelectedDate(currentDate);
        setStartDate(currentDate);
        setEndDate(currentDate);
        break;
      case 'week':
        // Hafta değiştirirken, seçili tarihi 7 gün ileri/geri al
        currentDate.setDate(currentDate.getDate() + (direction * 7));
        // Yeni haftanın Pazartesi-Pazar aralığını hesapla
        const newWeekRange = getWeekRange(currentDate);
        setSelectedDate(currentDate);
        setStartDate(newWeekRange.start);
        setEndDate(newWeekRange.end);
        break;
      case 'month':
        currentDate.setMonth(currentDate.getMonth() + direction);
        const newMonthStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
        const newMonthEnd = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
        setSelectedDate(currentDate);
        setStartDate(newMonthStart);
        setEndDate(newMonthEnd);
        break;
      default:
        break;
    }
  }, [dateFilter, selectedDate]);

  // Klavye event handler'ı
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA') {
        return; // Input alanlarındayken çalışmasın
      }
      
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handleDateChange(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleDateChange(1);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [dateFilter, selectedDate, handleDateChange]);

  // Tarih formatı
  const formatDate = (date) => {
    return date.toLocaleDateString('tr-TR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const getDateRangeText = () => {
    switch (dateFilter) {
      case 'today':
        return formatDate(selectedDate);
      case 'week':
        return `${formatDate(startDate)} - ${formatDate(endDate)}`;
      case 'month':
        return selectedDate.toLocaleDateString('tr-TR', { 
          month: 'long', 
          year: 'numeric' 
        });
      case 'custom':
        return `${formatDate(startDate)} - ${formatDate(endDate)}`;
      default:
        return formatDate(selectedDate);
    }
  };
  
  // Modal state'leri
  const [showExpenseListModal, setShowExpenseListModal] = useState(false);
  const [showCashFlowModal, setShowCashFlowModal] = useState(false);
  const [showProfitModal, setShowProfitModal] = useState(false);
  const [showServiceDataModal, setShowServiceDataModal] = useState(false);
  
  // Expense tracking state
  const [cashExpenses, setCashExpenses] = useState([]);

  // Admin dashboard için özel veri çekme fonksiyonu (yukarı alındı)
  const fetchAdminDashboardData_ = useCallback(async () => {
    try {
      const dashboardResponse = await dashboardAPI.getDashboardSummary({
        dateRange: dateFilter,
        selectedDate: selectedDate,
        startDate: startDate,
        endDate: endDate
      });
      const dashboardSummary = dashboardResponse.data;
      setDashboardData({
        dailyCashFlow: {
          income: dashboardSummary.dailyCashFlow.income,
          expenses: dashboardSummary.dailyCashFlow.expenses,
          netFlow: dashboardSummary.dailyCashFlow.netFlow,
          transactions: dashboardSummary.dailyCashFlow.transactions,
          cashIncome: dashboardSummary.dailyCashFlow.cashIncome,
          cashPaymentsIncome: dashboardSummary.dailyCashFlow.cashPaymentsIncome,
          cashSalesIncome: dashboardSummary.dailyCashFlow.cashSalesIncome,
          cashExpenses: dashboardSummary.dailyCashFlow.cashExpenses,
          serviceExpenses: dashboardSummary.dailyCashFlow.serviceExpenses,
        },
        carSalesFlow: dashboardSummary.carSalesFlow,
        salesSummary: {
          totalSalesAmount: dashboardSummary.salesSummary?.totalSalesAmount || 0,
          totalCustomerBalance: dashboardSummary.salesSummary?.totalCustomerBalance || 0
        },
        productProfits: {
          totalProfit: dashboardSummary.productProfits.totalProfit,
          profitMargin: dashboardSummary.productProfits.profitMargin,
          topProducts: dashboardSummary.productProfits.topProducts
        },
        revenue: {
          daily: dashboardSummary.revenue.daily,
          weekly: dashboardSummary.revenue.weekly,
          monthly: dashboardSummary.revenue.monthly,
          growth: dashboardSummary.revenue.growth
        },
        expenses: {
          daily: dashboardSummary.expenses.daily,
          weekly: dashboardSummary.expenses.weekly,
          monthly: dashboardSummary.expenses.monthly,
          categories: dashboardSummary.expenses.categories
        },
        systemFlows: {
          sales: dashboardSummary.systemFlows.sales,
          payments: dashboardSummary.systemFlows.payments,
          transfers: dashboardSummary.systemFlows.transfers,
          returns: dashboardSummary.systemFlows.returns
        }
      });
      setServiceData({
        income: dashboardSummary.serviceData.income.map(item => ({
          id: item.id,
          name: item.name,
          amount: parseFloat(item.amount)
        })),
        expenses: dashboardSummary.serviceData.expenses.map(item => ({
          id: item.id,
          name: item.name,
          amount: parseFloat(item.amount)
        }))
      });
    } catch (error) {
      console.error('Admin dashboard data fetch error:', error);
      showError('Admin dashboard verileri yüklenemedi: ' + (error.message || 'Bilinmeyen hata'));
    }
  }, [showError, dateFilter, selectedDate, startDate, endDate]);

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      
      // Fetch customer stats
      let customerStats = { data: { totalCustomers: 0, newThisMonth: 0, activeCustomers: 0 } };
      let lowStockProducts = { data: { products: [] } };
      let salesStats = { data: { todaySales: 0, monthSales: 0, totalSales: 0 } };
      
      try {
        customerStats = await customersAPI.getStats({ 
          dateRange: dateFilter, 
          selectedDate: selectedDate,
          startDate: startDate,
          endDate: endDate,
          _t: Date.now() 
        });
        console.log('Customer stats received:', customerStats);
      } catch (error) {
        console.error('Customer stats error:', error);
        showError('Müşteri istatistikleri yüklenemedi: ' + (error.message || 'Bilinmeyen hata'));
      }
      
      try {
        lowStockProducts = await productsAPI.getProductStats({
          dateRange: dateFilter,
          selectedDate: selectedDate,
          startDate: startDate,
          endDate: endDate
        });
      } catch (error) {
        console.error('Product stats error:', error);
      }

      try {
        salesStats = await salesAPI.getSalesStats({
          dateRange: dateFilter,
          selectedDate: selectedDate,
          startDate: startDate,
          endDate: endDate
        });
        console.log('Sales stats received:', salesStats);
      } catch (error) {
        console.error('Sales stats error:', error);
      }
      
      // Update stats
      const newStats = {
        customers: {
          total: customerStats.data.totalCustomers || 0,
          newThisPeriod: customerStats.data.newThisPeriod || 0,
          active: customerStats.data.activeCustomers || 0
        },
        products: {
          total: lowStockProducts.data.total || 0,
          lowStock: lowStockProducts.data.lowStock || 0,
          outOfStock: lowStockProducts.data.outOfStock || 0,
          soldInPeriod: lowStockProducts.data.soldInPeriod || 0,
          newInPeriod: lowStockProducts.data.newInPeriod || 0
        },
        sales: {
          period: salesStats.data.periodSales || 0,
          quantity: salesStats.data.periodQuantity || 0,
          total: salesStats.data.totalSales || 0,
          growth: salesStats.data.growthRate || 0
        }
      };

      console.log('Setting dashboard stats:', newStats);
      setStats(prevStats => ({
        ...prevStats,
        ...newStats
      }));

      // Admin için ek veri çekme
      if (userRole === 'admin') {
        await fetchAdminDashboardData_();
      }
      
    } catch (error) {
      console.error('Dashboard data fetch error:', error);
    } finally {
      setLoading(false);
    }
  }, [showError, userRole, dateFilter, selectedDate, startDate, endDate, fetchAdminDashboardData_]);

  // Admin dashboard için özel veri çekme fonksiyonu (alt kopya kaldırıldı)
  const fetchAdminDashboardData = useCallback(async () => {
    try {
      // Dashboard summary verilerini çek
      const dashboardResponse = await dashboardAPI.getDashboardSummary({
        dateRange: dateFilter,
        selectedDate: selectedDate,
        startDate: startDate,
        endDate: endDate
      });

      const dashboardSummary = dashboardResponse.data;

      // Dashboard verilerini güncelle
      
      setDashboardData({
        dailyCashFlow: {
          income: dashboardSummary.dailyCashFlow.income,
          expenses: dashboardSummary.dailyCashFlow.expenses,
          netFlow: dashboardSummary.dailyCashFlow.netFlow,
          transactions: dashboardSummary.dailyCashFlow.transactions,
          cashIncome: dashboardSummary.dailyCashFlow.cashIncome,
          cashPaymentsIncome: dashboardSummary.dailyCashFlow.cashPaymentsIncome,
          cashSalesIncome: dashboardSummary.dailyCashFlow.cashSalesIncome,
        },
        carSalesFlow: dashboardSummary.carSalesFlow,
        salesSummary: {
          totalSalesAmount: dashboardSummary.salesSummary?.totalSalesAmount || 0,
          totalCustomerBalance: dashboardSummary.salesSummary?.totalCustomerBalance || 0
        },
        productProfits: {
          totalProfit: dashboardSummary.productProfits.totalProfit,
          profitMargin: dashboardSummary.productProfits.profitMargin,
          topProducts: dashboardSummary.productProfits.topProducts
        },
        revenue: {
          daily: dashboardSummary.revenue.daily,
          weekly: dashboardSummary.revenue.weekly,
          monthly: dashboardSummary.revenue.monthly,
          growth: dashboardSummary.revenue.growth
        },
        expenses: {
          daily: dashboardSummary.expenses.daily,
          weekly: dashboardSummary.expenses.weekly,
          monthly: dashboardSummary.expenses.monthly,
          categories: dashboardSummary.expenses.categories
        },
        systemFlows: {
          sales: dashboardSummary.systemFlows.sales,
          payments: dashboardSummary.systemFlows.payments,
          transfers: dashboardSummary.systemFlows.transfers,
          returns: dashboardSummary.systemFlows.returns
        }
      });

      // Servis verilerini güncelle
      setServiceData({
        income: dashboardSummary.serviceData.income.map(item => ({
          id: item.id,
          name: item.name,
          amount: parseFloat(item.amount)
        })),
        expenses: dashboardSummary.serviceData.expenses.map(item => ({
          id: item.id,
          name: item.name,
          amount: parseFloat(item.amount)
        }))
      });

    } catch (error) {
      console.error('Admin dashboard data fetch error:', error);
      showError('Admin dashboard verileri yüklenemedi: ' + (error.message || 'Bilinmeyen hata'));
    }
  }, [showError, dateFilter, selectedDate, startDate, endDate]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Cleanup timeouts on unmount
  useEffect(() => {
    const timeouts = { ...serviceUpdateTimeouts.current };
    return () => {
      Object.values(timeouts).forEach(timeout => {
        clearTimeout(timeout);
      });
    };
  }, []);

  // Auto-refresh for admin dashboard
  useEffect(() => {
    if (userRole === 'admin') {
      const interval = setInterval(() => {
        fetchAdminDashboardData_();
      }, 300000); // 5 minutes

      return () => clearInterval(interval);
    }
  }, [userRole, fetchAdminDashboardData_]);

  // Realtime updates: refresh dashboard on sales changes
  useEffect(() => {
    if (userRole !== 'admin') return;

    const channel = supabase.channel('realtime-dashboard');

    const subscribeTable = (table) => {
      channel.on('postgres_changes', { event: '*', schema: 'public', table }, async () => {
        try {
          await fetchAdminDashboardData_();
        } catch (e) {
          console.error(`Realtime refresh error for ${table}:`, e);
        }
      });
    };

    subscribeTable('sales');
    subscribeTable('car_sales');
    subscribeTable('balance_transactions');
    subscribeTable('daily_expenses');
    subscribeTable('cash_expenses');
    subscribeTable('service_transactions');

    channel.subscribe();

    return () => {
      try {
        supabase.removeChannel(channel);
      } catch {}
    };
  }, [userRole, fetchAdminDashboardData_]);

  const handleRefresh = () => {
    fetchDashboardData();
  };

  const handleActiveCustomersClick = async () => {
    try {
      setLoadingActiveCustomers(true);
      const response = await customersAPI.getActiveCustomers(30);
      setActiveCustomers(response.data.customers);
      setShowActiveCustomersModal(true);
    } catch (error) {
      console.error('Error fetching active customers:', error);
      showError('Aktif müşteriler yüklenemedi');
    } finally {
      setLoadingActiveCustomers(false);
    }
  };

  // Servis verilerini güncelleme fonksiyonları
  // Debounce timer for service updates
  const serviceUpdateTimeouts = useRef({});

  const handleServiceDataUpdate = async (type, id, field, value) => {
    try {
      const updatedValue = field === 'amount' ? parseFloat(value) || 0 : value;
      
      // Map type to correct state key
      const stateKey = type === 'income' ? 'income' : 'expenses';
      
      // Get current item data
      const currentItem = serviceData[stateKey].find(item => item.id === id);
      if (!currentItem) {
        showError('Güncellenecek öğe bulunamadı');
        return;
      }

      // Update local state immediately for better UX
      setServiceData(prev => ({
        ...prev,
        [stateKey]: prev[stateKey].map(item => 
          item.id === id 
            ? { ...item, [field]: updatedValue }
            : item
        )
      }));

      // Clear existing timeout for this item
      if (serviceUpdateTimeouts.current[id]) {
        clearTimeout(serviceUpdateTimeouts.current[id]);
      }

      // Prepare update data
      const updateData = {
        [field]: updatedValue,
        date: selectedDate.toISOString().split('T')[0],
        type: type === 'income' ? 'income' : 'expense',
        name: field === 'name' ? value : currentItem.name,
        description: currentItem.description || ''
      };

      // Update in database (debounced with proper cleanup)
      serviceUpdateTimeouts.current[id] = setTimeout(async () => {
        try {
          await dashboardAPI.updateServiceTransaction(id, updateData);
          // Clear the timeout reference
          delete serviceUpdateTimeouts.current[id];
        } catch (error) {
          console.error('Service data update error:', error);
          showError('Servis verisi güncellenemedi: ' + (error.message || 'Bilinmeyen hata'));
          // Clear the timeout reference even on error
          delete serviceUpdateTimeouts.current[id];
        }
      }, 1000); // Increased debounce time to 1 second

    } catch (error) {
      console.error('Service data update error:', error);
      showError('Servis verisi güncellenemedi: ' + (error.message || 'Bilinmeyen hata'));
    }
  };

  const addServiceItem = async (type) => {
    setLoadingService(true);
    try {
      // Validate type parameter
      const validType = type === 'income' ? 'income' : 'expense';
      const stateKey = type === 'income' ? 'income' : 'expenses';
      
      const newItem = {
        name: '',
        amount: 0,
        type: validType,
        date: selectedDate.toISOString().split('T')[0],
        description: ''
      };

      const response = await dashboardAPI.addServiceTransaction(newItem);
      
      // Update local state with correct key mapping
      setServiceData(prev => ({
        ...prev,
        [stateKey]: [...prev[stateKey], {
          id: response.data.id,
          name: response.data.name,
          amount: parseFloat(response.data.amount),
          description: response.data.description || ''
        }]
      }));

      showSuccess('Servis verisi eklendi');
    } catch (error) {
      console.error('Add service item error:', error);
      showError('Servis verisi eklenemedi: ' + (error.message || 'Bilinmeyen hata'));
    } finally {
      setLoadingService(false);
    }
  };

  const addCashExpense = async () => {
    setLoadingExpense(true);
    try {
      const newExpense = {
        description: '',
        amount: 0,
        date: selectedDate.toISOString().split('T')[0],
        notes: ''
      };

      const response = await dashboardAPI.addCashExpense(newExpense);
      
      setCashExpenses(prev => [...prev, {
        id: response.data.id,
        description: response.data.description,
        amount: parseFloat(response.data.amount),
        notes: response.data.notes || ''
      }]);

      // Refresh dashboard summary so Kasa Giden toplamı anında güncellensin
      await fetchAdminDashboardData_();

      showSuccess('Kasa gideri eklendi');
    } catch (error) {
      console.error('Add cash expense error:', error);
      showError('Kasa gideri eklenemedi: ' + (error.message || 'Bilinmeyen hata'));
    } finally {
      setLoadingExpense(false);
    }
  };

  const removeServiceItem = async (type, id) => {
    try {
      // Validate type parameter
      const stateKey = type === 'income' ? 'income' : 'expenses';
      
      await dashboardAPI.deleteServiceTransaction(id);
      
      // Update local state with correct key mapping
      setServiceData(prev => ({
        ...prev,
        [stateKey]: prev[stateKey].filter(item => item.id !== id)
      }));

      showSuccess('Servis verisi silindi');
    } catch (error) {
      console.error('Remove service item error:', error);
      showError('Servis verisi silinemedi: ' + (error.message || 'Bilinmeyen hata'));
    }
  };

  // Toplam hesaplama fonksiyonları
  const getTotalAmount = (items) => {
    return items.reduce((sum, item) => sum + (item.amount || 0), 0);
  };


  // Cash expenses functions
  const fetchCashExpenses = async () => {
    try {
      const response = await dashboardAPI.getCashExpenses({
        date: selectedDate.toISOString().split('T')[0]
      });
      setCashExpenses(response.data || []);
    } catch (error) {
      console.error('Error fetching cash expenses:', error);
      showError('Kasa giderleri yüklenemedi');
    }
  };


  // removed unused handleDeleteExpense


  // Cash expense inline update function
  const handleCashExpenseUpdate = async (expenseId, field, value) => {
    try {
      const updatedValue = field === 'amount' ? parseFloat(value) || 0 : value;
      
      // Get current expense data
      const currentExpense = cashExpenses.find(expense => expense.id === expenseId);
      if (!currentExpense) {
        showError('Güncellenecek kasa gideri bulunamadı');
        return;
      }

      // Update local state immediately for better UX
      setCashExpenses(prev => 
        prev.map(expense => 
          expense.id === expenseId 
            ? { ...expense, [field]: updatedValue }
            : expense
        )
      );

      // Prepare update data
      const updateData = {
        date: selectedDate.toISOString().split('T')[0],
        description: field === 'description' ? value : currentExpense.description,
        amount: field === 'amount' ? updatedValue : currentExpense.amount,
        notes: field === 'notes' ? value : currentExpense.notes
      };

      // Update in database (debounced)
      setTimeout(async () => {
        try {
          await dashboardAPI.updateCashExpense(expenseId, updateData);
        } catch (error) {
          console.error('Cash expense update error:', error);
          showError('Kasa gideri güncellenemedi: ' + (error.message || 'Bilinmeyen hata'));
        }
      }, 500);

    } catch (error) {
      console.error('Cash expense update error:', error);
      showError('Kasa gideri güncellenemedi: ' + (error.message || 'Bilinmeyen hata'));
    }
  };

  // Cash expense delete function
  const handleDeleteCashExpense = async (expenseId) => {
    if (!window.confirm('Bu kasa giderini silmek istediğinizden emin misiniz?')) {
      return;
    }

    try {
      await dashboardAPI.deleteCashExpense(expenseId);
      
      // Update local state immediately
      setCashExpenses(prev => prev.filter(expense => expense.id !== expenseId));
      
      // Refresh dashboard data
      await fetchAdminDashboardData();
      showSuccess('Kasa gideri başarıyla silindi');
    } catch (error) {
      console.error('Delete cash expense error:', error);
      showError('Kasa gideri silinemedi: ' + (error.message || 'Bilinmeyen hata'));
    }
  };


  const StatCard = ({ title, value, icon: Icon, trend, trendValue, color = "blue", onClick, clickable = false }) => (
    <div 
      className={`bg-white rounded-lg shadow p-6 ${clickable ? 'cursor-pointer hover:shadow-lg transition-shadow duration-200' : ''}`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-semibold text-gray-900">{value}</p>
          {trend && (
            <div className={`flex items-center mt-1 text-sm ${trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
              {trend === 'up' ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
              {trendValue}
            </div>
          )}
          {clickable && (
            <p className="text-xs text-gray-500 mt-1">Detayları görmek için tıklayın</p>
          )}
        </div>
        <div className={`p-3 rounded-full bg-${color}-100`}>
          <Icon className={`w-6 h-6 text-${color}-600`} />
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Rol bazlı dashboard içeriği
  const getDashboardContent = () => {
    switch (userRole) {
      case 'admin':
        return (
          <div className="space-y-6">

            {/* Ana İstatistik Kartları */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard
                title="Satışlar"
                value={`${(dashboardData.salesSummary?.totalSalesAmount || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺`}
                icon={ShoppingBag}
                color="blue"
                clickable={false}
              />
              <StatCard
                title="Toplam Kar"
                value={`${dashboardData.productProfits.totalProfit.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺`}
                icon={TrendingUp}
                color="blue"
                trend="up"
                trendValue={dashboardData.productProfits.totalProfit > 0 && dashboardData.productProfits.profitMargin > 0 ? `+${dashboardData.productProfits.profitMargin.toFixed(1)}%` : 'Satış Yok'}
                onClick={() => setShowProfitModal(true)}
                clickable={true}
              />
              <StatCard
                title="Müşteri"
                value={`${(dashboardData.dailyCashFlow.cashPaymentsIncome || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺`}
                icon={Activity}
                color="purple"
                clickable={false}
              />
              <StatCard
                title="Toplam Müşteri"
                value={stats.customers.total}
                icon={Users}
                color="orange"
                trend="up"
                trendValue={`+${stats.customers.newThisPeriod} (${dateFilter === 'today' ? 'Bugün' : dateFilter === 'week' ? 'Bu Hafta' : dateFilter === 'month' ? 'Bu Ay' : 'Özel Dönem'})`}
                clickable={false}
              />
            </div>

            {/* Detaylı Analiz Bölümleri - Şimdilik kaldırıldı */}

            {/* Kasa Satışları (Araç satışları hariç) */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Activity className="w-5 h-5 mr-2 text-purple-600" />
                Kasa Satışları
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-700">{dateFilter === 'today' ? 'Bugünkü Satışlar' : dateFilter === 'week' ? 'Bu Hafta Satışlar' : dateFilter === 'month' ? 'Bu Ay Satışlar' : 'Özel Dönem Satışlar'}</p>
                      <p className="text-2xl font-bold text-blue-600">{stats.sales.period.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺</p>
                    </div>
                    <ShoppingBag className="w-8 h-8 text-blue-600" />
                  </div>
                </div>
                <div className="p-4 bg-green-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-700">Satılan Miktar</p>
                      <p className="text-2xl font-bold text-green-600">{stats.sales.quantity.toLocaleString('tr-TR')} adet</p>
                    </div>
                    <TrendingUp className="w-8 h-8 text-green-600" />
                  </div>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-700">Toplam Ürün</p>
                      <p className="text-2xl font-bold text-purple-600">{stats.products.total}</p>
                    </div>
                    <Package className="w-8 h-8 text-purple-600" />
                  </div>
                </div>
                <div className="p-4 bg-orange-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-700">{dateFilter === 'today' ? 'Bugün Satılan' : dateFilter === 'week' ? 'Bu Hafta Satılan' : dateFilter === 'month' ? 'Bu Ay Satılan' : 'Özel Dönem Satılan'}</p>
                      <p className="text-2xl font-bold text-orange-600">{stats.products.soldInPeriod}</p>
                    </div>
                    <ArrowDownRight className="w-8 h-8 text-orange-600" />
                  </div>
                </div>
              </div>
            </div>

            {/* Araç Satışları Akışları (Kartlı görünüm) */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <ShoppingBag className="w-5 h-5 mr-2 text-blue-600" />
                Araç Satışları
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Toplam Araç Satış Geliri */}
                <div className="p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-700">Araç Satış Geliri</p>
                      <p className="text-2xl font-bold text-blue-600">{(dashboardData.carSalesFlow?.income || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺</p>
                    </div>
                    <ShoppingBag className="w-8 h-8 text-blue-600" />
                  </div>
                </div>

                {/* Satılan Adet (Araç) */}
                <div className="p-4 bg-green-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-700">Satılan Adet (Araç)</p>
                      <p className="text-2xl font-bold text-green-600">{(dashboardData.carSalesFlow?.transactions || []).reduce((s, t) => s + (parseFloat(t.quantity) || 0), 0).toLocaleString('tr-TR')}</p>
                    </div>
                    <TrendingUp className="w-8 h-8 text-green-600" />
                  </div>
                </div>

                {/* İşlem Sayısı (Araç) */}
                <div className="p-4 bg-purple-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-700">İşlem Sayısı (Araç)</p>
                      <p className="text-2xl font-bold text-purple-600">{(dashboardData.carSalesFlow?.transactions || []).length}</p>
                    </div>
                    <Package className="w-8 h-8 text-purple-600" />
                  </div>
                </div>
              </div>

              {/* İşlem listesi kaldırıldı */}
            </div>

                    {/* Nakit Akış Yönetimi */}
                    <div className="bg-white rounded-lg shadow p-6">
                      <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                          <Activity className="w-5 h-5 mr-2 text-purple-600" />
                          Nakit Akış Yönetimi
                        </h3>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => setShowServiceDataModal(true)}
                            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-medium"
                          >
                            <Plus className="w-4 h-4 mr-2" />
                            Servis Verisi Düzenle
                          </button>
                          <button
                            onClick={() => {
                              fetchCashExpenses();
                              setShowExpenseListModal(true);
                            }}
                            className="flex items-center px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm font-medium"
                          >
                            <Plus className="w-4 h-4 mr-2" />
                            Kasa Giderleri
                          </button>
                        </div>
                      </div>
                      
                      {/* Ana Nakit Akış Tablosu */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Servis Bölümü */}
                        <div className="border-2 border-blue-200 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-4">
                            <h4 className="text-lg font-semibold text-blue-900">Servis</h4>
                          </div>
                          
                          {/* Gelen */}
                          <div className="mb-4">
                            <h5 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                              <ArrowUpRight className="w-4 h-4 mr-1 text-green-600" />
                              Gelen
                            </h5>
                            <div className="space-y-2">
                              {serviceData.income.map((item, index) => (
                                <div key={item.id} className="flex items-center justify-between p-2 bg-green-50 rounded border">
                                  <span className="text-sm text-gray-600">{item.name || `Gelir ${index + 1}`}</span>
                                  <span className="font-semibold text-green-600">{item.amount.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺</span>
                                </div>
                              ))}
                              <div className="flex items-center justify-between p-2 bg-green-100 rounded border-2 border-green-300">
                                <span className="text-sm font-medium text-gray-800">Toplam Servis Geliri</span>
                                <span className="font-bold text-green-700">{getTotalAmount(serviceData.income).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺</span>
                              </div>
                            </div>
                          </div>

                          {/* Giden */}
                          <div>
                            <h5 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                              <ArrowDownRight className="w-4 h-4 mr-1 text-red-600" />
                              Giden
                            </h5>
                            <div className="space-y-2">
                              {serviceData.expenses.map((item, index) => (
                                <div key={item.id} className="flex items-center justify-between p-2 bg-red-50 rounded border">
                                  <span className="text-sm text-gray-600">{item.name || `Gider ${index + 1}`}</span>
                                  <span className="font-semibold text-red-600">-{item.amount.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺</span>
                                </div>
                              ))}
                              <div className="flex items-center justify-between p-2 bg-red-100 rounded border-2 border-red-300">
                                <span className="text-sm font-medium text-gray-800">Toplam Servis Gideri</span>
                                <span className="font-bold text-red-700">-{getTotalAmount(serviceData.expenses).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Kasa Bölümü */}
                        <div className="border-2 border-green-200 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-4">
                            <h4 className="text-lg font-semibold text-green-900">Kasa</h4>
                          </div>
                          
                          {/* Kasa Gelen */}
                          <div className="mb-4">
                            <h5 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                              <ArrowUpRight className="w-4 h-4 mr-1 text-green-600" />
                              Kasa Gelen
                            </h5>
                            <div className="space-y-2">
                              <div className="flex items-center justify-between p-2 bg-green-50 rounded border">
                                <span className="text-sm text-gray-600">Müşteri Ödemeleri</span>
                                <span className="font-semibold text-green-600">{(dashboardData.dailyCashFlow.cashPaymentsIncome || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺</span>
                              </div>
                              <div className="flex items-center justify-between p-2 bg-green-50 rounded border">
                                <span className="text-sm text-gray-600">Satış Geliri</span>
                                <span className="font-semibold text-green-600">{(dashboardData.dailyCashFlow.cashSalesIncome || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺</span>
                              </div>
                              <div className="flex items-center justify-between p-2 bg-green-100 rounded border-2 border-green-300">
                                <span className="text-sm font-medium text-gray-800">Toplam Kasa Gelen</span>
                                <span className="font-bold text-green-700">{(dashboardData.dailyCashFlow.cashIncome || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺</span>
                              </div>
                            </div>
                          </div>

                          {/* Kasa Giden (yalnızca kasa giderleri) */}
                          <div>
                            <h5 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                              <ArrowDownRight className="w-4 h-4 mr-1 text-red-600" />
                              Kasa Giden
                            </h5>
                            <div className="space-y-2">
                              <div className="flex items-center justify-between p-2 bg-red-50 rounded border">
                                <span className="text-sm text-gray-600">Kasa Gideri</span>
                                <span className="font-semibold text-red-600">-{(dashboardData.dailyCashFlow.cashExpenses || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺</span>
                              </div>
                              <div className="flex items-center justify-between p-2 bg-red-100 rounded border-2 border-red-300">
                                <span className="text-sm font-medium text-gray-800">Toplam Kasa Giden</span>
                                <span className="font-bold text-red-700">-{(dashboardData.dailyCashFlow.cashExpenses || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Özet Bölümü */}
                      <div className="mt-6 p-4 bg-gray-50 rounded-lg border-2 border-gray-300">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="text-center">
                            <div className="text-2xl font-bold text-green-600">
                              {dashboardData.dailyCashFlow.income.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                            </div>
                            <div className="text-sm text-gray-600">Toplam Gelir</div>
                          </div>
                          <div className="text-center">
                            <div className="text-2xl font-bold text-red-600">
                              {dashboardData.dailyCashFlow.expenses.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                            </div>
                            <div className="text-sm text-gray-600">Toplam Gider</div>
                          </div>
                          <div className="text-center">
                            <div className={`text-2xl font-bold ${dashboardData.dailyCashFlow.netFlow >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                              {dashboardData.dailyCashFlow.netFlow.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                            </div>
                            <div className="text-sm text-gray-600">Net Akış</div>
                          </div>
                        </div>
                        
                        {/* Detaylı Gelir/Gider Dağılımı - kaldırıldı */}
                      </div>
                    </div>
          </div>
        );
      
      case 'reception':
        return (
          <div className="space-y-6">
            {/* Müşteri Temsilcisi Dashboard - Sadece müşteri istatistikleri */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-blue-900 mb-4">Müşteri Yönetimi</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <StatCard
                  title="Toplam Müşteri"
                  value={stats.customers.total}
                  icon={Users}
                  color="blue"
                />
                <StatCard
                  title="Bu Ay Yeni"
                  value={stats.customers.newThisMonth}
                  icon={TrendingUp}
                  color="green"
                />
                <StatCard
                  title="Aktif Müşteri"
                  value={stats.customers.active}
                  icon={Users}
                  color="purple"
                  onClick={handleActiveCustomersClick}
                  clickable={true}
                />
              </div>
            </div>
            
          </div>
        );
      
      case 'warehouse':
        return (
          <div className="space-y-6">
            {/* Depo Sorumlusu Dashboard - Sadece ürün istatistikleri */}
            <div className="bg-green-50 border border-green-200 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-green-900 mb-4">Stok Yönetimi</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <StatCard
                  title="Toplam Ürün"
                  value={stats.products.total}
                  icon={Package}
                  color="purple"
                />
                <StatCard
                  title="Az Stoklu Ürün"
                  value={stats.products.lowStock}
                  icon={ShoppingBag}
                  color="orange"
                />
                <StatCard
                  title="Tükenen Ürün"
                  value={stats.products.outOfStock}
                  icon={Package}
                  color="red"
                />
              </div>
            </div>
            
          </div>
        );
      
      default:
        return (
          <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Rol Tanımlanmamış</h3>
              <p className="text-gray-500">Kullanıcı rolünüz tanımlanmamış. Lütfen ayarlar sayfasından rolünüzü seçin.</p>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Başlık ve Tarih Kontrolü */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          {/* Sol taraf - Başlık */}
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-sm text-gray-600 mt-1">
              {userRole === 'admin' ? 'Sistem Yönetimi' : userRole === 'reception' ? 'Müşteri Temsilcisi' : 'Depo Sorumlusu'}
            </p>
          </div>
          
          {/* Sağ taraf - Tarih Kontrolleri */}
          <div className="flex flex-col sm:flex-row items-center gap-4">
            {/* Tarih Filtreleri */}
            <div className="flex bg-gray-100 rounded-lg p-1">
              {[
                { key: 'today', label: 'Bugün' },
                { key: 'week', label: 'Hafta' },
                { key: 'month', label: 'Ay' },
                { key: 'custom', label: 'Özel' }
              ].map((filter) => (
                <button
                  key={filter.key}
                  onClick={() => handleDateFilterChange(filter.key)}
                  className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                    dateFilter === filter.key
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
            
            {/* Tarih Navigasyon Kontrolleri */}
            {dateFilter !== 'custom' && (
              <div className="flex items-center bg-white border border-gray-300 rounded-lg">
                <button
                  onClick={() => handleDateChange(-1)}
                  className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-l-lg transition-colors"
                  title="Önceki tarih (Sol ok tuşu)"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                
                <div className="px-4 py-2 text-center border-l border-r border-gray-300 min-w-[200px]">
                  <div className="text-sm font-semibold text-gray-900">
                    {getDateRangeText()}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    Ok tuşları ile değiştirin
                  </div>
                </div>
                
                <button
                  onClick={() => handleDateChange(1)}
                  className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-r-lg transition-colors"
                  title="Sonraki tarih (Sağ ok tuşu)"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
            
            {/* Özel Tarih Seçicileri */}
            {dateFilter === 'custom' && (
              <div className="flex items-center space-x-2">
                <div className="flex items-center space-x-1">
                  <label className="text-xs font-medium text-gray-700">Başlangıç:</label>
                  <DatePicker
                    selected={startDate}
                    onChange={handleStartDateChange}
                    maxDate={endDate}
                    dateFormat="dd/MM/yyyy"
                    locale={tr}
                    className="px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    showMonthDropdown
                    showYearDropdown
                    dropdownMode="select"
                  />
                </div>
                <div className="flex items-center space-x-1">
                  <label className="text-xs font-medium text-gray-700">Bitiş:</label>
                  <DatePicker
                    selected={endDate}
                    onChange={handleEndDateChange}
                    minDate={startDate}
                    dateFormat="dd/MM/yyyy"
                    locale={tr}
                    className="px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    showMonthDropdown
                    showYearDropdown
                    dropdownMode="select"
                  />
                </div>
              </div>
            )}
            
            {/* Refresh Button - Sadece admin için */}
            {userRole === 'admin' && (
              <button
                onClick={handleRefresh}
                className="flex items-center px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Yenile
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Rol bazlı dashboard içeriği */}
      {getDashboardContent()}


      {/* Active Customers Modal */}
      {showActiveCustomersModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-900">
                  Son 30 Gün İçinde İşlem Yapılan Müşteriler
                </h2>
                <button
                  onClick={() => setShowActiveCustomersModal(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
            
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
              {loadingActiveCustomers ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <span className="ml-2 text-gray-600">Yükleniyor...</span>
                </div>
              ) : activeCustomers.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Users className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>Son 30 gün içinde işlem yapılan müşteri bulunmuyor</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {activeCustomers.map((customer) => (
                    <div key={customer.id} className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-900">{customer.name}</h3>
                          <div className="flex items-center space-x-4 mt-2 text-sm text-gray-600">
                            {customer.phone && (
                              <div className="flex items-center">
                                <Phone className="h-4 w-4 mr-1" />
                                <span>{customer.phone}</span>
                              </div>
                            )}
                            {customer.email && (
                              <div className="flex items-center">
                                <Mail className="h-4 w-4 mr-1" />
                                <span>{customer.email}</span>
                              </div>
                            )}
                            <div className="flex items-center">
                              <Calendar className="h-4 w-4 mr-1" />
                              <span>
                                Son işlem: {new Date(customer.lastOperationDate).toLocaleDateString('tr-TR')}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-gray-500">Bakiye</div>
                          <div className={`text-lg font-semibold ${customer.balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {customer.balance?.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' }) || '0,00 ₺'}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Nakit Akışı Detay Modal */}
      {showCashFlowModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-900 flex items-center">
                  {dateFilter === 'today' ? 'Günlük Nakit Akışı Detayları' : dateFilter === 'week' ? 'Haftalık Nakit Akışı Detayları' : dateFilter === 'month' ? 'Aylık Nakit Akışı Detayları' : 'Özel Dönem Nakit Akışı Detayları'}
                </h2>
                <button
                  onClick={() => setShowCashFlowModal(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
            
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Gelirler */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                    <ArrowUpRight className="w-5 h-5 mr-2 text-green-600" />
                    Gelirler
                  </h3>
                  <div className="space-y-3">
                    {dashboardData.dailyCashFlow.transactions.filter(t => t.amount > 0).map((transaction, index) => (
                      <div key={index} className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900">{transaction.customerName || transaction.productName}</p>
                          <p className="text-sm text-gray-600">{transaction.transactionType || 'Satış'}</p>
                        </div>
                        <span className="text-lg font-bold text-green-600">
                          +{transaction.amount.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                        </span>
                      </div>
                    ))}
                    {dashboardData.dailyCashFlow.transactions.filter(t => t.amount > 0).length === 0 && (
                      <div className="text-center py-8 text-gray-500">
                        <TrendingUp className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                        <p>Henüz gelir işlemi bulunmuyor</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Giderler */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                    <ArrowDownRight className="w-5 h-5 mr-2 text-red-600" />
                    Giderler
                  </h3>
                  <div className="space-y-3">
                    {dashboardData.dailyCashFlow.transactions.filter(t => t.amount < 0).map((transaction, index) => (
                      <div key={index} className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900">{transaction.customerName || transaction.productName}</p>
                          <p className="text-sm text-gray-600">{transaction.transactionType || 'Gider'}</p>
                        </div>
                        <span className="text-lg font-bold text-red-600">
                          {transaction.amount.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                        </span>
                      </div>
                    ))}
                    {dashboardData.dailyCashFlow.transactions.filter(t => t.amount < 0).length === 0 && (
                      <div className="text-center py-8 text-gray-500">
                        <Minus className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                        <p>Henüz gider işlemi bulunmuyor</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Kar Analizi Detay Modal */}
      {showProfitModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-900 flex items-center">
                  <BarChart3 className="w-6 h-6 mr-2 text-blue-600" />
                  Kar Analizi Detayları
                </h2>
                <button
                  onClick={() => setShowProfitModal(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
            
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Genel Kar Bilgileri */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900">Genel Kar Bilgileri</h3>
                  <div className="space-y-3">
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <div className="text-center">
                        <div className="text-3xl font-bold text-blue-600">
                          {dashboardData.productProfits.totalProfit.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                        </div>
                        <div className="text-sm text-gray-600">Toplam Kar</div>
                      </div>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">
                          {dashboardData.productProfits.totalProfit > 0 && dashboardData.productProfits.profitMargin > 0 ? `%${dashboardData.productProfits.profitMargin.toFixed(1)}` : '0%'}
                        </div>
                        <div className="text-sm text-gray-600">Kar Marjı</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* En Karlı Ürünler */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900">En Karlı Ürünler</h3>
                  <div className="space-y-3">
                    {dashboardData.productProfits.topProducts.map((product, index) => (
                      <div key={product.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">{product.name}</p>
                          <p className="text-sm text-gray-600">
                            {product.brand} - Stok: {product.stock}
                          </p>
                          <p className="text-xs text-gray-500">
                            Kar Marjı: {product.profit > 0 && product.profitMargin > 0 ? `%${product.profitMargin.toFixed(1)}` : '0%'}
                          </p>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-bold text-green-600">
                            {product.profit.toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺
                          </div>
                          <div className="text-sm text-gray-600">
                            {(
                              (typeof product.unitPrice === 'number' && !isNaN(product.unitPrice))
                                ? product.unitPrice
                                : (typeof product.price === 'number' && !isNaN(product.price))
                                  ? product.price
                                  : 0
                            ).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                          </div>
                        </div>
                      </div>
                    ))}
                    {dashboardData.productProfits.topProducts.length === 0 && (
                      <div className="text-center py-8 text-gray-500">
                        <Package className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                        <p>Henüz kar analizi yapılabilecek ürün bulunmuyor</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Unified Gider Yönetimi Modal */}
      {showExpenseListModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-900 flex items-center">
                  <ArrowDownRight className="w-6 h-6 mr-2 text-red-600" />
                  Gider Yönetimi
                </h2>
                <button
                  onClick={() => setShowExpenseListModal(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-red-900 flex items-center">
                    <ArrowDownRight className="w-5 h-5 mr-2 text-red-600" />
                    Kasa Giderleri
                  </h3>
                  <button
                    onClick={() => addCashExpense()}
                    disabled={loadingExpense}
                    className="flex items-center px-3 py-1 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    {loadingExpense ? 'Ekleniyor...' : 'Ekle'}
                  </button>
                </div>
                
                <div className="space-y-3">
                  {cashExpenses.length === 0 ? (
                    <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-lg">
                      <ArrowDownRight className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                      <p className="text-sm">Henüz kasa gideri bulunmuyor</p>
                    </div>
                  ) : (
                    cashExpenses.map((expense, index) => (
                      <div key={expense.id} className="bg-white rounded-lg border-2 border-red-200 shadow-sm hover:shadow-md transition-shadow">
                        <div className="p-4">
                          <div className="flex items-center space-x-4">
                            <div className="flex-1">
                              <label className="block text-xs font-medium text-gray-700 mb-1">
                                Gider Açıklaması
                              </label>
                              <input
                                type="text"
                                value={expense.description || ''}
                                onChange={(e) => {
                                  const value = e.target.value.trim();
                                  if (value.length <= 100) {
                                    handleCashExpenseUpdate(expense.id, 'description', value);
                                  }
                                }}
                                className="w-full px-3 py-2 text-sm border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors"
                                placeholder={`Gider ${index + 1}`}
                                maxLength={100}
                              />
                            </div>
                            <div className="w-32">
                              <label className="block text-xs font-medium text-gray-700 mb-1">
                                Tutar (₺)
                              </label>
                              <input
                                type="number"
                                step="0.01"
                                min="0"
                                value={expense.amount || ''}
                                onChange={(e) => {
                                  const value = e.target.value;
                                  if (value === '' || (!isNaN(value) && parseFloat(value) >= 0)) {
                                    handleCashExpenseUpdate(expense.id, 'amount', value);
                                  }
                                }}
                                className="w-full px-3 py-2 text-sm font-semibold text-right border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors"
                                placeholder="0.00"
                              />
                            </div>
                            <button
                              onClick={() => handleDeleteCashExpense(expense.id)}
                              className="flex items-center px-3 py-2 text-red-600 hover:bg-red-50 hover:text-red-700 rounded-lg transition-colors border border-red-200 hover:border-red-300"
                              title="Bu gideri sil"
                            >
                              <X className="w-4 h-4 mr-1" />
                              <span className="text-sm font-medium">Sil</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
                
                <div className="p-3 bg-red-50 rounded-lg border-2 border-red-200">
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-gray-800">Toplam Gider</span>
                    <span className="text-lg font-bold text-red-700">
                      {cashExpenses.reduce((total, expense) => total + (parseFloat(expense.amount) || 0), 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}


      {/* Servis Verisi Düzenleme Modal */}
      {showServiceDataModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-900 flex items-center">
                  <Activity className="w-6 h-6 mr-2 text-blue-600" />
                  Servis Verisi Düzenle
                </h2>
                <button
                  onClick={() => setShowServiceDataModal(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Gelir Bölümü */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-green-900 flex items-center">
                      <ArrowUpRight className="w-5 h-5 mr-2 text-green-600" />
                      Gelirler
                    </h3>
                    <button
                      onClick={() => addServiceItem('income')}
                      disabled={loadingService}
                      className="flex items-center px-3 py-1 bg-green-600 text-white rounded-md hover:bg-green-700 text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      {loadingService ? 'Ekleniyor...' : 'Ekle'}
                    </button>
                  </div>
                  
                  <div className="space-y-3">
                    {serviceData.income.map((item, index) => (
                      <div key={item.id} className="bg-white rounded-lg border-2 border-green-200 shadow-sm hover:shadow-md transition-shadow">
                        <div className="p-4">
                          <div className="flex items-center space-x-4">
                            <div className="flex-1">
                              <label className="block text-xs font-medium text-gray-700 mb-1">
                                Gelir Açıklaması
                              </label>
                              <input
                                type="text"
                                value={item.name || ''}
                                onChange={(e) => {
                                  const value = e.target.value.trim();
                                  if (value.length <= 100) {
                                    handleServiceDataUpdate('income', item.id, 'name', value);
                                  }
                                }}
                                className="w-full px-3 py-2 text-sm border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                                placeholder={`Gelir ${index + 1}`}
                                maxLength={100}
                              />
                            </div>
                            <div className="w-32">
                              <label className="block text-xs font-medium text-gray-700 mb-1">
                                Tutar (₺)
                              </label>
                              <input
                                type="number"
                                step="0.01"
                                min="0"
                                value={item.amount || ''}
                                onChange={(e) => {
                                  const value = e.target.value;
                                  if (value === '' || (!isNaN(value) && parseFloat(value) >= 0)) {
                                    handleServiceDataUpdate('income', item.id, 'amount', value);
                                  }
                                }}
                                className="w-full px-3 py-2 text-sm font-semibold text-right border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                                placeholder="0.00"
                              />
                            </div>
                            <button
                              onClick={() => removeServiceItem('income', item.id)}
                              className="flex items-center px-3 py-2 text-red-600 hover:bg-red-50 hover:text-red-700 rounded-lg transition-colors border border-red-200 hover:border-red-300"
                              title="Bu geliri sil"
                            >
                              <X className="w-4 h-4 mr-1" />
                              <span className="text-sm font-medium">Sil</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <div className="p-3 bg-green-50 rounded-lg border-2 border-green-200">
                    <div className="flex justify-between items-center">
                      <span className="font-medium text-gray-800">Toplam Gelir</span>
                      <span className="text-lg font-bold text-green-700">
                        {getTotalAmount(serviceData.income).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                      </span>
                    </div>
                  </div>
                </div>

                {/* Gider Bölümü */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-red-900 flex items-center">
                      <ArrowDownRight className="w-5 h-5 mr-2 text-red-600" />
                      Giderler
                    </h3>
                    <button
                      onClick={() => addServiceItem('expenses')}
                      disabled={loadingService}
                      className="flex items-center px-3 py-1 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      {loadingService ? 'Ekleniyor...' : 'Ekle'}
                    </button>
                  </div>
                  
                  <div className="space-y-3">
                    {serviceData.expenses.map((item, index) => (
                      <div key={item.id} className="bg-white rounded-lg border-2 border-red-200 shadow-sm hover:shadow-md transition-shadow">
                        <div className="p-4">
                          <div className="flex items-center space-x-4">
                            <div className="flex-1">
                              <label className="block text-xs font-medium text-gray-700 mb-1">
                                Gider Açıklaması
                              </label>
                              <input
                                type="text"
                                value={item.name || ''}
                                onChange={(e) => {
                                  const value = e.target.value.trim();
                                  if (value.length <= 100) {
                                    handleServiceDataUpdate('expenses', item.id, 'name', value);
                                  }
                                }}
                                className="w-full px-3 py-2 text-sm border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors"
                                placeholder={`Gider ${index + 1}`}
                                maxLength={100}
                              />
                            </div>
                            <div className="w-32">
                              <label className="block text-xs font-medium text-gray-700 mb-1">
                                Tutar (₺)
                              </label>
                              <input
                                type="number"
                                step="0.01"
                                min="0"
                                value={item.amount || ''}
                                onChange={(e) => {
                                  const value = e.target.value;
                                  if (value === '' || (!isNaN(value) && parseFloat(value) >= 0)) {
                                    handleServiceDataUpdate('expenses', item.id, 'amount', value);
                                  }
                                }}
                                className="w-full px-3 py-2 text-sm font-semibold text-right border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors"
                                placeholder="0.00"
                              />
                            </div>
                            <button
                              onClick={() => removeServiceItem('expenses', item.id)}
                              className="flex items-center px-3 py-2 text-red-600 hover:bg-red-50 hover:text-red-700 rounded-lg transition-colors border border-red-200 hover:border-red-300"
                              title="Bu gideri sil"
                            >
                              <X className="w-4 h-4 mr-1" />
                              <span className="text-sm font-medium">Sil</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <div className="p-3 bg-red-50 rounded-lg border-2 border-red-200">
                    <div className="flex justify-between items-center">
                      <span className="font-medium text-gray-800">Toplam Gider</span>
                      <span className="text-lg font-bold text-red-700">
                        {getTotalAmount(serviceData.expenses).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Net Akış Özeti */}
              <div className="mt-6 p-4 bg-gray-50 rounded-lg border-2 border-gray-300">
                <div className="text-center">
                  <div className={`text-3xl font-bold ${(getTotalAmount(serviceData.income) - getTotalAmount(serviceData.expenses)) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {(getTotalAmount(serviceData.income) - getTotalAmount(serviceData.expenses)).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                  </div>
                  <div className="text-sm text-gray-600">Servis Net Akışı</div>
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-6">
                <button
                  onClick={() => setShowServiceDataModal(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                >
                  Kapat
                </button>
                <button
                  onClick={async () => {
                    try {
                      await fetchAdminDashboardData();
                      showSuccess('Servis verileri güncellendi');
                      setShowServiceDataModal(false);
                    } catch (error) {
                      showError('Veriler güncellenirken hata oluştu');
                    }
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  Kaydet
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;