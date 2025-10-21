// Dashboard component - Updated to remove expense categories
import React, { useState, useEffect, useCallback } from 'react';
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
import PageToolbar from '../components/PageToolbar';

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

    const [serviceFormDraft, setServiceFormDraft] = useState({ income: [], expenses: [] });
    const [serviceFormRemoved, setServiceFormRemoved] = useState({ income: [], expenses: [] });
    const [serviceFormDirty, setServiceFormDirty] = useState(false);
    const [savingServiceForm, setSavingServiceForm] = useState(false);

    const [cashExpenseDraft, setCashExpenseDraft] = useState([]);
    const [cashExpenseRemoved, setCashExpenseRemoved] = useState([]);
    const [cashExpenseDirty, setCashExpenseDirty] = useState(false);
    const [savingCashExpenses, setSavingCashExpenses] = useState(false);
    const [cashExpenseModalLoading, setCashExpenseModalLoading] = useState(false);

    const [loading, setLoading] = useState(true);
    const [showActiveCustomersModal, setShowActiveCustomersModal] = useState(false);
    const [activeCustomers, setActiveCustomers] = useState([]);
    const [loadingActiveCustomers, setLoadingActiveCustomers] = useState(false);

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

            const ceResp = await dashboardAPI.getCashExpenses({
                date: selectedDate.toISOString().split('T')[0]
            });
            setCashExpenses(ceResp.data || []);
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

    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    // Auto-refresh for admin dashboard
    useEffect(() => {
        if (userRole === 'admin') {
            const interval = setInterval(() => {
                fetchAdminDashboardData_();
            }, 300000); // 5 minutes

            return () => clearInterval(interval);
        }
    }, [userRole, fetchAdminDashboardData_]);

    useEffect(() => {
        if (showServiceDataModal) {
            setServiceFormDraft({
                income: serviceData.income.map(item => ({ ...item, isNew: false })),
                expenses: serviceData.expenses.map(item => ({ ...item, isNew: false }))
            });
            setServiceFormRemoved({ income: [], expenses: [] });
            setServiceFormDirty(false);
        }
    }, [showServiceDataModal, serviceData]);

    useEffect(() => {
        if (showExpenseListModal) {
            setCashExpenseDraft(
                cashExpenses.map(expense => ({
                    ...expense,
                    amount: expense.amount,
                    isNew: false
                }))
            );
            setCashExpenseRemoved([]);
            setCashExpenseDirty(false);
        }
    }, [showExpenseListModal, cashExpenses]);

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
            } catch { }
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

    // Servis verilerini düzenleme fonksiyonları
    const parseDraftAmount = (value) => {
        if (typeof value === 'number') return value;
        if (value === null || value === undefined || value === '') return 0;
        const normalized = String(value).replace(',', '.');
        const parsed = parseFloat(normalized);
        return Number.isFinite(parsed) ? parsed : 0;
    };

    const addServiceDraftItem = (type) => {
        setServiceFormDraft(prev => ({
            ...prev,
            [type]: [
                ...prev[type],
                {
                    id: `temp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
                    name: '',
                    amount: '',
                    description: '',
                    isNew: true
                }
            ]
        }));
        setServiceFormDirty(true);
    };

    const handleServiceDraftChange = (type, id, field, value) => {
        setServiceFormDraft(prev => ({
            ...prev,
            [type]: prev[type].map(item =>
                item.id === id ? { ...item, [field]: field === 'amount' ? value : value } : item
            )
        }));
        setServiceFormDirty(true);
    };

    const removeServiceDraftItem = (type, id) => {
        setServiceFormDraft(prev => ({
            ...prev,
            [type]: prev[type].filter(item => item.id !== id)
        }));

        if (serviceData[type].some(item => item.id === id)) {
            setServiceFormRemoved(prev => ({
                ...prev,
                [type]: prev[type].includes(id) ? prev[type] : [...prev[type], id]
            }));
        }

        setServiceFormDirty(true);
    };

    const validateServiceDraft = () => {
        for (const type of ['income', 'expenses']) {
            for (const item of serviceFormDraft[type]) {
                const name = (item.name || '').trim();
                const amount = parseDraftAmount(item.amount);

                if (!name) {
                    return {
                        valid: false,
                        message: `${type === 'income' ? 'Gelir' : 'Gider'} kayıtlarında boş açıklama bulunuyor.`
                    };
                }

                if (!Number.isFinite(amount) || amount <= 0) {
                    return {
                        valid: false,
                        message: `${type === 'income' ? 'Gelir' : 'Gider'} kayıtlarında geçersiz tutar var.`
                    };
                }
            }
        }
        return { valid: true };
    };

    const handleSaveServiceData = async () => {
        if (savingServiceForm) return;

        const validation = validateServiceDraft();
        if (!validation.valid) {
            showError(validation.message);
            return;
        }

        if (
            !serviceFormDirty &&
            serviceFormRemoved.income.length === 0 &&
            serviceFormRemoved.expenses.length === 0
        ) {
            setShowServiceDataModal(false);
            return;
        }

        setSavingServiceForm(true);

        try {
            const operations = [];
            const targetDate = selectedDate.toISOString().split('T')[0];

            const originalMaps = {
                income: new Map(serviceData.income.map(item => [item.id, item])),
                expenses: new Map(serviceData.expenses.map(item => [item.id, item]))
            };

            const buildPayload = (item, type) => ({
                date: targetDate,
                type: type === 'income' ? 'income' : 'expense',
                name: (item.name || '').trim(),
                amount: parseDraftAmount(item.amount),
                description: item.description || ''
            });

            for (const type of ['income', 'expenses']) {
                for (const removedId of serviceFormRemoved[type]) {
                    operations.push(dashboardAPI.deleteServiceTransaction(removedId));
                }

                for (const item of serviceFormDraft[type]) {
                    const payload = buildPayload(item, type);
                    const original = originalMaps[type].get(item.id);

                    if (item.isNew || !original) {
                        operations.push(dashboardAPI.addServiceTransaction(payload));
                    } else {
                        const originalAmount = parseDraftAmount(original.amount);
                        const hasChanged =
                            original.name !== payload.name ||
                            originalAmount !== payload.amount;

                        if (hasChanged) {
                            operations.push(dashboardAPI.updateServiceTransaction(item.id, payload));
                        }
                    }
                }
            }

            if (operations.length === 0) {
                setShowServiceDataModal(false);
                return;
            }

            await Promise.all(operations);
            await fetchAdminDashboardData_();

            setShowServiceDataModal(false);
            showSuccess('Servis verileri kaydedildi');
        } catch (error) {
            console.error('Service data save error:', error);
            showError('Servis verileri kaydedilirken hata oluştu: ' + (error.message || 'Bilinmeyen hata'));
        } finally {
            setSavingServiceForm(false);
        }
    };

    // Toplam hesaplama fonksiyonları
    const getTotalAmount = (items) => {
        return items.reduce((sum, item) => {
            const normalized = typeof item.amount === 'string' ? item.amount.replace(',', '.') : item.amount;
            const value = parseFloat(normalized);
            return sum + (Number.isFinite(value) ? value : 0);
        }, 0);
    };


    // Cash expenses functions
    const fetchCashExpenses = async () => {
        try {
            const response = await dashboardAPI.getCashExpenses({
                date: selectedDate.toISOString().split('T')[0]
            });
            const list = response.data || [];
            setCashExpenses(list);
            return list;
        } catch (error) {
            console.error('Error fetching cash expenses:', error);
            showError('Kasa giderleri yüklenemedi');
            return [];
        }
    };

    const addCashExpenseDraft = () => {
        setCashExpenseDraft(prev => ([
            ...prev,
            {
                id: `temp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
                description: '',
                amount: '',
                notes: '',
                isNew: true
            }
        ]));
        setCashExpenseDirty(true);
    };

    const handleCashExpenseDraftChange = (expenseId, field, value) => {
        setCashExpenseDraft(prev => prev.map(expense =>
            expense.id === expenseId ? { ...expense, [field]: field === 'amount' ? value : value } : expense
        ));
        setCashExpenseDirty(true);
    };

    const removeCashExpenseDraft = (expenseId) => {
        setCashExpenseDraft(prev => prev.filter(expense => expense.id !== expenseId));

        if (cashExpenses.some(expense => expense.id === expenseId)) {
            setCashExpenseRemoved(prev => prev.includes(expenseId) ? prev : [...prev, expenseId]);
        }

        setCashExpenseDirty(true);
    };

    const validateCashExpenseDraft = () => {
        for (const expense of cashExpenseDraft) {
            const description = (expense.description || '').trim();
            const amount = parseDraftAmount(expense.amount);

            if (!description) {
                return { valid: false, message: 'Kasa gideri açıklamaları boş bırakılamaz.' };
            }

            if (!Number.isFinite(amount) || amount <= 0) {
                return { valid: false, message: 'Kasa giderleri için geçerli bir tutar girin.' };
            }
        }

        return { valid: true };
    };

    const handleSaveCashExpenses = async () => {
        if (savingCashExpenses) return;

        const validation = validateCashExpenseDraft();
        if (!validation.valid) {
            showError(validation.message);
            return;
        }

        if (!cashExpenseDirty && cashExpenseRemoved.length === 0) {
            setShowExpenseListModal(false);
            return;
        }

        setSavingCashExpenses(true);

        try {
            const targetDate = selectedDate.toISOString().split('T')[0];
            const originalMap = new Map(cashExpenses.map(expense => [expense.id, expense]));
            const operations = [];

            cashExpenseRemoved.forEach(expenseId => {
                operations.push(dashboardAPI.deleteCashExpense(expenseId));
            });

            const buildPayload = (expense) => ({
                description: (expense.description || '').trim(),
                amount: parseDraftAmount(expense.amount),
                date: targetDate,
                notes: expense.notes || ''
            });

            cashExpenseDraft.forEach(expense => {
                const payload = buildPayload(expense);
                const original = originalMap.get(expense.id);

                if (expense.isNew || !original) {
                    operations.push(dashboardAPI.addCashExpense(payload));
                } else {
                    const originalAmount = parseDraftAmount(original.amount);
                    const hasChanged =
                        original.description !== payload.description ||
                        originalAmount !== payload.amount;

                    if (hasChanged) {
                        operations.push(dashboardAPI.updateCashExpense(expense.id, payload));
                    }
                }
            });

            if (operations.length === 0) {
                setShowExpenseListModal(false);
                return;
            }

            await Promise.all(operations);
            await fetchCashExpenses();
            await fetchAdminDashboardData_();

            setShowExpenseListModal(false);
            showSuccess('Kasa giderleri kaydedildi');
        } catch (error) {
            console.error('Cash expenses save error:', error);
            showError('Kasa giderleri kaydedilirken hata oluştu: ' + (error.message || 'Bilinmeyen hata'));
        } finally {
            setSavingCashExpenses(false);
            setCashExpenseRemoved([]);
            setCashExpenseDirty(false);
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
                                        onClick={async () => {
                                            setCashExpenseModalLoading(true);
                                            setShowExpenseListModal(true);
                                            try {
                                                await fetchCashExpenses();
                                            } finally {
                                                setCashExpenseModalLoading(false);
                                            }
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
                                            {dateFilter === 'today' && cashExpenses.length > 0 ? (
                                                <>
                                                    <div className="space-y-2 max-h-48 overflow-y-auto">
                                                        {cashExpenses.map((item, index) => (
                                                            <div key={item.id || index} className="flex items-center justify-between p-2 bg-red-50 rounded border">
                                                                <span className="text-sm text-gray-600 truncate">
                                                                    {item.description || `Gider ${index + 1}`}
                                                                </span>
                                                                <span className="font-semibold text-red-600">
                                                                    -{Number(item.amount).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                                                                </span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                    <div className="flex items-center justify-between p-2 bg-red-100 rounded border-2 border-red-300">
                                                        <span className="text-sm font-medium text-gray-800">Toplam Kasa Giden</span>
                                                        <span className="font-bold text-red-700">-{(dashboardData.dailyCashFlow.cashExpenses || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺</span>
                                                    </div>
                                                </>
                                            ) : (
                                                <div className="flex items-center justify-between p-2 bg-red-100 rounded border-2 border-red-300">
                                                    <span className="text-sm font-medium text-gray-800">Toplam Kasa Giden</span>
                                                    <span className="font-bold text-red-700">-{(dashboardData.dailyCashFlow.cashExpenses || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺</span>
                                                </div>
                                            )}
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
            <PageToolbar
                right={
                    <div className="flex flex-col gap-2 xl:flex-row xl:items-center xl:gap-4">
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
                                    className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${dateFilter === filter.key
                                            ? 'bg-white text-blue-600 shadow-sm'
                                            : 'text-gray-600 hover:text-gray-900'
                                        }`}
                                >
                                    {filter.label}
                                </button>
                            ))}
                        </div>

                        {dateFilter !== 'custom' && (
                            <div className="flex items-center bg-white border border-gray-300 rounded-lg">
                                <button
                                    onClick={() => handleDateChange(-1)}
                                    className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-l-lg transition-colors"
                                    title="Önceki tarih"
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
                                    title="Sonraki tarih"
                                >
                                    <ChevronRight className="w-5 h-5" />
                                </button>
                            </div>
                        )}

                        {dateFilter === 'custom' && (
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-medium text-gray-700">Başlangıç</span>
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
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-medium text-gray-700">Bitiş</span>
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

                        {userRole === 'admin' && (
                            <button
                                onClick={handleRefresh}
                                className="flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <RefreshCw className="w-4 h-4" />
                                Yenile
                            </button>
                        )}
                    </div>
                }
            >
                <div></div>
            </PageToolbar>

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
                <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 md:p-8">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
                        <div className="px-8 py-6 border-b border-gray-200 bg-white">
                            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                                <div>
                                    <h2 className="text-2xl font-semibold text-gray-900 flex items-center gap-3">
                                        <ArrowDownRight className="w-7 h-7 text-red-600" />
                                        Kasa Giderleri
                                    </h2>
                                    <p className="text-sm text-gray-500 mt-1">
                                        {getDateRangeText()} dönemine ait kasa giderlerini elle girin ve kaydedin.
                                    </p>
                                </div>
                                <button
                                    onClick={() => setShowExpenseListModal(false)}
                                    className="self-start inline-flex items-center justify-center rounded-full border border-gray-200 bg-white p-2 text-gray-500 hover:text-gray-700 hover:border-gray-300 transition-colors"
                                    aria-label="Kapat"
                                    disabled={savingCashExpenses}
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto bg-gray-50 px-6 py-6">
                            {cashExpenseModalLoading ? (
                                <div className="flex h-full items-center justify-center">
                                    <div className="flex flex-col items-center text-gray-500">
                                        <div className="h-10 w-10 animate-spin rounded-full border-b-2 border-red-500"></div>
                                        <span className="mt-3 text-sm">Kasa giderleri yükleniyor...</span>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    <section className="rounded-2xl border border-red-100 bg-white shadow-sm">
                                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-6 py-5 border-b border-red-100 bg-red-50">
                                            <div className="flex items-center gap-2">
                                                <ArrowDownRight className="w-5 h-5 text-red-600" />
                                                <h3 className="text-lg font-semibold text-red-900">Gider Listesi</h3>
                                            </div>
                                            <button
                                                onClick={addCashExpenseDraft}
                                                disabled={savingCashExpenses}
                                                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                                            >
                                                <Plus className="w-4 h-4" />
                                                Yeni Gider
                                            </button>
                                        </div>
                                        <div className="px-6 py-5 space-y-4">
                                            {cashExpenseDraft.length === 0 ? (
                                                <div className="rounded-xl border border-dashed border-red-200 bg-red-50 py-10 text-center text-sm text-red-700">
                                                    Henüz gider eklenmemiş. İlk kaydı ekleyin.
                                                </div>
                                            ) : (
                                                cashExpenseDraft.map((expense, index) => (
                                                    <div key={expense.id} className="rounded-xl border border-red-100 bg-white shadow-sm transition-shadow hover:shadow-md">
                                                        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_180px_auto] items-start p-5">
                                                            <div className="space-y-2">
                                                                <label className="text-sm font-medium text-gray-700">Gider Açıklaması</label>
                                                                <input
                                                                    type="text"
                                                                    value={expense.description || ''}
                                                                    onChange={(e) => {
                                                                        const value = e.target.value;
                                                                        if (value.length <= 100) {
                                                                            handleCashExpenseDraftChange(expense.id, 'description', value);
                                                                        }
                                                                    }}
                                                                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-base focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500"
                                                                    placeholder={`Gider ${index + 1}`}
                                                                    maxLength={100}
                                                                />
                                                            </div>
                                                            <div className="space-y-2">
                                                                <label className="text-sm font-medium text-gray-700">Tutar (₺)</label>
                                                                <input
                                                                    type="number"
                                                                    step="0.01"
                                                                    min="0"
                                                                    value={expense.amount === 0 ? 0 : expense.amount || ''}
                                                                    onChange={(e) => {
                                                                        const value = e.target.value;
                                                                        if (value === '' || (!isNaN(value) && parseFloat(value) >= 0)) {
                                                                            handleCashExpenseDraftChange(expense.id, 'amount', value);
                                                                        }
                                                                    }}
                                                                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-right text-base font-semibold focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500"
                                                                    placeholder="0.00"
                                                                />
                                                            </div>
                                                            <button
                                                                onClick={() => removeCashExpenseDraft(expense.id)}
                                                                className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 px-4 py-3 text-sm font-medium text-red-600 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                                                                disabled={savingCashExpenses}
                                                                title="Bu gideri sil"
                                                            >
                                                                <X className="w-4 h-4" />
                                                                Sil
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                        <div className="flex items-center justify-between rounded-b-2xl border-t border-red-100 bg-red-50 px-6 py-4">
                                            <span className="text-sm font-medium text-gray-700">Toplam Gider</span>
                                            <span className="text-xl font-semibold text-red-700">
                                                {getTotalAmount(cashExpenseDraft).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                                            </span>
                                        </div>
                                    </section>

                                    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                                        <h4 className="text-sm font-semibold text-gray-900">İpucu</h4>
                                        <p className="mt-2 text-sm text-gray-600">
                                            Giderleri kaydetmeden önce açıklamaların dolu ve tutarların sıfırdan büyük olduğundan emin olun. Değişiklikler yalnızca <span className="font-medium text-gray-800">Kaydet</span> butonuyla uygulanır.
                                        </p>
                                    </section>
                                </div>
                            )}
                        </div>

                        <div className="px-8 py-5 border-t border-gray-200 bg-white">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                <div className="flex flex-wrap gap-6 text-sm text-gray-600">
                                    <span>
                                        <span className="font-medium text-gray-900">Toplam Gider:</span> {getTotalAmount(cashExpenseDraft).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                                    </span>
                                    <span>
                                        <span className="font-medium text-gray-900">Kayıt Sayısı:</span> {cashExpenseDraft.length}
                                    </span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={() => setShowExpenseListModal(false)}
                                        disabled={savingCashExpenses}
                                        className="inline-flex items-center justify-center rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        Kapat
                                    </button>
                                    <button
                                        onClick={handleSaveCashExpenses}
                                        disabled={savingCashExpenses}
                                        className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {savingCashExpenses ? 'Kaydediliyor...' : 'Kaydet'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}


            {/* Servis Verisi Düzenleme Modal */}
            {showServiceDataModal && (
                <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 md:p-8">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
                        <div className="px-8 py-6 border-b border-gray-200 bg-white">
                            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                                <div>
                                    <h2 className="text-2xl font-semibold text-gray-900 flex items-center gap-3">
                                        <Activity className="w-7 h-7 text-blue-600" />
                                        Servis Verisi Düzenle
                                    </h2>
                                    <p className="text-sm text-gray-500 mt-1">
                                        {getDateRangeText()} dönemindeki servis gelir ve giderlerini yönetin.
                                    </p>
                                </div>
                                <button
                                    onClick={() => setShowServiceDataModal(false)}
                                    className="self-start inline-flex items-center justify-center rounded-full border border-gray-200 bg-white p-2 text-gray-500 hover:text-gray-700 hover:border-gray-300 transition-colors"
                                    aria-label="Kapat"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto bg-gray-50 px-6 py-6 lg:px-8">
                            <div className="flex flex-col lg:flex-row gap-8">
                                <div className="flex-1 space-y-8">
                                    <section className="rounded-2xl border border-green-100 bg-white shadow-sm">
                                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-6 py-5 border-b border-green-100 bg-green-50">
                                            <div className="flex items-center gap-2">
                                                <ArrowUpRight className="w-5 h-5 text-green-600" />
                                                <h3 className="text-lg font-semibold text-green-900">Gelirler</h3>
                                            </div>
                                            <button
                                                onClick={() => addServiceDraftItem('income')}
                                                disabled={savingServiceForm}
                                                className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                                            >
                                                <Plus className="w-4 h-4" />
                                                Yeni Gelir
                                            </button>
                                        </div>
                                        <div className="px-6 py-5 space-y-4">
                                            {serviceFormDraft.income.length === 0 ? (
                                                <div className="rounded-xl border border-dashed border-green-200 bg-green-50 py-10 text-center text-sm text-green-700">
                                                    Henüz gelir eklenmemiş. İlk kaydı ekleyin.
                                                </div>
                                            ) : (
                                                serviceFormDraft.income.map((item, index) => (
                                                    <div key={item.id} className="rounded-xl border border-green-100 bg-white shadow-sm transition-shadow hover:shadow-md">
                                                        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_180px_auto] items-start p-5">
                                                            <div className="space-y-2">
                                                                <label className="text-sm font-medium text-gray-700">Gelir Açıklaması</label>
                                                                <input
                                                                    type="text"
                                                                    value={item.name || ''}
                                                                    onChange={(e) => {
                                                                        const value = e.target.value;
                                                                        if (value.length <= 100) {
                                                                            handleServiceDraftChange('income', item.id, 'name', value);
                                                                        }
                                                                    }}
                                                                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-base focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500"
                                                                    placeholder={`Gelir ${index + 1}`}
                                                                    maxLength={100}
                                                                />
                                                            </div>
                                                            <div className="space-y-2">
                                                                <label className="text-sm font-medium text-gray-700">Tutar (₺)</label>
                                                                <input
                                                                    type="number"
                                                                    step="0.01"
                                                                    min="0"
                                                                    value={item.amount === 0 ? 0 : item.amount || ''}
                                                                    onChange={(e) => {
                                                                        const value = e.target.value;
                                                                        if (value === '' || (!isNaN(value) && parseFloat(value) >= 0)) {
                                                                            handleServiceDraftChange('income', item.id, 'amount', value);
                                                                        }
                                                                    }}
                                                                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-right text-base font-semibold focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500"
                                                                    placeholder="0.00"
                                                                />
                                                            </div>
                                                            <button
                                                                onClick={() => removeServiceDraftItem('income', item.id)}
                                                                className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 px-4 py-3 text-sm font-medium text-red-600 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                                                                title="Bu geliri sil"
                                                            >
                                                                <X className="w-4 h-4" />
                                                                Sil
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                        <div className="flex items-center justify-between rounded-b-2xl border-t border-green-100 bg-green-50 px-6 py-4">
                                            <span className="text-sm font-medium text-gray-700">Toplam Gelir</span>
                                            <span className="text-xl font-semibold text-green-700">
                                                {getTotalAmount(serviceFormDraft.income).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                                            </span>
                                        </div>
                                    </section>

                                    <section className="rounded-2xl border border-red-100 bg-white shadow-sm">
                                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-6 py-5 border-b border-red-100 bg-red-50">
                                            <div className="flex items-center gap-2">
                                                <ArrowDownRight className="w-5 h-5 text-red-600" />
                                                <h3 className="text-lg font-semibold text-red-900">Giderler</h3>
                                            </div>
                                            <button
                                                onClick={() => addServiceDraftItem('expenses')}
                                                disabled={savingServiceForm}
                                                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                                            >
                                                <Plus className="w-4 h-4" />
                                                Yeni Gider
                                            </button>
                                        </div>
                                        <div className="px-6 py-5 space-y-4">
                                            {serviceFormDraft.expenses.length === 0 ? (
                                                <div className="rounded-xl border border-dashed border-red-200 bg-red-50 py-10 text-center text-sm text-red-700">
                                                    Henüz gider eklenmemiş. İlk kaydı ekleyin.
                                                </div>
                                            ) : (
                                                serviceFormDraft.expenses.map((item, index) => (
                                                    <div key={item.id} className="rounded-xl border border-red-100 bg-white shadow-sm transition-shadow hover:shadow-md">
                                                        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_180px_auto] items-start p-5">
                                                            <div className="space-y-2">
                                                                <label className="text-sm font-medium text-gray-700">Gider Açıklaması</label>
                                                                <input
                                                                    type="text"
                                                                    value={item.name || ''}
                                                                    onChange={(e) => {
                                                                        const value = e.target.value;
                                                                        if (value.length <= 100) {
                                                                            handleServiceDraftChange('expenses', item.id, 'name', value);
                                                                        }
                                                                    }}
                                                                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-base focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500"
                                                                    placeholder={`Gider ${index + 1}`}
                                                                    maxLength={100}
                                                                />
                                                            </div>
                                                            <div className="space-y-2">
                                                                <label className="text-sm font-medium text-gray-700">Tutar (₺)</label>
                                                                <input
                                                                    type="number"
                                                                    step="0.01"
                                                                    min="0"
                                                                    value={item.amount === 0 ? 0 : item.amount || ''}
                                                                    onChange={(e) => {
                                                                        const value = e.target.value;
                                                                        if (value === '' || (!isNaN(value) && parseFloat(value) >= 0)) {
                                                                            handleServiceDraftChange('expenses', item.id, 'amount', value);
                                                                        }
                                                                    }}
                                                                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-right text-base font-semibold focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500"
                                                                    placeholder="0.00"
                                                                />
                                                            </div>
                                                            <button
                                                                onClick={() => removeServiceDraftItem('expenses', item.id)}
                                                                className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 px-4 py-3 text-sm font-medium text-red-600 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                                                                title="Bu gideri sil"
                                                            >
                                                                <X className="w-4 h-4" />
                                                                Sil
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                        <div className="flex items-center justify-between rounded-b-2xl border-t border-red-100 bg-red-50 px-6 py-4">
                                            <span className="text-sm font-medium text-gray-700">Toplam Gider</span>
                                            <span className="text-xl font-semibold text-red-700">
                                                {getTotalAmount(serviceFormDraft.expenses).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                                            </span>
                                        </div>
                                    </section>
                                </div>

                                <aside className="w-full lg:w-80 space-y-5">
                                    <div className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm space-y-4">
                                        <div>
                                            <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">Seçili Dönem</p>
                                            <p className="text-base font-medium text-gray-900 mt-1">{getDateRangeText()}</p>
                                        </div>
                                        <div className="space-y-3">
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm text-gray-600">Toplam Gelir</span>
                                                <span className="text-lg font-semibold text-green-600">
                                                    {getTotalAmount(serviceFormDraft.income).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm text-gray-600">Toplam Gider</span>
                                                <span className="text-lg font-semibold text-red-600">
                                                    {getTotalAmount(serviceFormDraft.expenses).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm text-gray-600">Net Servis Akışı</span>
                                                <span className={`text-lg font-semibold ${getTotalAmount(serviceFormDraft.income) - getTotalAmount(serviceFormDraft.expenses) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                    {(getTotalAmount(serviceFormDraft.income) - getTotalAmount(serviceFormDraft.expenses)).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                                        <h4 className="text-sm font-semibold text-gray-900">İpucu</h4>
                                        <p className="mt-2 text-sm text-gray-600">
                                            Tüm değişiklikler sadece <span className="font-medium text-gray-800">Kaydet</span> butonuna bastığınızda uygulanır. Boş açıklama ya da geçersiz tutar içeren kayıtlar kaydedilmez.
                                        </p>
                                    </div>
                                </aside>
                            </div>
                        </div>

                        <div className="px-8 py-5 border-t border-gray-200 bg-white">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                <div className="flex flex-wrap gap-6 text-sm text-gray-600">
                                    <span>
                                        <span className="font-medium text-gray-900">Toplam Gelir:</span> {getTotalAmount(serviceFormDraft.income).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                                    </span>
                                    <span>
                                        <span className="font-medium text-gray-900">Toplam Gider:</span> {getTotalAmount(serviceFormDraft.expenses).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                                    </span>
                                    <span>
                                        <span className="font-medium text-gray-900">Net:</span> {(getTotalAmount(serviceFormDraft.income) - getTotalAmount(serviceFormDraft.expenses)).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                                    </span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={() => setShowServiceDataModal(false)}
                                        disabled={savingServiceForm}
                                        className="inline-flex items-center justify-center rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        Kapat
                                    </button>
                                    <button
                                        onClick={handleSaveServiceData}
                                        disabled={savingServiceForm}
                                        className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {savingServiceForm ? 'Kaydediliyor...' : 'Kaydet'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;