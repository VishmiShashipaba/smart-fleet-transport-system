import React, { useState } from 'react';
import Header from './components/Header';
import VehicleList from './components/VehicleList';
import VehicleDetailsModal from './components/VehicleDetailsModal';
import CapacityValidationView from './components/CapacityValidationView';
import AddVehicleModal from './components/AddVehicleModal';
import ValidationReportModal from './components/ValidationReportModal';
import BookingManagement from './sprint2/BookingManagement';
import { VEHICLES, STORES, ITEMS_CATALOG, PENDING_BOOKINGS } from './data/mockData';

export default function App() {
  // Active Sprint: 'sprint2' (Oditha: Booking Filters, Search, Booking Approval UI)
  // or 'sprint1' (Oditha: Vehicle List, Vehicle Details, Capacity Validation UI)
  const [activeSprint, setActiveSprint] = useState('sprint2');

  const [vehicles, setVehicles] = useState(VEHICLES);
  const [stores] = useState(STORES);
  const [itemsCatalog] = useState(ITEMS_CATALOG);
  const [pendingBookings] = useState(PENDING_BOOKINGS);

  // Active top-level view within Sprint 1: 'vehicles' or 'validation'
  const [activeTab, setActiveTab] = useState('vehicles');

  // Modals for Sprint 1
  const [selectedVehicleForDetails, setSelectedVehicleForDetails] = useState(null);
  const [validationVehicleId, setValidationVehicleId] = useState(VEHICLES[0]?.id || '');
  const [isAddVehicleOpen, setIsAddVehicleOpen] = useState(false);
  const [reportData, setReportData] = useState(null);

  // Handle launch validation
  const handleLaunchValidation = (vehicle) => {
    setValidationVehicleId(vehicle.id);
    setSelectedVehicleForDetails(null);
    setActiveTab('validation');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Handle add vehicle
  const handleAddVehicle = (newVehicle) => {
    setVehicles(prev => [newVehicle, ...prev]);
  };

  // Handle report
  const handleOpenReport = (vehicle, validationResult, cargoItems) => {
    setReportData({ vehicle, validationResult, cargoItems });
  };

  return (
    <div className="min-h-screen bg-[#f4f6f8] text-slate-900 flex flex-col font-sans antialiased selection:bg-[#1c3d4a] selection:text-white">
      {/* Top Header with Sprint Switcher */}
      <Header
        activeSprint={activeSprint}
        setActiveSprint={setActiveSprint}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        stats={{
          total: vehicles.length,
          available: vehicles.filter(v => v.status === 'AVAILABLE').length
        }}
        onQuickValidate={() => {
          setActiveSprint('sprint1');
          setActiveTab('validation');
        }}
        onOpenAddVehicle={() => setIsAddVehicleOpen(true)}
      />

      {/* Main Content Area - Formatted to Fit Wide Desktop Screen Size */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {/* Render Sprint 2 vs Sprint 1 */}
        {activeSprint === 'sprint2' ? (
          /* SPRINT 2 (Nov 10-13): Booking Filters, Search, Booking Approval UI */
          <BookingManagement />
        ) : (
          /* SPRINT 1 (Nov 7-9): Vehicle List, Vehicle Details, Capacity Validation UI */
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-500 gap-2 border-b border-slate-200/80 pb-3">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-700">Smart Fleet and Store</span>
                <span>/</span>
                <span className="text-slate-500">Transportation Operations</span>
                <span>/</span>
                <span className="font-bold text-[#1c3d4a] capitalize">
                  {activeTab === 'vehicles' ? 'Vehicle Fleet & Capacity Management' : 'Capacity Validation Rule Engine'}
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-[11px] bg-white px-3 py-1 rounded-full border border-slate-200/80 shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                <span className="text-slate-600">Assigned Developer:</span>
                <strong className="text-slate-900 font-bold">Oditha (Sprint 1)</strong>
              </div>
            </div>

            {activeTab === 'vehicles' ? (
              <VehicleList
                vehicles={vehicles}
                stores={stores}
                onSelectVehicle={(vehicle) => setSelectedVehicleForDetails(vehicle)}
                onValidateVehicle={handleLaunchValidation}
                onOpenAddModal={() => setIsAddVehicleOpen(true)}
              />
            ) : (
              <CapacityValidationView
                vehicles={vehicles}
                stores={stores}
                itemsCatalog={itemsCatalog}
                pendingBookings={pendingBookings}
                initialVehicleId={validationVehicleId}
                onOpenReport={handleOpenReport}
              />
            )}
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200/80 py-5 text-xs text-slate-500 mt-12">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2.5">
            <div className="w-6 h-6 rounded-md bg-[#ea8e24] text-white flex items-center justify-center font-bold text-xs shadow-2xs">
              M
            </div>
            <div>
              <span className="font-bold text-slate-900">Smart Fleet and Store</span>
              <span className="text-slate-400 mx-1.5">•</span>
              <span className="text-slate-500">STORE OPERATIONS DIVISION</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <span className="font-semibold text-slate-700">Oditha Module Progress:</span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#e8f5e9] text-[#2e7d32] border border-[#c8e6c9] font-bold">
              ✓ Sprint 1: Vehicle List & Capacity Validation
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#e8f5e9] text-[#2e7d32] border border-[#c8e6c9] font-bold">
              ✓ Sprint 2: Booking Filters, Search & Approval UI
            </span>
          </div>
        </div>
      </footer>

      {/* Vehicle Details Modal (Sprint 1) */}
      {selectedVehicleForDetails && (
        <VehicleDetailsModal
          vehicle={selectedVehicleForDetails}
          store={stores.find(s => s.id === selectedVehicleForDetails.baseStoreId)}
          onClose={() => setSelectedVehicleForDetails(null)}
          onValidateVehicle={handleLaunchValidation}
        />
      )}

      {/* Add Vehicle Modal (Sprint 1) */}
      {isAddVehicleOpen && (
        <AddVehicleModal
          stores={stores}
          onClose={() => setIsAddVehicleOpen(false)}
          onAddVehicle={handleAddVehicle}
        />
      )}

      {/* Validation Report Print Modal (Sprint 1) */}
      {reportData && (
        <ValidationReportModal
          vehicle={reportData.vehicle}
          validationResult={reportData.validationResult}
          cargoItems={reportData.cargoItems}
          onClose={() => setReportData(null)}
        />
      )}
    </div>
  );
}
