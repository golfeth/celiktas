import React from 'react';
import { ArrowLeft, Edit, ArrowLeftRight, ShoppingCart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const ProductDetailHeader = ({
    product,
    onEdit,
    onReturn,
    onSale,
    carStockSummary,
    carStockLoading
}) => {
    const navigate = useNavigate();

    return (
        <div className="px-2 sm:px-4 py-3 border-b border-gray-200 bg-white flex-shrink-0">
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                    <button
                        onClick={() => navigate('/products')}
                        className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Geri
                    </button>
                    <div>
                        <h1 className="text-xl font-semibold text-gray-900">{product.name}</h1>
                        <p className="text-sm text-gray-500">{product.product_code || 'Ürün Kodu Yok'}</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={onEdit}
                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                    >
                        <Edit className="w-4 h-4 mr-2" />
                        Düzenle
                    </button>
                    <button
                        onClick={onReturn}
                        disabled={carStockSummary <= 0 || carStockLoading}
                        className={`inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white transition-colors ${carStockSummary <= 0 || carStockLoading
                            ? 'bg-gray-400 cursor-not-allowed'
                            : 'bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500'
                            }`}
                    >
                        <ArrowLeftRight className="w-4 h-4 mr-2" />
                        {carStockLoading ? 'Yükleniyor...' : 'Geri Transfer'}
                    </button>
                    <button
                        onClick={onSale}
                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors"
                    >
                        <ShoppingCart className="w-4 h-4 mr-2" />
                        Satış Yap
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProductDetailHeader;
