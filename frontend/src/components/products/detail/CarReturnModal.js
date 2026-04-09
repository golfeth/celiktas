import React, { useState, useEffect } from 'react';
import { ArrowLeftRight, Package, X } from 'lucide-react';

const CarReturnModal = ({ isOpen, onClose, options, summary, loading, onReturn, onRefresh }) => {
    const [selectedCarId, setSelectedCarId] = useState('');
    const [quantity, setQuantity] = useState('');

    useEffect(() => {
        if (isOpen) {
            onRefresh();
        }
    }, [isOpen, onRefresh]);

    useEffect(() => {
        if (options.length > 0 && !selectedCarId) {
            setSelectedCarId(options[0].carId);
        }
    }, [options, selectedCarId]);

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        onReturn({ carId: selectedCarId, quantity });
    };

    const selectedCar = options.find(o => o.carId === selectedCarId);
    const available = selectedCar ? selectedCar.quantity : 0;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-xl max-h-[90vh] overflow-hidden">
                <div className="px-6 py-4 border-b flex items-center justify-between">
                    <h2 className="text-lg font-semibold flex items-center text-gray-900">
                        <ArrowLeftRight className="w-5 h-5 mr-2 text-indigo-600" />
                        Geri Transfer (Araçtan Depoya)
                    </h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
                </div>

                <div className="p-6">
                    {options.length === 0 ? (
                        <div className="py-10 text-center text-gray-500">
                            <Package className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                            <p>Geri transfer yapılabilecek araç stoku bulunmuyor.</p>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Araç Seçin</label>
                                <select
                                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                                    value={selectedCarId}
                                    onChange={e => { setSelectedCarId(e.target.value); setQuantity(''); }}
                                >
                                    <option value="">Araç seçin...</option>
                                    {options.map(o => (
                                        <option key={o.carId} value={o.carId}>{o.plate} (Stok: {o.quantity})</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">İade Miktarı</label>
                                <input
                                    type="number"
                                    required
                                    min="1"
                                    max={available}
                                    value={quantity}
                                    onChange={e => setQuantity(e.target.value)}
                                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                                    placeholder="İade edilecek miktar"
                                />
                                {selectedCarId && <p className="mt-1 text-xs text-info">Maksimum: {available}</p>}
                            </div>

                            <div className="bg-gray-50 p-3 rounded-lg flex justify-between text-sm">
                                <span className="text-gray-600">Toplam araç stoku:</span>
                                <span className="font-bold">{summary}</span>
                            </div>

                            <div className="flex justify-end gap-3 pt-4 border-t">
                                <button type="button" onClick={onClose} className="px-5 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">İptal</button>
                                <button type="submit" disabled={loading || !selectedCarId || !quantity} className="px-5 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50">
                                    {loading ? 'İşleniyor...' : 'Geri Transferi Kaydet'}
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CarReturnModal;
