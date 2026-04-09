import React from 'react';
import { X, Activity, ArrowUpRight, ArrowDownRight, Plus } from 'lucide-react';

const ServiceDataModal = ({
    show,
    onClose,
    loading,
    saving,
    draft = { income: [], expenses: [] },
    removed = { income: [], expenses: [] },
    getDateRangeText,
    addDraftItem,
    removeDraftItem,
    handleDraftChange,
    handleSave,
    getTotalAmount
}) => {
    if (!show) return null;

    const totalIncome = getTotalAmount(draft.income || []);
    const totalExpenses = getTotalAmount(draft.expenses || []);
    const netFlow = totalIncome - totalExpenses;

    return (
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
                            type="button"
                            onClick={onClose}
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
                            {/* Gelirler Bölümü */}
                            <section className="rounded-2xl border border-green-100 bg-white shadow-sm">
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-6 py-5 border-b border-green-100 bg-green-50">
                                    <div className="flex items-center gap-2">
                                        <ArrowUpRight className="w-5 h-5 text-green-600" />
                                        <h3 className="text-lg font-semibold text-green-900">Gelirler</h3>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => addDraftItem('income')}
                                        disabled={saving}
                                        className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        <Plus className="w-4 h-4" />
                                        Yeni Gelir
                                    </button>
                                </div>
                                <div className="px-6 py-5 space-y-4">
                                    {(draft.income || []).length === 0 ? (
                                        <div className="rounded-xl border border-dashed border-green-200 bg-green-50 py-10 text-center text-sm text-green-700">
                                            Henüz gelir eklenmemiş. İlk kaydı ekleyin.
                                        </div>
                                    ) : (
                                        (draft.income || []).map((item, index) => (
                                            <div key={item.id} className="rounded-xl border border-green-100 bg-white shadow-sm transition-shadow hover:shadow-md">
                                                <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_180px_auto] items-start p-5">
                                                    <div className="space-y-2">
                                                        <label className="text-sm font-medium text-gray-700">Gelir Açıklaması</label>
                                                        <input
                                                            type="text"
                                                            value={item.name || ''}
                                                            onChange={(e) => handleDraftChange('income', item.id, 'name', e.target.value)}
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
                                                            onChange={(e) => handleDraftChange('income', item.id, 'amount', e.target.value)}
                                                            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-right text-base font-semibold focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500"
                                                            placeholder="0.00"
                                                        />
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => removeDraftItem('income', item.id)}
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
                                        {totalIncome.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                                    </span>
                                </div>
                            </section>

                            {/* Giderler Bölümü */}
                            <section className="rounded-2xl border border-red-100 bg-white shadow-sm">
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-6 py-5 border-b border-red-100 bg-red-50">
                                    <div className="flex items-center gap-2">
                                        <ArrowDownRight className="w-5 h-5 text-red-600" />
                                        <h3 className="text-lg font-semibold text-red-900">Giderler</h3>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => addDraftItem('expenses')}
                                        disabled={saving}
                                        className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        <Plus className="w-4 h-4" />
                                        Yeni Gider
                                    </button>
                                </div>
                                <div className="px-6 py-5 space-y-4">
                                    {(draft.expenses || []).length === 0 ? (
                                        <div className="rounded-xl border border-dashed border-red-200 bg-red-50 py-10 text-center text-sm text-red-700">
                                            Henüz gider eklenmemiş. İlk kaydı ekleyin.
                                        </div>
                                    ) : (
                                        (draft.expenses || []).map((item, index) => (
                                            <div key={item.id} className="rounded-xl border border-red-100 bg-white shadow-sm transition-shadow hover:shadow-md">
                                                <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_180px_auto] items-start p-5">
                                                    <div className="space-y-2">
                                                        <label className="text-sm font-medium text-gray-700">Gider Açıklaması</label>
                                                        <input
                                                            type="text"
                                                            value={item.name || ''}
                                                            onChange={(e) => handleDraftChange('expenses', item.id, 'name', e.target.value)}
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
                                                            onChange={(e) => handleDraftChange('expenses', item.id, 'amount', e.target.value)}
                                                            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-right text-base font-semibold focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500"
                                                            placeholder="0.00"
                                                        />
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => removeDraftItem('expenses', item.id)}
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
                                        {totalExpenses.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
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
                                            {totalIncome.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600">Toplam Gider</span>
                                        <span className="text-lg font-semibold text-red-600">
                                            {totalExpenses.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600">Net Servis Akışı</span>
                                        <span className={`text-lg font-semibold ${netFlow >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                            {netFlow.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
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
                                <span className="font-medium text-gray-900">Toplam Gelir:</span> {totalIncome.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                            </span>
                            <span>
                                <span className="font-medium text-gray-900">Toplam Gider:</span> {totalExpenses.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                            </span>
                            <span>
                                <span className="font-medium text-gray-900">Net:</span> {netFlow.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                            </span>
                        </div>
                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                onClick={onClose}
                                disabled={saving}
                                className="inline-flex items-center justify-center rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                Kapat
                            </button>
                            <button
                                onClick={handleSave}
                                disabled={saving}
                                className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {saving ? 'Kaydediliyor...' : 'Kaydet'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ServiceDataModal;
