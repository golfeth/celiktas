import React from 'react';
import { X, User, CreditCard } from 'lucide-react';
import { displayUpperCase } from '../../../utils/textUtils';

const ActiveCustomersModal = ({
    show,
    onClose,
    transactions = []
}) => {
    if (!show) return null;

    const totalAmount = transactions.reduce((sum, t) => sum + Number(t.amount || 0), 0);

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col">
                <div className="px-6 py-4 border-b border-gray-200 bg-white">
                    <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                        <div>
                            <h2 className="text-2xl font-semibold text-gray-900 flex items-center gap-3">
                                <User className="w-7 h-7 text-blue-600" />
                                Müşteri Ödemeleri
                            </h2>
                            <p className="text-sm text-gray-500 mt-1">
                                Müşterilerden alınan bakiye tutarları ve detayları
                            </p>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={onClose}
                                className="text-gray-400 hover:text-gray-600 transition-colors"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto bg-gray-50">
                    {transactions.length === 0 ? (
                        <div className="flex h-full items-center justify-center">
                            <div className="text-center py-12 text-gray-500">
                                <CreditCard className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                                <p className="text-lg font-medium">Müşteri ödemesi bulunamadı</p>
                                <p className="text-sm mt-1">Bu dönemde müşteri ödemesi bulunmamaktadır.</p>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-100">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Müşteri
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Telefon
                                            </th>
                                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Tutar
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Ödeme Tarihi
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {transactions.map((transaction, index) => (
                                            <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-gray-900">
                                                        {displayUpperCase(transaction.customerName || 'Bilinmeyen Müşteri')}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-gray-600">
                                                        {transaction.phone || '-'}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right">
                                                    <div className="text-sm font-bold text-green-600">
                                                        {Number(transaction.amount || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-gray-600">
                                                        {new Date(transaction.date).toLocaleDateString('tr-TR')}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <div className="p-6 bg-white border-t border-gray-200">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                                        <div className="text-sm font-medium text-green-600 mb-1">Toplam Ödeme</div>
                                        <div className="text-2xl font-bold text-green-700">
                                            {totalAmount.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                                        </div>
                                    </div>
                                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                                        <div className="text-sm font-medium text-blue-600 mb-1">Toplam İşlem</div>
                                        <div className="text-2xl font-bold text-blue-700">
                                            {transactions.length} adet
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ActiveCustomersModal;
