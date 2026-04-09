import React from 'react';
import { ArrowRight } from 'lucide-react';
import Modal from '../Modal';

const CarTransferModal = ({
    isOpen,
    onClose,
    selectedCar,
    products,
    productId,
    setProductId,
    quantity,
    setQuantity,
    onTransfer,
    loading
}) => {
    const selectedProduct = products.find(p => p.id === productId);

    return (
        <Modal
            isOpen={isOpen && !!selectedCar}
            onClose={onClose}
            title="Stok Transfer Et"
            description={selectedCar?.plate}
            icon={ArrowRight}
            footer={
                <>
                    <button onClick={onClose} className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors">İptal</button>
                    <button
                        onClick={onTransfer}
                        disabled={loading || !productId || !quantity}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                    >
                        {loading ? 'Aktarılıyor...' : 'Transfer Et'}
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
                        {products.filter(p => p.stock > 0).map((product) => (
                            <option key={product.id} value={product.id}>
                                {product.brand} - {product.name} (Stok: {product.stock})
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Miktar *</label>
                    <input
                        type="number"
                        min="1"
                        max={selectedProduct?.stock || 0}
                        value={quantity}
                        onChange={(e) => setQuantity(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        placeholder="Miktar girin..."
                    />
                    {productId && (
                        <p className="text-xs text-gray-500 mt-1">
                            Mevcut stok: {selectedProduct?.stock || 0}
                        </p>
                    )}
                </div>
            </div>
        </Modal>
    );
};

export default CarTransferModal;
