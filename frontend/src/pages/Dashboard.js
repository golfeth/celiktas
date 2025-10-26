// Dashboard component - Refactored into smaller components
import React, { useState, useEffect, useCallback } from 'react';
import DatePicker from 'react-datepicker';
import { tr } from 'date-fns/locale';
import 'react-datepicker/dist/react-datepicker.css';
import { Users, Package, ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';
import { dashboardAPI } from '../utils/api';
import serviceDataService from '../services/serviceDataService';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import PageToolbar from '../components/PageToolbar';
import DashboardAdminOverview from '../components/dashboard/DashboardAdminOverview';
import DashboardModals from '../components/dashboard/DashboardModals';
import useDashboardData from '../hooks/useDashboardData';
import useDashboardFilters from '../hooks/useDashboardFilters';

const Dashboard = () => {
    const { userRole } = useAuth();
    const { showSuccess, showError } = useNotification();

    // Use custom hooks for data and filters
    const {
        stats,
        dashboardData,
        serviceData,
        loading,
        fetchDashboardData,
        fetchAdminDashboardData
    } = useDashboardData(userRole, showError);

    const {
        startDate,
        endDate,
        setStartDate,
        setEndDate,
        handlePreviousPeriod,
        handleNextPeriod,
        getDateRangeText
    } = useDashboardFilters(userRole, fetchAdminDashboardData);

    const dateFilter = { startDate, endDate };

    // Modal state'leri
    const [showActiveCustomersModal, setShowActiveCustomersModal] = useState(false);
    const [activeCustomers, setActiveCustomers] = useState([]);
    const [loadingActiveCustomers, setLoadingActiveCustomers] = useState(false);
    const [showExpenseListModal, setShowExpenseListModal] = useState(false);
    const [showCashFlowModal, setShowCashFlowModal] = useState(false);
    const [showProfitModal, setShowProfitModal] = useState(false);
    const [showServiceDataModal, setShowServiceDataModal] = useState(false);
    const [showSoldQuantityModal, setShowSoldQuantityModal] = useState(false);
    const [soldProducts, setSoldProducts] = useState([]);
    const [loadingSoldProducts, setLoadingSoldProducts] = useState(false);
    const [showCarSoldQuantityModal, setShowCarSoldQuantityModal] = useState(false);
    const [carSoldProducts, setCarSoldProducts] = useState([]);
    const [loadingCarSoldProducts, setLoadingCarSoldProducts] = useState(false);

    // Expense tracking state
    const [cashExpenses, setCashExpenses] = useState([]);

    // Service form state
    const [serviceFormDraft, setServiceFormDraft] = useState({ income: [], expenses: [] });
    const [serviceFormRemoved, setServiceFormRemoved] = useState({ income: [], expenses: [] });
    const [serviceFormDirty, setServiceFormDirty] = useState(false);
    const [savingServiceForm, setSavingServiceForm] = useState(false);

    // Cash expense state
    const [cashExpenseDraft, setCashExpenseDraft] = useState([]);
    const [cashExpenseRemoved, setCashExpenseRemoved] = useState([]);
    const [cashExpenseDirty, setCashExpenseDirty] = useState(false);
    const [savingCashExpenses, setSavingCashExpenses] = useState(false);
    const [cashExpenseModalLoading, setCashExpenseModalLoading] = useState(false);

    // Helper functions
    const getTotalAmount = (items) => {
        return items.reduce((sum, item) => sum + parseFloat(item.amount || 0), 0);
    };

    // Fetch cash expenses function
    const fetchCashExpenses = useCallback(async () => {
        try {
            const ceResp = await dashboardAPI.getCashExpenses({
                date: startDate.toISOString().split('T')[0]
            });
            setCashExpenses(ceResp.data || []);
        } catch (error) {
            console.error('Cash expenses fetch error:', error);
        }
    }, [startDate]);

    // Effect to initialize data
    useEffect(() => {
        fetchDashboardData(startDate, endDate);
        // Also fetch cash expenses for admin users
        if (userRole === 'admin') {
            fetchCashExpenses();
        }
    }, [fetchDashboardData, startDate, endDate, userRole, fetchCashExpenses]);

    // Effect to fetch service data when modal opens
    useEffect(() => {
        if (showServiceDataModal && userRole === 'admin') {
            fetchAdminDashboardData(startDate, endDate);
        }
    }, [showServiceDataModal, userRole, startDate, endDate, fetchAdminDashboardData]);

    // Effect to sync service form draft when serviceData changes
    useEffect(() => {
        if (showServiceDataModal && serviceData) {
            setServiceFormDraft({
                income: (serviceData.income || []).map(item => ({ ...item, isNew: false })),
                expenses: (serviceData.expenses || []).map(item => ({ ...item, isNew: false }))
            });
            setServiceFormRemoved({ income: [], expenses: [] });
            setServiceFormDirty(false);
        }
    }, [showServiceDataModal, serviceData]);

    // Effect to initialize cash expense draft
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

    // Handler functions for modals
    const handleActiveCustomersClick = async () => {
        setShowActiveCustomersModal(true);
        setLoadingActiveCustomers(true);
        try {
            const response = await dashboardAPI.getActiveCustomers();
            setActiveCustomers(response.data || []);
        } catch (error) {
            console.error('Active customers fetch error:', error);
            showError('Aktif müşteriler yüklenemedi');
        } finally {
            setLoadingActiveCustomers(false);
        }
    };

    const handleSoldQuantityClick = async () => {
        setShowSoldQuantityModal(true);
        await fetchSoldProducts();
    };

    const fetchCarSoldProducts = async () => {
        setLoadingCarSoldProducts(true);
        try {
            const response = await dashboardAPI.getCarSoldProductsQuantity({
                startDate: startDate,
                endDate: endDate
            });
            setCarSoldProducts(response.data || []);
        } catch (error) {
            console.error('Car sold products fetch error:', error);
            setCarSoldProducts([]);
        } finally {
            setLoadingCarSoldProducts(false);
        }
    };

    const handleCarSoldQuantityClick = async () => {
        setShowCarSoldQuantityModal(true);
        await fetchCarSoldProducts();
    };

    const fetchSoldProducts = async () => {
        setLoadingSoldProducts(true);
        try {
            const response = await dashboardAPI.getSoldProductsQuantity({
                startDate: startDate,
                endDate: endDate
            });
            setSoldProducts(response.data || []);
        } catch (error) {
            console.error('Sold products fetch error:', error);
            setSoldProducts([]);
        } finally {
            setLoadingSoldProducts(false);
        }
    };

    // Service form handlers
    const addServiceDraftItem = (type) => {
        const newId = Date.now();
        setServiceFormDraft(prev => ({
            ...prev,
            [type]: [...prev[type], { id: newId, name: '', amount: 0, isNew: true }]
        }));
    };

    const removeServiceDraftItem = (type, id) => {
        setServiceFormDraft(prev => ({
            ...prev,
            [type]: prev[type].filter(item => item.id !== id)
        }));
        setServiceFormRemoved(prev => ({
            ...prev,
            [type]: [...prev[type], id]
        }));
        setServiceFormDirty(true);
    };

    const handleServiceDraftChange = (type, id, field, value) => {
        setServiceFormDraft(prev => ({
            ...prev,
            [type]: prev[type].map(item =>
                item.id === id ? { ...item, [field]: value } : item
            )
        }));
        setServiceFormDirty(true);
    };

    const handleSaveServiceData = async () => {
        setSavingServiceForm(true);
        try {
            // Combine removed items from both income and expenses
            const allRemovedItems = [
                ...serviceFormRemoved.income,
                ...serviceFormRemoved.expenses
            ];
            
            // Validate data before saving
            const validIncomeItems = serviceFormDraft.income.filter(item => item.name && parseFloat(item.amount || 0) > 0);
            const validExpenseItems = serviceFormDraft.expenses.filter(item => item.name && parseFloat(item.amount || 0) > 0);
            
            // If no valid items to save and nothing to remove, show warning
            if (validIncomeItems.length === 0 && validExpenseItems.length === 0 && allRemovedItems.length === 0) {
                showError('Kaydedecek herhangi bir veri yok. Lütfen gelir veya gider ekleyin.');
                setSavingServiceForm(false);
                return;
            }
            
            const result = await serviceDataService.saveServiceData({
                income: validIncomeItems,
                expenses: validExpenseItems,
                removed: allRemovedItems,
                date: startDate.toISOString().split('T')[0]
            });
            
            if (result.success) {
                showSuccess(result.message || 'Servis verileri kaydedildi');
                setShowServiceDataModal(false);
                setServiceFormDirty(false);
                // Refresh data
                await fetchAdminDashboardData(startDate, endDate);
            } else {
                showError('Servis verileri kaydedilemedi: ' + (result.error || 'Bilinmeyen hata'));
            }
        } catch (error) {
            console.error('Service data save error:', error);
            showError('Servis verileri kaydedilemedi: ' + (error.message || 'Bilinmeyen hata'));
        } finally {
            setSavingServiceForm(false);
        }
    };

    // Cash expense handlers
    const addCashExpenseDraft = () => {
        const newId = Date.now();
        setCashExpenseDraft(prev => [...prev, {
            id: newId,
            description: '',
            amount: 0,
            isNew: true
        }]);
    };

    const removeCashExpenseDraft = (id) => {
        setCashExpenseDraft(prev => prev.filter(expense => expense.id !== id));
        setCashExpenseRemoved(prev => [...prev, id]);
        setCashExpenseDirty(true);
    };

    const handleCashExpenseDraftChange = (id, field, value) => {
        setCashExpenseDraft(prev => prev.map(expense =>
            expense.id === id ? { ...expense, [field]: value } : expense
        ));
        setCashExpenseDirty(true);
    };

    const handleSaveCashExpenses = async () => {
        setSavingCashExpenses(true);
        try {
            // Validate data before saving
            const validExpenses = cashExpenseDraft.filter(expense => expense.description && expense.amount > 0);
            
            // If no valid items to save and nothing to remove, show warning
            if (validExpenses.length === 0 && cashExpenseRemoved.length === 0) {
                showError('Kaydedecek herhangi bir veri yok. Lütfen gider ekleyin.');
                setSavingCashExpenses(false);
                return;
            }
            
            await dashboardAPI.saveCashExpenses({
                expenses: validExpenses,
                removed: cashExpenseRemoved,
                date: startDate.toISOString().split('T')[0]
            });
            showSuccess('Kasa giderleri kaydedildi');
            setShowExpenseListModal(false);
            setCashExpenseDirty(false);
            // Refresh data
            await fetchAdminDashboardData(startDate, endDate);
            await fetchCashExpenses();
        } catch (error) {
            console.error('Cash expenses save error:', error);
            showError('Kasa giderleri kaydedilemedi: ' + (error.message || 'Bilinmeyen hata'));
        } finally {
            setSavingCashExpenses(false);
        }
    };

    // Main render logic
    const getDashboardContent = () => {
        switch (userRole) {
            case 'admin':
                return (
                    <div className="space-y-4">
                        {/* Ana Bölümler - Yan Yana */}
                        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
                            <DashboardAdminOverview
                                dashboardData={dashboardData}
                                stats={stats}
                                serviceData={serviceData}
                                cashExpenses={cashExpenses}
                                dateFilter={dateFilter}
                                getTotalAmount={getTotalAmount}
                                onServiceDataModalOpen={() => setShowServiceDataModal(true)}
                                onExpenseListModalOpen={() => setShowExpenseListModal(true)}
                                fetchCashExpenses={fetchCashExpenses}
                                setCashExpenseModalLoading={setCashExpenseModalLoading}
                                setShowActiveCustomersModal={setShowActiveCustomersModal}
                                setShowProfitModal={setShowProfitModal}
                                onSoldQuantityModalOpen={handleSoldQuantityClick}
                                onCarSoldQuantityModalOpen={handleCarSoldQuantityClick}
                                section="sales"
                            />
                            <DashboardAdminOverview
                                dashboardData={dashboardData}
                                stats={stats}
                                serviceData={serviceData}
                                cashExpenses={cashExpenses}
                                dateFilter={dateFilter}
                                getTotalAmount={getTotalAmount}
                                onServiceDataModalOpen={() => setShowServiceDataModal(true)}
                                onExpenseListModalOpen={() => setShowExpenseListModal(true)}
                                fetchCashExpenses={fetchCashExpenses}
                                setCashExpenseModalLoading={setCashExpenseModalLoading}
                                setShowActiveCustomersModal={setShowActiveCustomersModal}
                                setShowProfitModal={setShowProfitModal}
                                section="customers"
                            />
                        </div>

                        {/* Nakit Akış Yönetimi - Tam Genişlik */}
                        <DashboardAdminOverview
                            dashboardData={dashboardData}
                            stats={stats}
                            serviceData={serviceData}
                            cashExpenses={cashExpenses}
                            dateFilter={dateFilter}
                            getTotalAmount={getTotalAmount}
                            onServiceDataModalOpen={() => setShowServiceDataModal(true)}
                            onExpenseListModalOpen={() => setShowExpenseListModal(true)}
                            fetchCashExpenses={fetchCashExpenses}
                            setCashExpenseModalLoading={setCashExpenseModalLoading}
                            setShowActiveCustomersModal={setShowActiveCustomersModal}
                            setShowProfitModal={setShowProfitModal}
                            section="cashflow"
                        />
                    </div>
                );

            case 'reception':
                return (
                    <div className="space-y-4">
                        <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-md hover:shadow-lg transition-all duration-300">
                            <div className="flex items-center mb-4">
                                <div className="p-2 bg-blue-100 rounded-lg mr-3">
                                    <Users className="w-5 h-5 text-blue-600" />
                                </div>
                                <div>
                                    <h2 className="text-lg font-bold text-gray-900">Müşteri Yönetimi</h2>
                                    <p className="text-xs text-gray-600">Müşteri bilgileri ve istatistikleri</p>
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                <div className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg border border-blue-200 hover:shadow-md transition-all duration-300">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-xs font-semibold text-blue-700 mb-1">Toplam Müşteri</p>
                                            <p className="text-xl font-bold text-blue-900">{stats.customers.total}</p>
                                        </div>
                                        <div className="p-2 bg-blue-200 rounded-lg">
                                            <Users className="w-5 h-5 text-blue-700" />
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-lg border border-green-200 hover:shadow-md transition-all duration-300">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-xs font-semibold text-green-700 mb-1">Bu Ay Yeni</p>
                                            <p className="text-xl font-bold text-green-900">{stats.customers.newThisPeriod}</p>
                                        </div>
                                        <div className="p-2 bg-green-200 rounded-lg">
                                            <Users className="w-5 h-5 text-green-700" />
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg border border-purple-200 cursor-pointer hover:shadow-md hover:scale-[1.01] transition-all duration-300 active:scale-[0.99]" onClick={handleActiveCustomersClick}>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-xs font-semibold text-purple-700 mb-1">Aktif Müşteri</p>
                                            <p className="text-xl font-bold text-purple-900 mb-1">{stats.customers.active}</p>
                                            <p className="text-xs text-purple-600">Detayları görmek için tıklayın</p>
                                        </div>
                                        <div className="p-2 bg-purple-200 rounded-lg">
                                            <Users className="w-5 h-5 text-purple-700" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                );

            case 'warehouse':
                return (
                    <div className="space-y-4">
                        <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-md hover:shadow-lg transition-all duration-300">
                            <div className="flex items-center mb-4">
                                <div className="p-2 bg-green-100 rounded-lg mr-3">
                                    <Package className="w-5 h-5 text-green-600" />
                                </div>
                                <div>
                                    <h2 className="text-lg font-bold text-gray-900">Ürün Yönetimi</h2>
                                    <p className="text-xs text-gray-600">Stok durumu ve ürün istatistikleri</p>
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                <div className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg border border-blue-200 hover:shadow-md transition-all duration-300">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-xs font-semibold text-blue-700 mb-1">Toplam Ürün</p>
                                            <p className="text-xl font-bold text-blue-900">{stats.products.total}</p>
                                        </div>
                                        <div className="p-2 bg-blue-200 rounded-lg">
                                            <Package className="w-5 h-5 text-blue-700" />
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="p-4 bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg border border-orange-200 hover:shadow-md transition-all duration-300">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-xs font-semibold text-orange-700 mb-1">Düşük Stok</p>
                                            <p className="text-xl font-bold text-orange-900">{stats.products.lowStock}</p>
                                        </div>
                                        <div className="p-2 bg-orange-200 rounded-lg">
                                            <Package className="w-5 h-5 text-orange-700" />
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="p-4 bg-gradient-to-br from-red-50 to-red-100 rounded-lg border border-red-200 hover:shadow-md transition-all duration-300">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-xs font-semibold text-red-700 mb-1">Stokta Yok</p>
                                            <p className="text-xl font-bold text-red-900">{stats.products.outOfStock}</p>
                                        </div>
                                        <div className="p-2 bg-red-200 rounded-lg">
                                            <Package className="w-5 h-5 text-red-700" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                );

            default:
                return <div>Geçersiz rol</div>;
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="relative">
                        <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600 mx-auto"></div>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-8 h-8 bg-blue-600 rounded-full animate-pulse"></div>
                        </div>
                    </div>
                    <p className="mt-4 text-lg font-semibold text-gray-700">Dashboard yükleniyor...</p>
                    <p className="mt-2 text-sm text-gray-500">Verileriniz hazırlanıyor</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50 text-gray-900">
            <PageToolbar
                subtitle={getDateRangeText()}
                right={
                    <button
                        onClick={() => fetchDashboardData(startDate, endDate)}
                        className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        title="Yenile"
                    >
                        <RefreshCw className={`w-5 h-5`} />
                        Yenile
                    </button>
                }
            >
                <div className="flex items-center gap-2">
                    <button
                        onClick={handlePreviousPeriod}
                        className="rounded-lg border border-gray-200 bg-white p-2 text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
                    >
                        <ChevronLeft className="w-5 h-5" />
                    </button>
                    <DatePicker
                        selected={startDate}
                        onChange={(date) => {
                            if (date) {
                                const normalized = new Date(date);
                                normalized.setHours(0, 0, 0, 0);
                                setStartDate(normalized);
                            }
                        }}
                        maxDate={endDate}
                        dateFormat="dd/MM/yyyy"
                        locale={tr}
                        className="px-3 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-center min-w-[140px]"
                        showMonthDropdown
                        showYearDropdown
                        dropdownMode="select"
                    />
                    <span className="text-gray-500">-</span>
                    <DatePicker
                        selected={endDate}
                        onChange={(date) => {
                            if (date) {
                                const normalized = new Date(date);
                                normalized.setHours(23, 59, 59, 999);
                                setEndDate(normalized);
                            }
                        }}
                        minDate={startDate}
                        dateFormat="dd/MM/yyyy"
                        locale={tr}
                        className="px-3 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-center min-w-[140px]"
                        showMonthDropdown
                        showYearDropdown
                        dropdownMode="select"
                    />
                    <button
                        onClick={handleNextPeriod}
                        className="rounded-lg border border-gray-200 bg-white p-2 text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
                    >
                        <ChevronRight className="w-5 h-5" />
                    </button>
                </div>
            </PageToolbar>

            <div className="px-2 py-4">
                {getDashboardContent()}

                <DashboardModals
                    showActiveCustomersModal={showActiveCustomersModal}
                    setShowActiveCustomersModal={setShowActiveCustomersModal}
                    activeCustomers={activeCustomers}
                    loadingActiveCustomers={loadingActiveCustomers}
                    showCashFlowModal={showCashFlowModal}
                    setShowCashFlowModal={setShowCashFlowModal}
                    dashboardData={dashboardData}
                    getDateRangeText={getDateRangeText}
                    showProfitModal={showProfitModal}
                    setShowProfitModal={setShowProfitModal}
                    showExpenseListModal={showExpenseListModal}
                    setShowExpenseListModal={setShowExpenseListModal}
                    showSoldQuantityModal={showSoldQuantityModal}
                    setShowSoldQuantityModal={setShowSoldQuantityModal}
                    soldProducts={soldProducts}
                    loadingSoldProducts={loadingSoldProducts}
                    showCarSoldQuantityModal={showCarSoldQuantityModal}
                    setShowCarSoldQuantityModal={setShowCarSoldQuantityModal}
                    carSoldProducts={carSoldProducts}
                    loadingCarSoldProducts={loadingCarSoldProducts}
                    cashExpenseDraft={cashExpenseDraft}
                    setCashExpenseDraft={setCashExpenseDraft}
                    cashExpenseRemoved={cashExpenseRemoved}
                    setCashExpenseRemoved={setCashExpenseRemoved}
                    cashExpenseDirty={cashExpenseDirty}
                    setCashExpenseDirty={setCashExpenseDirty}
                    savingCashExpenses={savingCashExpenses}
                    setSavingCashExpenses={setSavingCashExpenses}
                    cashExpenseModalLoading={cashExpenseModalLoading}
                    addCashExpenseDraft={addCashExpenseDraft}
                    removeCashExpenseDraft={removeCashExpenseDraft}
                    handleCashExpenseDraftChange={handleCashExpenseDraftChange}
                    handleSaveCashExpenses={handleSaveCashExpenses}
                    getTotalAmount={getTotalAmount}
                    showServiceDataModal={showServiceDataModal}
                    setShowServiceDataModal={setShowServiceDataModal}
                    serviceFormDraft={serviceFormDraft}
                    setServiceFormDraft={setServiceFormDraft}
                    serviceFormRemoved={serviceFormRemoved}
                    setServiceFormRemoved={setServiceFormRemoved}
                    serviceFormDirty={serviceFormDirty}
                    setServiceFormDirty={setServiceFormDirty}
                    savingServiceForm={savingServiceForm}
                    setSavingServiceForm={setSavingServiceForm}
                    addServiceDraftItem={addServiceDraftItem}
                    removeServiceDraftItem={removeServiceDraftItem}
                    handleServiceDraftChange={handleServiceDraftChange}
                    handleSaveServiceData={handleSaveServiceData}
                />
            </div>
        </div>
    );
};

export default Dashboard;
