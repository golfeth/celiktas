import React from 'react';
import { X } from 'lucide-react';

const DetailFormModal = ({
    showModal,
    handleClose,
    editingDetail,
    detailFormData,
    handleFormChange,
    handleDetailSubmit,
    operationSubmitting
}) => {
    if (!showModal) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <div className="px-6 py-4 border-b border-gray-200">
                    <div className="flex justify-between items-center">
                        <h2 className="text-xl font-semibold text-gray-900">
                            {editingDetail ? 'İşlem Detayı Düzenle' : 'Yeni İşlem Detayı'}
                        </h2>
                        <button
                            onClick={handleClose}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                            <X className="h-5 w-5 text-gray-500" />
                        </button>
                    </div>
                </div>
                <form onSubmit={handleDetailSubmit} className="p-6">
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                İşlem Türü *
                            </label>
                            <input
                                type="text"
                                name="operationType"
                                value={detailFormData.operationType}
                                onChange={handleFormChange}
                                placeholder="Örn: Yağ Değişimi, Fren Kontrolü vb."
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                İşlem Açıklaması
                            </label>
                            <textarea
                                name="operationDescription"
                                value={detailFormData.operationDescription}
                                onChange={handleFormChange}
                                rows="3"
                                placeholder="İşlem ile ilgili detayları buraya yazabilirsiniz..."
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            ></textarea>
                        </div>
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
                            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {operationSubmitting ? 'Kaydediliyor...' : 'Kaydet'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default DetailFormModal;
