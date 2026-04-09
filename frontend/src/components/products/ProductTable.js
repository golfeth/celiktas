import React from 'react';
import { Eye, History, Edit, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const ProductTable = ({
    products,
    loading,
    sortField,
    sortDirection,
    handleSort,
    handleEdit,
    handleDelete,
    showHistory
}) => {
    const navigate = useNavigate();
    const { isWarehouse, canDeleteProduct } = useAuth();

    if (loading) {
        return (
            <div className="p-12 text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-4 text-gray-600">Ürünler yükleniyor...</p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead className="bg-gray-50">
                    <tr className="border-b border-gray-200">
                        <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase cursor-pointer" onClick={() => handleSort('name')}>
                            Ürün Adı {sortField === 'name' && (sortDirection === 'asc' ? '↑' : '↓')}
                        </th>
                        <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase cursor-pointer" onClick={() => handleSort('product_code')}>
                            Ürün Kodu {sortField === 'product_code' && (sortDirection === 'asc' ? '↑' : '↓')}
                        </th>
                        <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase cursor-pointer" onClick={() => handleSort('brand')}>
                            Marka {sortField === 'brand' && (sortDirection === 'asc' ? '↑' : '↓')}
                        </th>
                        {!isWarehouse() && (
                            <>
                                <th className="px-3 py-2 text-right text-xs font-semibold text-gray-700 uppercase">Alış Fiyatı</th>
                                <th className="px-3 py-2 text-right text-xs font-semibold text-gray-700 uppercase">Satış Fiyatı</th>
                            </>
                        )}
                        <th className="px-3 py-2 text-center text-xs font-semibold text-gray-700 uppercase cursor-pointer" onClick={() => handleSort('stock')}>
                            Stok {sortField === 'stock' && (sortDirection === 'asc' ? '↑' : '↓')}
                        </th>
                        <th className="px-3 py-2 text-center text-xs font-semibold text-gray-700 uppercase w-24">İşlemler</th>
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                    {products.map((product) => (
                        <tr key={product.id} className="hover:bg-gray-50 cursor-pointer transition-colors border-b border-gray-100" onDoubleClick={() => navigate(`/products/${product.id}`)}>
                            <td className="px-3 py-2 whitespace-nowrap font-medium text-gray-900">{product.name}</td>
                            <td className="px-3 py-2 whitespace-nowrap text-gray-900">{product.product_code || '-'}</td>
                            <td className="px-3 py-2 whitespace-nowrap text-gray-900">{product.brand || '-'}</td>
                            {!isWarehouse() && (
                                <>
                                    <td className="px-3 py-2 whitespace-nowrap text-right font-semibold text-gray-900">{(parseFloat(product.cost) || 0).toFixed(2)} ₺</td>
                                    <td className="px-3 py-2 whitespace-nowrap text-right">
                                        <div className="font-semibold text-gray-900">{(parseFloat(product.price) || 0).toFixed(2)} ₺</div>
                                        {product.cost && product.price && parseFloat(product.cost) > 0 && (
                                            <div className="text-xs text-green-600">+{((parseFloat(product.price) - parseFloat(product.cost)) / parseFloat(product.cost) * 100).toFixed(1)}%</div>
                                        )}
                                    </td>
                                </>
                            )}
                            <td className="px-3 py-2 whitespace-nowrap text-center">
                                <div className={`font-bold ${product.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>{product.stock || 0}</div>
                                {product.stock <= 0 && <div className="text-xs text-red-500">Stok Dışı</div>}
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap text-center">
                                <div className="flex items-center justify-center space-x-1">
                                    <button onClick={(e) => { e.stopPropagation(); navigate(`/products/${product.id}`); }} className="p-1 text-blue-700 bg-blue-100 rounded hover:bg-blue-200"><Eye className="w-3 h-3" /></button>
                                    <button onClick={(e) => { e.stopPropagation(); showHistory(product); }} className="p-1 text-indigo-700 bg-indigo-100 rounded hover:bg-indigo-200"><History className="w-3 h-3" /></button>
                                    <button onClick={(e) => { e.stopPropagation(); handleEdit(product); }} className="p-1 text-amber-700 bg-amber-100 rounded hover:bg-amber-200"><Edit className="w-3 h-3" /></button>
                                    {canDeleteProduct() && <button onClick={(e) => { e.stopPropagation(); handleDelete(product.id); }} className="p-1 text-red-700 bg-red-100 rounded hover:bg-red-200"><Trash2 className="w-3 h-3" /></button>}
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default ProductTable;
