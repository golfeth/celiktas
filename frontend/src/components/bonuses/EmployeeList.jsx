import React from 'react';
import { Users } from 'lucide-react';

const EmployeeList = ({
    employees,
    bonusesByEmployee,
    monthlyBonusesByEmployee,
    handleEditEmployee,
    handleDeleteEmployee,
    isDeletingEmployee
}) => {
    return (
        <section className="flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-lg hover:shadow-xl transition-all duration-300">
            <header className="border-b border-gray-200 bg-gray-50 px-6 py-4">
                <h2 className="text-xl font-black text-gray-900 mb-2 tracking-tight">ÇALIŞANLAR</h2>
                <p className="text-sm text-gray-600 font-medium">Çalışan prim bilgileri ve yönetimi</p>
            </header>
            <div className="flex-1 overflow-y-auto p-6">
                {employees.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center text-center">
                        <Users className="h-16 w-16 text-gray-300 mb-4" />
                        <p className="text-lg font-medium text-gray-700 mb-1">Henüz çalışan eklenmemiş</p>
                        <p className="text-sm text-gray-500">Yeni bir çalışan ekleyerek başlayın</p>
                    </div>
                ) : (
                    <>
                        {/* Aylık Prim Özet Kartı */}
                        <div className="mb-4 bg-white p-4 rounded-xl border border-gray-200 shadow-md hover:shadow-lg transition-all duration-300">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="text-sm font-bold text-gray-900">Bu Ay Toplam Prim</h3>
                                    <p className="text-xs text-gray-600 font-medium">{new Date().toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' })}</p>
                                </div>
                                <div className="text-2xl font-black text-green-600">
                                    {Object.values(monthlyBonusesByEmployee).reduce((sum, bonus) => sum + bonus, 0).toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺
                                </div>
                            </div>
                        </div>

                        <ul className="space-y-3">
                            {employees.map((employee) => {
                                const employeeBonus = bonusesByEmployee[employee.id] || 0;
                                const monthlyEmployeeBonus = monthlyBonusesByEmployee[employee.id] || 0;
                                return (
                                    <li
                                        key={employee.id}
                                        className="bg-white p-4 rounded-xl border border-gray-200 shadow-md hover:shadow-lg transition-all duration-200"
                                    >
                                        <div className="mb-3">
                                            <h3 className="text-sm font-bold text-gray-900 mb-0.5">
                                                {employee.first_name} {employee.last_name}
                                            </h3>
                                            <p className="text-xs text-gray-600">{employee.phone || 'Telefon bilgisi yok'}</p>
                                        </div>

                                        <div className="grid grid-cols-2 gap-3">
                                            <div className="group relative overflow-hidden">
                                                <div className="absolute inset-0 bg-primary-50 rounded-lg"></div>
                                                <div className="relative p-3 bg-white rounded-lg border border-gray-200 shadow-sm">
                                                    <p className="text-xs font-bold text-gray-700 mb-1 tracking-wide">SEÇİLİ DÖNEM</p>
                                                    <p className={`text-lg font-black ${employeeBonus > 0 ? 'text-gray-900' : 'text-gray-400'}`}>
                                                        {employeeBonus > 0 ? employeeBonus.toLocaleString('tr-TR', { minimumFractionDigits: 0 }) : '0'} ₺
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="group relative overflow-hidden">
                                                <div className="absolute inset-0 bg-green-50 rounded-lg"></div>
                                                <div className="relative p-3 bg-white rounded-lg border border-gray-200 shadow-sm">
                                                    <p className="text-xs font-bold text-gray-700 mb-1 tracking-wide">BU AY</p>
                                                    <p className={`text-lg font-black ${monthlyEmployeeBonus > 0 ? 'text-gray-900' : 'text-gray-400'}`}>
                                                        {monthlyEmployeeBonus.toLocaleString('tr-TR', { minimumFractionDigits: 0 })} ₺
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex justify-end gap-2 mt-3">
                                            <button
                                                onClick={() => handleEditEmployee(employee)}
                                                disabled={isDeletingEmployee === employee.id}
                                                className="rounded-md px-2.5 py-1 text-xs font-medium text-blue-600 transition-colors hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                Düzenle
                                            </button>
                                            <button
                                                onClick={() => handleDeleteEmployee(employee.id)}
                                                disabled={isDeletingEmployee === employee.id}
                                                className="rounded-md px-2.5 py-1 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                {isDeletingEmployee === employee.id ? 'Siliniyor...' : 'Sil'}
                                            </button>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    </>
                )}
            </div>
        </section>
    );
};

export default EmployeeList;
