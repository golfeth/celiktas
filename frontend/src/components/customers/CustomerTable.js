import React from 'react';
import { ChevronUp, ChevronDown, Edit, Trash2, RotateCcw } from 'lucide-react';
import { displayUpperCase } from '../../utils/textUtils';

const CustomerTable = ({
    customers,
    loading,
    sortBy,
    sortOrder,
    handleSort,
    handleEdit,
    handleDelete,
    canUpdate,
    canDelete,
    onRowDoubleClick,
    showDeleted,
    handleRestore,
    handlePermanentDelete,
    formatNumber
}) => {
    if (loading) {
        return (
            <div className="p-12 text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-4 text-gray-600">Müşteriler yükleniyor...</p>
            </div>
        );
    }

    if (customers.length === 0) {
        return (
            <div className="p-12 text-center">
                <p className="text-gray-600">{showDeleted ? 'Silinen müşteri bulunamadı' : 'Müşteri bulunamadı'}</p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead className={showDeleted ? 'bg-red-50' : 'bg-gray-50'}>
                    <tr className={`border-b ${showDeleted ? 'border-red-200' : 'border-gray-200'}`}>
                        <th
                            className={`px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none ${showDeleted ? 'text-red-700' : 'text-gray-700'}`}
                            onClick={() => handleSort('firstName')}
                        >
                            <div className="flex items-center gap-1">
                                Müşteri Adı
                                {!showDeleted && (
                                    <div className="flex flex-col">
                                        <ChevronUp
                                            size={10}
                                            className={`${sortBy === 'firstName' && sortOrder === 'asc' ? 'text-blue-600' : 'text-gray-400'}`}
                                        />
                                        <ChevronDown
                                            size={10}
                                            className={`${sortBy === 'firstName' && sortOrder === 'desc' ? 'text-blue-600' : 'text-gray-400'} -mt-1`}
                                        />
                                    </div>
                                )}
                            </div>
                        </th>
                        <th className={`px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider ${showDeleted ? 'text-red-700' : 'text-gray-700'}`}>
                            Telefon
                        </th>
                        <th className={`px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider ${showDeleted ? 'text-red-700' : 'text-gray-700'}`}>
                            Şehir
                        </th>
                        {showDeleted ? (
                            <th className="px-3 py-2 text-right text-xs font-semibold text-red-700 uppercase tracking-wider">
                                Ödeme
                            </th>
                        ) : (
                            <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                TC
                            </th>
                        )}
                        <th
                            className={`px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider ${showDeleted ? 'text-red-700' : 'text-gray-700'} ${!showDeleted ? 'cursor-pointer hover:bg-gray-100 select-none' : ''}`}
                            onClick={() => !showDeleted && handleSort('createdAt')}
                        >
                            <div className="flex items-center gap-1">
                                {showDeleted ? 'Silinen Tarih' : 'Oluşturan'}
                                {!showDeleted && (
                                    <div className="flex flex-col">
                                        <ChevronUp
                                            size={10}
                                            className={`${sortBy === 'createdAt' && sortOrder === 'asc' ? 'text-blue-600' : 'text-gray-400'}`}
                                        />
                                        <ChevronDown
                                            size={10}
                                            className={`${sortBy === 'createdAt' && sortOrder === 'desc' ? 'text-blue-600' : 'text-gray-400'} -mt-1`}
                                        />
                                    </div>
                                )}
                            </div>
                        </th>
                        <th
                            className={`px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider ${showDeleted ? 'text-red-700' : 'text-gray-700'} ${!showDeleted ? 'cursor-pointer hover:bg-gray-100 select-none' : ''}`}
                            onClick={() => !showDeleted && handleSort('updatedAt')}
                        >
                            {!showDeleted && (
                                <div className="flex items-center gap-1">
                                    Son Güncelleme
                                    <div className="flex flex-col">
                                        <ChevronUp
                                            size={10}
                                            className={`${sortBy === 'updatedAt' && sortOrder === 'asc' ? 'text-blue-600' : 'text-gray-400'}`}
                                        />
                                        <ChevronDown
                                            size={10}
                                            className={`${sortBy === 'updatedAt' && sortOrder === 'desc' ? 'text-blue-600' : 'text-gray-400'} -mt-1`}
                                        />
                                    </div>
                                </div>
                            )}
                        </th>
                        <th className={`px-3 py-2 text-center text-xs font-semibold uppercase tracking-wider w-24 ${showDeleted ? 'text-red-700' : 'text-gray-700'}`}>
                            İşlemler
                        </th>
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                    {customers.map((customer) => (
                        <tr
                            key={customer.id}
                            className={`hover:bg-gray-50 transition-colors border-b border-gray-100 cursor-pointer ${showDeleted ? 'hover:bg-red-50' : ''}`}
                            onClick={() => !showDeleted && onRowDoubleClick && onRowDoubleClick(customer.id)}
                        >
                            <td className="px-3 py-2 whitespace-nowrap">
                                <div className="text-sm font-medium text-gray-900">
                                    {displayUpperCase(customer.fullName)}
                                </div>
                                {showDeleted && customer.tcNumber && (
                                    <div className="text-xs text-gray-500">
                                        TC: {displayUpperCase(customer.tcNumber)}
                                    </div>
                                )}
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap">
                                <div className="text-sm text-gray-900">
                                    {displayUpperCase(customer.phone) || '-'}
                                </div>
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap">
                                <div className="text-sm text-gray-900">
                                    {displayUpperCase(customer.city) || '-'}
                                </div>
                            </td>
                            {showDeleted ? (
                                <td className="px-3 py-2 whitespace-nowrap text-right">
                                    <div className="text-sm font-semibold">
                                        <span className={customer.balance > 0 ? 'text-red-600' : customer.balance < 0 ? 'text-green-600' : 'text-gray-600'}>
                                            {formatNumber(customer.balance) || '0,00'} ₺
                                        </span>
                                    </div>
                                </td>
                            ) : (
                                <td className="px-3 py-2 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">
                                        {displayUpperCase(customer.tcNumber) || '-'}
                                    </div>
                                </td>
                            )}
                            <td className="px-3 py-2 whitespace-nowrap">
                                <div className="text-xs text-gray-600">
                                    {showDeleted ? '' : 'Sistem'}
                                </div>
                                <div className="text-xs text-gray-400">
                                    {new Date(showDeleted ? customer.updatedAt : customer.createdAt).toLocaleDateString('tr-TR')}
                                </div>
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap">
                                {!showDeleted && (
                                    <>
                                        <div className="text-xs text-gray-600">
                                            {new Date(customer.updatedAt).toLocaleDateString('tr-TR', {
                                                year: '2-digit',
                                                month: '2-digit',
                                                day: '2-digit'
                                            })}
                                        </div>
                                        <div className="text-xs text-gray-400">
                                            {new Date(customer.updatedAt).toLocaleTimeString('tr-TR', {
                                                hour: '2-digit',
                                                minute: '2-digit'
                                            })}
                                        </div>
                                    </>
                                )}
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap text-center">
                                <div className="flex items-center justify-center space-x-1" onClick={(e) => e.stopPropagation()}>
                                    {showDeleted ? (
                                        <>
                                            <button
                                                onClick={() => handleRestore(customer.id)}
                                                className="inline-flex items-center px-2 py-1 border border-transparent text-xs font-medium rounded text-white bg-green-600 hover:bg-green-700 transition-colors"
                                                title="Geri Yükle"
                                            >
                                                <RotateCcw className="w-3 h-3 mr-1" />
                                                Geri
                                            </button>
                                            <button
                                                onClick={() => handlePermanentDelete(customer.id, customer.fullName)}
                                                className="inline-flex items-center px-2 py-1 border border-transparent text-xs font-medium rounded text-white bg-red-600 hover:bg-red-700 transition-colors"
                                                title="Kalıcı Sil"
                                            >
                                                <Trash2 className="w-3 h-3 mr-1" />
                                                Sil
                                            </button>
                                        </>
                                    ) : (
                                        <>
                                            {canUpdate && (
                                                <button
                                                    onClick={() => handleEdit(customer)}
                                                    className="inline-flex items-center p-1 border border-transparent text-xs font-medium rounded text-amber-700 bg-amber-100 hover:bg-amber-200 transition-colors"
                                                    title="Düzenle"
                                                >
                                                    <Edit className="w-3 h-3" />
                                                </button>
                                            )}
                                            {canDelete && (
                                                <button
                                                    onClick={() => handleDelete(customer.id)}
                                                    className="inline-flex items-center p-1 border border-transparent text-xs font-medium rounded text-red-700 bg-red-100 hover:bg-red-200 transition-colors"
                                                    title="Sil"
                                                >
                                                    <Trash2 className="w-3 h-3" />
                                                </button>
                                            )}
                                        </>
                                    )}
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default CustomerTable;
