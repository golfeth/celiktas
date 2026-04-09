import React from 'react';
import { Award } from 'lucide-react';

const BonusList = ({
    bonuses,
    loading,
    handleEditBonus,
    handleDeleteBonus,
    isDeletingBonus,
    formatDateForDisplay
}) => {
    return (
        <section className="flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-lg hover:shadow-xl transition-all duration-300">
            <header className="border-b border-gray-200 bg-gray-50 px-6 py-4">
                <h2 className="text-xl font-black text-gray-900 mb-2 tracking-tight">PRIMLER</h2>
                <p className="text-sm text-gray-600 font-medium">Seçili dönem prim kayıtları</p>
            </header>
            <div className="flex-1 overflow-y-auto p-6">
                {loading ? (
                    <div className="flex h-full flex-col items-center justify-center">
                        <div className="w-8 h-8 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin mb-3"></div>
                        <p className="text-sm text-gray-500">Veriler yükleniyor...</p>
                    </div>
                ) : bonuses.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center text-center">
                        <Award className="h-16 w-16 text-gray-300 mb-4" />
                        <p className="text-lg font-medium text-gray-700 mb-1">Prim bulunamadı</p>
                        <p className="text-sm text-gray-500">Seçili dönemde prim kaydı bulunmamaktadır</p>
                    </div>
                ) : (
                    <ul className="space-y-3">
                        {bonuses.map((bonus) => (
                            <li
                                key={bonus.id}
                                className="bg-white p-4 rounded-xl border border-gray-200 shadow-md hover:shadow-lg transition-all duration-200"
                            >
                                <div className="mb-3">
                                    <h3 className="text-sm font-bold text-gray-900 mb-0.5">
                                        {bonus.employees?.first_name} {bonus.employees?.last_name}
                                    </h3>
                                    <p className="text-xs text-gray-600">
                                        {formatDateForDisplay(bonus.bonus_date)}
                                    </p>
                                </div>
                                <div className="mb-3">
                                    <div className="group relative overflow-hidden">
                                        <div className="absolute inset-0 bg-green-50 rounded-lg"></div>
                                        <div className="relative p-3 bg-white rounded-lg border border-gray-200 shadow-sm">
                                            <p className="text-xs font-bold text-gray-700 mb-1 tracking-wide">PRIM TUTARI</p>
                                            <p className="text-xl font-black text-green-600">
                                                {parseFloat(bonus.amount).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex justify-end gap-2">
                                    <button
                                        onClick={() => handleEditBonus(bonus)}
                                        disabled={isDeletingBonus === bonus.id}
                                        className="rounded-md px-2.5 py-1 text-xs font-medium text-blue-600 transition-colors hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        Düzenle
                                    </button>
                                    <button
                                        onClick={() => handleDeleteBonus(bonus.id)}
                                        disabled={isDeletingBonus === bonus.id}
                                        className="rounded-md px-2.5 py-1 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {isDeletingBonus === bonus.id ? 'Siliniyor...' : 'Sil'}
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </section>
    );
};

export default BonusList;
