import React from 'react';
import { Plus, Search, Car } from 'lucide-react';

// Hooks
import { useCars } from '../hooks/useCars';

// Components
import PageToolbar from '../components/PageToolbar';
import CarFleetStats from '../components/cars/CarFleetStats';
import CarCard from '../components/cars/CarCard';
import CarFormModal from '../components/cars/CarFormModal';
import CarTransferModal from '../components/cars/CarTransferModal';
import CarHistoryModal from '../components/cars/CarHistoryModal';
import CarStockEditModal from '../components/cars/CarStockEditModal';
import CarSaleModal from '../components/cars/CarSaleModal';

const Cars = () => {
  const {
    cars, products, carStocks, loading, searchTerm, setSearchTerm, fleetSummary,
    showAddModal, setShowAddModal,
    editingCar, setEditingCar,
    showTransferModal, setShowTransferModal,
    showHistoryModal, setShowHistoryModal,
    showEditStockModal, setShowEditStockModal,
    showSalesModal, setShowSalesModal,
    selectedCar, setSelectedCar,
    carPlate, setCarPlate,
    transferProductId, setTransferProductId,
    transferQuantity, setTransferQuantity,
    newStockQuantity, setNewStockQuantity,
    saleProductId, setSaleProductId,
    saleQuantity, setSaleQuantity,
    editingStock, setEditingStock,
    isAddingCar, isUpdatingCar, isDeletingCar, isTransferring, isUpdatingStock, isSavingSale,
    loadingHistory, carHistory,
    actions
  } = useCars();

  const filteredCars = cars; // Hook already handles search

  return (
    <div className="flex h-full flex-col bg-gray-50">
      <PageToolbar
        right={
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-4">
            <div className="relative w-full md:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Plaka veya araç bilgisi ara"
                className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2 pl-9 pr-3 text-sm text-gray-700 placeholder-gray-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200"
              />
            </div>
            <div className="text-sm text-gray-500 md:text-right">
              {filteredCars.length} araç listeleniyor
            </div>
          </div>
        }
      >
        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          Araç Ekle
        </button>
      </PageToolbar>

      <CarFleetStats summary={fleetSummary} />

      <div className="flex-1 overflow-hidden px-6 py-4">
        {loading ? (
          <div className="flex h-full flex-col items-center justify-center text-sm text-gray-500">
            <div className="mb-3 h-10 w-10 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600"></div>
            Araç bilgileri yükleniyor...
          </div>
        ) : filteredCars.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center text-sm text-gray-500">
            <Car className="mb-3 h-10 w-10 text-gray-300" />
            Henüz araç eklenmemiş.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3 overflow-y-auto pr-1 pb-10">
            {filteredCars.map((car) => {
              const carStockList = carStocks[car.id] || [];
              const totalQuantity = carStockList.reduce((sum, item) => sum + (item.quantity || 0), 0);

              return (
                <CarCard
                  key={car.id}
                  car={car}
                  stockList={carStockList}
                  totalQuantity={totalQuantity}
                  isDeleting={isDeletingCar === car.id}
                  onEdit={() => { setEditingCar(car); setCarPlate(car.plate); }}
                  onDelete={actions.handleDeleteCar}
                  onTransfer={(c) => { setSelectedCar(c); setShowTransferModal(true); }}
                  onSale={(c) => { setSelectedCar(c); setShowSalesModal(true); }}
                  onHistory={(c) => { setSelectedCar(c); setShowHistoryModal(true); actions.fetchCarHistory(c.id); }}
                  onEditStock={(c, s) => { setSelectedCar(c); setEditingStock(s); setNewStockQuantity(s.quantity.toString()); setShowEditStockModal(true); }}
                />
              );
            })}
          </div>
        )}
      </div>

      <CarFormModal
        isOpen={showAddModal || !!editingCar}
        editingCar={editingCar}
        plate={carPlate}
        setPlate={setCarPlate}
        loading={isAddingCar || isUpdatingCar}
        onClose={() => { setShowAddModal(false); setEditingCar(null); setCarPlate(''); }}
        onSave={editingCar ? actions.handleUpdateCar : actions.handleAddCar}
      />

      <CarTransferModal
        isOpen={showTransferModal}
        selectedCar={selectedCar}
        products={products}
        productId={transferProductId}
        setProductId={setTransferProductId}
        quantity={transferQuantity}
        setQuantity={setTransferQuantity}
        loading={isTransferring}
        onClose={() => { setShowTransferModal(false); setSelectedCar(null); setTransferProductId(''); setTransferQuantity(''); }}
        onTransfer={actions.handleTransfer}
      />

      <CarHistoryModal
        isOpen={showHistoryModal}
        selectedCar={selectedCar}
        history={carHistory}
        loading={loadingHistory}
        onClose={() => { setShowHistoryModal(false); setSelectedCar(null); }}
        onDeleteItem={actions.handleDeleteHistoryItem}
      />

      <CarStockEditModal
        isOpen={showEditStockModal}
        selectedCar={selectedCar}
        editingStock={editingStock}
        newQuantity={newStockQuantity}
        setNewQuantity={setNewStockQuantity}
        loading={isUpdatingStock}
        onClose={() => { setShowEditStockModal(false); setSelectedCar(null); setEditingStock(null); setNewStockQuantity(''); }}
        onUpdate={actions.handleUpdateStockAdjustment}
      />

      <CarSaleModal
        isOpen={showSalesModal}
        selectedCar={selectedCar}
        carStocks={carStocks}
        products={products}
        productId={saleProductId}
        setProductId={setSaleProductId}
        quantity={saleQuantity}
        setQuantity={setSaleQuantity}
        loading={isSavingSale}
        onClose={() => { setShowSalesModal(false); setSelectedCar(null); setSaleProductId(''); setSaleQuantity(''); }}
        onSave={actions.handleCarSale}
      />
    </div>
  );
};

export default Cars;
