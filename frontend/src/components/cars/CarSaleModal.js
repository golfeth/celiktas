import React from 'react';
import { Package } from 'lucide-react';
import Modal from '../Modal';

const CarSaleModal = ({
    isOpen,
    onClose,
    selectedCar,
    carStocks,
    products,
    productId,
    setProductId,
    quantity,
    setQuantity,
    onSave,
    loading
}) => {
    const carStockList = carStocks[selectedCar?.id] || [];
    const selectedProduct = products.find(p => p.id === productId);
    const carStockForProduct = carStockList.find(s => s.productId === productId);

    return (
        <Modal
            isOpen={isOpen && !!selectedCar}
            onClose={onClose}
            title="Araçtan Satış Yap"
            description={selectedCar?.plate}
            icon={Package}
            footer={
                <>
                    <button onClick={onClose} className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors">İptal</button>
                    <button
                        onClick={onSave}
                        disabled={loading || !productId || !quantity}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
                    >
                        {loading ? 'Kaydediliyor...' : 'Satışı Kaydet'}
                    </button>
                </>
            }
        >
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Ürün Seçin *</label>
                    <select
                        value={productId}
                        onChange={(e) => setProductId(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                        <option value="">Ürün seçin...</option>
                        {carStockList.map((stock) => (
                            <option key={stock.productId} value={stock.productId}>
                                {stock.productBrand} - {stock.productName} (Araç stok: {stock.quantity})
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Miktar *</label>
                    <input
                        type="number"
                        min="1"
                        max={carStockForProduct?.quantity || 0}
                        value={quantity}
                        onChange={(e) => setQuantity(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        placeholder="Miktar girin"
                    />
                </div>

                <div className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                    <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Birim Fiyat (₺)</label>
                    <p className="text-lg font-bold text-gray-900">
                        {selectedProduct ?
                            Number(selectedProduct.price || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) :
                            '0,00'}
                    </p>
                </div>
            </div>
        </Modal>
    );
};

export default CarSaleModal;
