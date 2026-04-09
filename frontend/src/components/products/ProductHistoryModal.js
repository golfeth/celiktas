import React from 'react';
import { Plus, Minus, ArrowRight, Trash2, History } from 'lucide-react';
import Modal from '../Modal';

const ProductHistoryModal = ({
    isOpen,
    onClose,
    loading,
    history,
    tab,
    setTab,
    handleDeleteSale,
    handleDeleteMovement
}) => {
    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Stok Geçmişi" width="800px">
            <div className="flex flex-col h-[600px]">
                <div className="flex gap-4 border-b border-gray-200 mb-4 pb-1">
                    {['all', 'in', 'out'].map(t => (
                        <button
                            key={t}
                            onClick={() => setTab(t)}
                            className={`px-4 py-2 text-sm font-medium transition-colors relative ${tab === t ? (t === 'in' ? 'text-green-600' : t === 'out' ? 'text-red-600' : 'text-blue-600') : 'text-gray-500'
                                }`}
                        >
                            {t === 'all' ? 'Tüm Hareketler' : t === 'in' ? 'Gelen Stok' : 'Çıkan Stok'}
                            {tab === t && <div className={`absolute bottom-[-1px] left-0 w-full h-0.5 ${t === 'in' ? 'bg-green-600' : t === 'out' ? 'bg-red-600' : 'bg-blue-600'
                                }`} />}
                        </button>
                    ))}
                </div>

                <div className="flex-1 overflow-auto">
                    {loading ? (
                        <div className="flex items-center justify-center h-full">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
                        </div>
                    ) : history.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-gray-500">
                            <History size={48} className="mb-4 opacity-20" />
                            <p>Bu ürün için henüz bir hareket bulunmuyor.</p>
                        </div>
                    ) : (
                        <div className="space-y-3 pr-2">
                            {history
                                .filter(item => tab === 'all' || (tab === 'in' ? item.quantity > 0 : item.quantity < 0))
                                .map((item) => (
                                    <div key={item.id} className="bg-white border border-gray-100 rounded-xl p-4 hover:shadow-md group">
                                        <div className="flex justify-between items-start">
                                            <div className="flex gap-4">
                                                <div className={`p-3 rounded-xl ${item.quantity > 0 ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                                                    {item.quantity > 0 ? <Plus size={20} /> : <Minus size={20} />}
                                                </div>
                                                <div>
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${item.type === 'Araç Transferi' ? 'bg-purple-100 text-purple-800' :
                                                                item.typeKey === 'inflow' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                                            }`}>
                                                            {item.type}
                                                        </span>
                                                        <span className="text-[10px] text-gray-400">{new Date(item.date).toLocaleString('tr-TR')}</span>
                                                    </div>
                                                    <p className="text-sm font-semibold text-gray-800">
                                                        {item.quantity > 0 ? '+' : ''}{item.quantity} Adet
                                                        <span className="mx-2 text-gray-300">|</span>
                                                        <span className="text-gray-500 text-xs">
                                                            Bakiye: <span className="font-medium">{item.prevBalance}</span>
                                                            <ArrowRight size={10} className="inline mx-1" />
                                                            <span className="font-bold text-gray-900">{item.newBalance}</span>
                                                        </span>
                                                    </p>
                                                    {item.notes && <p className="text-xs text-gray-500 mt-1 italic">"{item.notes}"</p>}
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => {
                                                    const rawId = item.id.split('-')[1];
                                                    if (item.id.startsWith('s-')) handleDeleteSale(rawId, Math.abs(item.quantity), item.productId);
                                                    else if (item.id.startsWith('m-')) handleDeleteMovement(rawId);
                                                }}
                                                className="p-2 text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                        </div>
                    )}
                </div>
            </div>
        </Modal>
    );
};

export default ProductHistoryModal;
