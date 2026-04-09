import React from 'react';
import { Edit } from 'lucide-react';
import Modal from '../Modal';

const CarStockEditModal = ({
    isOpen,
    onClose,
    selectedCar,
    editingStock,
    newQuantity,
    setNewQuantity,
    onUpdate,
    loading
}) => {
    return (
        <Modal
            isOpen={isOpen && !!selectedCar && !!editingStock}
            onClose={onClose}
            title="Stok Düzenle"
            description={selectedCar?.plate}
            icon={Edit}
            footer={
                <>
                    <button onClick={onClose} className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors">İptal</button>
                    <button
                        onClick={onUpdate}
                        disabled={loading}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
                    >
                        {loading ? 'Güncelleniyor...' : 'Güncelle'}
                    </button>
                </>
            }
        >
            <div className="space-y-4">
                <div className="p-3 bg-indigo-50 rounded-lg border border-indigo-100">
                    <p className="font-semibold text-indigo-900">{editingStock?.productBrand} - {editingStock?.productName}</p>
                    <p className="text-sm text-indigo-600 font-medium">Mevcut miktar: {editingStock?.quantity} adet</p>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Yeni Miktar *</label>
                    <input
                        type="number"
                        min="0"
                        value={newQuantity}
                        onChange={(e) => setNewQuantity(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        placeholder="Yeni miktar girin..."
                        autoFocus
                    />
                    {newQuantity !== '' && (
                        <p className="text-xs text-gray-500 mt-2 font-medium">
                            {parseInt(newQuantity) > (editingStock?.quantity || 0)
                                ? `+${parseInt(newQuantity) - (editingStock?.quantity || 0)} adet depodan eksilecek`
                                : parseInt(newQuantity) < (editingStock?.quantity || 0)
                                    ? `${(editingStock?.quantity || 0) - parseInt(newQuantity)} adet depoya geri eklenecek`
                                    : 'Miktar değişmeyecek'
                            }
                        </p>
                    )}
                </div>
            </div>
        </Modal>
    );
};

export default CarStockEditModal;
