import React from 'react';
import { X, Package } from 'lucide-react';

const ProfitModal = ({
    show,
    onClose,
    productProfits = {},
    getDateRangeText
}) => {
    if (!show) return null;

    const {
        totalProfit = 0,
        profitMargin = 0,
        products = []
    } = productProfits;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-7xl max-h-[90vh] overflow-hidden flex flex-col">
                <div className="px-6 py-4 border-b border-gray-200 bg-white">
                    <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                        <div>
                            <h2 className="text-2xl font-semibold text-gray-900 flex items-center gap-3">
                                <Package className="w-7 h-7 text-green-600" />
                                Kar Analizi
                            </h2>
                            <p className="text-sm text-gray-500 mt-1">
                                {getDateRangeText()} dönemine ait ürün bazlı detaylı kar analizi ve performans raporu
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

                <div className="flex-1 overflow-hidden bg-gray-50">
                    <div className="p-6 bg-white border-b border-gray-200">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                                <div className="text-sm font-medium text-blue-600 mb-1">Toplam Kar</div>
                                <div className="text-2xl font-bold text-blue-700">
                                    {totalProfit.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                                </div>
                            </div>
                            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                                <div className="text-sm font-medium text-green-600 mb-1">Kar Marjı</div>
                                <div className="text-2xl font-bold text-green-700">
                                    {`%${(profitMargin || 0).toFixed(1)}`}
                                </div>
                            </div>
                            <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                                <div className="text-sm font-medium text-purple-600 mb-1">Toplam Ürün</div>
                                <div className="text-2xl font-bold text-purple-700">
                                    {products.length} adet
                                </div>
                            </div>
                            <div className="bg-amber-50 p-4 rounded-lg border border-amber-200">
                                <div className="text-sm font-medium text-amber-600 mb-1">Karlı Ürün</div>
                                <div className="text-2xl font-bold text-amber-700">
                                    {products.filter(p => (p.profit || 0) > 0).length} adet
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="overflow-x-auto overflow-y-auto max-h-[calc(90vh-300px)]">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-100 sticky top-0 z-10">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Ürün Adı
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Marka
                                    </th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Stok
                                    </th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Satılan
                                    </th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Alış Fiyat
                                    </th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Satış Fiyat
                                    </th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Kar (₺)
                                    </th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Kar Marjı
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {products.length === 0 ? (
                                    <tr>
                                        <td colSpan="8" className="px-6 py-12 text-center">
                                            <div className="flex flex-col items-center justify-center">
                                                <Package className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                                                <p className="text-lg font-medium text-gray-900">Kar analizi bulunamadı</p>
                                                <p className="text-sm text-gray-500 mt-1">
                                                    Seçili dönemde satış verisi bulunmamaktadır veya ürünlerin maliyet/satış fiyat bilgileri eksiktir.
                                                </p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    products.map((product, index) => {
                                        const costPrice = product.unitCost || 0;
                                        const salePrice = product.unitPrice || 0;
                                        const profit = product.profit || 0;
                                        const profitMargin = product.profitMargin || 0;
                                        return (
                                            <tr key={product.id || index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-gray-900">{product.name}</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-gray-600">{product.brand || '-'}</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right">
                                                    <div className="text-sm font-semibold text-gray-900">{(product.stock || 0).toLocaleString('tr-TR')} adet</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right">
                                                    <div className="text-sm font-semibold text-gray-900">{(product.quantity || 0).toLocaleString('tr-TR')} adet</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right">
                                                    <div className="text-sm font-semibold text-gray-900">{costPrice.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right">
                                                    <div className="text-sm font-semibold text-gray-900">{salePrice.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right">
                                                    <div className={`text-sm font-bold ${profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                        {profit.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right">
                                                    <div className={`text-sm font-bold ${profitMargin >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                        {profitMargin.toFixed(1)}%
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfitModal;
