import React from 'react';
import DatePicker from 'react-datepicker';
import { tr } from 'date-fns/locale';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const BonusPeriodFilter = ({
    startDate,
    endDate,
    setStartDate,
    setEndDate,
    periodType,
    handlePreviousPeriod,
    handleNextPeriod,
    handlePeriodTypeChange
}) => {
    return (
        <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
                <button
                    onClick={handlePreviousPeriod}
                    className="rounded-lg border border-gray-200 bg-white p-2 text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
                >
                    <ChevronLeft className="w-5 h-5" />
                </button>
                <DatePicker
                    selected={startDate}
                    onChange={(date) => {
                        if (!date) return;
                        const normalized = new Date(date);
                        normalized.setHours(0, 0, 0, 0);
                        setStartDate(normalized);
                    }}
                    maxDate={endDate}
                    dateFormat="dd/MM/yyyy"
                    locale={tr}
                    className="px-3 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-center min-w-[140px]"
                    showMonthDropdown
                    showYearDropdown
                    dropdownMode="select"
                />
                <span className="text-gray-500">-</span>
                <DatePicker
                    selected={endDate}
                    onChange={(date) => {
                        if (!date) return;
                        const normalized = new Date(date);
                        normalized.setHours(23, 59, 59, 999);
                        setEndDate(normalized);
                    }}
                    minDate={startDate}
                    dateFormat="dd/MM/yyyy"
                    locale={tr}
                    className="px-3 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-center min-w-[140px]"
                    showMonthDropdown
                    showYearDropdown
                    dropdownMode="select"
                />
                <button
                    onClick={handleNextPeriod}
                    className="rounded-lg border border-gray-200 bg-white p-2 text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
                >
                    <ChevronRight className="w-5 h-5" />
                </button>
            </div>
            <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-700 mr-2">Zaman Aralığı:</span>
                <button
                    onClick={() => handlePeriodTypeChange('daily')}
                    className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all duration-200 ${periodType === 'daily' ? 'bg-primary-600 text-white shadow-md' : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'}`}
                >
                    Günlük
                </button>
                <button
                    onClick={() => handlePeriodTypeChange('monthly')}
                    className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all duration-200 ${periodType === 'monthly' ? 'bg-primary-600 text-white shadow-md' : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'}`}
                >
                    Aylık
                </button>
                <button
                    onClick={() => handlePeriodTypeChange('yearly')}
                    className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all duration-200 ${periodType === 'yearly' ? 'bg-primary-600 text-white shadow-md' : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'}`}
                >
                    Yıllık
                </button>
            </div>
        </div>
    );
};

export default BonusPeriodFilter;
