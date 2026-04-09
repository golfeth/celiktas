import React from 'react';
import { CheckCircle, Clock, AlertCircle, X } from 'lucide-react';
import { displayUpperCase } from '../../utils/textUtils';

const OperationInfo = ({ operation, operationDetails }) => {
    // Get status color
    const getStatusColor = (status) => {
        switch (status) {
            case 'completed': return 'text-green-600 bg-green-100';
            case 'in_progress': return 'text-blue-600 bg-blue-100';
            case 'cancelled': return 'text-red-600 bg-red-100';
            case 'closed': return 'text-gray-600 bg-gray-100';
            default: return 'text-yellow-600 bg-yellow-100';
        }
    };

    // Get status icon
    const getStatusIcon = (status) => {
        switch (status) {
            case 'completed': return <CheckCircle className="h-4 w-4" />;
            case 'in_progress': return <Clock className="h-4 w-4" />;
            case 'cancelled': return <AlertCircle className="h-4 w-4" />;
            case 'closed': return <X className="h-4 w-4" />;
            default: return <Clock className="h-4 w-4" />;
        }
    };

    // Determine operation status based on details
    const getOperationStatus = () => {
        if (operationDetails.length === 0) return 'closed';
        const hasActiveOperations = operationDetails.some(detail => detail.isActive);
        return hasActiveOperations ? 'in_progress' : 'completed';
    };

    const status = getOperationStatus();

    return (
        <div className="bg-gray-50 rounded-lg border border-gray-200 p-3">
            <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-semibold text-gray-900">Ürün Bilgileri</h3>
                <div className="flex justify-center">
                    <span className={`inline-flex items-center px-4 py-2 rounded-full text-base font-semibold ${getStatusColor(status)}`}>
                        {getStatusIcon(status)}
                        <span className="ml-2">
                            {status === 'closed' ? 'Kapalı' :
                                status === 'in_progress' ? 'Devam Ediyor' :
                                    status === 'completed' ? 'Tamamlandı' :
                                        status === 'cancelled' ? 'İptal Edildi' : 'Bilinmiyor'}
                        </span>
                    </span>
                </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                <div className="bg-white rounded p-3">
                    <p className="text-sm text-gray-500 mb-1">Marka</p>
                    <p className="font-semibold text-gray-900 text-base">{displayUpperCase(operation.brand)}</p>
                </div>
                <div className="bg-white rounded p-3">
                    <p className="text-sm text-gray-500 mb-1">Model</p>
                    <p className="font-semibold text-gray-900 text-base">{displayUpperCase(operation.model) || '-'}</p>
                </div>
                <div className="bg-white rounded p-3">
                    <p className="text-sm text-gray-500 mb-1">Seri No</p>
                    <p className="font-semibold text-gray-900 text-base">{displayUpperCase(operation.serialNumber) || '-'}</p>
                </div>
                <div className="bg-white rounded p-3">
                    <p className="text-sm text-gray-500 mb-1">İşlem Sayısı</p>
                    <p className="font-semibold text-gray-900 text-base">{operationDetails.length}</p>
                </div>
            </div>
            {operation.notes && (
                <div className="mt-3 p-3 bg-blue-50 rounded text-sm">
                    <p className="text-blue-600 font-medium mb-1">Notlar</p>
                    <p className="text-blue-800 text-sm">{displayUpperCase(operation.notes)}</p>
                </div>
            )}
        </div>
    );
};

export default OperationInfo;
