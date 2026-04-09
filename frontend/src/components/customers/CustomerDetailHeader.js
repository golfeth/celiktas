import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { displayUpperCase } from '../../utils/textUtils';

const CustomerDetailHeader = ({ customer, onBack }) => {
    return (
        <div className="bg-white border-b border-gray-200 px-6 py-4">
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                    <button
                        onClick={onBack}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <ArrowLeft className="h-5 w-5 text-gray-600" />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">{displayUpperCase(customer?.fullName)}</h1>
                        <p className="text-sm text-gray-500">MÜŞTERİ DETAYLARI</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CustomerDetailHeader;
