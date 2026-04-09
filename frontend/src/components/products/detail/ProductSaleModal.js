import React, { useState, useEffect } from 'react';
import { ShoppingCart, X } from 'lucide-react';

const ProductSaleModal = ({ product, isOpen, onClose, onSave, editingSale, loading }) => {
    const [formData, setFormData] = useState({
        quantity: '',
        unitPrice: '',
        totalPrice: '',
        notes: ''
    });

    useEffect(() => {
        if (isOpen) {
            if (editingSale) {
                setFormData({
                    quantity: editingSale.quantity.toString(),
                    unitPrice: editingSale.unit_price.toString(),
                    totalPrice: editingSale.total_price.toString(),
                    notes: editingSale.notes || ''
                });
            } else {
                setFormData({
                    quantity: '',
                    unitPrice: product.price ? product.price.toString() : '',
                    totalPrice: '',
                    notes: ''
                });
            }
        }
    }, [isOpen, editingSale, product]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        const newFormData = { ...formData, [name]: value };

        if (name === 'quantity' || name === 'unitPrice') {
            const q = parseFloat(name === 'quantity' ? value : formData.quantity) || 0;
            const p = parseFloat(name === 'unitPrice' ? value : formData.unitPrice) || 0;
            newFormData.totalPrice = (q * p).toFixed(2);
        }
        setFormData(newFormData);
    };

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({
            quantity: parseFloat(formData.quantity),
            unitPrice: parseFloat(formData.unitPrice),
            totalPrice: parseFloat(formData.totalPrice),
            notes: formData.notes
        });
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[95vh] overflow-hidden">
                <div className="bg-gradient-to-r from-green-600 to-green-700 px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <ShoppingCart className="h-6 w-6 text-white" />
                        <h2 className="text-xl font-semibold text-white">{editingSale ? 'Satış Düzenle' : 'Satış Yap'}</h2>
                    </div>
                    <button onClick={onClose} className="text-green-100 hover:text-white transition-colors"><X className="w-6 h-6" /></button>
                </div>

                <div className="p-6 overflow-y-auto max-h-[calc(95vh-120px)]">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="bg-gray-50 rounded-lg p-4 grid grid-cols-2 gap-4 text-sm">
                            <div><span className="font-medium text-gray-500">Ürün:</span> <p className="font-bold">{product.name}</p></div>
                            <div><span className="font-medium text-gray-500">Mevcut Stok:</span> <p className="font-bold text-blue-600">{product.stock}</p></div>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Miktar *</label>
                                <input type="number" required name="quantity" min="1" max={product.stock + (editingSale?.quantity || 0)} value={formData.quantity} onChange={handleInputChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Birim Fiyat (₺) *</label>
                                <input type="number" required name="unitPrice" step="0.01" value={formData.unitPrice} onChange={handleInputChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Toplam Tutar (₺)</label>
                                <input type="number" readOnly value={formData.totalPrice} className="w-full px-4 py-2 border bg-gray-100 font-bold text-green-600 rounded-lg" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Notlar</label>
                                <textarea name="notes" value={formData.notes} onChange={handleInputChange} rows="2" className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500"></textarea>
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 pt-6 border-t">
                            <button type="button" onClick={onClose} className="px-6 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">İptal</button>
                            <button type="submit" disabled={loading} className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50">{loading ? 'İşleniyor...' : (editingSale ? 'Güncelle' : 'Kaydet')}</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default ProductSaleModal;
