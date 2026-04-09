import React from 'react';
import { displayUpperCase } from '../../utils/textUtils';

const CustomerBalanceModal = ({
    show,
    onClose,
    onSubmit,
    selectedCustomer,
    balanceFormData,
    handleInputChange,
    amountInput,
    handleAmountChange,
    handleAmountBlur,
    formatNumber,
    formSubmitting
}) => {
    if (!show) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h2 className="text-xl font-semibold text-gray-900">
                        {displayUpperCase(selectedCustomer?.fullName)} - Ödeme İşlemi
                    </h2>
                </div>
                <form onSubmit={onSubmit} className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Yapılan İşlem</label>
                        <input
                            type="text"
                            name="type"
                            value={balanceFormData.type}
                            onChange={handleInputChange}
                            placeholder="Yapılan işlemi yazın (örn: Tamir, Satış)"
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Tutar</label>
                        <div className="relative">
                            <input
                                type="text"
                                name="amount"
                                value={amountInput}
                                onChange={handleAmountChange}
                                onBlur={handleAmountBlur}
                                placeholder="0,00"
                                inputMode="decimal"
                                className="w-full pr-10 px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-right text-lg font-semibold"
                            />
                            <span className="absolute inset-y-0 right-3 flex items-center text-gray-500">₺</span>
                        </div>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-600">Geçmiş Borç/Alacak:</p>
                        <p className={`text-lg font-bold ${selectedCustomer?.balance > 0 ? 'text-red-600' : selectedCustomer?.balance < 0 ? 'text-green-600' : 'text-gray-600'}`}>
                            {formatNumber(Math.abs(selectedCustomer?.balance || 0))} ₺
                        </p>
                    </div>
                    <div className="flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-6 py-2.5 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 font-medium transition-colors"
                        >
                            İptal
                        </button>
                        <button
                            type="submit"
                            disabled={formSubmitting}
                            className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors disabled:opacity-50"
                        >
                            {formSubmitting ? 'İşleniyor...' : 'İşlemi Kaydet'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CustomerBalanceModal;
