// Dashboard component - Refactored into smaller components
import React, { useEffect } from 'react';
import DatePicker from 'react-datepicker';
import { tr } from 'date-fns/locale';
import 'react-datepicker/dist/react-datepicker.css';
import { ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import PageToolbar from '../components/PageToolbar';
import DashboardAdminOverview from '../components/dashboard/DashboardAdminOverview';
import DashboardModals from '../components/dashboard/DashboardModals';
import useDashboardModals from '../hooks/useDashboardModals';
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
        refreshing,
        adminDataLoading,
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

    // Modal state ve logiclerini yeni hook'tan al
    const modalProps = useDashboardModals(
        userRole,
        startDate,
        endDate,
        dashboardData,
        serviceData,
        showSuccess,
        showError,
        fetchAdminDashboardData
    );

    // Helper functions
    const getTotalAmount = (items) => {
        return items.reduce((sum, item) => sum + parseFloat(item.amount || 0), 0);
    };

    // Effect to initialize data
    useEffect(() => {
        const loadData = async () => {
            await fetchDashboardData(startDate, endDate);
        };
        loadData();
    }, [fetchDashboardData, startDate, endDate]);

    // Main render logic
    const getDashboardContent = () => {
        switch (userRole) {
            case 'admin':
                return (
                    <div className="space-y-4">
                        {/* Ana Bölümler - Yan Yana */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            <DashboardAdminOverview
                                dashboardData={dashboardData}
                                stats={stats}
                                serviceData={serviceData}
                                dateFilter={dateFilter}
                                getTotalAmount={getTotalAmount}
                                onServiceDataModalOpen={() => modalProps.setShowServiceDataModal(true)}
                                onExpenseListModalOpen={() => { modalProps.setShowCashIncomeModal(true); modalProps.setShowExpenseListModal(true); }}
                                setCashExpenseModalLoading={modalProps.setCashExpenseModalLoading}
                                setShowActiveCustomersModal={modalProps.setShowActiveCustomersModal}
                                setShowProfitModal={modalProps.setShowProfitModal}
                                onSoldQuantityModalOpen={modalProps.handleSoldQuantityClick}
                                onCarSoldQuantityModalOpen={modalProps.handleCarSoldQuantityClick}
                                section="sales"
                            />
                            <DashboardAdminOverview
                                dashboardData={dashboardData}
                                stats={stats}
                                serviceData={serviceData}
                                dateFilter={dateFilter}
                                getTotalAmount={getTotalAmount}
                                onServiceDataModalOpen={() => modalProps.setShowServiceDataModal(true)}
                                onExpenseListModalOpen={() => { modalProps.setShowCashIncomeModal(true); modalProps.setShowExpenseListModal(true); }}
                                setCashExpenseModalLoading={modalProps.setCashExpenseModalLoading}
                                setShowActiveCustomersModal={modalProps.setShowActiveCustomersModal}
                                setShowProfitModal={modalProps.setShowProfitModal}
                                section="customers"
                            />
                        </div>

                        {/* Nakit Akış Yönetimi - Tam Genişlik */}
                        <DashboardAdminOverview
                            dashboardData={dashboardData}
                            stats={stats}
                            serviceData={serviceData}
                            dateFilter={dateFilter}
                            getTotalAmount={getTotalAmount}
                            onServiceDataModalOpen={() => modalProps.setShowServiceDataModal(true)}
                            onExpenseListModalOpen={() => { modalProps.setShowCashIncomeModal(true); modalProps.setShowExpenseListModal(true); }}
                            onCashIncomeModalOpen={() => { modalProps.setShowCashIncomeModal(true); modalProps.setShowExpenseListModal(true); }}
                            setCashExpenseModalLoading={modalProps.setCashExpenseModalLoading}
                            setShowActiveCustomersModal={modalProps.setShowActiveCustomersModal}
                            setShowProfitModal={modalProps.setShowProfitModal}
                            cashIncomeData={dashboardData?.dailyCashFlow?.manualIncomeData || []}
                            adminDataLoading={adminDataLoading}
                            section="cashflow"
                        />

                        {/* Rapor - Tam Genişlik */}
                        <DashboardAdminOverview
                            dashboardData={dashboardData}
                            stats={stats}
                            serviceData={serviceData}
                            dateFilter={dateFilter}
                            getTotalAmount={getTotalAmount}
                            onServiceDataModalOpen={() => modalProps.setShowServiceDataModal(true)}
                            onExpenseListModalOpen={() => { modalProps.setShowCashIncomeModal(true); modalProps.setShowExpenseListModal(true); }}
                            setCashExpenseModalLoading={modalProps.setCashExpenseModalLoading}
                            setShowActiveCustomersModal={modalProps.setShowActiveCustomersModal}
                            setShowProfitModal={modalProps.setShowProfitModal}
                            adminDataLoading={adminDataLoading}
                            section="financial-summary"
                        />
                    </div>
                );

            case 'reception':
                return (
                    <div className="space-y-6">
                        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                            <div className="mb-6">
                                <h2 className="text-2xl font-black text-gray-900 mb-2 tracking-tight">MÜŞTERİ YÖNETİMİ</h2>
                                <p className="text-sm text-gray-600 font-medium">Müşteri bilgileri ve istatistikler</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                                <div className="group relative overflow-hidden">
                                    <div className="absolute inset-0 bg-primary-50 rounded-xl"></div>
                                    <div className="relative p-5 bg-white rounded-xl border border-gray-200 shadow-md hover:shadow-xl transition-all duration-300 hover:scale-[1.02] hover:border-primary-300">
                                        <p className="text-sm font-bold text-gray-700 mb-2 tracking-wide">TOPLAM MÜŞTERİ</p>
                                        <p className="text-3xl font-black text-gray-900 mb-2 tracking-tight">{stats.customers.total}</p>
                                        <p className="text-xs text-gray-600 font-medium">Kayıtlı müşteri sayısı</p>
                                    </div>
                                </div>

                                <div className="group relative overflow-hidden">
                                    <div className="absolute inset-0 bg-primary-50 rounded-xl"></div>
                                    <div className="relative p-5 bg-white rounded-xl border border-gray-200 shadow-md hover:shadow-xl transition-all duration-300 hover:scale-[1.02] hover:border-primary-300">
                                        <p className="text-sm font-bold text-gray-700 mb-2 tracking-wide">BU AY YENİ</p>
                                        <p className="text-3xl font-black text-gray-900 mb-2 tracking-tight">{stats.customers.newThisPeriod}</p>
                                        <p className="text-xs text-gray-600 font-medium">Yeni kayıt sayısı</p>
                                    </div>
                                </div>

                                <div className="group relative overflow-hidden cursor-pointer" onClick={() => modalProps.setShowActiveCustomersModal(true)}>
                                    <div className="absolute inset-0 bg-primary-50 rounded-xl"></div>
                                    <div className="relative p-5 bg-white rounded-xl border border-gray-200 shadow-md hover:shadow-xl transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] hover:border-primary-300">
                                        <p className="text-sm font-bold text-gray-700 mb-2 tracking-wide">AKTİF MÜŞTERİ</p>
                                        <p className="text-3xl font-black text-gray-900 mb-2 tracking-tight">{stats.customers.active}</p>
                                        <p className="text-xs text-gray-600 font-medium">Aktif müşteri sayısı</p>
                                        <p className="text-xs text-primary-600 mt-1 font-medium">MÜŞTERİ ÖDEMELERİNİ GÖRÜNTÜLE</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                );

            case 'warehouse':
                return (
                    <div className="space-y-6">
                        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                            <div className="mb-6">
                                <h2 className="text-2xl font-black text-gray-900 mb-2 tracking-tight">ÜRÜN YÖNETİMİ</h2>
                                <p className="text-sm text-gray-600 font-medium">Stok durumu ve ürün istatistikleri</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                                <div className="group relative overflow-hidden">
                                    <div className="absolute inset-0 bg-primary-50 rounded-xl"></div>
                                    <div className="relative p-5 bg-white rounded-xl border border-gray-200 shadow-md hover:shadow-xl transition-all duration-300 hover:scale-[1.02] hover:border-primary-300">
                                        <p className="text-sm font-bold text-gray-700 mb-2 tracking-wide">TOPLAM ÜRÜN</p>
                                        <p className="text-3xl font-black text-gray-900 mb-2 tracking-tight">{stats.products.total}</p>
                                    </div>
                                </div>

                                <div className="group relative overflow-hidden">
                                    <div className="absolute inset-0 bg-amber-50 rounded-xl"></div>
                                    <div className="relative p-5 bg-white rounded-xl border border-amber-200 shadow-md hover:shadow-xl transition-all duration-300 hover:scale-[1.02] hover:border-amber-300">
                                        <p className="text-sm font-bold text-gray-700 mb-2 tracking-wide">DÜŞÜK STOK</p>
                                        <p className="text-3xl font-black text-gray-900 mb-2 tracking-tight">{stats.products.lowStock}</p>
                                    </div>
                                </div>

                                <div className="group relative overflow-hidden">
                                    <div className="absolute inset-0 bg-red-50 rounded-xl"></div>
                                    <div className="relative p-5 bg-white rounded-xl border border-red-200 shadow-md hover:shadow-xl transition-all duration-300 hover:scale-[1.02] hover:border-red-300">
                                        <p className="text-sm font-bold text-gray-700 mb-2 tracking-wide">STOKTA YOK</p>
                                        <p className="text-3xl font-black text-gray-900 mb-2 tracking-tight">{stats.products.outOfStock}</p>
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

    // Update logical loading check
    if (loading && (!dashboardData || !dashboardData.dailyCashFlow)) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-200 text-center max-w-md w-full">
                    <div className="flex justify-center mb-6">
                        <div className="relative">
                            <div className="w-16 h-16 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin"></div>
                        </div>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Yükleniyor</h3>
                    <p className="text-gray-600 text-sm">Veriler getiriliyor...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 text-gray-900">
            <PageToolbar
                subtitle={getDateRangeText()}
                right={
                    <button
                        onClick={() => fetchDashboardData(startDate, endDate)}
                        className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        title="Yenile"
                        disabled={refreshing}
                    >
                        <RefreshCw className={`w-5 h-5 transition-transform duration-500 ${refreshing ? 'animate-spin' : ''}`} />
                        {refreshing ? 'Yenileniyor...' : 'Yenile'}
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
                <div className="flex items-center gap-2 mt-2 lg:mt-0">
                    <button
                        onClick={() => {
                            const today = new Date();
                            today.setHours(0, 0, 0, 0);
                            setStartDate(today);
                            const end = new Date(today);
                            end.setHours(23, 59, 59, 999);
                            setEndDate(end);
                        }}
                        className="px-3 py-1 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        Bugün
                    </button>
                    <button
                        onClick={() => {
                            const today = new Date();
                            const startOfWeek = new Date(today);
                            startOfWeek.setDate(today.getDate() - today.getDay());
                            startOfWeek.setHours(0, 0, 0, 0);
                            setStartDate(startOfWeek);

                            const endOfWeek = new Date(startOfWeek);
                            endOfWeek.setDate(startOfWeek.getDate() + 6);
                            endOfWeek.setHours(23, 59, 59, 999);
                            setEndDate(endOfWeek);
                        }}
                        className="px-3 py-1 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        Bu Hafta
                    </button>
                    <button
                        onClick={() => {
                            const today = new Date();
                            const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
                            startOfMonth.setHours(0, 0, 0, 0);
                            setStartDate(startOfMonth);

                            const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
                            endOfMonth.setHours(23, 59, 59, 999);
                            setEndDate(endOfMonth);
                        }}
                        className="px-3 py-1 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        Bu Ay
                    </button>
                    <button
                        onClick={() => {
                            const startOfYear = new Date(new Date().getFullYear(), 0, 1);
                            startOfYear.setHours(0, 0, 0, 0);
                            setStartDate(startOfYear);

                            const endOfYear = new Date(new Date().getFullYear(), 11, 31);
                            endOfYear.setHours(23, 59, 59, 999);
                            setEndDate(endOfYear);
                        }}
                        className="px-3 py-1 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        Tümü
                    </button>
                </div>
            </PageToolbar>

            <div className="px-4 py-4">
                {refreshing && (
                    <div className="mb-4 overflow-hidden rounded-full">
                        <div className="h-1 bg-blue-500 rounded-full animate-pulse" style={{ animation: 'loading-bar 1.5s ease-in-out infinite' }}></div>
                    </div>
                )}
                <style>{`
                    @keyframes loading-bar {
                        0% { width: 0%; opacity: 1; }
                        50% { width: 80%; opacity: 0.8; }
                        100% { width: 100%; opacity: 0.3; }
                    }
                    .dashboard-fade-enter { opacity: 0.4; transform: translateY(4px); }
                    .dashboard-fade-active { opacity: 1; transform: translateY(0); transition: opacity 0.4s ease-out, transform 0.4s ease-out; }
                `}</style>
                <div
                    className={refreshing ? 'dashboard-fade-enter' : 'dashboard-fade-active'}
                    style={{ transition: 'opacity 0.4s ease-out, transform 0.4s ease-out' }}
                >
                    {getDashboardContent()}
                </div>

                <DashboardModals
                    {...modalProps}
                    dashboardData={dashboardData}
                    getDateRangeText={getDateRangeText}
                    getTotalAmount={getTotalAmount}
                />
            </div>
        </div>
    );
};

export default Dashboard;
