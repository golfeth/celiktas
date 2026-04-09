import React from 'react';
import { Edit, Trash2, Plus } from 'lucide-react';
import { displayUpperCase } from '../../utils/textUtils';

const OperationDetailItem = ({
    detail,
    index,
    isWarehouse,
    operationSubmitting,
    balanceTransactions,
    handleToggleStatus,
    handleEditDetail,
    handleDeleteDetail,
    handleAddBalance,
    handleDeleteBalance
}) => {
    return (
        <div className="bg-white border border-gray-200 rounded-lg p-3 hover:bg-gray-50 transition-colors shadow-sm">
            <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-3 mb-2">
                        <span className="inline-flex items-center px-3 py-1.5 rounded-md text-sm font-bold bg-blue-100 text-blue-800 border border-blue-200 shadow-sm">
                            {displayUpperCase(detail.operationType)}
                        </span>
                        <span className="text-xs text-gray-500">
                            {new Date(detail.created_at || detail.operationDate).toLocaleDateString('tr-TR', {
                                day: '2-digit',
                                month: '2-digit',
                                year: 'numeric'
                            })} {new Date(detail.created_at || detail.operationDate).toLocaleTimeString('tr-TR', {
                                hour: '2-digit',
                                minute: '2-digit'
                            })}
                        </span>
                    </div>
                    <p className="text-sm text-gray-700 mb-2 font-medium">
                        {displayUpperCase(detail.operationDescription) || 'AÇIKLAMA BELİRTİLMEMİŞ'}
                    </p>
                </div>
                <div className="flex items-center space-x-1 ml-2">
                    <button
                        onClick={() => handleToggleStatus(detail)}
                        disabled={operationSubmitting}
                        className={`w-8 h-4 rounded-full transition-colors ${detail.isActive
                            ? 'bg-green-500 hover:bg-green-600'
                            : 'bg-red-500 hover:bg-red-600'
                            } disabled:opacity-50 disabled:cursor-not-allowed`}
                        title={detail.isActive ? 'Açık - Kapatmak için tıklayın' : 'Kapalı - Açmak için tıklayın'}
                    >
                        <div className={`w-3 h-3 bg-white rounded-full transition-transform ${detail.isActive ? 'translate-x-4' : 'translate-x-0.5'}`}></div>
                    </button>
                    <div className="flex items-center space-x-0.5">
                        <button
                            onClick={() => handleEditDetail(detail)}
                            className="p-1 text-blue-600 hover:bg-blue-100 rounded transition-colors"
                            title="Düzenle"
                        >
                            <Edit className="h-3 w-3" />
                        </button>
                        <button
                            onClick={() => handleDeleteDetail(detail.id)}
                            disabled={operationSubmitting}
                            className="p-1 text-red-600 hover:bg-red-100 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Sil"
                        >
                            <Trash2 className="h-3 w-3" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Balance Transactions - Show only for non-warehouse users */}
            {!isWarehouse && (
                <div className="mt-3 pt-3 border-t border-gray-200">
                    <div className="flex items-center justify-between mb-2 bg-gray-100 rounded-lg p-3 shadow-sm">
                        <h4 className="text-base font-bold text-gray-800">Bakiye İşlemleri</h4>
                        <button
                            onClick={() => handleAddBalance(detail)}
                            disabled={operationSubmitting}
                            className="flex items-center space-x-1 px-3 py-1.5 text-sm font-medium bg-green-600 text-white rounded hover:bg-green-700 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Bakiye İşlemi Ekle"
                        >
                            <Plus className="h-4 w-4" />
                            <span>{operationSubmitting ? 'İşleniyor...' : 'Ekle'}</span>
                        </button>
                    </div>
                    {balanceTransactions[detail.id] && balanceTransactions[detail.id].length > 0 ? (
                        <div className="space-y-1">
                            {balanceTransactions[detail.id].map((transaction, tIndex) => (
                                <div
                                    key={transaction.id || tIndex}
                                    className="group flex items-center gap-3 bg-gray-50 rounded-lg p-3 hover:bg-gray-100 transition-colors shadow-sm"
                                >
                                    <span className="text-sm text-gray-500 w-20 font-medium">
                                        {new Date(transaction.created_at || transaction.transaction_date).toLocaleDateString('tr-TR', {
                                            day: '2-digit',
                                            month: '2-digit',
                                            year: 'numeric'
                                        })}
                                    </span>
                                    <span className="text-sm font-bold text-green-600 w-24">
                                        +{parseFloat(transaction.amount).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺
                                    </span>
                                    <span className="flex-1 text-sm text-gray-700 truncate font-semibold">
                                        {displayUpperCase(transaction.description)}
                                    </span>
                                    <button
                                        onClick={() => handleDeleteBalance(transaction.id)}
                                        disabled={operationSubmitting}
                                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors opacity-0 group-hover:opacity-100 disabled:opacity-50 disabled:cursor-not-allowed"
                                        title="Sil"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-2 text-gray-400 text-xs bg-gray-50 rounded border border-dashed border-gray-200">
                            <p>Henüz bakiye işlemi eklenmemiş</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default OperationDetailItem;
