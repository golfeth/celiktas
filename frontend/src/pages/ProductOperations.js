import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft,
  Plus,
  Edit,
  Trash2,
  X,
  Wrench,
  Clock,
  CheckCircle,
  AlertCircle,
  Package
} from 'lucide-react';
import { customersAPI } from '../utils/api';
import { useNotification } from '../contexts/NotificationContext';

const ProductOperations = () => {
  const { customerId, operationId } = useParams();
  const navigate = useNavigate();
  const { showSuccess, showError, showWarning } = useNotification();
  
  // State management
  const [operation, setOperation] = useState(null);
  const [operationDetails, setOperationDetails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Modal states
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingDetail, setEditingDetail] = useState(null);
  
  // Form data
  const [detailFormData, setDetailFormData] = useState({
    operationType: '',
    operationDescription: ''
  });

  // Fetch operation details
  const fetchOperation = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Get product operations for the customer
      const operationsResponse = await customersAPI.getProductOperations(customerId);
      const operation = operationsResponse.data.operations.find(op => op.id === operationId);
      
      if (!operation) {
        setError('İşlem bulunamadı');
        return;
      }
      
      setOperation(operation);
      
      // Get operation details
      const detailsResponse = await customersAPI.getProductOperationDetails(operationId);
      setOperationDetails(detailsResponse.data.details);
    } catch (err) {
      console.error('Error fetching operation:', err);
      setError('İşlem bilgileri yüklenemedi');
    } finally {
      setLoading(false);
    }
  }, [customerId, operationId]);

  useEffect(() => {
    fetchOperation();
  }, [fetchOperation]);

  // Handle form submission
  const handleDetailSubmit = async (e) => {
    e.preventDefault();
    
    if (!detailFormData.operationType) {
      showWarning('İşlem türü alanı zorunludur');
      return;
    }

    try {
      if (editingDetail) {
        await customersAPI.updateProductOperationDetail(editingDetail.id, detailFormData);
        showSuccess('İşlem detayı başarıyla güncellendi');
        setShowEditModal(false);
      } else {
        await customersAPI.addProductOperationDetail(operationId, detailFormData);
        showSuccess('İşlem detayı başarıyla eklendi');
        setShowDetailModal(false);
      }
      
      // Reset form and close modals
      setDetailFormData({
        operationType: '',
        operationDescription: ''
      });
      setEditingDetail(null);
      
      // Refresh data
      fetchOperation();
    } catch (err) {
      console.error('Detail operation error:', err);
      showError('İşlem detayı işlenemedi: ' + (err.message || 'Bilinmeyen hata'));
    }
  };

  // Handle edit detail
  const handleEditDetail = (detail) => {
    setEditingDetail(detail);
    setDetailFormData({
      operationType: detail.operationType,
      operationDescription: detail.operationDescription
    });
    setShowEditModal(true);
  };

  // Handle delete detail
  const handleDeleteDetail = async (detailId) => {
    if (window.confirm('Bu işlem detayını silmek istediğinizden emin misiniz?')) {
      try {
        await customersAPI.deleteProductOperationDetail(detailId);
        showSuccess('İşlem detayı başarıyla silindi');
        fetchOperation();
      } catch (err) {
        console.error('Delete detail error:', err);
        showError('İşlem detayı silinemedi: ' + (err.message || 'Bilinmeyen hata'));
      }
    }
  };

  // Handle toggle status
  const handleToggleStatus = async (detail) => {
    try {
      console.log('Toggle status called for detail:', detail);
      const updatedDetail = {
        ...detail,
        isActive: !detail.isActive
      };
      console.log('Updated detail data:', updatedDetail);
      await customersAPI.updateProductOperationDetail(detail.id, updatedDetail);
      console.log('Successfully updated, refreshing data...');
      await fetchOperation();
      showSuccess('Durum başarıyla güncellendi');
    } catch (error) {
      console.error('Durum güncellenemedi:', error);
      showError('Durum güncellenemedi: ' + (error.message || 'Bilinmeyen hata'));
    }
  };

  // Handle form input change
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setDetailFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle modal close
  const handleCloseModals = () => {
    setShowDetailModal(false);
    setShowEditModal(false);
    setEditingDetail(null);
    setDetailFormData({
      operationType: '',
      operationDescription: ''
    });
  };

  // Get status color
  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-100';
      case 'in_progress': return 'text-blue-600 bg-blue-100';
      case 'cancelled': return 'text-red-600 bg-red-100';
      default: return 'text-yellow-600 bg-yellow-100';
    }
  };

  // Get status icon
  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4" />;
      case 'in_progress': return <Clock className="h-4 w-4" />;
      case 'cancelled': return <AlertCircle className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };


  if (loading) {
    return (
      <div className="h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">İşlem bilgileri yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (error || !operation) {
    return (
      <div className="h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Hata</h2>
          <p className="text-gray-600 mb-4">{error || 'İşlem bulunamadı'}</p>
          <button
            onClick={() => navigate(`/customers/${customerId}?tab=products`)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Ürün İşlemlerine Dön
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate(`/customers/${customerId}?tab=products`)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="h-5 w-5 text-gray-600" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{operation.productName}</h1>
              <p className="text-sm text-gray-500">{operation.brand} - {operation.model || 'Model belirtilmemiş'}</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setShowDetailModal(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>Yeni İşlem</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Product Info Card */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Ürün Bilgileri</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-gray-500">Marka</p>
                <p className="font-semibold text-gray-900">{operation.brand}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Model</p>
                <p className="font-semibold text-gray-900">{operation.model || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Seri No</p>
                <p className="font-semibold text-gray-900">{operation.serialNumber || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Durum</p>
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(operation.status)}`}>
                  {getStatusIcon(operation.status)}
                  <span className="ml-1">{operation.status}</span>
                </span>
              </div>
            </div>
            {operation.notes && (
              <div className="mt-4">
                <p className="text-sm text-gray-500">Notlar</p>
                <p className="text-gray-900">{operation.notes}</p>
              </div>
            )}
          </div>

          {/* Operation Details */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Yapılan İşlemler</h3>
            </div>
            <div className="p-6">
              {operationDetails.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Wrench className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>Henüz yapılan işlem bulunmuyor</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">İşlem Türü</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Tarih</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Açıklama</th>
                        <th className="text-center py-3 px-4 font-semibold text-gray-900">Durum</th>
                        <th className="text-right py-3 px-4 font-semibold text-gray-900">İşlemler</th>
                      </tr>
                    </thead>
                    <tbody>
                      {operationDetails.map((detail, index) => (
                        <tr key={detail.id || index} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                          <td className="py-3 px-4">
                            <span className="font-medium text-gray-900">{detail.operationType}</span>
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-600">
                            <div>{new Date(detail.created_at || detail.operationDate).toLocaleDateString('tr-TR')}</div>
                            <div className="text-xs text-gray-500 mt-1">
                              {new Date(detail.created_at || detail.operationDate).toLocaleTimeString('tr-TR', { 
                                hour: '2-digit', 
                                minute: '2-digit' 
                              })}
                            </div>
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-700">
                            {detail.operationDescription || '-'}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <button
                              onClick={() => handleToggleStatus(detail)}
                              className={`w-12 h-6 rounded-full transition-colors ${
                                detail.isActive 
                                  ? 'bg-green-500 hover:bg-green-600' 
                                  : 'bg-red-500 hover:bg-red-600'
                              }`}
                              title={detail.isActive ? 'Açık - Kapatmak için tıklayın' : 'Kapalı - Açmak için tıklayın'}
                            >
                              <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                                detail.isActive ? 'translate-x-6' : 'translate-x-0.5'
                              }`}></div>
                            </button>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center justify-end space-x-1">
                              <button
                                onClick={() => handleEditDetail(detail)}
                                className="p-1.5 text-blue-600 hover:bg-blue-100 rounded transition-colors"
                                title="Düzenle"
                              >
                                <Edit className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteDetail(detail.id)}
                                className="p-1.5 text-red-600 hover:bg-red-100 rounded transition-colors"
                                title="Sil"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Add/Edit Detail Modal */}
      {(showDetailModal || showEditModal) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-900">
                  {editingDetail ? 'İşlem Detayı Düzenle' : 'Yeni İşlem Detayı'}
                </h2>
                <button
                  onClick={handleCloseModals}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
            
            <form onSubmit={handleDetailSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  İşlem Türü <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="operationType"
                  value={detailFormData.operationType}
                  onChange={handleFormChange}
                  required
                  placeholder="Örn: Tamir, Bakım, Değişim, Temizlik..."
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  İşlem Açıklaması
                </label>
                <textarea
                  name="operationDescription"
                  value={detailFormData.operationDescription}
                  onChange={handleFormChange}
                  rows="3"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                />
              </div>



              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={handleCloseModals}
                  className="px-6 py-2.5 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 font-medium transition-colors"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors"
                >
                  {editingDetail ? 'Güncelle' : 'Kaydet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductOperations;