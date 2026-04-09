import React from 'react';
import { X } from 'lucide-react';
import { displayUpperCase } from '../../utils/textUtils';

const CustomerListModal = ({
    show,
    onClose,
    customers,
    onCustomerSelect
}) => {
    if (!show) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[80vh] overflow-y-auto">
                <div className="px-6 py-4 border-b border-gray-200">
                    <div className="flex justify-between items-center">
                        <h2 className="text-xl font-semibold text-gray-900">Müşteri Listesi (Alfabetik)</h2>
                        <button
                            onClick={onClose}
                            className="text-gray-400 hover:text-gray-600"
                        >
                            <X className="w-6 h-6" />
                        </button>
                    </div>
                </div>
                <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {[...customers]
                            .sort((a, b) => a.fullName.localeCompare(b.fullName, 'tr'))
                            .map((customer) => (
                                <div
                                    key={customer.id}
                                    className="p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                                    onClick={() => onCustomerSelect(customer.id)}
                                >
                                    <div className="font-medium text-gray-900">{displayUpperCase(customer.fullName)}</div>
                                    <div className="text-sm text-gray-500">{displayUpperCase(customer.phone)}</div>
                                    {customer.tcNumber && (
                                        <div className="text-xs text-gray-400">TC: {displayUpperCase(customer.tcNumber)}</div>
                                    )}
                                </div>
                            ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CustomerListModal;
