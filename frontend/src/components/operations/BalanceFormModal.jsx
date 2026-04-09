import React from 'react';
import { X } from 'lucide-react';

const BalanceFormModal = ({
    showModal,
    handleClose,
    selectedDetail,
    costInput,
    costFormData,
    handleCostChange,
    handleBalanceFormChange,
    handleCostBlur,
    handleBalanceSubmit,
    operationSubmitting,
    isDirty
}) => {
    if (!showModal) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-lg">
                <div className="px-6 py-4 border-b border-gray-200">
                    <div className="flex justify-between items-center">
                        <h2 className="text-xl font-semibold text-gray-900">Bakiye İşlemi Ekle</h2>
                        <button
                            onClick={handleClose}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                            <X className="h-5 w-5 text-gray-500" />
                        </button>
                    </div>
                </div>
                <form onSubmit={handleBalanceSubmit} className="p-6">
                    <div className="space-y-4">
                        <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
                            <p className="text-xs text-blue-600 font-medium mb-1">İşlem Detayı</p>
                            <p className="text-sm font-bold text-blue-800">{selectedDetail?.operationType}</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Tutar (₺) *
                            </label>
                            <input
                                type="text"
                                value={costInput}
                                onChange={handleCostChange}
                                onBlur={handleCostBlur}
                                placeholder="0,00"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-semibold text-lg"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Açıklama *
                            </label>
                            <input
                                type="text"
                                name="description"
                                value={costFormData.description}
                                onChange={handleBalanceFormChange}
                                placeholder="Örn: Parça Ücreti, İşçilik vb."
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                required
                            />
                        </div>
                        {isDirty && (
                            <p className="text-xs text-orange-600 font-medium">
                                * Kaydedilmemiş değişiklikleriniz var.
                            </p>
                        )}
                    </div>
                    <div className="mt-6 flex justify-end space-x-3">
                        <button
                            type="button"
                            onClick={handleClose}
                            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                            İptal
                        </button>
                        <button
                            type="submit"
                            disabled={operationSubmitting}
                            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {operationSubmitting ? 'Kaydediliyor...' : 'Kaydet'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default BalanceFormModal;
