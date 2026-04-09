import React from 'react';
import { X, Activity } from 'lucide-react';

const CashFlowModal = ({
    show,
    onClose,
    dailyCashFlow = {},
    getDateRangeText
}) => {
    if (!show) return null;

    const {
        income = 0,
        serviceIncome = 0,
        cashSalesIncome = 0,
        cashPaymentsIncome = 0,
        manualCashIncome = 0,
        expenses = 0,
        serviceExpenses = 0,
        cashExpenses = 0,
        manualCashExpenses = 0,
        netFlow = 0
    } = dailyCashFlow;

    const otherCashExpenses = (cashExpenses || 0) - (manualCashExpenses || 0);

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 md:p-8">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
                <div className="px-8 py-6 border-b border-gray-200 bg-white">
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                        <div>
                            <h2 className="text-2xl font-semibold text-gray-900 flex items-center gap-3">
                                <Activity className="w-7 h-7 text-blue-600" />
                                Detaylı Nakit Akışı
                            </h2>
                            <p className="text-sm text-gray-500 mt-1">
                                {getDateRangeText()} dönemine ait detaylı nakit akışı bilgileri.
                            </p>
                        </div>
                        <button
                            onClick={onClose}
                            className="text-gray-400 hover:text-gray-600 transition-colors"
                        >
                            <X className="w-6 h-6" />
                        </button>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto bg-gray-50 px-6 py-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Gelirler */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-green-900">Gelirler</h3>
                            <div className="space-y-3">
                                <div className="p-4 bg-green-50 rounded-lg">
                                    <div className="text-center">
                                        <div className="text-3xl font-bold text-green-600">
                                            {income.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                                        </div>
                                        <div className="text-sm text-gray-600">Toplam Gelir</div>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <div className="flex justify-between items-center p-3 bg-white rounded border">
                                        <span className="text-sm text-gray-600">Servis Geliri</span>
                                        <span className="font-semibold text-green-600">
                                            {serviceIncome?.toLocaleString('tr-TR', { minimumFractionDigits: 2 }) || '0.00'} ₺
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center p-3 bg-white rounded border">
                                        <span className="text-sm text-gray-600">Satış Gelirleri</span>
                                        <span className="font-semibold text-green-600">
                                            {cashSalesIncome?.toLocaleString('tr-TR', { minimumFractionDigits: 2 }) || '0.00'} ₺
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center p-3 bg-white rounded border">
                                        <span className="text-sm text-gray-600">Müşteri Ödemeleri</span>
                                        <span className="font-semibold text-green-600">
                                            {cashPaymentsIncome?.toLocaleString('tr-TR', { minimumFractionDigits: 2 }) || '0.00'} ₺
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center p-3 bg-white rounded border">
                                        <span className="text-sm text-gray-600">Manuel Kasa Gelirleri</span>
                                        <span className="font-semibold text-green-600">
                                            {manualCashIncome?.toLocaleString('tr-TR', { minimumFractionDigits: 2 }) || '0.00'} ₺
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Giderler */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-red-900">Giderler</h3>
                            <div className="space-y-3">
                                <div className="p-4 bg-red-50 rounded-lg">
                                    <div className="text-center">
                                        <div className="text-3xl font-bold text-red-600">
                                            {expenses.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                                        </div>
                                        <div className="text-sm text-gray-600">Toplam Gider</div>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <div className="flex justify-between items-center p-3 bg-white rounded border">
                                        <span className="text-sm text-gray-600">Servis Gideri</span>
                                        <span className="font-semibold text-red-600">
                                            -{serviceExpenses?.toLocaleString('tr-TR', { minimumFractionDigits: 2 }) || '0.00'} ₺
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center p-3 bg-white rounded border">
                                        <span className="text-sm text-gray-600">Diğer Kasa Giderleri</span>
                                        <span className="font-semibold text-red-600">
                                            -{otherCashExpenses.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center p-3 bg-white rounded border">
                                        <span className="text-sm text-gray-600">Manuel Kasa Giderleri</span>
                                        <span className="font-semibold text-red-600">
                                            -{manualCashExpenses?.toLocaleString('tr-TR', { minimumFractionDigits: 2 }) || '0.00'} ₺
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Net Akış */}
                    <div className="mt-6 p-6 bg-gray-50 rounded-lg border-2 border-gray-300">
                        <div className="text-center">
                            <div className={`text-4xl font-bold ${netFlow >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                {netFlow.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                            </div>
                            <div className="text-lg text-gray-600">Net Nakit Akışı</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CashFlowModal;
