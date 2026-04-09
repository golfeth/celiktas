import React from 'react';
import { Package } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const ProductFormModal = ({
    show,
    isEdit,
    formData,
    handleInputChange,
    handleSubmit,
    resetForm,
    brands,
    stockToAdd,
    setStockToAdd,
    handleAddStock
}) => {
    const { isWarehouse, canEditProductPrices } = useAuth();
    if (!show) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-5xl max-h-[95vh] overflow-hidden">
                <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center space-x-3 text-white">
                        <Package className="h-6 w-6" />
                        <h2 className="text-xl font-semibold">{isEdit ? 'Ürün Düzenle' : 'Yeni Ürün Ekle'}</h2>
                    </div>
                    <button onClick={resetForm} className="text-blue-100 hover:text-white text-2xl">×</button>
                </div>

                <div className="max-h-[calc(95vh-120px)] overflow-y-auto p-6">
                    <form onSubmit={handleSubmit}>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            <div className="space-y-6 bg-gray-50 rounded-lg p-6">
                                <h3 className="text-lg font-medium text-gray-900 mb-6 flex items-center">
                                    <div className="w-2 h-2 bg-blue-600 rounded-full mr-3"></div>Ürün Bilgileri
                                </h3>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Ürün Adı *</label>
                                        <input type="text" name="name" value={formData.name} onChange={handleInputChange} required className="w-full px-4 py-2 border rounded-lg" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Ürün Kodu</label>
                                        <input type="text" name="product_code" value={formData.product_code} onChange={handleInputChange} className="w-full px-4 py-2 border rounded-lg" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Marka</label>
                                        <input type="text" name="brand" value={formData.brand} onChange={handleInputChange} list="brands" className="w-full px-4 py-2 border rounded-lg" />
                                        <datalist id="brands">
                                            {brands?.map(b => <option key={b} value={b} />)}
                                        </datalist>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-6 bg-green-50 rounded-lg p-6">
                                <h3 className="text-lg font-medium text-gray-900 mb-6 flex items-center">
                                    <div className="w-2 h-2 bg-green-600 rounded-full mr-3"></div>{isWarehouse() ? 'Stok Bilgileri' : 'Fiyat ve Stok Bilgileri'}
                                </h3>
                                <div className="space-y-4">
                                    {!isWarehouse() && canEditProductPrices() && (
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">Alış Fiyatı (₺)</label>
                                                <input type="number" step="0.01" name="cost" value={formData.cost} onChange={handleInputChange} className="w-full px-4 py-2 border rounded-lg" />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">Satış Fiyatı (₺)</label>
                                                <input type="number" step="0.01" name="price" value={formData.price} onChange={handleInputChange} className="w-full px-4 py-2 border rounded-lg" />
                                            </div>
                                        </div>
                                    )}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Mevcut Stok</label>
                                        <input type="number" name="stock" value={formData.stock} onChange={handleInputChange} className="w-full px-4 py-2 border rounded-lg" disabled={isEdit} />
                                    </div>
                                    {isEdit && (
                                        <div className="bg-blue-100 p-4 rounded-lg">
                                            <h4 className="text-sm font-medium mb-2">Stok Ekle</h4>
                                            <div className="flex gap-2">
                                                <input type="number" value={stockToAdd} onChange={(e) => setStockToAdd(e.target.value)} className="flex-1 px-3 py-2 border rounded-lg" />
                                                <button type="button" onClick={handleAddStock} className="px-4 py-2 bg-blue-600 text-white rounded-lg">Ekle</button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                        <div className="flex justify-end gap-4 mt-8 pt-8 border-t">
                            <button type="button" onClick={resetForm} className="px-6 py-2 bg-gray-100 rounded-lg">İptal</button>
                            <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg">{isEdit ? 'Güncelle' : 'Kaydet'}</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default ProductFormModal;
