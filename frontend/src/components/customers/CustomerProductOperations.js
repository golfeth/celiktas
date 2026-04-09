import React from 'react';
import { Plus, Package, Edit, Trash2 } from 'lucide-react';
import { displayUpperCase } from '../../utils/textUtils';

const CustomerProductOperations = ({
    productOperations,
    onAddProduct,
    onEditOperation,
    onDeleteOperation,
    onProductDoubleClick,
    currentPage,
    itemsPerPage,
    onPageChange
}) => {
    const totalPages = Math.ceil(productOperations.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const currentOperations = productOperations.slice(startIndex, startIndex + itemsPerPage);

    const getPageNumbers = () => {
        const pages = [];
        for (let i = 1; i <= totalPages; i++) pages.push(i);
        return pages;
    };

    return (
        <div className="w-full space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                    <h3 className="text-lg font-semibold text-gray-900">Ürün İşlemleri</h3>
                    <button onClick={onAddProduct} className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
                        <Plus className="h-4 w-4" />
                        <span>Yeni Ürün</span>
                    </button>
                </div>

                <div className="overflow-x-auto">
                    {productOperations.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                            <Package className="h-8 w-8 mx-auto mb-3 text-gray-300" />
                            <p className="text-sm">Henüz ürün işlemi bulunmuyor</p>
                        </div>
                    ) : (
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-sm font-medium text-gray-500 uppercase">Tarih</th>
                                    <th className="px-6 py-3 text-left text-sm font-medium text-gray-500 uppercase">Marka</th>
                                    <th className="px-6 py-3 text-left text-sm font-medium text-gray-500 uppercase">Model</th>
                                    <th className="px-6 py-3 text-left text-sm font-medium text-gray-500 uppercase">Ürün</th>
                                    <th className="px-6 py-3 text-center text-sm font-medium text-gray-500 uppercase">İşlemler</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {currentOperations.map((operation) => (
                                    <tr key={operation.id} className="hover:bg-gray-50 cursor-pointer" onDoubleClick={() => onProductDoubleClick(operation)}>
                                        <td className="px-6 py-3 text-sm text-gray-900">{new Date(operation.date).toLocaleDateString('tr-TR')}</td>
                                        <td className="px-6 py-3 text-sm font-medium text-gray-900">{displayUpperCase(operation.brand)}</td>
                                        <td className="px-6 py-3 text-sm text-gray-900">{displayUpperCase(operation.model) || '-'}</td>
                                        <td className="px-6 py-3 text-sm text-gray-900">
                                            <div className="font-medium">{displayUpperCase(operation.productName)}</div>
                                            {operation.serialNumber && <div className="text-gray-500 text-xs text-sm">SN: {displayUpperCase(operation.serialNumber)}</div>}
                                        </td>
                                        <td className="px-6 py-3 text-center">
                                            <div className="flex justify-center space-x-2" onClick={e => e.stopPropagation()}>
                                                <button onClick={() => onEditOperation(operation)} className="p-1.5 text-amber-700 bg-amber-100 rounded hover:bg-amber-200"><Edit className="w-4 h-4" /></button>
                                                <button onClick={() => onDeleteOperation(operation.id)} className="p-1.5 text-red-700 bg-red-100 rounded hover:bg-red-200"><Trash2 className="w-4 h-4" /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                {totalPages > 1 && (
                    <div className="border-t border-gray-200 px-4 py-3 flex items-center justify-between">
                        <div className="text-sm text-gray-700">
                            <span className="font-medium">{startIndex + 1}</span> - <span className="font-medium">{Math.min(startIndex + itemsPerPage, productOperations.length)}</span> / <span className="font-medium">{productOperations.length}</span>
                        </div>
                        <nav className="inline-flex -space-x-px">
                            {getPageNumbers().map(page => (
                                <button
                                    key={page}
                                    onClick={() => onPageChange(page)}
                                    className={`px-3 py-1 border text-sm ${currentPage === page ? 'bg-blue-50 text-blue-600 border-blue-500' : 'bg-white text-gray-500 hover:bg-gray-50'}`}
                                >
                                    {page}
                                </button>
                            ))}
                        </nav>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CustomerProductOperations;
