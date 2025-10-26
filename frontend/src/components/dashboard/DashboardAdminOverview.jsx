// Dashboard component - Refactored into smaller components
import React, { useEffect, useMemo } from 'react';
import { Activity, ShoppingBag, ArrowUpRight, ArrowDownRight, Plus, Users, TrendingUp } from 'lucide-react';

const DashboardAdminOverview = ({
    dashboardData,
    stats,
    serviceData,
    dateFilter,
    getTotalAmount,
    onServiceDataModalOpen,
    onExpenseListModalOpen,
    setCashExpenseModalLoading,
    setShowActiveCustomersModal,
    setShowProfitModal,
    onSoldQuantityModalOpen,
    onCarSoldQuantityModalOpen,
    section
}) => {
    // Use cashExpenses from dashboardData with memoization
    const cashExpenses = useMemo(() => {
        return dashboardData.expenseData || [];
    }, [dashboardData.expenseData]);
    
    // Debug: Log expenseData changes
    useEffect(() => {
        if (section === 'cashflow') {
            console.log('=== CASHFLOW SECTION EXPENSE DATA ===');
            console.log('expenseData from dashboardData:', dashboardData.expenseData);
            console.log('cashExpenses:', cashExpenses);
            console.log('cashExpenses length:', cashExpenses.length);
        }
    }, [dashboardData.expenseData, cashExpenses, section]);
    // Debug log for cash expenses and service data
    useEffect(() => {
        if (section === 'cashflow') {
            console.log('Dashboard cash expenses array:', cashExpenses);
            console.log('Dashboard cash expenses total (API):', dashboardData.dailyCashFlow.cashExpenses);
            console.log('Dashboard cash expenses total (calculated):', getTotalAmount(cashExpenses));
            console.log('Dashboard daily cash flow:', dashboardData.dailyCashFlow);
            console.log('Dashboard service data:', serviceData);
            console.log('Service income items:', serviceData?.income?.length || 0);
            console.log('Service expense items:', serviceData?.expenses?.length || 0);
        }
    }, [dashboardData, section, serviceData]);

    if (section === 'sales') {
        return (
            <>
                {/* Satışlar Bölümü */}
                <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-md hover:shadow-lg transition-all duration-300">
                    <div className="flex items-center mb-4">
                        <div className="p-2 bg-blue-100 rounded-lg mr-3">
                            <ShoppingBag className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-gray-900">Satışlar</h2>
                            <p className="text-xs text-gray-600">Satış türleri ve performans</p>
                        </div>
                    </div>

                    {/* Ana Satış Kartları */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                        <div className="group p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg border border-blue-200 hover:shadow-md transition-all duration-300 hover:scale-[1.01]">
                            <div className="flex items-center justify-between">
                                <div className="flex-1">
                                    <p className="text-xs font-semibold text-blue-700 mb-1">Toplam Satış</p>
                                    <p className="text-2xl font-bold text-blue-900 mb-1">
                                        {(dashboardData.salesSummary?.totalSalesAmount || 0).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺
                                    </p>
                                    <p className="text-xs text-blue-600">Toplam gelir</p>
                                </div>
                                <div className="p-3 bg-blue-200 rounded-full group-hover:bg-blue-300 transition-colors">
                                    <ShoppingBag className="w-6 h-6 text-blue-700" />
                                </div>
                            </div>
                        </div>

                        <div className="group p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-lg border border-green-200 cursor-pointer hover:shadow-md transition-all duration-300 hover:scale-[1.01] active:scale-[0.99]" onClick={() => {
                            setShowProfitModal(true);
                        }}>
                            <div className="flex items-center justify-between">
                                <div className="flex-1">
                                    <p className="text-xs font-semibold text-green-700 mb-1">Toplam Kar</p>
                                    <p className="text-2xl font-bold text-green-900 mb-1">
                                        {dashboardData.productProfits.totalProfit.toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺
                                    </p>
                                    <p className="text-xs text-green-600">
                                        {dashboardData.productProfits.totalProfit > 0 && dashboardData.productProfits.profitMargin > 0
                                            ? `Kar Marjı: +${dashboardData.productProfits.profitMargin.toFixed(1)}%`
                                            : 'Detaylar'}
                                    </p>
                                </div>
                                <div className="p-3 bg-green-200 rounded-full group-hover:bg-green-300 transition-colors">
                                    <TrendingUp className="w-6 h-6 text-green-700" />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {/* Kasa Satışları */}
                        <div className="space-y-3">
                            <div className="flex items-center">
                                <div className="p-1 bg-purple-100 rounded-lg mr-2">
                                    <Activity className="w-4 h-4 text-purple-600" />
                                </div>
                                <h4 className="text-sm font-semibold text-gray-900">Kasa Satışları</h4>
                            </div>

                            <div className="space-y-2">
                                <div className="p-3 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg border border-blue-200 hover:shadow-sm transition-all duration-300">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-xs font-semibold text-blue-700 mb-1">
                                                {dateFilter === 'today' ? 'Bugünkü Satışlar' : dateFilter === 'week' ? 'Bu Hafta Satışlar' : dateFilter === 'month' ? 'Bu Ay Satışlar' : 'Dönem Satışları'}
                                            </p>
                                            <p className="text-lg font-bold text-blue-900">
                                                {stats.sales.period.toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺
                                            </p>
                                        </div>
                                        <div className="p-2 bg-blue-200 rounded-full">
                                            <ShoppingBag className="w-4 h-4 text-blue-700" />
                                        </div>
                                    </div>
                                </div>

                                <div className="p-3 bg-gradient-to-r from-green-50 to-green-100 rounded-lg border border-green-200 cursor-pointer hover:shadow-sm hover:scale-[1.01] transition-all duration-300 active:scale-[0.99]" onClick={onSoldQuantityModalOpen}>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-xs font-semibold text-green-700 mb-1">Satılan Miktar</p>
                                            <p className="text-lg font-bold text-green-900 mb-1">
                                                {stats.sales.quantity.toLocaleString('tr-TR')} adet
                                            </p>
                                            <p className="text-xs text-green-600">Detaylar</p>
                                        </div>
                                        <div className="p-2 bg-green-200 rounded-full">
                                            <ArrowUpRight className="w-4 h-4 text-green-700" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Araç Satışları */}
                        <div className="space-y-3">
                            <div className="flex items-center">
                                <div className="p-1 bg-blue-100 rounded-lg mr-2">
                                    <ShoppingBag className="w-4 h-4 text-blue-600" />
                                </div>
                                <h4 className="text-sm font-semibold text-gray-900">Araç Satışları</h4>
                            </div>

                            <div className="space-y-2">
                                <div className="p-3 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg border border-blue-200 hover:shadow-sm transition-all duration-300">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-xs font-semibold text-blue-700 mb-1">Araç Satış Geliri</p>
                                            <p className="text-lg font-bold text-blue-900">
                                                {(dashboardData.carSalesFlow?.income || 0).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺
                                            </p>
                                        </div>
                                        <div className="p-2 bg-blue-200 rounded-full">
                                            <ShoppingBag className="w-4 h-4 text-blue-700" />
                                        </div>
                                    </div>
                                </div>

                                <div className="p-3 bg-gradient-to-r from-green-50 to-green-100 rounded-lg border border-green-200 cursor-pointer hover:shadow-sm hover:scale-[1.01] transition-all duration-300 active:scale-[0.99]" onClick={onCarSoldQuantityModalOpen}>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-xs font-semibold text-green-700 mb-1">Satılan Miktar</p>
                                            <p className="text-lg font-bold text-green-900 mb-1">
                                                {(dashboardData.carSalesFlow?.transactions || []).reduce((s, t) => s + (parseFloat(t.quantity) || 0), 0).toLocaleString('tr-TR')} adet
                                            </p>
                                            <p className="text-xs text-green-600">Detaylar</p>
                                        </div>
                                        <div className="p-2 bg-green-200 rounded-full">
                                            <ArrowUpRight className="w-4 h-4 text-green-700" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </>
        );
    }

    if (section === 'customers') {
        return (
            <>
                {/* Müşteri Bölümü */}
                <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-md hover:shadow-lg transition-all duration-300">
                    <div className="flex items-center mb-4">
                        <div className="p-2 bg-green-100 rounded-lg mr-3">
                            <Users className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-gray-900">Müşteri Ödemeleri</h2>
                            <p className="text-xs text-gray-600">Müşteri işlem ödemeleri</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-lg border border-green-200 hover:shadow-md transition-all duration-300">
                            <div className="flex items-center justify-between">
                                <div className="flex-1">
                                    <p className="text-xs font-semibold text-green-700 mb-1">Müşteri Ödemeleri</p>
                                    <p className="text-2xl font-bold text-green-900 mb-1">
                                        {(dashboardData.dailyCashFlow.cashPaymentsIncome || 0).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺
                                    </p>
                                    <p className="text-xs text-green-600">Müşteri ödemeleri</p>
                                </div>
                                <div className="p-3 bg-green-200 rounded-full">
                                    <Users className="w-6 h-6 text-green-700" />
                                </div>
                            </div>
                        </div>

                        <div className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg border border-blue-200 hover:shadow-md transition-all duration-300">
                            <div className="flex items-center justify-between">
                                <div className="flex-1">
                                    <p className="text-xs font-semibold text-blue-700 mb-1">Aktif Müşteri</p>
                                    <p className="text-2xl font-bold text-blue-900 mb-1">
                                        {dashboardData.dailyCashFlow?.transactions?.length ||
                                            (dashboardData.dailyCashFlow?.cashPaymentsIncome > 0 ? 1 : 0)} müşteri
                                    </p>
                                    <p className="text-xs text-blue-600">Aktif müşteri sayısı</p>
                                </div>
                                <div className="p-3 bg-blue-200 rounded-full">
                                    <Users className="w-6 h-6 text-blue-700" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </>
        );
    }

    if (section === 'cashflow') {
        return (
            <>
                {/* Nakit Yönetimi */}
                <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-md hover:shadow-lg transition-all duration-300">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center">
                            <div className="p-2 bg-purple-100 rounded-lg mr-3">
                                <Activity className="w-5 h-5 text-purple-600" />
                            </div>
                            <div>
                                <h2 className="text-lg font-bold text-gray-900">Nakit Yönetimi</h2>
                                <p className="text-xs text-gray-600">Nakit akış takibi</p>
                            </div>
                        </div>

                        <div className="flex space-x-2">
                            <button
                                onClick={onServiceDataModalOpen}
                                className="flex items-center px-3 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 text-xs font-semibold shadow-md hover:shadow-lg transition-all duration-300 hover:scale-105 active:scale-95"
                            >
                                <Plus className="w-3 h-3 mr-1" />
                                Servis Verisi
                            </button>
                            <button
                                onClick={() => {
                                    onExpenseListModalOpen();
                                }}
                                className="flex items-center px-3 py-2 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-lg hover:from-red-700 hover:to-red-800 text-xs font-semibold shadow-md hover:shadow-lg transition-all duration-300 hover:scale-105 active:scale-95"
                            >
                                <Plus className="w-3 h-3 mr-1" />
                                Kasa Giderleri
                            </button>
                        </div>
                    </div>

                    {/* Ana Nakit Akış Tablosu */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {/* Servis Bölümü */}
                        <div className="bg-white rounded-lg border border-blue-200 p-4 shadow-md hover:shadow-lg transition-all duration-300">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center">
                                    <div className="p-1 bg-blue-200 rounded-lg mr-2">
                                        <Activity className="w-4 h-4 text-blue-700" />
                                    </div>
                                    <h4 className="text-sm font-bold text-blue-900">Servis</h4>
                                </div>
                            </div>

                            {/* Gelen */}
                            <div className="mb-4">
                                <div className="flex items-center mb-2">
                                    <div className="p-1 bg-green-200 rounded-lg mr-2">
                                        <ArrowUpRight className="w-3 h-3 text-green-700" />
                                    </div>
                                    <h5 className="text-sm font-semibold text-green-800">Gelen</h5>
                                </div>
                                <div className="space-y-2">
                                    {serviceData.income.map((item, index) => (
                                        <div key={item.id} className="flex items-center justify-between p-2 bg-white rounded-lg border border-blue-200 shadow-sm hover:shadow-md transition-all duration-200">
                                            <span className="text-xs font-medium text-gray-800">{item.name || `Gelir ${index + 1}`}</span>
                                            <span className="font-bold text-green-700 text-sm">{item.amount.toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺</span>
                                        </div>
                                    ))}
                                    <div className="flex items-center justify-between p-2 bg-gradient-to-r from-green-100 to-green-200 rounded-lg border border-green-300 shadow-sm">
                                        <span className="text-xs font-bold text-green-900">Toplam Servis Geliri</span>
                                        <span className="font-bold text-green-900 text-sm">{getTotalAmount(serviceData.income).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺</span>
                                    </div>
                                </div>
                            </div>

                            {/* Giden */}
                            <div>
                                <div className="flex items-center mb-2">
                                    <div className="p-1 bg-red-200 rounded-lg mr-2">
                                        <ArrowDownRight className="w-3 h-3 text-red-700" />
                                    </div>
                                    <h5 className="text-sm font-semibold text-red-800">Giden</h5>
                                </div>
                                <div className="space-y-2">
                                    {serviceData.expenses.map((item, index) => (
                                        <div key={item.id} className="flex items-center justify-between p-2 bg-white rounded-lg border border-blue-200 shadow-sm hover:shadow-md transition-all duration-200">
                                            <span className="text-xs font-medium text-gray-800">{item.name || `Gider ${index + 1}`}</span>
                                            <span className="font-bold text-red-700 text-sm">-{item.amount.toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺</span>
                                        </div>
                                    ))}
                                    <div className="flex items-center justify-between p-2 bg-gradient-to-r from-red-100 to-red-200 rounded-lg border border-red-300 shadow-sm">
                                        <span className="text-xs font-bold text-red-900">Toplam Servis Gideri</span>
                                        <span className="font-bold text-red-900 text-sm">-{getTotalAmount(serviceData.expenses).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Kasa Bölümü */}
                        <div className="bg-white rounded-lg border border-green-200 p-4 shadow-md hover:shadow-lg transition-all duration-300">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center">
                                    <div className="p-1 bg-green-200 rounded-lg mr-2">
                                        <Activity className="w-4 h-4 text-green-700" />
                                    </div>
                                    <h4 className="text-sm font-bold text-green-900">Kasa</h4>
                                </div>
                            </div>

                            {/* Kasa Gelen */}
                            <div className="mb-4">
                                <div className="flex items-center mb-2">
                                    <div className="p-1 bg-green-200 rounded-lg mr-2">
                                        <ArrowUpRight className="w-3 h-3 text-green-700" />
                                    </div>
                                    <h5 className="text-sm font-semibold text-green-800">Kasa Gelen</h5>
                                </div>
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between p-2 bg-white rounded-lg border border-green-200 shadow-sm hover:shadow-md transition-all duration-200">
                                        <span className="text-xs font-medium text-gray-800">Müşteri Ödemeleri</span>
                                        <span className="font-bold text-green-700 text-sm">{(dashboardData.dailyCashFlow.cashPaymentsIncome || 0).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺</span>
                                    </div>
                                    <div className="flex items-center justify-between p-2 bg-white rounded-lg border border-green-200 shadow-sm hover:shadow-md transition-all duration-200">
                                        <span className="text-xs font-medium text-gray-800">Satış Geliri</span>
                                        <span className="font-bold text-green-700 text-sm">{(dashboardData.dailyCashFlow.cashSalesIncome || 0).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺</span>
                                    </div>
                                    <div className="flex items-center justify-between p-2 bg-gradient-to-r from-green-100 to-green-200 rounded-lg border border-green-300 shadow-sm">
                                        <span className="text-xs font-bold text-green-900">Toplam Kasa Gelen</span>
                                        <span className="font-bold text-green-900 text-sm">{(dashboardData.dailyCashFlow.cashIncome || 0).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺</span>
                                    </div>
                                </div>
                            </div>

                            {/* Kasa Giden (yalnızca kasa giderleri) */}
                            <div>
                                <div className="flex items-center mb-2">
                                    <div className="p-1 bg-red-200 rounded-lg mr-2">
                                        <ArrowDownRight className="w-3 h-3 text-red-700" />
                                    </div>
                                    <h5 className="text-sm font-semibold text-red-800">Kasa Giden</h5>
                                </div>
                                <div className="space-y-2">
                                    {cashExpenses.length > 0 ? (
                                        <>
                                            <div className="space-y-2 max-h-32 overflow-y-auto">
                                                {cashExpenses.map((item, index) => (
                                                    <div key={item.id || index} className="flex items-center justify-between p-2 bg-white rounded-lg border border-green-200 shadow-sm hover:shadow-md transition-all duration-200">
                                                        <span className="text-xs font-medium text-gray-800 truncate">
                                                            {item.description || `Gider ${index + 1}`}
                                                        </span>
                                                        <span className="font-bold text-red-700 text-sm">
                                                            -{Number(item.amount).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                            <div className="flex items-center justify-between p-2 bg-gradient-to-r from-red-100 to-red-200 rounded-lg border border-red-300 shadow-sm">
                                                <span className="text-xs font-bold text-red-900">Toplam Kasa Giden</span>
                                                <span className="font-bold text-red-900 text-sm">-{getTotalAmount(cashExpenses).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺</span>
                                            </div>
                                        </>
                                    ) : (
                                        <div className="flex items-center justify-between p-2 bg-gradient-to-r from-red-100 to-red-200 rounded-lg border border-red-300 shadow-sm">
                                            <span className="text-xs font-bold text-red-900">Toplam Kasa Giden</span>
                                            <span className="font-bold text-red-900 text-sm">-{getTotalAmount(cashExpenses).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Özet Bölümü */}
                    <div className="mt-4 p-4 bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg border border-gray-200 shadow-md">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            <div className="text-center p-3 bg-gradient-to-br from-green-50 to-green-100 rounded-lg border border-green-200 shadow-sm hover:shadow-md transition-all duration-300">
                                <div className="text-xl font-bold text-green-700 mb-1">
                                    {dashboardData.dailyCashFlow.income.toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺
                                </div>
                                <div className="text-xs font-semibold text-green-800">Toplam Gelir</div>
                            </div>
                            <div className="text-center p-3 bg-gradient-to-br from-red-50 to-red-100 rounded-lg border border-red-200 shadow-sm hover:shadow-md transition-all duration-300">
                                <div className="text-xl font-bold text-red-700 mb-1">
                                    {dashboardData.dailyCashFlow.expenses.toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺
                                </div>
                                <div className="text-xs font-semibold text-red-800">Toplam Gider</div>
                            </div>
                            <div className={`text-center p-3 rounded-lg border shadow-sm hover:shadow-md transition-all duration-300 ${dashboardData.dailyCashFlow.netFlow >= 0
                                    ? 'bg-gradient-to-br from-green-50 to-green-100 border-green-200'
                                    : 'bg-gradient-to-br from-red-50 to-red-100 border-red-200'
                                }`}>
                                <div className={`text-xl font-bold mb-1 ${dashboardData.dailyCashFlow.netFlow >= 0 ? 'text-green-700' : 'text-red-700'
                                    }`}>
                                    {dashboardData.dailyCashFlow.netFlow.toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺
                                </div>
                                <div className={`text-xs font-semibold ${dashboardData.dailyCashFlow.netFlow >= 0 ? 'text-green-800' : 'text-red-800'
                                    }`}>
                                    Net Durum
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </>
        );
    }

    return null;
};

export default DashboardAdminOverview;
