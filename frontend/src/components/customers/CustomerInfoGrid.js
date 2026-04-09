import React from 'react';
import { User, Phone, MapPin } from 'lucide-react';
import { displayUpperCase } from '../../utils/textUtils';

const CustomerInfoGrid = ({ customer }) => {
    return (
        <div className="max-w-6xl mx-auto space-y-8">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
                <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-6">
                        <div className="p-4 bg-gray-50 rounded-full">
                            <User className="h-12 w-12 text-gray-600" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900 mb-2">{displayUpperCase(customer.fullName)}</h1>
                            {customer.tcNumber && (
                                <div className="text-gray-600">
                                    <span className="text-sm font-medium">TC:</span>
                                    <span className="ml-2 font-mono text-gray-800">{displayUpperCase(customer.tcNumber)}</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200">
                    <div className="px-6 py-4 border-b border-gray-200">
                        <div className="flex items-center space-x-3">
                            <Phone className="h-5 w-5 text-gray-600" />
                            <h3 className="text-lg font-semibold text-gray-900">İletişim Bilgileri</h3>
                        </div>
                    </div>
                    <div className="p-6 space-y-6">
                        {customer.phone && (
                            <div>
                                <p className="text-sm text-gray-500">TELEFON</p>
                                <p className="font-semibold text-gray-900 text-lg">{displayUpperCase(customer.phone)}</p>
                            </div>
                        )}
                        {customer.email && (
                            <div>
                                <p className="text-sm text-gray-500">E-POSTA</p>
                                <p className="font-semibold text-gray-900 text-lg">{displayUpperCase(customer.email)}</p>
                            </div>
                        )}
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200">
                    <div className="px-6 py-4 border-b border-gray-200">
                        <div className="flex items-center space-x-3">
                            <MapPin className="h-5 w-5 text-gray-600" />
                            <h3 className="text-lg font-semibold text-gray-900">Adres Bilgileri</h3>
                        </div>
                    </div>
                    <div className="p-6 space-y-6">
                        {customer.address && (
                            <div>
                                <p className="text-sm text-gray-500">ADRES</p>
                                <p className="font-semibold text-gray-900 text-lg">{displayUpperCase(customer.address)}</p>
                            </div>
                        )}
                        {(customer.city || customer.district) && (
                            <div>
                                <p className="text-sm text-gray-500">KONUM</p>
                                <p className="font-semibold text-gray-900 text-lg">
                                    {displayUpperCase([customer.district, customer.city].filter(Boolean).join(', '))}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CustomerInfoGrid;
