import React from 'react';
import DatePicker from 'react-datepicker';
import { tr } from 'date-fns/locale';
import { ShoppingCart, Calendar, ArrowRight, Edit, Trash2 } from 'lucide-react';
import 'react-datepicker/dist/react-datepicker.css';

const ProductMovementTable = ({
    history,
    loading,
    filter,
    startDate,
    endDate,
    onFilterChange,
    onStartDateChange,
    onEndDateChange,
    actions
}) => {
    return (
        <div className="flex-1 bg-white flex flex-col min-h-0">
            {/* Filter Section */}
            <div className="px-2 sm:px-4 py-3 border-b border-gray-200 flex-shrink-0">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <h3 className="text-lg font-medium text-gray-900 flex items-center">
                        <ShoppingCart className="w-5 h-5 mr-2 text-green-600" />
                        Satış ve Stok Hareketleri
                    </h3>

                    <div className="flex bg-gray-100 rounded-lg p-1">
                        {[
                            { key: 'today', label: 'Bugün' },
                            { key: 'week', label: 'Hafta' },
                            { key: 'month', label: 'Ay' },
                            { key: 'custom', label: 'Özel' }
                        ].map((f) => (
                            <button
                                key={f.key}
                                onClick={() => onFilterChange(f.key)}
                                className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${filter === f.key
                                    ? 'bg-white text-blue-600 shadow-sm'
                                    : 'text-gray-600 hover:text-gray-900'
                                    }`}
                            >
                                {f.label}
                            </button>
                        ))}
                    </div>

                    {filter === 'custom' ? (
                        <div className="flex items-center space-x-2">
                            <div className="flex items-center space-x-1">
                                <label className="text-xs font-medium text-gray-700">Başlangıç:</label>
                                <DatePicker
                                    selected={startDate}
                                    onChange={onStartDateChange}
                                    maxDate={endDate}
                                    dateFormat="dd/MM/yyyy"
                                    locale={tr}
                                    className="px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div className="flex items-center space-x-1">
                                <label className="text-xs font-medium text-gray-700">Bitiş:</label>
                                <DatePicker
                                    selected={endDate}
                                    onChange={onEndDateChange}
                                    minDate={startDate}
                                    dateFormat="dd/MM/yyyy"
                                    locale={tr}
                                    className="px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                        </div>
                    ) : (
                        <div className="text-sm text-gray-600 font-medium">
                            {startDate.toLocaleDateString('tr-TR')} - {endDate.toLocaleDateString('tr-TR')}
                        </div>
                    )}
                </div>
            </div>

            {/* Table Section */}
            <div className="flex-1 overflow-auto">
                {loading ? (
                    <div className="p-12 text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
                        <p className="mt-4 text-gray-600">Veriler yükleniyor...</p>
                    </div>
                ) : (
                    <table className="w-full divide-y divide-gray-200 text-sm">
                        <thead className="bg-gray-50 sticky top-0 z-10">
                            <tr className="border-b border-gray-200">
                                <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase" style={{ width: '15%' }}>Tarih</th>
                                <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase" style={{ width: '15%' }}>Tür</th>
                                <th className="px-3 py-2 text-center text-xs font-semibold text-gray-700 uppercase" style={{ width: '15%' }}>Stok Değişimi</th>
                                <th className="px-3 py-2 text-right text-xs font-semibold text-gray-700 uppercase" style={{ width: '10%' }}>Miktar</th>
                                <th className="px-3 py-2 text-right text-xs font-semibold text-gray-700 uppercase" style={{ width: '15%' }}>Birim Fiyat</th>
                                <th className="px-3 py-2 text-right text-xs font-semibold text-gray-700 uppercase" style={{ width: '15%' }}>Toplam</th>
                                <th className="px-3 py-2 text-center text-xs font-semibold text-gray-700 uppercase" style={{ width: '15%' }}>İşlemler</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {history.length > 0 ? history.map((item) => (
                                <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-3 py-2 whitespace-nowrap">
                                        <div className="text-sm text-gray-900">{item.date.toLocaleDateString('tr-TR')}</div>
                                        <div className="text-xs text-gray-500">{item.date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}</div>
                                    </td>
                                    <td className="px-3 py-2 whitespace-nowrap">
                                        {item.type === 'sale' ? (
                                            <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">Satış</span>
                                        ) : item.type === 'car_sale' ? (
                                            <div>
                                                <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-800">Araç Satışı</span>
                                                {item.carPlate && <div className="text-xs text-gray-600 mt-1">{item.carPlate}</div>}
                                            </div>
                                        ) : (
                                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${item.movementType === 'in' ? 'bg-blue-100 text-blue-800' :
                                                    item.movementType === 'out' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'
                                                }`}>
                                                {item.movementType === 'in' ? 'Stok Giriş' : item.movementType === 'out' ? 'Stok Çıkış' : item.movementType}
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-3 py-2 whitespace-nowrap text-center">
                                        <div className="flex items-center justify-center gap-2">
                                            <span className="text-xs text-gray-400">{item.prevBalance}</span>
                                            <ArrowRight className="w-3 h-3 text-gray-300" />
                                            <span className="text-sm font-bold text-gray-700">{item.newBalance}</span>
                                        </div>
                                    </td>
                                    <td className="px-3 py-2 whitespace-nowrap text-right">
                                        <span className={`text-sm font-bold ${item.quantity > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                            {item.quantity > 0 ? '+' : ''}{item.quantity}
                                        </span>
                                    </td>
                                    <td className="px-3 py-2 whitespace-nowrap text-right">
                                        {(item.type === 'sale' || item.type === 'car_sale') ? `₺${item.unitPrice.toFixed(2)}` : '-'}
                                    </td>
                                    <td className="px-3 py-2 whitespace-nowrap text-right">
                                        {(item.type === 'sale' || item.type === 'car_sale') ? (
                                            <span className="text-green-600 font-bold">₺{item.totalPrice.toFixed(2)}</span>
                                        ) : (
                                            <span className="text-xs text-gray-500">{item.notes || '-'}</span>
                                        )}
                                    </td>
                                    <td className="px-3 py-2 whitespace-nowrap text-center text-xs">
                                        <div className="flex items-center justify-center space-x-2">
                                            {item.type === 'sale' && (
                                                <>
                                                    <button onClick={() => actions.onEditSale(item.data)} className="p-1.5 text-blue-600 bg-blue-50 rounded hover:bg-blue-100"><Edit className="w-3.5 h-3.5" /></button>
                                                    <button onClick={() => actions.onDeleteSale(item.data)} className="p-1.5 text-red-600 bg-red-50 rounded hover:bg-red-100"><Trash2 className="w-3.5 h-3.5" /></button>
                                                </>
                                            )}
                                            {item.type === 'car_sale' && (
                                                <button onClick={() => actions.onDeleteCarSale(item.data.id)} className="p-1.5 text-red-600 bg-red-50 rounded hover:bg-red-100"><Trash2 className="w-3.5 h-3.5" /></button>
                                            )}
                                            {item.type === 'movement' && item.referenceType === 'manual_adjustment' && (
                                                <button onClick={() => actions.onDeleteMovement(item.data.id)} className="p-1.5 text-red-600 bg-red-50 rounded hover:bg-red-100"><Trash2 className="w-3.5 h-3.5" /></button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="7" className="px-3 py-10 text-center text-gray-500">
                                        <Calendar className="h-10 w-10 mx-auto mb-2 text-gray-300" />
                                        <p>Seçilen dönemde veri bulunmuyor</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};

export default ProductMovementTable;
