import React from 'react';
import {
    X,
    Phone,
    Mail,
    Calendar,
    Activity,
    ArrowUpRight,
    ArrowDownRight,
    Plus,
    Package
} from 'lucide-react';
import { displayUpperCase } from '../../utils/textUtils';

const DashboardModals = ({
    showActiveCustomersModal,
    setShowActiveCustomersModal,
    activeCustomers,
    loadingActiveCustomers,
    showCashFlowModal,
    setShowCashFlowModal,
    dashboardData,
    getDateRangeText,
    showProfitModal,
    setShowProfitModal,
    showExpenseListModal,
    setShowExpenseListModal,
    showSoldQuantityModal,
    setShowSoldQuantityModal,
    soldProducts,
    loadingSoldProducts,
    showCarSoldQuantityModal,
    setShowCarSoldQuantityModal,
    carSoldProducts,
    loadingCarSoldProducts,
    cashExpenseDraft,
    setCashExpenseDraft,
    cashExpenseRemoved,
    setCashExpenseRemoved,
    cashExpenseDirty,
    setCashExpenseDirty,
    savingCashExpenses,
    setSavingCashExpenses,
    cashExpenseModalLoading,
    addCashExpenseDraft,
    removeCashExpenseDraft,
    handleCashExpenseDraftChange,
    handleSaveCashExpenses,
    getTotalAmount,
    showServiceDataModal,
    setShowServiceDataModal,
    serviceFormDraft,
    setServiceFormDraft,
    serviceFormRemoved,
    setServiceFormRemoved,
    serviceFormDirty,
    setServiceFormDirty,
    savingServiceForm,
    setSavingServiceForm,
    addServiceDraftItem,
    removeServiceDraftItem,
    handleServiceDraftChange,
    handleSaveServiceData
}) => {
    return (
        <>
            {/* Active Customers Modal */}
            {showActiveCustomersModal && (
                <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 md:p-8">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
                        <div className="px-8 py-6 border-b border-gray-200 bg-white">
                            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                                <div>
                                    <h2 className="text-2xl font-semibold text-gray-900 flex items-center gap-3">
                                        <Phone className="w-7 h-7 text-green-600" />
                                        Aktif Müşteriler
                                    </h2>
                                    <p className="text-sm text-gray-500 mt-1">
                                        Son 30 günde işlem yapmış müşteriler.
                                    </p>
                                </div>
                                <button
                                    onClick={() => setShowActiveCustomersModal(false)}
                                    className="text-gray-400 hover:text-gray-600 transition-colors"
                                >
                                    <X className="w-6 h-6" />
                                </button>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto bg-gray-50 px-6 py-6">
                            {loadingActiveCustomers ? (
                                <div className="flex h-full items-center justify-center">
                                    <div className="flex flex-col items-center text-gray-500">
                                        <div className="h-10 w-10 animate-spin rounded-full border-b-2 border-green-500"></div>
                                        <span className="mt-3 text-sm">Aktif müşteriler yükleniyor...</span>
                                    </div>
                                </div>
                            ) : activeCustomers.length === 0 ? (
                                <div className="text-center py-12 text-gray-500">
                                    <Phone className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                                    <p className="text-lg font-medium">Aktif müşteri bulunamadı</p>
                                    <p className="text-sm mt-1">Son 30 günde işlem yapmış müşteri yoktur.</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {activeCustomers.map((customer) => (
                                        <div key={customer.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                                            <div className="flex items-center justify-between">
                                                <div className="flex-1">
                                                    <h3 className="text-lg font-semibold text-gray-900">{displayUpperCase(customer.name)}</h3>
                                                    <div className="mt-2 space-y-1">
                                                        <div className="flex items-center text-sm text-gray-600">
                                                            <Phone className="w-4 h-4 mr-2" />
                                                            {displayUpperCase(customer.phone) || 'TELEFON BİLGİSİ YOK'}
                                                        </div>
                                                        {customer.email && (
                                                            <div className="flex items-center text-sm text-gray-600">
                                                                <Mail className="w-4 h-4 mr-2" />
                                                                {displayUpperCase(customer.email)}
                                                            </div>
                                                        )}
                                                        <div className="flex items-center text-sm text-gray-600">
                                                            <Calendar className="w-4 h-4 mr-2" />
                                                            Son işlem: {new Date(customer.last_transaction_date).toLocaleDateString('tr-TR')}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <div className="text-2xl font-bold text-green-600">
                                                        {customer.total_balance?.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                                                    </div>
                                                    <div className="text-sm text-gray-500">Toplam Bakiye</div>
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

            {/* Cash Flow Modal */}
            {showCashFlowModal && (
                <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 md:p-8">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
                        <div className="px-8 py-6 border-b border-gray-200 bg-white">
                            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                                <div>
                                    <h2 className="text-2xl font-semibold text-gray-900 flex items-center gap-3">
                                        <Activity className="w-7 h-7 text-blue-600" />
                                        Detaylı Nakit Akışı
                                    </h2>
                                    <p className="text-sm text-gray-500 mt-1">
                                        {getDateRangeText()} dönemine ait detaylı nakit akışı bilgileri.
                                    </p>
                                </div>
                                <button
                                    onClick={() => setShowCashFlowModal(false)}
                                    className="text-gray-400 hover:text-gray-600 transition-colors"
                                >
                                    <X className="w-6 h-6" />
                                </button>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto bg-gray-50 px-6 py-6">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                {/* Gelirler */}
                                <div className="space-y-4">
                                    <h3 className="text-lg font-semibold text-green-900">Gelirler</h3>
                                    <div className="space-y-3">
                                        <div className="p-4 bg-green-50 rounded-lg">
                                            <div className="text-center">
                                                <div className="text-3xl font-bold text-green-600">
                                                    {dashboardData.dailyCashFlow.income.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                                                </div>
                                                <div className="text-sm text-gray-600">Toplam Gelir</div>
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <div className="flex justify-between items-center p-3 bg-white rounded border">
                                                <span className="text-sm text-gray-600">Servis Geliri</span>
                                                <span className="font-semibold text-green-600">
                                                    {dashboardData.dailyCashFlow.serviceIncome?.toLocaleString('tr-TR', { minimumFractionDigits: 2 }) || '0.00'} ₺
                                                </span>
                                            </div>
                                            <div className="flex justify-between items-center p-3 bg-white rounded border">
                                                <span className="text-sm text-gray-600">Kasa Geliri</span>
                                                <span className="font-semibold text-green-600">
                                                    {dashboardData.dailyCashFlow.cashIncome?.toLocaleString('tr-TR', { minimumFractionDigits: 2 }) || '0.00'} ₺
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Giderler */}
                                <div className="space-y-4">
                                    <h3 className="text-lg font-semibold text-red-900">Giderler</h3>
                                    <div className="space-y-3">
                                        <div className="p-4 bg-red-50 rounded-lg">
                                            <div className="text-center">
                                                <div className="text-3xl font-bold text-red-600">
                                                    {dashboardData.dailyCashFlow.expenses.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                                                </div>
                                                <div className="text-sm text-gray-600">Toplam Gider</div>
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <div className="flex justify-between items-center p-3 bg-white rounded border">
                                                <span className="text-sm text-gray-600">Servis Gideri</span>
                                                <span className="font-semibold text-red-600">
                                                    -{dashboardData.dailyCashFlow.serviceExpenses?.toLocaleString('tr-TR', { minimumFractionDigits: 2 }) || '0.00'} ₺
                                                </span>
                                            </div>
                                            <div className="flex justify-between items-center p-3 bg-white rounded border">
                                                <span className="text-sm text-gray-600">Kasa Gideri</span>
                                                <span className="font-semibold text-red-600">
                                                    -{dashboardData.dailyCashFlow.cashExpenses?.toLocaleString('tr-TR', { minimumFractionDigits: 2 }) || '0.00'} ₺
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Net Akış */}
                            <div className="mt-6 p-6 bg-gray-50 rounded-lg border-2 border-gray-300">
                                <div className="text-center">
                                    <div className={`text-4xl font-bold ${dashboardData.dailyCashFlow.netFlow >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                        {dashboardData.dailyCashFlow.netFlow.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                                    </div>
                                    <div className="text-lg text-gray-600">Net Nakit Akışı</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Profit Modal */}
            {showProfitModal && (
                <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 md:p-8">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
                        <div className="px-8 py-6 border-b border-gray-200 bg-white">
                            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                                <div>
                                    <h2 className="text-2xl font-semibold text-gray-900 flex items-center gap-3">
                                        <Package className="w-7 h-7 text-green-600" />
                                        Kar Analizi
                                    </h2>
                                    <p className="text-sm text-gray-500 mt-1">
                                        Ürün bazlı kar analizi ve detayları.
                                    </p>
                                </div>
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
                                                        {product.brand}
                                                    </p>
                                                    <div className="flex gap-4 mt-1">
                                                        <p className="text-xs text-blue-600">
                                                            Stok: {product.stock || 0} adet
                                                        </p>
                                                        <p className="text-xs text-green-600">
                                                            Satılan: {product.quantity || 0} adet
                                                        </p>
                                                    </div>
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

            {/* Expense List Modal */}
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

            {/* Service Data Modal */}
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

            {/* Sold Quantity Modal */}
            {showSoldQuantityModal && (
                <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 md:p-8">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
                        <div className="px-8 py-6 border-b border-gray-200 bg-white">
                            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                                <div>
                                    <h2 className="text-2xl font-semibold text-gray-900 flex items-center gap-3">
                                        <Package className="w-7 h-7 text-green-600" />
                                        Satılan Ürünler
                                    </h2>
                                    <p className="text-sm text-gray-500 mt-1">
                                        Kasa satışlarında satılan ürünlerin detayları.
                                    </p>
                                </div>
                                <button
                                    onClick={() => setShowSoldQuantityModal(false)}
                                    className="text-gray-400 hover:text-gray-600 transition-colors"
                                >
                                    <X className="w-6 h-6" />
                                </button>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto bg-gray-50 px-6 py-6">
                            {loadingSoldProducts ? (
                                <div className="flex h-full items-center justify-center">
                                    <div className="flex flex-col items-center text-gray-500">
                                        <div className="h-10 w-10 animate-spin rounded-full border-b-2 border-green-500"></div>
                                        <span className="mt-3 text-sm">Satılan ürünler yükleniyor...</span>
                                    </div>
                                </div>
                            ) : soldProducts.length === 0 ? (
                                <div className="text-center py-12 text-gray-500">
                                    <Package className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                                    <p className="text-lg font-medium">Satılan ürün bulunamadı</p>
                                    <p className="text-sm mt-1">Bu dönemde kasa satışında ürün satışı yapılmamış.</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {soldProducts.map((product) => (
                                        <div key={product.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                                            <div className="flex items-center justify-between">
                                                <div className="flex-1">
                                                    <h3 className="text-lg font-semibold text-gray-900">{product.name}</h3>
                                                    <div className="mt-2">
                                                        <div className="text-sm text-gray-600">
                                                            Satılan Miktar: {product.quantity} adet
                                                        </div>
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

            {/* Car Sold Quantity Modal */}
            {showCarSoldQuantityModal && (
                <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 md:p-8">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
                        <div className="px-8 py-6 border-b border-gray-200 bg-white">
                            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                                <div>
                                    <h2 className="text-2xl font-semibold text-gray-900 flex items-center gap-3">
                                        <Package className="w-7 h-7 text-blue-600" />
                                        Araç Satış Ürünleri
                                    </h2>
                                    <p className="text-sm text-gray-500 mt-1">
                                        Araç satışlarında satılan ürünlerin detayları ve kullanılan araçlar.
                                    </p>
                                </div>
                                <button
                                    onClick={() => setShowCarSoldQuantityModal(false)}
                                    className="text-gray-400 hover:text-gray-600 transition-colors"
                                >
                                    <X className="w-6 h-6" />
                                </button>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto bg-gray-50 px-6 py-6">
                            {loadingCarSoldProducts ? (
                                <div className="flex h-full items-center justify-center">
                                    <div className="flex flex-col items-center text-gray-500">
                                        <div className="h-10 w-10 animate-spin rounded-full border-b-2 border-blue-500"></div>
                                        <span className="mt-3 text-sm">Araç satış ürünleri yükleniyor...</span>
                                    </div>
                                </div>
                            ) : carSoldProducts.length === 0 ? (
                                <div className="text-center py-12 text-gray-500">
                                    <Package className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                                    <p className="text-lg font-medium">Araç satış ürünü bulunamadı</p>
                                    <p className="text-sm mt-1">Bu dönemde araç satışında ürün satışı yapılmamış.</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {carSoldProducts.map((item, index) => (
                                        <div key={`${item.productId}-${item.carId}-${index}`} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                                            <div className="flex items-center justify-between">
                                                <div className="flex-1">
                                                    <h3 className="text-lg font-semibold text-gray-900">{item.productName}</h3>
                                                    <div className="mt-2 space-y-1">
                                                        <div className="flex items-center text-sm text-gray-600">
                                                            <span className="font-medium">Araç:</span>
                                                            <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-medium">
                                                                {item.carPlate}
                                                            </span>
                                                        </div>
                                                        <div className="text-sm text-gray-600">
                                                            Satılan Miktar: {item.quantity} adet
                                                        </div>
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
        </>
    );
};

export default DashboardModals;
