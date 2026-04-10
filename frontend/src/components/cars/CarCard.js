import React from 'react';
import { Car, Package, Edit, Trash2, ArrowRight, History } from 'lucide-react';

const CarCard = ({
    car,
    stockList,
    totalQuantity,
    onEdit,
    onDelete,
    onTransfer,
    onSale,
    onHistory,
    onEditStock,
    isDeleting
}) => {
    return (
        <div className="flex h-full flex-col rounded-xl border border-gray-200 bg-white shadow-sm transition hover:border-indigo-200 hover:shadow-md">
            <div className="flex items-start justify-between gap-3 border-b border-gray-100 px-4 py-3">
                <div>
                    <div className="flex items-center gap-2 text-gray-900">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                            <Car className="h-5 w-5" />
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold">{car.plate}</h3>
                            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-600">
                                <Package className="h-3 w-3" /> {totalQuantity} adet stok
                            </span>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-1">
                    <button
                        onClick={() => onEdit(car)}
                        className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-indigo-50 hover:text-indigo-600"
                        title="Araç bilgilerini düzenle"
                    >
                        <Edit className="h-4 w-4" />
                    </button>
                    <button
                        onClick={() => onDelete(car.id)}
                        disabled={isDeleting}
                        className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                        title="Aracı sil"
                    >
                        <Trash2 className="h-4 w-4" />
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-hidden px-4 py-3">
                <h4 className="mb-2 text-sm font-medium text-gray-700">Araçtaki Ürünler</h4>
                {stockList.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center rounded-lg border border-dashed border-gray-200 bg-gray-50 py-12 text-xs text-gray-500 min-h-[160px]">
                        Bu araç için stok transferi yapılmamış.
                    </div>
                ) : (
                    <ul className="space-y-2 overflow-y-auto pr-1 text-sm max-h-[400px]">
                        {stockList.map((stock) => (
                            <li
                                key={`${car.id}-${stock.productId}`}
                                className="flex items-center justify-between rounded-lg border border-gray-100 bg-white px-3 py-2 text-gray-700 shadow-sm"
                            >
                                <div className="mr-2 min-w-0 flex-1">
                                    <p className="truncate font-medium text-gray-900">
                                        {stock.productBrand} {stock.productName}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="inline-flex min-w-[36px] justify-center rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-600">
                                        {stock.quantity}
                                    </span>
                                    <button
                                        onClick={() => onEditStock(car, stock)}
                                        className="rounded-md p-1 text-gray-400 transition-colors hover:bg-indigo-50 hover:text-indigo-600"
                                        title="Stok miktarını düzenle"
                                    >
                                        <Edit className="h-3.5 w-3.5" />
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            <div className="border-t border-gray-100 px-4 py-3">
                <div className="grid gap-2 sm:grid-cols-2">
                    <button
                        onClick={() => onTransfer(car)}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-green-700"
                    >
                        <ArrowRight className="h-4 w-4" />
                        Stok Transferi
                    </button>
                    <button
                        onClick={() => onSale(car)}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
                    >
                        <Package className="h-4 w-4" />
                        Araçtan Satış
                    </button>
                    <button
                        onClick={() => onHistory(car)}
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-700 transition-colors hover:border-indigo-300 hover:bg-indigo-100 sm:col-span-1"
                    >
                        <History className="h-4 w-4" />
                        Stok Geçmişi
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CarCard;
