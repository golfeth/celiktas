import React from 'react';
import { X, Package } from 'lucide-react';

const CarSoldQuantityModal = ({
    show,
    onClose,
    loading,
    carSoldProducts = []
}) => {
    if (!show) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col">
                <div className="px-6 py-4 border-b border-gray-200 bg-white">
                    <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                        <div>
                            <h2 className="text-2xl font-semibold text-gray-900 flex items-center gap-3">
                                <Package className="w-7 h-7 text-blue-600" />
                                Araç Satış Ürünleri
                            </h2>
                            <p className="text-sm text-gray-500 mt-1">
                                Araç satışlarında satılan ürünlerin detaylı raporu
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

                <div className="flex-1 overflow-y-auto bg-gray-50">
                    {loading ? (
                        <div className="flex h-full items-center justify-center">
                            <div className="flex flex-col items-center text-gray-500">
                                <div className="h-10 w-10 animate-spin rounded-full border-b-2 border-blue-500"></div>
                                <span className="mt-3 text-sm">Araç satış ürünleri yükleniyor...</span>
                            </div>
                        </div>
                    ) : carSoldProducts.length === 0 ? (
                        <div className="flex h-full items-center justify-center">
                            <div className="text-center py-12 text-gray-500">
                                <Package className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                                <p className="text-lg font-medium">Araç satış ürünü bulunamadı</p>
                                <p className="text-sm mt-1">Bu dönemde araç satışında ürün satışı yapılmamış.</p>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-100 sticky top-0 z-10">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Ürün Adı
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Araç Plakası
                                            </th>
                                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Miktar (adet)
                                            </th>
                                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Birim Fiyat (₺)
                                            </th>
                                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Toplam Tutar (₺)
                                            </th>
                                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Kar (₺)
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {carSoldProducts.map((item, index) => (
                                            <tr key={`${item.productId}-${item.carId}-${index}`} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-gray-900">{item.productName}</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                                                        {item.carPlate}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right">
                                                    <div className="text-sm font-semibold text-gray-900">
                                                        {item.quantity?.toLocaleString('tr-TR')} adet
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right">
                                                    <div className="text-sm font-semibold text-gray-900">
                                                        {(item.price || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right">
                                                    <div className="text-sm font-bold text-green-600">
                                                        {((item.quantity || 0) * (item.price || 0)).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right">
                                                    <div className={`text-sm font-bold ${((item.quantity || 0) * ((item.price || 0) - (item.cost || 0))) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                        {((item.quantity || 0) * ((item.price || 0) - (item.cost || 0))).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Özet Kartı */}
                            <div className="p-6 bg-white border-t border-gray-200">
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                                        <div className="text-sm font-medium text-blue-600 mb-1">Toplam Ürün Çeşidi</div>
                                        <div className="text-2xl font-bold text-blue-700">
                                            {new Set(carSoldProducts.map(item => item.productId)).size}
                                        </div>
                                    </div>
                                    <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                                        <div className="text-sm font-medium text-green-600 mb-1">Toplam Satış Adedi</div>
                                        <div className="text-2xl font-bold text-green-700">
                                            {carSoldProducts.reduce((sum, item) => sum + (item.quantity || 0), 0).toLocaleString('tr-TR')} adet
                                        </div>
                                    </div>
                                    <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                                        <div className="text-sm font-medium text-purple-600 mb-1">Toplam Gelir</div>
                                        <div className="text-2xl font-bold text-purple-700">
                                            {carSoldProducts.reduce((sum, item) => sum + ((item.quantity || 0) * (item.price || 0)), 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                                        </div>
                                    </div>
                                    <div className={`${carSoldProducts.reduce((sum, item) => sum + ((item.quantity || 0) * ((item.price || 0) - (item.cost || 0))), 0) >= 0 ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'} p-4 rounded-lg border`}>
                                        <div className={`text-sm font-medium ${carSoldProducts.reduce((sum, item) => sum + ((item.quantity || 0) * ((item.price || 0) - (item.cost || 0))), 0) >= 0 ? 'text-emerald-600' : 'text-red-600'} mb-1`}>Toplam Kar</div>
                                        <div className={`text-2xl font-bold ${carSoldProducts.reduce((sum, item) => sum + ((item.quantity || 0) * ((item.price || 0) - (item.cost || 0))), 0) >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                                            {carSoldProducts.reduce((sum, item) => sum + ((item.quantity || 0) * ((item.price || 0) - (item.cost || 0))), 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CarSoldQuantityModal;
