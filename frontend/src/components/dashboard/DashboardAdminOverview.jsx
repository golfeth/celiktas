// Dashboard component - Refactored into smaller components
import React from 'react';
import { Activity, ShoppingBag, ArrowUpRight, ArrowDownRight, Plus, Users, TrendingUp } from 'lucide-react';
import { Section } from './shared';

const DashboardAdminOverview = ({
    dashboardData,
    stats,
    serviceData,
    cashExpenses,
    dateFilter,
    getTotalAmount,
    onServiceDataModalOpen,
    onExpenseListModalOpen,
    fetchCashExpenses,
    setCashExpenseModalLoading,
    setShowActiveCustomersModal,
    setShowProfitModal,
    onSoldQuantityModalOpen,
    onCarSoldQuantityModalOpen,
    section
}) => {
    if (section === 'sales') {
        return (
            <>
                {/* Satışlar Bölümü */}
                <Section
                    title="Satışlar"
                    subtitle="Tüm satış türleri ve performans metrikleri"
                    actions={[
                        <ShoppingBag className="w-5 h-5 mr-2 text-blue-600" />
                    ]}
                >
                    {/* Ana Satış Kartları */}
                    <div className="grid grid-cols-1 gap-6 mb-8">
                        <div className="p-6 bg-blue-50 rounded-lg border-2 border-blue-200">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-700">Toplam Satış</p>
                                    <p className="text-3xl font-bold text-blue-600">{(dashboardData.salesSummary?.totalSalesAmount || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺</p>
                                    <p className="text-xs text-gray-600 mt-1">Tüm satış kanallarından</p>
                                </div>
                                <ShoppingBag className="w-10 h-10 text-blue-600" />
                            </div>
                        </div>
                        <div className="p-6 bg-green-50 rounded-lg border-2 border-green-200 cursor-pointer hover:bg-green-100 transition-colors" onClick={() => {
                            // Profit modal'ı açmak için
                            setShowProfitModal(true);
                        }}>
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-700">Toplam Kar</p>
                                    <p className="text-3xl font-bold text-green-600">{dashboardData.productProfits.totalProfit.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺</p>
                                    <p className="text-xs text-green-700 mt-1">
                                        {dashboardData.productProfits.totalProfit > 0 && dashboardData.productProfits.profitMargin > 0
                                            ? `Kar Marjı: +${dashboardData.productProfits.profitMargin.toFixed(1)}%`
                                            : 'Detayları görmek için tıklayın'}
                                    </p>
                                </div>
                                <TrendingUp className="w-10 h-10 text-green-600" />
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-6">
                        {/* Kasa Satışları */}
                        <div className="space-y-4">
                            <h4 className="text-lg font-semibold text-gray-900 flex items-center">
                                <Activity className="w-5 h-5 mr-2 text-purple-600" />
                                Kasa Satışları
                            </h4>
                            <div className="space-y-3">
                                <div className="p-4 bg-blue-50 rounded-lg">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-gray-700">
                                                {dateFilter === 'today' ? 'Bugünkü Satışlar' : dateFilter === 'week' ? 'Bu Hafta Satışlar' : dateFilter === 'month' ? 'Bu Ay Satışlar' : 'Özel Dönem Satışlar'}
                                            </p>
                                            <p className="text-xl font-bold text-blue-600">{stats.sales.period.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺</p>
                                        </div>
                                        <ShoppingBag className="w-7 h-7 text-blue-600" />
                                    </div>
                                </div>
                                <div className="p-4 bg-green-50 rounded-lg cursor-pointer hover:bg-green-100 transition-colors" onClick={onSoldQuantityModalOpen}>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-gray-700">Satılan Miktar</p>
                                            <p className="text-xl font-bold text-green-600">{stats.sales.quantity.toLocaleString('tr-TR')} adet</p>
                                            <p className="text-xs text-gray-500 mt-1">Detayları görmek için tıklayın</p>
                                        </div>
                                        <ArrowUpRight className="w-7 h-7 text-green-600" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Araç Satışları */}
                        <div className="space-y-4">
                            <h4 className="text-lg font-semibold text-gray-900 flex items-center">
                                <ShoppingBag className="w-5 h-5 mr-2 text-blue-600" />
                                Araç Satışları
                            </h4>
                            <div className="space-y-3">
                                <div className="p-4 bg-blue-50 rounded-lg">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-gray-700">Araç Satış Geliri</p>
                                            <p className="text-xl font-bold text-blue-600">{(dashboardData.carSalesFlow?.income || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺</p>
                                        </div>
                                        <ShoppingBag className="w-7 h-7 text-blue-600" />
                                    </div>
                                </div>
                                <div className="p-4 bg-green-50 rounded-lg cursor-pointer hover:bg-green-100 transition-colors" onClick={onCarSoldQuantityModalOpen}>
                                <div className="flex items-center justify-between">
                                <div>
                                <p className="text-sm font-medium text-gray-700">Satılan Miktar</p>
                                <p className="text-xl font-bold text-green-600">{(dashboardData.carSalesFlow?.transactions || []).reduce((s, t) => s + (parseFloat(t.quantity) || 0), 0).toLocaleString('tr-TR')}</p>
                                    <p className="text-xs text-gray-500 mt-1">Detayları görmek için tıklayın</p>
                                </div>
                                    <ArrowUpRight className="w-7 h-7 text-green-600" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </Section>
            </>
        );
    }

    if (section === 'customers') {
        return (
            <>
                {/* Müşteri Bölümü */}
                <Section
                    title="Müşteri Ödemeleri"
                    subtitle="Günlük müşteri işlem ödemeleri"
                    actions={[
                        <Users className="w-5 h-5 mr-2 text-green-600" />
                    ]}
                >
                    <div className="grid grid-cols-1 gap-6">
                        <div className="p-6 bg-green-50 rounded-lg border-2 border-green-200">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-700">Günlük Müşteri Ödemeleri</p>
                                    <p className="text-3xl font-bold text-green-600">{(dashboardData.dailyCashFlow.cashPaymentsIncome || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺</p>
                                    <p className="text-xs text-gray-600 mt-1">Bugünkü toplam müşteri ödemeleri</p>
                                </div>
                                <Users className="w-10 h-10 text-green-600" />
                            </div>
                        </div>
                    </div>
                </Section>
            </>
        );
    }

    if (section === 'cashflow') {
        return (
            <>
                {/* Nakit Yönetimi */}
                <Section
                    title="Nakit Yönetimi"
                    actions={[
                        <Activity className="w-5 h-5 mr-2 text-purple-600" />
                    ]}
                >
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex space-x-2">
                            <button
                                onClick={onServiceDataModalOpen}
                                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-medium"
                            >
                                <Plus className="w-4 h-4 mr-2" />
                                Servis Verisi Düzenle
                            </button>
                            <button
                                onClick={async () => {
                                    setCashExpenseModalLoading(true);
                                    onExpenseListModalOpen();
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
                                <div className="text-sm text-gray-600">Net</div>
                            </div>
                        </div>
                    </div>
                </Section>
            </>
        );
    }

    return null;
};

export default DashboardAdminOverview;
