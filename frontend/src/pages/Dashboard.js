// Dashboard component - Refactored into smaller components
import React, { useState, useEffect } from 'react';
import { Users, Package } from 'lucide-react';
import { dashboardAPI } from '../utils/api';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import PageToolbar from '../components/PageToolbar';
import { Section } from '../components/dashboard/shared';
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
        dateFilter,
        selectedDate,
        startDate,
        endDate,
        handleDateFilterChange,
        handleDateChange,
        getDateRangeText
    } = useDashboardFilters(userRole, fetchAdminDashboardData);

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

    // Effect to initialize data
    useEffect(() => {
        fetchDashboardData(dateFilter, selectedDate, startDate, endDate);
    }, [fetchDashboardData, dateFilter, selectedDate, startDate, endDate]);

    // Effect to initialize service form draft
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
                dateRange: dateFilter,
                selectedDate: selectedDate,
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

    const fetchCashExpenses = async () => {
        try {
            const ceResp = await dashboardAPI.getCashExpenses({
                date: selectedDate.toISOString().split('T')[0]
            });
            setCashExpenses(ceResp.data || []);
        } catch (error) {
            console.error('Cash expenses fetch error:', error);
        }
    };

    const fetchSoldProducts = async () => {
        setLoadingSoldProducts(true);
        try {
            const response = await dashboardAPI.getSoldProductsQuantity({
                dateRange: dateFilter,
                selectedDate: selectedDate,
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
            await dashboardAPI.saveServiceData({
                income: serviceFormDraft.income,
                expenses: serviceFormDraft.expenses,
                removed: serviceFormRemoved,
                date: selectedDate.toISOString().split('T')[0]
            });
            showSuccess('Servis verileri kaydedildi');
            setShowServiceDataModal(false);
            setServiceFormDirty(false);
            // Refresh data
            await fetchAdminDashboardData(dateFilter, selectedDate, startDate, endDate);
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
            await dashboardAPI.saveCashExpenses({
                expenses: cashExpenseDraft,
                removed: cashExpenseRemoved,
                date: selectedDate.toISOString().split('T')[0]
            });
            showSuccess('Kasa giderleri kaydedildi');
            setShowExpenseListModal(false);
            setCashExpenseDirty(false);
            // Refresh data
            await fetchAdminDashboardData(dateFilter, selectedDate, startDate, endDate);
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
                    <div className="space-y-6">
                        {/* Ana Bölümler - Yan Yana */}
                        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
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
                    <div className="space-y-6">
                        <Section title="Müşteri Yönetimi" actions={[<Users className="w-5 h-5 mr-2 text-blue-600" />]}>
                            <div className="space-y-4">
                                <div className="p-4 bg-blue-50 rounded-lg">
                                    <p className="text-sm font-medium text-gray-700">Toplam Müşteri</p>
                                    <p className="text-2xl font-bold text-blue-600">{stats.customers.total}</p>
                                </div>
                                <div className="p-4 bg-green-50 rounded-lg">
                                    <p className="text-sm font-medium text-gray-700">Bu Ay Yeni</p>
                                    <p className="text-2xl font-bold text-green-600">{stats.customers.newThisPeriod}</p>
                                </div>
                                <div className="p-4 bg-purple-50 rounded-lg cursor-pointer hover:bg-purple-100 transition-colors" onClick={handleActiveCustomersClick}>
                                    <p className="text-sm font-medium text-gray-700">Aktif Müşteri</p>
                                    <p className="text-2xl font-bold text-purple-600">{stats.customers.active}</p>
                                    <p className="text-xs text-gray-500 mt-1">Detayları görmek için tıklayın</p>
                                </div>
                            </div>
                        </Section>
                    </div>
                );

            case 'warehouse':
                return (
                    <div className="space-y-6">
                        <Section title="Ürün Yönetimi" actions={[<Package className="w-5 h-5 mr-2 text-green-600" />]}>
                            <div className="space-y-4">
                                <div className="p-4 bg-blue-50 rounded-lg">
                                    <p className="text-sm font-medium text-gray-700">Toplam Ürün</p>
                                    <p className="text-2xl font-bold text-blue-600">{stats.products.total}</p>
                                </div>
                                <div className="p-4 bg-orange-50 rounded-lg">
                                    <p className="text-sm font-medium text-gray-700">Düşük Stok</p>
                                    <p className="text-2xl font-bold text-orange-600">{stats.products.lowStock}</p>
                                </div>
                                <div className="p-4 bg-red-50 rounded-lg">
                                    <p className="text-sm font-medium text-gray-700">Stokta Yok</p>
                                    <p className="text-2xl font-bold text-red-600">{stats.products.outOfStock}</p>
                                </div>
                            </div>
                        </Section>
                    </div>
                );

            default:
                return <div>Geçersiz rol</div>;
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <PageToolbar
                title="Dashboard"
                subtitle={getDateRangeText()}
                actions={[
                    {
                        label: 'Bugün',
                        onClick: () => handleDateFilterChange('today'),
                        active: dateFilter === 'today'
                    },
                    {
                        label: 'Bu Hafta',
                        onClick: () => handleDateFilterChange('week'),
                        active: dateFilter === 'week'
                    },
                    {
                        label: 'Bu Ay',
                        onClick: () => handleDateFilterChange('month'),
                        active: dateFilter === 'month'
                    }
                ]}
                dateNavigation={{
                    onPrevious: () => handleDateChange(-1),
                    onNext: () => handleDateChange(1),
                    canNavigate: true
                }}
            />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
