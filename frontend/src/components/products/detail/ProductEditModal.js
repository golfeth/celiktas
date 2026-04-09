import React, { useState, useEffect } from 'react';
import { Package, X } from 'lucide-react';

const ProductEditModal = ({ product, isOpen, onClose, onSave, onAddStock, userRole }) => {
    const [formData, setFormData] = useState({
        name: '',
        product_code: '',
        brand: '',
        cost: '',
        price: '',
        stock: ''
    });
    const [stockToAdd, setStockToAdd] = useState('');
    const [initialStock, setInitialStock] = useState(0);

    useEffect(() => {
        if (product && isOpen) {
            setFormData({
                name: product.name || '',
                product_code: product.product_code || '',
                brand: product.brand || '',
                cost: product.cost || '',
                price: product.price || '',
                stock: product.stock || ''
            });
            setInitialStock(product.stock || 0);
            setStockToAdd('');
        }
    }, [product, isOpen]);

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        const stockDelta = parseInt(formData.stock, 10) - initialStock;
        onSave(formData, stockDelta);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-5xl max-h-[95vh] overflow-hidden">
                <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <Package className="h-6 w-6 text-white" />
                        <h2 className="text-xl font-semibold text-white">Ürün Düzenle</h2>
                    </div>
                    <button onClick={onClose} className="text-blue-100 hover:text-white transition-colors"><X className="w-6 h-6" /></button>
                </div>

                <div className="max-h-[calc(95vh-120px)] overflow-y-auto">
                    <form onSubmit={handleSubmit} className="p-6">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            <div className="bg-gray-50 rounded-lg p-6 space-y-4">
                                <h3 className="text-lg font-medium text-gray-900 border-l-4 border-blue-600 pl-3">Genel Bilgiler</h3>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Ürün Adı *</label>
                                    <input type="text" required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Ürün Kodu</label>
                                    <input type="text" value={formData.product_code} onChange={e => setFormData({ ...formData, product_code: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Marka</label>
                                    <input type="text" value={formData.brand} onChange={e => setFormData({ ...formData, brand: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                                </div>
                            </div>

                            <div className="bg-green-50 rounded-lg p-6 space-y-4">
                                <h3 className="text-lg font-medium text-gray-900 border-l-4 border-green-600 pl-3">Fiyat ve Stok</h3>
                                {userRole !== 'warehouse' && (
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Alış Fiyatı (₺)</label>
                                            <input type="number" step="0.01" value={formData.cost} onChange={e => setFormData({ ...formData, cost: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Satış Fiyatı (₺)</label>
                                            <input type="number" step="0.01" value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                                        </div>
                                    </div>
                                )}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Mevcut Stok (Toplam)</label>
                                    <input type="number" min="0" value={formData.stock} onChange={e => setFormData({ ...formData, stock: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                                </div>
                                <div className="bg-blue-100 rounded-lg p-4 mt-4">
                                    <h4 className="text-sm font-medium text-gray-700 mb-2">Hızlı Stok Ekle</h4>
                                    <div className="flex gap-2">
                                        <input type="number" min="1" value={stockToAdd} onChange={e => setStockToAdd(e.target.value)} placeholder="Miktar" className="flex-1 px-3 py-2 border border-gray-300 rounded-lg" />
                                        <button type="button" onClick={() => { onAddStock(parseInt(stockToAdd, 10)); setStockToAdd(''); }} disabled={!stockToAdd || parseInt(stockToAdd, 10) <= 0} className="px-4 py-2 bg-blue-600 text-white rounded-lg disabled:bg-gray-400">Ekle</button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-gray-200">
                            <button type="button" onClick={onClose} className="px-6 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">İptal</button>
                            <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Güncelle</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default ProductEditModal;
