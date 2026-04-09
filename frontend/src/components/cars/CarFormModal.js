import React from 'react';
import { Plus, Edit } from 'lucide-react';
import Modal from '../Modal';

const CarFormModal = ({ isOpen, onClose, plate, setPlate, onSave, loading, editingCar }) => {
    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={editingCar ? "Araç Düzenle" : "Araç Ekle"}
            icon={editingCar ? Edit : Plus}
            footer={
                <>
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                    >
                        İptal
                    </button>
                    <button
                        onClick={onSave}
                        disabled={loading}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
                    >
                        {loading ? 'İşleniyor...' : (editingCar ? 'Güncelle' : 'Ekle')}
                    </button>
                </>
            }
        >
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Plaka *</label>
                    <input
                        type="text"
                        value={plate}
                        onChange={(e) => setPlate(e.target.value.toUpperCase())}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        placeholder="Plaka girin (örn: 34 ABC 123)"
                        maxLength={10}
                        autoFocus
                    />
                </div>
            </div>
        </Modal>
    );
};

export default CarFormModal;
