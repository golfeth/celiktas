import React from 'react';
import { X } from 'lucide-react';

const BonusModal = ({
    showModal,
    setShowModal,
    editingBonus,
    bonusFormData,
    handleBonusFormChange,
    handleBonusSubmit,
    resetBonusForm,
    isSubmitting,
    employees
}) => {
    if (!showModal) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
                    <h2 className="text-xl font-semibold text-gray-800">
                        {editingBonus ? 'Prim Düzenle' : 'Yeni Prim'}
                    </h2>
                    <button
                        onClick={() => {
                            setShowModal(false);
                            resetBonusForm();
                        }}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <form onSubmit={handleBonusSubmit} className="p-6">
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Çalışan *
                            </label>
                            <select
                                name="employee_id"
                                value={bonusFormData.employee_id}
                                onChange={handleBonusFormChange}
                                required
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                            >
                                <option value="">Çalışan Seçin</option>
                                {employees.map((emp) => (
                                    <option key={emp.id} value={emp.id}>
                                        {emp.first_name} {emp.last_name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Tutar (₺) *
                            </label>
                            <input
                                type="number"
                                name="amount"
                                value={bonusFormData.amount}
                                onChange={handleBonusFormChange}
                                required
                                min="0"
                                step="any"
                                placeholder="0.00"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Tarih *
                            </label>
                            <input
                                type="date"
                                name="bonus_date"
                                value={bonusFormData.bonus_date}
                                onChange={handleBonusFormChange}
                                required
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                            />
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 mt-6">
                        <button
                            type="button"
                            onClick={() => {
                                setShowModal(false);
                                resetBonusForm();
                            }}
                            className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                            İptal
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isSubmitting ? 'İşleniyor...' : (editingBonus ? 'Güncelle' : 'Ekle')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default BonusModal;
