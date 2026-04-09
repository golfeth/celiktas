import React, { useState } from 'react';
import { History, ArrowRight, Trash2 } from 'lucide-react';
import Modal from '../Modal';

const CarHistoryModal = ({
    isOpen,
    onClose,
    selectedCar,
    history,
    loading,
    onDeleteItem
}) => {
    const [tab, setTab] = useState('all');

    const filteredHistory = history.filter(item => {
        if (tab === 'all') return true;
        if (tab === 'in') return item.quantity > 0;
        if (tab === 'out') return item.quantity < 0;
        return true;
    });

    return (
        <Modal
            isOpen={isOpen && !!selectedCar}
            onClose={onClose}
            title="Araç Stok Geçmişi"
            description={selectedCar?.plate}
            icon={History}
            maxWidth="5xl"
            footer={
                <button
                    onClick={onClose}
                    className="px-6 py-2.5 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition-colors"
                >
                    Kapat
                </button>
            }
        >
            <div className="flex flex-col max-h-[70vh]">
                <div className="flex items-center gap-1 mb-6 p-1 bg-gray-100/50 rounded-xl w-fit">
                    {[
                        { id: 'all', label: 'Tüm Hareketler', color: 'indigo' },
                        { id: 'in', label: 'Gelen Stok', color: 'green' },
                        { id: 'out', label: 'Çıkan Stok', color: 'red' }
                    ].map(t => (
                        <button
                            key={t.id}
                            onClick={() => setTab(t.id)}
                            className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all ${tab === t.id
                                ? `bg-white text-${t.color}-600 shadow-sm`
                                : 'text-gray-500 hover:text-gray-700 hover:bg-white/50'
                                }`}
                        >
                            {t.label}
                        </button>
                    ))}
                </div>

                <div className="flex-1 overflow-y-auto pr-1">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-12 text-gray-500">
                            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600 mb-4"></div>
                            <p>Veriler yükleniyor...</p>
                        </div>
                    ) : filteredHistory.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                            <History className="h-12 w-12 mb-4 text-gray-200" />
                            <p>Seçilen kategoride hareket bulunmuyor.</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="sticky top-0 bg-gray-50 z-10">
                                    <tr>
                                        <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Tarih</th>
                                        <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">İşlem</th>
                                        <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500">Ürün</th>
                                        <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 text-center">Stok Değişimi</th>
                                        <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 text-right">Miktar</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {filteredHistory.map((item) => (
                                        <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-4 py-4 whitespace-nowrap">
                                                <div className="flex flex-col text-xs">
                                                    <span className="font-medium text-gray-900">{new Date(item.date).toLocaleDateString('tr-TR')}</span>
                                                    <span className="text-gray-500">{new Date(item.date).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}</span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap">
                                                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-tight ${item.typeKey === 'transfer_in' ? 'bg-green-100 text-green-800' :
                                                    item.typeKey === 'sale' ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'
                                                    }`}>
                                                    {item.type}
                                                </span>
                                            </td>
                                            <td className="px-4 py-4">
                                                <div className="flex flex-col">
                                                    <span className="text-sm font-semibold text-gray-900">{item.productBrand}</span>
                                                    <span className="text-xs text-gray-600">{item.productName}</span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap text-center">
                                                <div className="flex items-center justify-center gap-2">
                                                    <span className="text-xs text-gray-400 font-medium">{item.prevBalance}</span>
                                                    <ArrowRight className="w-3 h-3 text-gray-300" />
                                                    <span className="text-sm font-bold text-gray-700">{item.newBalance}</span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap text-right">
                                                <div className="flex items-center justify-end gap-3">
                                                    <span className={`text-sm font-bold ${item.quantity > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                        {item.quantity > 0 ? '+' : ''}{item.quantity}
                                                    </span>
                                                    <button
                                                        onClick={() => onDeleteItem(item)}
                                                        className="p-1 text-gray-300 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                                                        title="Sil"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </Modal>
    );
};

export default CarHistoryModal;
