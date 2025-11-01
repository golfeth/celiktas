// Dashboard component - Refactored into smaller components
import React, { useMemo, useState } from 'react';
import { Plus, TrendingUp, TrendingDown, Calendar, BarChart3, Target, Clock } from 'lucide-react';

const DashboardAdminOverview = ({
    dashboardData,
    stats,
    serviceData,
    dateFilter,
    getTotalAmount,
    onServiceDataModalOpen,
    onExpenseListModalOpen,
    onCashIncomeModalOpen,
    setCashExpenseModalLoading,
    setShowActiveCustomersModal,
    setShowProfitModal,
    onSoldQuantityModalOpen,
    onCarSoldQuantityModalOpen,
    cashIncomeData,
    section
}) => {
    const [activeTab, setActiveTab] = useState('daily');

    // Use cashExpenses from dashboardData with memoization
    const cashExpenses = useMemo(() => {
        return dashboardData.expenseData || [];
    }, [dashboardData.expenseData]);

    // Use cashIncomeData with memoization
    const cashIncomeFromManual = useMemo(() => {
        return cashIncomeData || [];
    }, [cashIncomeData]);

    if (section === 'sales') {
        return (
            <>
                {/* Satışlar Bölümü */}
                <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                    <div className="mb-6">
                        <h2 className="text-2xl font-black text-gray-900 mb-2 tracking-tight">SATIŞLAR</h2>
                        <p className="text-sm text-gray-600 font-medium">Satış performansı ve detayları</p>
                    </div>

                    {/* Ana Satış Kartları */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                        <div className="group relative overflow-hidden">
                            <div className="absolute inset-0 bg-primary-50 rounded-xl"></div>
                            <div className="relative p-5 bg-white rounded-xl border border-gray-200 shadow-md hover:shadow-xl transition-all duration-300 hover:scale-[1.02] hover:border-primary-300">
                                <div className="mb-3">
                                    <p className="text-sm font-bold text-gray-700 mb-2 tracking-wide">TOPLAM SATIŞ</p>
                                </div>
                                <p className="text-3xl font-black text-gray-900 mb-2 tracking-tight">
                                    {(dashboardData.salesSummary?.totalSalesAmount || 0).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺
                                </p>
                                <p className="text-xs text-gray-600 font-medium">Toplam gelir</p>
                            </div>
                        </div>

                        <div className="group relative overflow-hidden cursor-pointer" onClick={() => {
                            setShowProfitModal(true);
                        }}>
                            <div className="absolute inset-0 bg-primary-50 rounded-xl"></div>
                            <div className="relative p-5 bg-white rounded-xl border border-gray-200 shadow-md hover:shadow-xl transition-all duration-300 hover:scale-[1.02] hover:border-primary-300">
                                <div className="mb-3">
                                    <p className="text-sm font-bold text-gray-700 mb-2 tracking-wide">TOPLAM KAR</p>
                                </div>
                                <p className="text-3xl font-black text-gray-900 mb-2 tracking-tight">
                                    {(dashboardData.productProfits?.totalProfit || 0).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺
                                </p>
                                <p className="text-xs text-gray-600 font-medium">
                                    {dashboardData.productProfits?.profitMargin > 0
                                        ? `Kar Marjı: +${dashboardData.productProfits.profitMargin.toFixed(1)}%`
                                        : 'Detaylar için tıklayın'}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Kasa Satışları */}
                        <div className="space-y-4">
                            <h4 className="text-lg font-black text-gray-900 tracking-wide">KASA SATIŞLARI</h4>

                            <div className="space-y-3">
                                <div className="p-4 bg-white rounded-xl border border-gray-200 hover:shadow-lg hover:border-primary-300 transition-all duration-300">
                                    <p className="text-sm font-bold text-gray-700 mb-2 tracking-wide">
                                        {(() => {
                                            const start = new Date(dateFilter?.startDate || new Date());
                                            const end = new Date(dateFilter?.endDate || new Date());
                                            const today = new Date();
                                            today.setHours(0, 0, 0, 0);

                                            // Tarih sadece gün bazında karşılaştır (saat dilimini göz ardı et)
                                            const startDay = new Date(start.getFullYear(), start.getMonth(), start.getDate());
                                            const endDay = new Date(end.getFullYear(), end.getMonth(), end.getDate());
                                            const todayDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());

                                            // Bu hafta başlangıç ve bitiş
                                            const startOfWeek = new Date(todayDay);
                                            startOfWeek.setDate(todayDay.getDate() - todayDay.getDay());
                                            const endOfWeek = new Date(startOfWeek);
                                            endOfWeek.setDate(startOfWeek.getDate() + 6);

                                            // Bu ay başlangıç ve bitiş
                                            const startOfMonth = new Date(todayDay.getFullYear(), todayDay.getMonth(), 1);
                                            const endOfMonth = new Date(todayDay.getFullYear(), todayDay.getMonth() + 1, 0);

                                            // Bugün kontrolü
                                            const isToday = startDay.getTime() === todayDay.getTime();

                                            // Bu hafta kontrolü (hafta Pazartesi başlar, Pazar biter)
                                            const isThisWeek = startDay.getTime() <= startOfWeek.getTime() && endDay.getTime() >= endOfWeek.getTime();

                                            // Bu ay kontrolü
                                            const isThisMonth = startDay.getTime() <= startOfMonth.getTime() && endDay.getTime() >= endOfMonth.getTime();

                                            let result;
                                            if (isToday) {
                                                result = 'BUGÜNKÜ SATIŞLAR';
                                            } else if (isThisWeek) {
                                                result = 'BU HAFTA SATIŞLAR';
                                            } else if (isThisMonth) {
                                                result = 'BU AY SATIŞLAR';
                                            } else {
                                                result = 'DÖNEM SATIŞLARI';
                                            }

                                            return result;
                                        })()}
                                    </p>
                                    <p className="text-2xl font-black text-gray-900 tracking-tight">
                                        {stats.sales.period.toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺
                                    </p>
                                </div>

                                <div className="p-4 bg-white rounded-xl border border-gray-200 cursor-pointer hover:shadow-lg hover:scale-[1.02] hover:border-primary-300 transition-all duration-300 active:scale-[0.98]" onClick={onSoldQuantityModalOpen}>
                                    <p className="text-sm font-bold text-gray-700 mb-2 tracking-wide">SATILAN MIKTAR</p>
                                    <p className="text-2xl font-black text-gray-900 mb-1 tracking-tight">
                                        {stats.sales.quantity.toLocaleString('tr-TR')} adet
                                    </p>
                                    <p className="text-xs text-gray-600 font-medium">Detaylar için tıklayın</p>
                                </div>
                            </div>
                        </div>

                        {/* Araç Satışları */}
                        <div className="space-y-4">
                            <h4 className="text-lg font-black text-gray-900 tracking-wide">ARAÇ SATIŞLARI</h4>

                            <div className="space-y-3">
                                <div className="p-4 bg-white rounded-xl border border-gray-200 hover:shadow-lg hover:border-primary-300 transition-all duration-300">
                                    <p className="text-sm font-bold text-gray-700 mb-2 tracking-wide">ARAÇ SATIŞ GELİRİ</p>
                                    <p className="text-2xl font-black text-gray-900 tracking-tight">
                                        {(dashboardData.carSalesFlow?.income || 0).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺
                                    </p>
                                </div>

                                <div className="p-4 bg-white rounded-xl border border-gray-200 cursor-pointer hover:shadow-lg hover:scale-[1.02] hover:border-primary-300 transition-all duration-300 active:scale-[0.98]" onClick={onCarSoldQuantityModalOpen}>
                                    <p className="text-sm font-bold text-gray-700 mb-2 tracking-wide">SATILAN MIKTAR</p>
                                    <p className="text-2xl font-black text-gray-900 mb-1 tracking-tight">
                                        {(dashboardData.carSalesFlow?.transactions || []).reduce((s, t) => s + (parseFloat(t.quantity) || 0), 0).toLocaleString('tr-TR')} adet
                                    </p>
                                    <p className="text-xs text-gray-600 font-medium">Detaylar için tıklayın</p>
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
                <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                    <div className="mb-6">
                        <h2 className="text-2xl font-black text-gray-900 mb-2 tracking-tight">MÜŞTERİ ÖDEMELERİ</h2>
                        <p className="text-sm text-gray-600 font-medium">Müşteri ödemeleri ve istatistikler</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="group relative overflow-hidden">
                            <div className="absolute inset-0 bg-primary-50 rounded-xl"></div>
                            <div className="relative p-5 bg-white rounded-xl border border-gray-200 shadow-md hover:shadow-xl transition-all duration-300 hover:scale-[1.02] hover:border-primary-300">
                                <p className="text-sm font-bold text-gray-700 mb-2 tracking-wide">MÜŞTERİ ÖDEMELERİ</p>
                                <p className="text-3xl font-black text-gray-900 mb-2 tracking-tight">
                                    {(dashboardData.dailyCashFlow.cashPaymentsIncome || 0).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺
                                </p>
                                <p className="text-xs text-gray-600 font-medium">Toplam müşteri ödemeleri</p>
                            </div>
                        </div>

                        <div className="group relative overflow-hidden cursor-pointer" onClick={() => setShowActiveCustomersModal(true)}>
                            <div className="absolute inset-0 bg-primary-50 rounded-xl"></div>
                            <div className="relative p-5 bg-white rounded-xl border border-gray-200 shadow-md hover:shadow-xl transition-all duration-300 hover:scale-[1.02] hover:border-primary-300">
                                <p className="text-sm font-bold text-gray-700 mb-2 tracking-wide">AKTİF MÜŞTERİ</p>
                                <p className="text-3xl font-black text-gray-900 mb-2 tracking-tight">
                                    {dashboardData.dailyCashFlow?.transactions?.length ||
                                        (dashboardData.dailyCashFlow?.cashPaymentsIncome > 0 ? 1 : 0)}
                                </p>
                                <p className="text-xs text-gray-600 font-medium">Müşteri ödemelerini görüntüle</p>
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
                <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                    <div className="mb-6">
                        <h2 className="text-2xl font-black text-gray-900 mb-2 tracking-tight">NAKİT YÖNETİMİ</h2>
                    </div>

                    <div className="flex flex-wrap gap-3 mb-6">
                        <button
                            onClick={onServiceDataModalOpen}
                            className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 text-sm font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 active:scale-95"
                        >
                            <Plus className="w-4 h-4 mr-2" />
                            Servis Verisi
                        </button>
                        <button
                            onClick={onCashIncomeModalOpen}
                            className="flex items-center px-4 py-2 bg-gray-600 text-white rounded-xl hover:bg-gray-700 text-sm font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 active:scale-95"
                        >
                            <Plus className="w-4 h-4 mr-2" />
                            Kasa İşlemleri
                        </button>
                    </div>

                    {/* Ana Nakit Akış Tablosu */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                        {/* Servis Bölümü */}
                        <div className="relative overflow-hidden">
                            <div className="relative bg-white rounded-2xl border border-gray-200 p-5 shadow-lg hover:shadow-xl transition-all duration-300">
                                <h4 className="text-lg font-black text-gray-900 mb-5 tracking-wide">SERVİS</h4>

                                {/* Gelen */}
                                <div className="mb-5">
                                    <h5 className="text-sm font-bold text-gray-700 mb-3 tracking-wide">GELİR</h5>
                                    <div className="space-y-2.5">
                                        {(serviceData.income || []).map((item, index) => (
                                            <div key={item.id} className="flex items-center justify-between p-3 bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200">
                                                <span className="text-sm font-medium text-gray-700">{item.name || `Gelir ${index + 1}`}</span>
                                                <span className="font-bold text-green-600">{item.amount.toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺</span>
                                            </div>
                                        ))}
                                        <div className="flex items-center justify-between p-3 bg-green-50 rounded-xl border-2 border-green-200 shadow-sm">
                                            <span className="text-sm font-bold text-gray-800">TOPLAM SERVİS GELİRİ</span>
                                            <span className="font-bold text-lg text-green-600">{getTotalAmount(serviceData.income || []).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Giden */}
                                <div>
                                    <h5 className="text-sm font-bold text-gray-700 mb-3 tracking-wide">GİDER</h5>
                                    <div className="space-y-2.5">
                                        {(serviceData.expenses || []).map((item, index) => (
                                            <div key={item.id} className="flex items-center justify-between p-3 bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200">
                                                <span className="text-sm font-medium text-gray-700">{item.name || `Gider ${index + 1}`}</span>
                                                <span className="font-bold text-red-600">-{item.amount.toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺</span>
                                            </div>
                                        ))}
                                        <div className="flex items-center justify-between p-3 bg-red-50 rounded-xl border-2 border-red-200 shadow-sm">
                                            <span className="text-sm font-bold text-gray-800">SERVİS GİDERİ</span>
                                            <span className="font-bold text-lg text-red-600">-{getTotalAmount(serviceData.expenses || []).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Kasa Bölümü */}
                        <div className="relative overflow-hidden">
                            <div className="relative bg-white rounded-2xl border border-gray-200 p-5 shadow-lg hover:shadow-xl transition-all duration-300">
                                <h4 className="text-lg font-black text-gray-900 mb-5 tracking-wide">KASA</h4>

                                {/* Kasa Gelen */}
                                <div className="mb-5">
                                    <h5 className="text-sm font-bold text-gray-700 mb-3 tracking-wide">KASA GELİR</h5>
                                    <div className="space-y-2.5">
                                        <div className="flex items-center justify-between p-3 bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200">
                                            <span className="text-sm font-medium text-gray-700">Müşteri Ödemeleri</span>
                                            <span className="font-bold text-green-600">{(dashboardData.dailyCashFlow.cashPaymentsIncome || 0).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺</span>
                                        </div>
                                        <div className="flex items-center justify-between p-3 bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200">
                                            <span className="text-sm font-medium text-gray-700">Satış Geliri</span>
                                            <span className="font-bold text-green-600">{(dashboardData.dailyCashFlow.cashSalesIncome || 0).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺</span>
                                        </div>
                                        {cashIncomeFromManual.map((item, index) => (
                                            <div key={item.id || index} className="flex items-center justify-between p-3 bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200">
                                                <span className="text-sm font-medium text-gray-700 truncate">
                                                    {item.description || `Manuel Gelir ${index + 1}`}
                                                </span>
                                                <span className="font-bold text-green-600">
                                                    {Number(item.amount).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺
                                                </span>
                                            </div>
                                        ))}
                                        <div className="flex items-center justify-between p-3 bg-green-50 rounded-xl border-2 border-green-200 shadow-sm">
                                            <span className="text-sm font-bold text-gray-800">TOPLAM KASA GELİRİ</span>
                                            <span className="font-bold text-lg text-green-600">{(dashboardData.dailyCashFlow.cashIncome || 0).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Kasa Giden */}
                                <div>
                                    <h5 className="text-sm font-bold text-gray-700 mb-3 tracking-wide">KASA GİDER</h5>
                                    <div className="space-y-2.5">
                                        {cashExpenses.length > 0 ? (
                                            <>
                                                <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                                                    {cashExpenses.map((item, index) => (
                                                        <div key={item.id || index} className="flex items-center justify-between p-3 bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200">
                                                            <span className="text-sm font-medium text-gray-700 truncate">
                                                                {item.description || `Gider ${index + 1}`}
                                                            </span>
                                                            <span className="font-bold text-red-600">
                                                                -{Number(item.amount).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>
                                                <div className="flex items-center justify-between p-3 bg-red-50 rounded-xl border-2 border-red-200 shadow-sm">
                                                    <span className="text-sm font-bold text-gray-800">KASA GİDERİ</span>
                                                    <span className="font-bold text-lg text-red-600">-{getTotalAmount(cashExpenses).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺</span>
                                                </div>
                                            </>
                                        ) : (
                                            <div className="flex items-center justify-between p-3 bg-red-50 rounded-xl border-2 border-red-200 shadow-sm">
                                                <span className="text-sm font-bold text-gray-800">TOPLAM KASA GİDEN</span>
                                                <span className="font-bold text-lg text-red-600">-{getTotalAmount(cashExpenses).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Özet Bölümü */}
                    <div className="relative overflow-hidden">
                        <div className="absolute inset-0 bg-gray-50 rounded-2xl"></div>
                        <div className="relative p-5 bg-white rounded-2xl border border-gray-200 shadow-lg">
                            <h4 className="text-lg font-black text-gray-900 mb-4 tracking-wide">FİNANSAL ÖZET</h4>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="group relative overflow-hidden">
                                    <div className="absolute inset-0 bg-green-50"></div>
                                    <div className="relative p-4 bg-white rounded-xl border border-green-200 shadow-md hover:shadow-lg transition-all duration-300 hover:scale-[1.02]">
                                        <div className="text-center">
                                            <div className="text-2xl font-black text-gray-900 mb-1 tracking-tight">
                                                {dashboardData.dailyCashFlow.income.toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺
                                            </div>
                                            <div className="text-sm font-bold text-gray-700 tracking-wide">TOPLAM GELİR</div>
                                        </div>
                                    </div>
                                </div>
                                <div className="group relative overflow-hidden">
                                    <div className="absolute inset-0 bg-red-50"></div>
                                    <div className="relative p-4 bg-white rounded-xl border border-red-200 shadow-md hover:shadow-lg transition-all duration-300 hover:scale-[1.02]">
                                        <div className="text-center">
                                            <div className="text-2xl font-black text-gray-900 mb-1 tracking-tight">
                                                {dashboardData.dailyCashFlow.expenses.toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺
                                            </div>
                                            <div className="text-sm font-bold text-gray-700 tracking-wide">TOPLAM GİDER</div>
                                        </div>
                                    </div>
                                </div>
                                <div className="group relative overflow-hidden">
                                    <div className={`absolute inset-0 ${dashboardData.dailyCashFlow.netFlow >= 0
                                            ? 'bg-green-50'
                                            : 'bg-red-50'
                                        }`}></div>
                                    <div className={`relative p-4 bg-white rounded-xl border shadow-md hover:shadow-lg transition-all duration-300 hover:scale-[1.02] ${dashboardData.dailyCashFlow.netFlow >= 0
                                            ? 'border-green-200'
                                            : 'border-red-200'
                                        }`}>
                                        <div className="text-center">
                                            <div className={`text-2xl font-black mb-1 tracking-tight ${dashboardData.dailyCashFlow.netFlow >= 0
                                                    ? 'text-green-600'
                                                    : 'text-red-600'
                                                }`}>
                                                {dashboardData.dailyCashFlow.netFlow.toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺
                                            </div>
                                            <div className="text-sm font-bold text-gray-700 tracking-wide">NET DURUM</div>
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

    if (section === 'financial-summary') {
        // Helper function to format date
        const formatDate = (dateStr) => {
            const date = new Date(dateStr);
            return date.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' });
        };

        // Helper function to get day name
        const getDayName = (dateStr) => {
            const date = new Date(dateStr);
            return date.toLocaleDateString('tr-TR', { weekday: 'short' });
        };

        return (
            <>
                {/* Modern Financial Report */}
                <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-lg hover:shadow-xl transition-all duration-300">
                    {/* Header */}
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h2 className="text-2xl font-black text-gray-900 mb-2 tracking-tight flex items-center gap-2">
                                <BarChart3 className="w-7 h-7 text-primary-600" />
                                FİNANSAL RAPORLAR
                            </h2>
                        </div>
                    </div>

                    {/* Financial Summary Tabs - Always Visible */}
                    <div className="bg-white rounded-2xl border border-gray-200 shadow-md overflow-hidden mb-8">
                            <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-6 py-4 border-b border-gray-200">
                                <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                    <BarChart3 className="w-5 h-5 text-primary-600" />
                                    Finansal Detaylar
                                </h3>
                            </div>

                            {/* Tabs */}
                            <div className="flex border-b border-gray-200">
                                <button
                                    onClick={() => setActiveTab('daily')}
                                    className={`flex-1 px-6 py-4 text-sm font-medium transition-colors flex items-center justify-center gap-2 ${
                                        activeTab === 'daily'
                                            ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50/50'
                                            : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                                    }`}
                                >
                                    <Calendar className="w-4 h-4" />
                                    Günlük
                                </button>
                                <button
                                    onClick={() => setActiveTab('weekly')}
                                    className={`flex-1 px-6 py-4 text-sm font-medium transition-colors flex items-center justify-center gap-2 ${
                                        activeTab === 'weekly'
                                            ? 'text-purple-600 border-b-2 border-purple-600 bg-purple-50/50'
                                            : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                                    }`}
                                >
                                    <Target className="w-4 h-4" />
                                    Haftalık
                                </button>
                                <button
                                    onClick={() => setActiveTab('monthly')}
                                    className={`flex-1 px-6 py-4 text-sm font-medium transition-colors flex items-center justify-center gap-2 ${
                                        activeTab === 'monthly'
                                            ? 'text-amber-600 border-b-2 border-amber-600 bg-amber-50/50'
                                            : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                                    }`}
                                >
                                    <Clock className="w-4 h-4" />
                                    Aylık
                                </button>
                            </div>

                            {/* Tab Content */}
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Tarih / Dönem</th>
                                            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">Gelir</th>
                                            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">Gider</th>
                                            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">Net</th>
                                            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">Durum</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200">
                                        {/* Daily Tab */}
                                        {activeTab === 'daily' && dashboardData.financialSummary?.daily?.dailyData && dashboardData.financialSummary.daily.dailyData.length > 0 && (
                                            dashboardData.financialSummary.daily.dailyData
                                                .sort((a, b) => new Date(b.date) - new Date(a.date))
                                                .map((day, index) => (
                                                <tr key={day.date} className={`hover:bg-gray-50 transition-colors ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="flex flex-col">
                                                            <span className="text-sm font-medium text-gray-900">
                                                                {getDayName(day.date)} {formatDate(day.date)}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-right">
                                                        <span className="text-sm font-semibold text-green-600">
                                                            +{(parseFloat(day.total_income || 0)).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-right">
                                                        <span className="text-sm font-semibold text-red-600">
                                                            -{(parseFloat(day.total_expense || 0)).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-right">
                                                        <div className="flex items-center justify-end gap-1">
                                                            <span className={`text-sm font-bold ${(parseFloat(day.net_amount || 0)) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                                {(parseFloat(day.net_amount || 0)).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-right">
                                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${(parseFloat(day.net_amount || 0)) >= 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                            {(parseFloat(day.net_amount || 0)) >= 0 ? 'Pozitif' : 'Negatif'}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))
                                        )}

                                        {/* Weekly Tab */}
                                        {activeTab === 'weekly' && dashboardData.financialSummary?.weekly?.dailyData && dashboardData.financialSummary.weekly.dailyData.length > 0 && (
                                            dashboardData.financialSummary.weekly.dailyData
                                                .sort((a, b) => new Date(b.date) - new Date(a.date))
                                                .slice(0, 10) // Son 10 hafta
                                                .map((week, index) => {
                                                    const weekDate = new Date(week.date);
                                                    const weekStart = new Date(weekDate);
                                                    weekStart.setDate(weekDate.getDate() - weekDate.getDay());
                                                    const weekEnd = new Date(weekStart);
                                                    weekEnd.setDate(weekStart.getDate() + 6);
                                                    const weekNumber = Math.ceil((((weekStart - new Date(weekDate.getFullYear(), 0, 1)) / 86400000) + weekStart.getDay() + 1) / 7);

                                                    return (
                                                        <tr key={week.date} className={`hover:bg-gray-50 transition-colors ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}>
                                                            <td className="px-6 py-4 whitespace-nowrap">
                                                                <div className="flex flex-col">
                                                                    <span className="text-sm font-medium text-gray-900">
                                                                        {weekNumber}. Hafta ({weekStart.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit' })} - {weekEnd.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit' })})
                                                                    </span>
                                                                </div>
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap text-right">
                                                                <span className="text-sm font-semibold text-green-600">
                                                                    +{(parseFloat(week.total_income || 0)).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺
                                                                </span>
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap text-right">
                                                                <span className="text-sm font-semibold text-red-600">
                                                                    -{(parseFloat(week.total_expense || 0)).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺
                                                                </span>
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap text-right">
                                                                <div className="flex items-center justify-end gap-1">
                                                                    <span className={`text-sm font-bold ${(parseFloat(week.net_amount || 0)) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                                        {(parseFloat(week.net_amount || 0)).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺
                                                                    </span>
                                                                </div>
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap text-right">
                                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${(parseFloat(week.net_amount || 0)) >= 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                                    {(parseFloat(week.net_amount || 0)) >= 0 ? 'Pozitif' : 'Negatif'}
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    );
                                                })
                                        )}

                                        {/* Monthly Tab */}
                                        {activeTab === 'monthly' && dashboardData.financialSummary?.monthly?.dailyData && dashboardData.financialSummary.monthly.dailyData.length > 0 && (
                                            dashboardData.financialSummary.monthly.dailyData
                                                .sort((a, b) => new Date(b.date) - new Date(a.date))
                                                .slice(0, 12) // Son 12 ay
                                                .map((month, index) => {
                                                    const monthDate = new Date(month.date);
                                                    const monthName = monthDate.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' });

                                                    return (
                                                        <tr key={month.date} className={`hover:bg-gray-50 transition-colors ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}>
                                                            <td className="px-6 py-4 whitespace-nowrap">
                                                                <div className="flex flex-col">
                                                                    <span className="text-sm font-medium text-gray-900">
                                                                        {monthName}
                                                                    </span>
                                                                </div>
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap text-right">
                                                                <span className="text-sm font-semibold text-green-600">
                                                                    +{(parseFloat(month.total_income || 0)).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺
                                                                </span>
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap text-right">
                                                                <span className="text-sm font-semibold text-red-600">
                                                                    -{(parseFloat(month.total_expense || 0)).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺
                                                                </span>
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap text-right">
                                                                <div className="flex items-center justify-end gap-1">
                                                                    <span className={`text-sm font-bold ${(parseFloat(month.net_amount || 0)) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                                        {(parseFloat(month.net_amount || 0)).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺
                                                                    </span>
                                                                </div>
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap text-right">
                                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${(parseFloat(month.net_amount || 0)) >= 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                                    {(parseFloat(month.net_amount || 0)) >= 0 ? 'Pozitif' : 'Negatif'}
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    );
                                                })
                                        )}

                                        {/* Empty State */}
                                        {((activeTab === 'daily' && (!dashboardData.financialSummary?.daily?.dailyData || dashboardData.financialSummary.daily.dailyData.length === 0)) ||
                                          (activeTab === 'weekly' && (!dashboardData.financialSummary?.weekly?.dailyData || dashboardData.financialSummary.weekly.dailyData.length === 0)) ||
                                          (activeTab === 'monthly' && (!dashboardData.financialSummary?.monthly?.dailyData || dashboardData.financialSummary.monthly.dailyData.length === 0))) && (
                                            <tr>
                                                <td colSpan="5" className="px-6 py-12 text-center">
                                                    <div className="flex flex-col items-center justify-center">
                                                        <BarChart3 className="w-12 h-12 text-gray-400 mb-4" />
                                                        <p className="text-sm text-gray-600 font-medium">Bu dönem için finansal veri bulunamadı</p>
                                                        <p className="text-xs text-gray-500 mt-1">Finansal işlemler yaptığınızda burada görünecek</p>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                    {/* Summary Cards */}
                    <div className="flex gap-4 mb-8">
                        {/* Daily View - Last 7 Days */}
                        <div className="flex-1 relative overflow-hidden bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] border border-blue-200">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-300/20 rounded-full -mr-16 -mt-16"></div>
                            <div className="relative">
                                <div className="flex items-center justify-between mb-4">
                                    <div>
                                        <h4 className="text-sm font-bold uppercase tracking-wide text-blue-900">Son 7 Gün</h4>
                                        <p className="text-xs text-blue-700/80 mt-1">
                                            Günlük finansal akış
                                        </p>
                                    </div>
                                    <Calendar className="w-6 h-6 text-blue-600" />
                                </div>
                                <div className="space-y-1 max-h-96 overflow-y-auto pr-2">
                                    {(dashboardData.financialSummary?.daily?.dailyData && dashboardData.financialSummary.daily.dailyData.length > 0) ? (
                                        dashboardData.financialSummary.daily.dailyData
                                            .sort((a, b) => new Date(b.date) - new Date(a.date))
                                            .slice(0, 7)
                                            .map((day) => (
                                                <div key={day.date} className="flex items-center justify-between p-2 rounded-lg bg-white/60 hover:bg-white/90 transition-all duration-200 hover:shadow-md group">
                                                    <div className="flex items-center gap-3 flex-1">
                                                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center">
                                                            <span className="text-sm font-bold text-blue-800">
                                                                {(() => {
                                                                    const dayName = new Date(day.date).toLocaleDateString('tr-TR', { weekday: 'short' });
                                                                    const dayNum = new Date(day.date).getDate();
                                                                    return (
                                                                        <>
                                                                            <div className="text-xs">{dayName}</div>
                                                                            <div className="text-xs font-black">{dayNum}</div>
                                                                        </>
                                                                    );
                                                                })()}
                                                            </span>
                                                        </div>
                                                        <div className="flex flex-col">
                                                            <span className="text-xs font-medium text-blue-800">
                                                                {new Date(day.date).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}
                                                            </span>
                                                            <div className="flex items-center gap-2 mt-1">
                                                                <span className="text-xs text-gray-600">Net:</span>
                                                                <span className="text-sm font-semibold text-blue-700">
                                                                    {(parseFloat(day.net_amount || 0)).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-3">
                                                        <div className="text-right">
                                                            <div className="text-xs text-green-600">+{(parseFloat(day.total_income || 0)).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺</div>
                                                            <div className="text-xs text-red-600">-{(parseFloat(day.total_expense || 0)).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺</div>
                                                        </div>
                                                        <div className="w-10 h-10 rounded-full flex items-center justify-center bg-gradient-to-br from-blue-200 to-blue-300 group-hover:from-blue-300 group-hover:to-blue-400 transition-all">
                                                            {(parseFloat(day.net_amount || 0)) >= 0 ?
                                                                <TrendingUp className="w-5 h-5 text-green-600" /> :
                                                                <TrendingDown className="w-5 h-5 text-red-600" />
                                                            }
                                                        </div>
                                                    </div>
                                                </div>
                                            ))
                                    ) : (
                                        <div className="text-center py-12 text-blue-600/80 text-sm">
                                            <Calendar className="w-12 h-12 mx-auto mb-3 opacity-50" />
                                            <p className="text-sm text-blue-700/80">Veri bulunamadı</p>
                                            <p className="text-xs text-blue-600/60 mt-1">Sistem her gece otomatik veri toplar</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Weekly Summary */}
                        <div className="flex-1 relative overflow-hidden bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] border border-purple-200">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-300/20 rounded-full -mr-16 -mt-16"></div>
                            <div className="relative">
                                <div className="flex items-center justify-between mb-4">
                                    <h4 className="text-sm font-bold uppercase tracking-wide text-purple-900">Haftalık Toplam</h4>
                                    <Target className="w-5 h-5 text-purple-600" />
                                </div>
                                <div className="space-y-3">
                                    <div>
                                        <div className="text-xs text-purple-700/80 mb-1">Gelir</div>
                                        <div className="text-2xl font-bold text-purple-900">
                                            {(dashboardData.financialSummary?.weekly?.totalIncome || 0).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-xs text-purple-700/80 mb-1">Gider</div>
                                        <div className="text-xl font-semibold text-purple-800">
                                            {(dashboardData.financialSummary?.weekly?.totalExpense || 0).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺
                                        </div>
                                    </div>
                                    <div className="border-t border-purple-300/50 pt-2">
                                        <div className="flex items-center gap-1">
                                            {(dashboardData.financialSummary?.weekly?.netAmount || 0) >= 0 ?
                                                <TrendingUp className="w-4 h-4 text-green-600" /> :
                                                <TrendingDown className="w-4 h-4 text-red-600" />
                                            }
                                            <div className="text-xs text-purple-700/80">Net</div>
                                        </div>
                                        <div className={`text-2xl font-black ${(dashboardData.financialSummary?.weekly?.netAmount || 0) >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                                            {(dashboardData.financialSummary?.weekly?.netAmount || 0).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Monthly Summary */}
                        <div className="flex-1 relative overflow-hidden bg-gradient-to-br from-amber-50 to-orange-100 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] border border-orange-200">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-orange-300/20 rounded-full -mr-16 -mt-16"></div>
                            <div className="relative">
                                <div className="flex items-center justify-between mb-4">
                                    <h4 className="text-sm font-bold uppercase tracking-wide text-orange-900">Aylık Toplam</h4>
                                    <BarChart3 className="w-5 h-5 text-orange-600" />
                                </div>
                                <div className="space-y-3">
                                    <div>
                                        <div className="text-xs text-orange-700/80 mb-1">Gelir</div>
                                        <div className="text-2xl font-bold text-orange-900">
                                            {(dashboardData.financialSummary?.monthly?.totalIncome || 0).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-xs text-orange-700/80 mb-1">Gider</div>
                                        <div className="text-xl font-semibold text-orange-800">
                                            {(dashboardData.financialSummary?.monthly?.totalExpense || 0).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺
                                        </div>
                                    </div>
                                    <div className="border-t border-orange-300/50 pt-2">
                                        <div className="flex items-center gap-1">
                                            {(dashboardData.financialSummary?.monthly?.netAmount || 0) >= 0 ?
                                                <TrendingUp className="w-4 h-4 text-green-600" /> :
                                                <TrendingDown className="w-4 h-4 text-red-600" />
                                            }
                                            <div className="text-xs text-orange-700/80">Net</div>
                                        </div>
                                        <div className={`text-2xl font-black ${(dashboardData.financialSummary?.monthly?.netAmount || 0) >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                                            {(dashboardData.financialSummary?.monthly?.netAmount || 0).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Yearly Summary */}
                        <div className="flex-1 relative overflow-hidden bg-gradient-to-br from-indigo-50 to-blue-100 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] border border-indigo-200">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-300/20 rounded-full -mr-16 -mt-16"></div>
                            <div className="relative">
                                <div className="mb-4">
                                    <h4 className="text-sm font-bold uppercase tracking-wide text-indigo-900">Yıllık Toplam</h4>
                                </div>
                                <div className="space-y-3">
                                    <div>
                                        <div className="text-xs text-indigo-700/80 mb-1">Gelir</div>
                                        <div className="text-2xl font-bold text-indigo-900">
                                            {(dashboardData.financialSummary?.yearly?.totalIncome || 0).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-xs text-indigo-700/80 mb-1">Gider</div>
                                        <div className="text-xl font-semibold text-indigo-800">
                                            {(dashboardData.financialSummary?.yearly?.totalExpense || 0).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺
                                        </div>
                                    </div>
                                    <div className="border-t border-indigo-300/50 pt-2">
                                        <div className="flex items-center gap-1">
                                            {(dashboardData.financialSummary?.yearly?.netAmount || 0) >= 0 ?
                                                <TrendingUp className="w-4 h-4 text-green-600" /> :
                                                <TrendingDown className="w-4 h-4 text-red-600" />
                                            }
                                            <div className="text-xs text-indigo-700/80">Net</div>
                                        </div>
                                        <div className={`text-2xl font-black ${(dashboardData.financialSummary?.yearly?.netAmount || 0) >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                                            {(dashboardData.financialSummary?.yearly?.netAmount || 0).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Empty State - REMOVED: Cards are always visible */}
                </div>
            </>
        );
    }

    return null;
};

export default DashboardAdminOverview;
