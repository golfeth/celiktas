import React from 'react';
import { Package, Calendar, TrendingUp, CreditCard } from 'lucide-react';
import { displayUpperCase } from '../../utils/textUtils';
import { formatNumberForDisplay } from '../../utils/formatUtils';

const CustomerSummary = ({ productOperations, balanceTransactions, isWarehouse }) => {
    const productOperationDetails = productOperations.flatMap(op =>
        op.details ? op.details.map(detail => ({
            ...detail,
            productInfo: { brand: op.brand, productName: op.productName, model: op.model },
            type: 'product_operation',
            sortDate: detail.created_at || detail.updated_at || op.created_at
        })) : []
    );

    const balanceTransactionsFormatted = !isWarehouse ? balanceTransactions.map(transaction => ({
        ...transaction,
        type: 'balance_transaction',
        sortDate: transaction.created_at || transaction.transaction_date
    })) : [];

    const allTransactions = [...productOperationDetails, ...balanceTransactionsFormatted]
        .sort((a, b) => new Date(b.sortDate) - new Date(a.sortDate))
        .slice(0, 10);

    return (
        <div className="max-w-6xl mx-auto space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 flex items-center">
                    <div className="p-2 bg-blue-100 rounded-lg"><Package className="h-6 w-6 text-blue-600" /></div>
                    <div className="ml-4">
                        <p className="text-sm font-medium text-gray-500">TOPLAM ÜRÜN</p>
                        <p className="text-2xl font-bold text-gray-900">{productOperations.length}</p>
                    </div>
                </div>
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 flex items-center">
                    <div className="p-2 bg-yellow-100 rounded-lg"><Calendar className="h-6 w-6 text-yellow-600" /></div>
                    <div className="ml-4">
                        <p className="text-sm font-medium text-gray-500">BU AY İŞLEM</p>
                        <p className="text-2xl font-bold text-gray-900">
                            {productOperations.filter(op => {
                                const opDate = new Date(op.date);
                                const now = new Date();
                                return opDate.getMonth() === now.getMonth() && opDate.getFullYear() === now.getFullYear();
                            }).length}
                        </p>
                    </div>
                </div>
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 flex items-center">
                    <div className="p-2 bg-purple-100 rounded-lg"><TrendingUp className="h-6 w-6 text-purple-600" /></div>
                    <div className="ml-4">
                        <p className="text-sm font-medium text-gray-500">TOPLAM İŞLEM</p>
                        <p className="text-2xl font-bold text-gray-900">
                            {productOperations.reduce((total, op) => total + (op.details ? op.details.length : 0), 0)}
                        </p>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-6">SON İŞLEMLER</h3>
                <div className="space-y-4">
                    {allTransactions.map((item, index) => (
                        <div key={`${item.type}-${item.id || index}`} className={`flex items-center space-x-4 p-4 rounded-lg ${item.type === 'product_operation' ? 'bg-blue-50' : 'bg-green-50'}`}>
                            <div className={`p-2 rounded-full ${item.type === 'product_operation' ? 'bg-blue-100' : 'bg-green-100'}`}>
                                {item.type === 'product_operation' ? <Package className="h-4 w-4 text-blue-600" /> : <CreditCard className="h-4 w-4 text-green-600" />}
                            </div>
                            <div className="flex-1">
                                <p className="font-medium text-gray-900">
                                    {item.type === 'product_operation'
                                        ? displayUpperCase(`${item.productInfo.brand} ${item.productInfo.productName} ${item.productInfo.model || ''}`.trim())
                                        : item.notes ? displayUpperCase(item.notes.replace(/^Bakiye\s+/, '')) : 'BAKİYE İŞLEMİ'}
                                </p>
                                <p className="text-sm text-gray-500">
                                    {item.type === 'product_operation' ? displayUpperCase(item.operationType) : displayUpperCase(item.description)}
                                </p>
                                <p className="text-xs text-gray-400">
                                    {new Date(item.sortDate).toLocaleDateString('tr-TR')} - {new Date(item.sortDate).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}
                                </p>
                            </div>
                            <div className="text-right">
                                {item.type === 'balance_transaction' && item.amount ? (
                                    <div>
                                        <p className="text-sm font-medium text-green-600">+{formatNumberForDisplay(item.amount)} ₺</p>
                                        <p className="text-xs text-gray-500">BAKİYE İŞLEMİ</p>
                                    </div>
                                ) : (
                                    <p className="text-sm text-gray-500">{item.type === 'product_operation' ? 'ÜRÜN İŞLEMİ' : 'BAKİYE İŞLEMİ'}</p>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default CustomerSummary;
