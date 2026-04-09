import React from 'react';
import { Package, TrendingUp, ShoppingCart } from 'lucide-react';

const ProductStatsGrid = ({ product, salesStats, stockMovementSummary, userRole }) => {
    return (
        <div className="px-2 sm:px-4 py-4 bg-white border-b border-gray-200 flex-shrink-0">
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
                <div className="flex items-center space-x-3">
                    <div className="flex-shrink-0">
                        <Package className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                        <dt className="text-xs font-medium text-gray-500 uppercase">Mevcut Stok</dt>
                        <dd className={`text-lg font-bold ${product.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {product.stock || 0}
                        </dd>
                    </div>
                </div>

                <div className="flex items-center space-x-3">
                    <div className="flex-shrink-0 h-6 w-6 flex items-center justify-center rounded-full bg-green-100 text-green-600">
                        <span className="font-bold text-sm">₺</span>
                    </div>
                    <div>
                        <dt className="text-xs font-medium text-gray-500 uppercase">Satış Fiyatı</dt>
                        <dd className="text-lg font-bold text-gray-900">
                            ₺{(parseFloat(product.price) || 0).toFixed(2)}
                        </dd>
                    </div>
                </div>

                {userRole !== 'warehouse' && (
                    <div className="flex items-center space-x-3">
                        <div className="flex-shrink-0">
                            <TrendingUp className="h-6 w-6 text-purple-600" />
                        </div>
                        <div>
                            <dt className="text-xs font-medium text-gray-500 uppercase">Toplam Satış</dt>
                            <dd className="text-lg font-bold text-gray-900">{salesStats.totalSales}</dd>
                        </div>
                    </div>
                )}

                <div className="flex items-center space-x-3">
                    <div className="flex-shrink-0">
                        <Package className="h-6 w-6 text-green-600" />
                    </div>
                    <div>
                        <dt className="text-xs font-medium text-gray-500 uppercase">Stok Giriş</dt>
                        <dd className="text-lg font-bold text-green-600">{stockMovementSummary.in}</dd>
                    </div>
                </div>

                <div className="flex items-center space-x-3">
                    <div className="flex-shrink-0">
                        <ShoppingCart className="h-6 w-6 text-red-600" />
                    </div>
                    <div>
                        <dt className="text-xs font-medium text-gray-500 uppercase">Stok Çıkış</dt>
                        <dd className="text-lg font-bold text-red-600">{stockMovementSummary.out}</dd>
                    </div>
                </div>

                {userRole !== 'warehouse' && (
                    <div className="flex items-center space-x-3">
                        <div className="flex-shrink-0 h-6 w-6 flex items-center justify-center rounded-full bg-blue-100 text-blue-600">
                            <span className="font-bold text-sm">₺</span>
                        </div>
                        <div>
                            <dt className="text-xs font-medium text-gray-500 uppercase">Toplam Ciro</dt>
                            <dd className="text-lg font-bold text-gray-900">
                                ₺{salesStats.totalRevenue.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </dd>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProductStatsGrid;
