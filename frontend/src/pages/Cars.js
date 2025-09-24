import React, { useState, useEffect, useCallback } from 'react';
import { 
  Wrench, 
  Plus, 
  Search, 
  Package,
  Trash2,
  Edit,
  Check,
  X
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import { productsAPI, carsAPI } from '../utils/api';

const Cars = () => {
  const { user } = useAuth();
  const { showSuccess, showError } = useNotification();
  
  // State for cars
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingCar, setEditingCar] = useState(null);
  const [carPlate, setCarPlate] = useState('');

  // Fetch cars
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      
      // Fetch cars
      const carsResponse = await carsAPI.getAll({ search: searchTerm });
      setCars(carsResponse.data.cars || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      showError('Veriler yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  }, [searchTerm, showError]);

  // Cars are already filtered by API, so use them directly
  const filteredCars = cars;

  // Handle adding car
  const handleAddCar = async () => {
    if (!carPlate.trim()) {
      showError('Lütfen plaka girin');
      return;
    }

    try {
      const carData = {
        plate: carPlate.trim().toUpperCase(),
        productId: null, // Araç ekleme sadece plaka ile
        createdBy: user?.id
      };

      const response = await carsAPI.create(carData);
      const newCar = response.data.car;
      
      setCars(prev => [newCar, ...prev]);
      setShowAddModal(false);
      setCarPlate('');
      showSuccess('Araba başarıyla eklendi');
    } catch (error) {
      console.error('Error adding car:', error);
      showError('Araba eklenirken hata oluştu');
    }
  };

  // Handle editing car
  const handleEditCar = (car) => {
    setEditingCar(car);
    setCarPlate(car.plate);
  };

  // Handle updating car
  const handleUpdateCar = async () => {
    if (!carPlate.trim()) {
      showError('Plaka boş olamaz');
      return;
    }

    try {
      const carData = {
        plate: carPlate.trim().toUpperCase(),
        updatedBy: user?.id
      };

      const response = await carsAPI.update(editingCar.id, carData);
      const updatedCar = response.data.car;
      
      setCars(prev => prev.map(car => 
        car.id === editingCar.id ? updatedCar : car
      ));
      
      setEditingCar(null);
      setCarPlate('');
      showSuccess('Araba başarıyla güncellendi');
    } catch (error) {
      console.error('Error updating car:', error);
      showError('Araba güncellenirken hata oluştu');
    }
  };

  // Handle deleting car
  const handleDeleteCar = async (carId) => {
    if (!window.confirm('Bu arabayı silmek istediğinizden emin misiniz?')) {
      return;
    }

    try {
      await carsAPI.delete(carId);
      
      setCars(prev => prev.filter(car => car.id !== carId));
      showSuccess('Araba başarıyla silindi');
    } catch (error) {
      console.error('Error deleting car:', error);
      showError('Araba silinirken hata oluştu');
    }
  };

  // Cancel editing
  const handleCancelEdit = () => {
    setEditingCar(null);
    setCarPlate('');
  };

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Search effect
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchData();
    }, 500); // 500ms debounce

    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-end mb-6">
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Araba Ekle</span>
        </button>
      </div>

      {/* Search */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Plaka veya ürün adı ile ara..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Cars List */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="text-center py-8 text-gray-500">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p>Veriler yükleniyor...</p>
          </div>
        ) : filteredCars.length > 0 ? (
          <div className="space-y-3">
            {filteredCars.map((car) => (
              <div
                key={car.id}
                className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      <Wrench className="w-5 h-5 text-blue-600" />
                      <div>
                        <h3 className="font-semibold text-gray-900">{car.plate}</h3>
                        <p className="text-sm text-gray-600">
                          {car.productId ? `${car.productBrand} - ${car.productName}` : 'Ürün atanmamış'}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleEditCar(car)}
                      className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteCar(car.id)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <Wrench className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p>Henüz araba eklenmemiş</p>
            <p className="text-sm mt-1">Yeni araba eklemek için yukarıdaki butonu kullanın</p>
          </div>
        )}
      </div>

      {/* Add Car Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Araba Ekle</h2>
            
            {/* Car Plate */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Plaka *
              </label>
              <input
                type="text"
                value={carPlate}
                onChange={(e) => setCarPlate(e.target.value.toUpperCase())}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Plaka girin (örn: 34 ABC 123)"
                maxLength={10}
              />
            </div>

            {/* Actions */}
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setCarPlate('');
                }}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                İptal
              </button>
              <button
                onClick={handleAddCar}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Ekle
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Car Modal */}
      {editingCar && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Araba Düzenle</h2>
            
            {/* Car Plate */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Plaka *
              </label>
              <input
                type="text"
                value={carPlate}
                onChange={(e) => setCarPlate(e.target.value.toUpperCase())}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Plaka girin (örn: 34 ABC 123)"
                maxLength={10}
              />
            </div>

            {/* Actions */}
            <div className="flex justify-end space-x-3">
              <button
                onClick={handleCancelEdit}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                İptal
              </button>
              <button
                onClick={handleUpdateCar}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Güncelle
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cars;
