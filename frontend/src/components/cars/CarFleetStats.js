import React from 'react';
import { Car, Package, ArrowRight } from 'lucide-react';

const CarFleetStats = ({ summary }) => {
    return (
        <div className="border-b bg-gray-50 px-6 py-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Toplam Araç</p>
                            <p className="mt-2 text-2xl font-semibold text-gray-900">{summary.totalCars}</p>
                        </div>
                        <div className="rounded-full bg-indigo-100 p-2 text-indigo-600">
                            <Car className="h-5 w-5" />
                        </div>
                    </div>
                </div>
                <div className="rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Ürün Çeşidi</p>
                            <p className="mt-2 text-2xl font-semibold text-gray-900">{summary.distinctProducts}</p>
                        </div>
                        <div className="rounded-full bg-emerald-100 p-2 text-emerald-600">
                            <Package className="h-5 w-5" />
                        </div>
                    </div>
                </div>
                <div className="rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Toplam Araç Stoğu</p>
                            <p className="mt-2 text-2xl font-semibold text-gray-900">{summary.totalQuantity}</p>
                        </div>
                        <div className="rounded-full bg-amber-100 p-2 text-amber-600">
                            <ArrowRight className="h-5 w-5" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CarFleetStats;
