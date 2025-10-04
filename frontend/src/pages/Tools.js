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
import { productAPI } from '../utils/api';

const Cars = () => {
  const { user } = useAuth();
  const { showSuccess, showError } = useNotification();
  
  // State for tools
  const [tools, setTools] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [editingTool, setEditingTool] = useState(null);
  const [toolName, setToolName] = useState('');
  const [toolDescription, setToolDescription] = useState('');

  // Fetch tools and products
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      
      // Fetch tools (this would be a new API endpoint)
      // For now, we'll use a mock structure
      const toolsResponse = await fetch('/api/tools');
      if (toolsResponse.ok) {
        const toolsData = await toolsResponse.json();
        setTools(toolsData);
      } else {
        // Mock data for now
        setTools([]);
      }
      
      // Fetch products
      const productsResponse = await productAPI.getAll();
      setProducts(productsResponse.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      showError('Veriler yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  }, [showError]);

  // Filter products based on search term
  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.brand?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.model?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Filter tools based on search term
  const filteredTools = tools.filter(tool =>
    tool.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    tool.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handle adding tool
  const handleAddTool = async () => {
    if (!selectedProduct || !toolName.trim()) {
      showError('Lütfen ürün seçin ve araç adı girin');
      return;
    }

    try {
      const newTool = {
        id: Date.now().toString(),
        productId: selectedProduct.id,
        productName: selectedProduct.name,
        productBrand: selectedProduct.brand,
        productModel: selectedProduct.model,
        name: toolName.trim(),
        description: toolDescription.trim(),
        createdAt: new Date().toISOString(),
        createdBy: user?.id
      };

      // This would be an API call to save the tool
      // await toolAPI.create(newTool);
      
      setTools(prev => [newTool, ...prev]);
      setShowAddModal(false);
      setSelectedProduct(null);
      setToolName('');
      setToolDescription('');
      showSuccess('Araç başarıyla eklendi');
    } catch (error) {
      console.error('Error adding tool:', error);
      showError('Araç eklenirken hata oluştu');
    }
  };

  // Handle editing tool
  const handleEditTool = (tool) => {
    setEditingTool(tool);
    setToolName(tool.name);
    setToolDescription(tool.description || '');
  };

  // Handle updating tool
  const handleUpdateTool = async () => {
    if (!toolName.trim()) {
      showError('Araç adı boş olamaz');
      return;
    }

    try {
      const updatedTool = {
        ...editingTool,
        name: toolName.trim(),
        description: toolDescription.trim()
      };

      // This would be an API call to update the tool
      // await toolAPI.update(editingTool.id, updatedTool);
      
      setTools(prev => prev.map(tool => 
        tool.id === editingTool.id ? updatedTool : tool
      ));
      
      setEditingTool(null);
      setToolName('');
      setToolDescription('');
      showSuccess('Araç başarıyla güncellendi');
    } catch (error) {
      console.error('Error updating tool:', error);
      showError('Araç güncellenirken hata oluştu');
    }
  };

  // Handle deleting tool
  const handleDeleteTool = async (toolId) => {
    if (!window.confirm('Bu aracı silmek istediğinizden emin misiniz?')) {
      return;
    }

    try {
      // This would be an API call to delete the tool
      // await toolAPI.delete(toolId);
      
      setTools(prev => prev.filter(tool => tool.id !== toolId));
      showSuccess('Araç başarıyla silindi');
    } catch (error) {
      console.error('Error deleting tool:', error);
      showError('Araç silinirken hata oluştu');
    }
  };

  // Cancel editing
  const handleCancelEdit = () => {
    setEditingTool(null);
    setToolName('');
    setToolDescription('');
  };

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Araç Stokları</h1>
          <p className="text-gray-600 mt-1">Stoktaki ürünleri araç stoklarına ekleyin</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Araç Ekle</span>
        </button>
      </div>

      {/* Search */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Araç veya ürün adı ile ara..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Tools List */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="text-center py-8 text-gray-500">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p>Veriler yükleniyor...</p>
          </div>
        ) : filteredTools.length > 0 ? (
          <div className="space-y-3">
            {filteredTools.map((tool) => (
              <div
                key={tool.id}
                className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      <Wrench className="w-5 h-5 text-blue-600" />
                      <div>
                        <h3 className="font-semibold text-gray-900">{tool.name}</h3>
                        <p className="text-sm text-gray-600">
                          {tool.productBrand} - {tool.productName} - {tool.productModel}
                        </p>
                        {tool.description && (
                          <p className="text-sm text-gray-500 mt-1">{tool.description}</p>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleEditTool(tool)}
                      className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteTool(tool.id)}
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
            <p>Henüz araç eklenmemiş</p>
            <p className="text-sm mt-1">Yeni araç eklemek için yukarıdaki butonu kullanın</p>
          </div>
        )}
      </div>

      {/* Add Tool Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Araç Ekle</h2>
            
            {/* Product Selection */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ürün Seçin
              </label>
              <div className="max-h-40 overflow-y-auto border border-gray-200 rounded-lg">
                {filteredProducts.map((product) => (
                  <button
                    key={product.id}
                    onClick={() => setSelectedProduct(product)}
                    className={`w-full text-left px-3 py-2 hover:bg-gray-50 border-b border-gray-100 last:border-b-0 ${
                      selectedProduct?.id === product.id ? 'bg-blue-50 text-blue-700' : ''
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <Package className="w-4 h-4" />
                      <div>
                        <p className="font-medium">{product.name}</p>
                        <p className="text-sm text-gray-500">
                          {product.brand} - {product.model}
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Tool Name */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Araç Adı *
              </label>
              <input
                type="text"
                value={toolName}
                onChange={(e) => setToolName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Araç adını girin"
              />
            </div>

            {/* Tool Description */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Açıklama
              </label>
              <textarea
                value={toolDescription}
                onChange={(e) => setToolDescription(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Araç açıklaması (opsiyonel)"
                rows={3}
              />
            </div>

            {/* Actions */}
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setSelectedProduct(null);
                  setToolName('');
                  setToolDescription('');
                }}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                İptal
              </button>
              <button
                onClick={handleAddTool}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Ekle
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Tool Modal */}
      {editingTool && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Araç Düzenle</h2>
            
            {/* Tool Name */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Araç Adı *
              </label>
              <input
                type="text"
                value={toolName}
                onChange={(e) => setToolName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Araç adını girin"
              />
            </div>

            {/* Tool Description */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Açıklama
              </label>
              <textarea
                value={toolDescription}
                onChange={(e) => setToolDescription(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Araç açıklaması (opsiyonel)"
                rows={3}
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
                onClick={handleUpdateTool}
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
