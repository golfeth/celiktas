import React from 'react';
import { Package, AlertTriangle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const ProductStats = ({ stats }) => {
    const { isWarehouse } = useAuth();

    return (
        <div className="px-4 sm:px-6 py-3 bg-white border-b border-gray-200">
            <div className={`grid grid-cols-1 gap-4 ${isWarehouse() ? 'md:grid-cols-2' : 'lg:grid-cols-4 md:grid-cols-2'}`}>
                <div className="flex items-center space-x-3">
                    <div className="flex-shrink-0">
                        <Package className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                        <dt className="text-xs font-medium text-gray-500 uppercase">Toplam Ürün</dt>
                        <dd className="text-lg font-bold text-gray-900">{stats.totalProducts}</dd>
                    </div>
                </div>

                <div className="flex items-center space-x-3">
                    <div className="flex-shrink-0">
                        <AlertTriangle className="h-6 w-6 text-red-600" />
                    </div>
                    <div>
                        <dt className="text-xs font-medium text-gray-500 uppercase">Stok Dışı</dt>
                        <dd className="text-lg font-bold text-gray-900">{stats.lowStockProducts}</dd>
                    </div>
                </div>

                {!isWarehouse() && (
                    <>
                        <div className="flex items-center space-x-3">
                            <div className="flex-shrink-0 h-6 w-6 flex items-center justify-center rounded-full bg-blue-100 text-blue-600">
                                <span className="font-bold text-sm">₺</span>
                            </div>
                            <div>
                                <dt className="text-xs font-medium text-gray-500 uppercase">Alış Değeri</dt>
                                <dd className="text-lg font-bold text-gray-900">
                                    {stats.totalValueByCost.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₺
                                </dd>
                            </div>
                        </div>

                        <div className="flex items-center space-x-3">
                            <div className="flex-shrink-0 h-6 w-6 flex items-center justify-center rounded-full bg-green-100 text-green-600">
                                <span className="font-bold text-sm">₺</span>
                            </div>
                            <div>
                                <dt className="text-xs font-medium text-gray-500 uppercase">Satış Değeri</dt>
                                <dd className="text-lg font-bold text-gray-900">
                                    {stats.totalValueByPrice.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₺
                                </dd>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default ProductStats;
