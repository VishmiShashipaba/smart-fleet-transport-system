import React, { useState, useMemo } from 'react';
import { 
  ShieldCheck, AlertTriangle, CheckCircle2, XCircle, Truck, 
  Weight, Box, Snowflake, ArrowRight, FileText, 
  Plus, Trash2, Calendar, MapPin, Layers, Info, Check, Sparkles,
  History, Clock, Eye
} from 'lucide-react';
import { validateVehicleCapacity } from '../utils/capacityCalculator';

export default function CapacityValidationView({ 
  vehicles, 
  stores, 
  itemsCatalog, 
  pendingBookings, 
  initialVehicleId,
  onOpenReport 
}) {
  const [selectedVehicleId, setSelectedVehicleId] = useState(
    initialVehicleId || (vehicles.length > 0 ? vehicles[0].id : '')
  );

  const [inputMode, setInputMode] = useState('bookings');
  const [selectedBookingIds, setSelectedBookingIds] = useState(['BK-1041']);

  const [customItems, setCustomItems] = useState([
    {
      id: 'custom-1',
      name: 'Finished Mechanical Assemblies',
      unitWeightKg: 250,
      unitVolumeM3: 1.2,
      quantity: 4,
      isColdChain: false,
      palletEquivalent: 1
    },
    {
      id: 'custom-2',
      name: 'Electronic Sub-boards',
      unitWeightKg: 60,
      unitVolumeM3: 0.45,
      quantity: 6,
      isColdChain: false,
      palletEquivalent: 0.5
    }
  ]);

  const [includeCurrentLoad, setIncludeCurrentLoad] = useState(false);
  const [selectedCatalogItemId, setSelectedCatalogItemId] = useState(itemsCatalog[0]?.id || '');
  const [catalogQty, setCatalogQty] = useState(1);
  const [allocationConfirmed, setAllocationConfirmed] = useState(false);

  // Validation Audit History Log
  const [auditLog, setAuditLog] = useState([
    {
      id: 'AUD-8801',
      timestamp: '2026-11-09 10:15 AM',
      vehiclePlate: 'WP-NB-8824',
      vehicleModel: 'Isuzu Elf NLR 85',
      route: 'Colombo Central → Kandy Hub',
      totalWeightKg: 2800,
      maxWeightKg: 3500,
      utilizationPct: 80,
      status: 'APPROVED',
      inspector: 'Oditha'
    }
  ]);

  const currentVehicle = useMemo(() => {
    return vehicles.find(v => v.id === selectedVehicleId) || vehicles[0];
  }, [vehicles, selectedVehicleId]);

  const activeCargoItems = useMemo(() => {
    if (inputMode === 'bookings') {
      const selectedBookings = pendingBookings.filter(b => selectedBookingIds.includes(b.id));
      const items = [];

      selectedBookings.forEach(booking => {
        booking.items.forEach((itemRef, idx) => {
          const catalogItem = itemsCatalog.find(c => c.id === itemRef.itemId);
          items.push({
            id: `${booking.id}-${idx}`,
            bookingRef: booking.bookingRef,
            name: itemRef.label,
            unitWeightKg: catalogItem ? catalogItem.unitWeightKg : Math.round(booking.totalWeightKg / booking.items.length),
            unitVolumeM3: catalogItem ? catalogItem.unitVolumeM3 : Math.round((booking.totalVolumeM3 / booking.items.length) * 10) / 10,
            quantity: itemRef.quantity,
            isColdChain: booking.requiresColdStorage,
            palletEquivalent: catalogItem ? (catalogItem.unitVolumeM3 > 0.8 ? 1 : 0.5) : 1
          });
        });
      });
      return items;
    } else {
      return customItems;
    }
  }, [inputMode, selectedBookingIds, pendingBookings, itemsCatalog, customItems]);

  const validationResult = useMemo(() => {
    return validateVehicleCapacity(currentVehicle, activeCargoItems, {
      includeCurrentLoad,
      allVehicles: vehicles
    });
  }, [currentVehicle, activeCargoItems, includeCurrentLoad, vehicles]);

  const handleToggleBooking = (id) => {
    setAllocationConfirmed(false);
    setSelectedBookingIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleAddFromCatalog = () => {
    setAllocationConfirmed(false);
    const cat = itemsCatalog.find(i => i.id === selectedCatalogItemId);
    if (!cat) return;

    const existingIndex = customItems.findIndex(ci => ci.name === cat.name);
    if (existingIndex > -1) {
      const updated = [...customItems];
      updated[existingIndex].quantity += Number(catalogQty);
      setCustomItems(updated);
    } else {
      setCustomItems([
        ...customItems,
        {
          id: `custom-${Date.now()}`,
          name: cat.name,
          unitWeightKg: cat.unitWeightKg,
          unitVolumeM3: cat.unitVolumeM3,
          quantity: Number(catalogQty),
          isColdChain: cat.isColdChain,
          palletEquivalent: cat.unitVolumeM3 > 0.8 ? 1 : 0.5
        }
      ]);
    }
  };

  const handleRemoveCustomItem = (id) => {
    setAllocationConfirmed(false);
    setCustomItems(prev => prev.filter(i => i.id !== id));
  };

  const handleUpdateQty = (id, delta) => {
    setAllocationConfirmed(false);
    setCustomItems(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const handleSelectRecommended = (altVehicle) => {
    setSelectedVehicleId(altVehicle.id);
    setAllocationConfirmed(false);
  };

  const handleConfirmAllocation = () => {
    if (!validationResult.isValid) return;
    setAllocationConfirmed(true);

    const newAuditEntry = {
      id: `AUD-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' }),
      vehiclePlate: currentVehicle.regNumber,
      vehicleModel: currentVehicle.makeModel,
      route: 'Inter-Store Scheduled Transfer',
      totalWeightKg: validationResult.metrics.totalWeightKg,
      maxWeightKg: validationResult.metrics.maxWeightKg,
      utilizationPct: validationResult.metrics.weightUtilizationPct,
      status: 'APPROVED',
      inspector: 'Oditha'
    };

    setAuditLog(prev => [newAuditEntry, ...prev]);
  };

  const getStoreName = (storeId) => {
    const st = stores.find(s => s.id === storeId);
    return st ? st.name.split(' - ')[0] : storeId;
  };

  return (
    <div className="space-y-6">
      
      {/* Title & Banner in Dark Teal / Amber Theme - Fitted for Desktop Screens */}
      <div className="bg-[#0d2026] rounded-2xl p-6 sm:p-7 text-white shadow-xs border border-[#16313b]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-slate-950 flex items-center gap-1 shadow-sm">
                <ShieldCheck className="w-3.5 h-3.5" />
                ODITHA • SPRINT 1
              </span>
              <span className="text-xs text-slate-400">
                Vehicle Physical Load & Feasibility Rule Engine
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Vehicle Capacity Validation UI
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-3xl">
              Simulate and validate multi-dimensional freight constraints (payload weight kg, cubic volume m³, pallet bays, and cold-chain temperature compliance) prior to trip allocation.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onOpenReport(currentVehicle, validationResult, activeCargoItems)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#1c3d4a] hover:bg-[#234c5c] text-white border border-[#2d5e72] transition-all shadow-xs"
            >
              <FileText className="w-4 h-4 text-amber-400" />
              <span>Export Compliance Report</span>
            </button>
          </div>
        </div>
      </div>

      {/* Allocation Approved Alert */}
      {allocationConfirmed && (
        <div className="p-4 rounded-xl bg-[#e8f5e9] border border-[#c8e6c9] flex items-center justify-between text-[#1b5e20] animate-in fade-in duration-300">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-6 h-6 text-[#2e7d32] shrink-0" />
            <div>
              <div className="font-bold text-sm">Capacity Allocation Officially Approved & Logged!</div>
              <div className="text-xs text-[#2e7d32]">
                Vehicle {currentVehicle.regNumber} has passed all weight, volume, and pallet footprint safety margins. Logged to Dispatch Audit History.
              </div>
            </div>
          </div>
          <button 
            onClick={() => setAllocationConfirmed(false)}
            className="text-xs font-bold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Grid: Inputs (Left - 5 cols) and Results (Right - 7 cols) on Desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* LEFT COLUMN: Target Vehicle & Cargo Inputs */}
        <div className="lg:col-span-5 space-y-5">

          {/* 1. Target Vehicle Selection */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/70 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-[#0f2b35]" />
                Select Target Vehicle
              </label>
              <span className="text-[11px] text-slate-400 font-mono">
                {vehicles.length} in fleet
              </span>
            </div>

            <select
              value={selectedVehicleId}
              onChange={(e) => {
                setSelectedVehicleId(e.target.value);
                setAllocationConfirmed(false);
              }}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-800 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-700/20"
            >
              {vehicles.map(v => (
                <option key={v.id} value={v.id}>
                  {v.regNumber} — {v.makeModel} ({v.maxWeightKg.toLocaleString()} kg / {v.maxVolumeM3} m³ {v.coldStorageSupported ? '❄️ Cold' : ''})
                </option>
              ))}
            </select>

            {/* Vehicle Profile Card */}
            {currentVehicle && (
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 text-xs space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">{currentVehicle.makeModel}</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                    currentVehicle.status === 'AVAILABLE' ? 'bg-[#e8f5e9] text-[#2e7d32]' :
                    currentVehicle.status === 'ON_TRIP' ? 'bg-[#e3f2fd] text-[#1565c0]' :
                    currentVehicle.status === 'MAINTENANCE' ? 'bg-[#ffebee] text-[#c62828]' : 'bg-[#fff3e0] text-[#e65100]'
                  }`}>
                    ● {currentVehicle.status}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center pt-1 border-t border-slate-200/70">
                  <div className="bg-white p-2 rounded-lg border border-slate-100 shadow-2xs">
                    <span className="text-[10px] text-slate-400 block">Payload Max</span>
                    <strong className="text-slate-900 font-mono">{currentVehicle.maxWeightKg.toLocaleString()} kg</strong>
                  </div>
                  <div className="bg-white p-2 rounded-lg border border-slate-100 shadow-2xs">
                    <span className="text-[10px] text-slate-400 block">Bay Volume</span>
                    <strong className="text-slate-900 font-mono">{currentVehicle.maxVolumeM3} m³</strong>
                  </div>
                  <div className="bg-white p-2 rounded-lg border border-slate-100 shadow-2xs">
                    <span className="text-[10px] text-slate-400 block">Pallet Bays</span>
                    <strong className="text-slate-900 font-mono">{currentVehicle.maxPallets} bays</strong>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                  <span>Refrigeration:</span>
                  <span className={`font-semibold ${currentVehicle.coldStorageSupported ? 'text-sky-600' : 'text-slate-600'}`}>
                    {currentVehicle.coldStorageSupported ? `Active (${currentVehicle.tempRange})` : 'Ambient Dry Cargo'}
                  </span>
                </div>

                <div className="pt-2 border-t border-slate-200/70 flex items-center justify-between">
                  <label htmlFor="incLoad" className="text-[11px] font-medium text-slate-600 cursor-pointer flex items-center gap-2">
                    <input
                      id="incLoad"
                      type="checkbox"
                      checked={includeCurrentLoad}
                      onChange={(e) => setIncludeCurrentLoad(e.target.checked)}
                      className="rounded border-slate-300 text-teal-800 focus:ring-teal-700"
                    />
                    <span>Factor current load ({currentVehicle.currentWeightKg} kg)</span>
                  </label>
                </div>
              </div>
            )}
          </div>

          {/* 2. Cargo Input Controls */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/70 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Box className="w-4 h-4 text-[#0f2b35]" />
                Cargo Input Source
              </label>

              {/* Mode Switcher */}
              <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-xs font-semibold">
                <button
                  onClick={() => setInputMode('bookings')}
                  className={`px-3 py-1 rounded-md transition-all ${
                    inputMode === 'bookings'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  Pending Bookings
                </button>
                <button
                  onClick={() => setInputMode('custom')}
                  className={`px-3 py-1 rounded-md transition-all ${
                    inputMode === 'custom'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  Custom Cargo
                </button>
              </div>
            </div>

            {/* Pending Bookings List */}
            {inputMode === 'bookings' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Select bookings to combine:</span>
                  <span className="font-bold text-[#0f2b35]">{selectedBookingIds.length} Selected</span>
                </div>

                <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
                  {pendingBookings.map(b => {
                    const isSelected = selectedBookingIds.includes(b.id);
                    return (
                      <div
                        key={b.id}
                        onClick={() => handleToggleBooking(b.id)}
                        className={`p-3 rounded-xl border cursor-pointer transition-all ${
                          isSelected 
                            ? 'bg-[#1c3d4a]/5 border-[#1c3d4a] ring-1 ring-[#1c3d4a]/20' 
                            : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <div className={`w-4 h-4 rounded border flex items-center justify-center ${
                              isSelected ? 'bg-[#0f2b35] border-[#0f2b35] text-white' : 'border-slate-300 bg-white'
                            }`}>
                              {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                            </div>
                            <span className="font-mono font-bold text-xs text-slate-900">{b.bookingRef}</span>
                          </div>

                          <div className="flex items-center gap-1.5">
                            {b.requiresColdStorage && (
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-sky-100 text-sky-800 flex items-center gap-1">
                                <Snowflake className="w-3 h-3 text-sky-600" /> Cold
                              </span>
                            )}
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                              {b.priority}
                            </span>
                          </div>
                        </div>

                        <div className="mt-2 text-xs flex items-center gap-2 text-slate-600 font-medium">
                          <span>{getStoreName(b.originStore)}</span>
                          <ArrowRight className="w-3 h-3 text-slate-400" />
                          <span>{getStoreName(b.destinationStore)}</span>
                        </div>

                        <div className="mt-2 pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs font-mono text-slate-700">
                          <span>{b.totalWeightKg.toLocaleString()} kg</span>
                          <span>{b.totalVolumeM3} m³</span>
                          <span>~{b.totalPalletsEquivalent} pallets</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Custom Cargo Builder */}
            {inputMode === 'custom' && (
              <div className="space-y-3">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                    Pick Standard Item
                  </span>
                  <div className="flex gap-2">
                    <select
                      value={selectedCatalogItemId}
                      onChange={(e) => setSelectedCatalogItemId(e.target.value)}
                      className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white text-slate-800"
                    >
                      {itemsCatalog.map(item => (
                        <option key={item.id} value={item.id}>
                          {item.name} ({item.unitWeightKg} kg, {item.unitVolumeM3} m³)
                        </option>
                      ))}
                    </select>

                    <input
                      type="number"
                      min="1"
                      value={catalogQty}
                      onChange={(e) => setCatalogQty(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-14 px-2 py-1.5 rounded-lg border border-slate-300 text-xs text-center font-bold"
                    />

                    <button
                      onClick={handleAddFromCatalog}
                      className="px-3 py-1.5 rounded-lg bg-[#0f2b35] hover:bg-[#091c23] text-white font-bold text-xs"
                    >
                      Add
                    </button>
                  </div>
                </div>

                <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
                  {customItems.map(item => (
                    <div key={item.id} className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                      <div>
                        <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                          {item.isColdChain && <Snowflake className="w-3 h-3 text-sky-500" />}
                          {item.name}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          {item.unitWeightKg} kg • {item.unitVolumeM3} m³
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="flex items-center border border-slate-300 rounded bg-white">
                          <button onClick={() => handleUpdateQty(item.id, -1)} className="px-2 font-bold">-</button>
                          <span className="px-2 font-mono font-bold">{item.quantity}</span>
                          <button onClick={() => handleUpdateQty(item.id, 1)} className="px-2 font-bold">+</button>
                        </div>
                        <button onClick={() => handleRemoveCustomItem(item.id)} className="p-1 text-slate-400 hover:text-rose-600">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

        </div>

        {/* RIGHT COLUMN: Real-Time Results & Gauges */}
        <div className="lg:col-span-7 space-y-5">

          {/* Verdict Banner */}
          <div className={`p-5 rounded-2xl border shadow-xs transition-all duration-300 ${
            validationResult.validationStatus === 'PASS' 
              ? 'bg-[#e8f5e9]/50 border-[#c8e6c9]' :
            validationResult.validationStatus === 'WARNING'
              ? 'bg-[#fff3e0]/50 border-[#ffe0b2]' :
              'bg-[#ffebee]/50 border-[#ffcdd2]'
          }`}>
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className={`p-2.5 rounded-xl shrink-0 ${
                  validationResult.validationStatus === 'PASS' ? 'bg-[#2e7d32] text-white' :
                  validationResult.validationStatus === 'WARNING' ? 'bg-[#e65100] text-white' :
                  'bg-[#c62828] text-white'
                }`}>
                  {validationResult.validationStatus === 'PASS' && <CheckCircle2 className="w-6 h-6" />}
                  {validationResult.validationStatus === 'WARNING' && <AlertTriangle className="w-6 h-6" />}
                  {validationResult.validationStatus === 'FAIL' && <XCircle className="w-6 h-6" />}
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      validationResult.validationStatus === 'PASS' ? 'bg-[#e8f5e9] text-[#2e7d32]' :
                      validationResult.validationStatus === 'WARNING' ? 'bg-[#fff3e0] text-[#e65100]' :
                      'bg-[#ffebee] text-[#c62828]'
                    }`}>
                      {validationResult.validationStatus === 'PASS' ? '● Passed - Ready for Dispatch' :
                       validationResult.validationStatus === 'WARNING' ? '● Advisory - High Load' :
                       '● Failed - Capacity Exceeded'}
                    </span>
                    <span className="text-xs text-slate-500 font-mono">
                      {currentVehicle.regNumber}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 leading-snug">
                    {validationResult.verdictMessage}
                  </h3>
                </div>
              </div>

              {validationResult.isValid && (
                <button
                  onClick={handleConfirmAllocation}
                  className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#0f2b35] hover:bg-[#091c23] shadow-sm shrink-0"
                >
                  <Check className="w-4 h-4" />
                  <span>Approve Load</span>
                </button>
              )}
            </div>

            {/* Error alerts */}
            {(validationResult.errors.length > 0 || validationResult.warnings.length > 0) && (
              <div className="mt-3 pt-3 border-t border-slate-200/60 space-y-1.5">
                {validationResult.errors.map((err, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-xs text-[#c62828] font-semibold">
                    <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{err}</span>
                  </div>
                ))}
                {validationResult.warnings.map((warn, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-xs text-[#e65100] font-medium">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{warn}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Visual 2D Cargo Bay Loading Layout */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/70 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-[#0f2b35]" />
                  Visual 2D Cargo Bay Footprint Simulator
                </h4>
                <p className="text-xs text-slate-500">
                  Top-down view of vehicle cargo floor plan ({currentVehicle.maxPallets} Pallet Slots)
                </p>
              </div>
              <span className="font-mono text-xs font-bold text-slate-700">
                {validationResult.metrics?.totalPallets || 0} / {currentVehicle.maxPallets} Loaded
              </span>
            </div>

            {/* Visual Truck Cargo Bed Grid */}
            <div className="bg-slate-100 p-4 rounded-xl border border-slate-200/80">
              <div className="flex items-center justify-center gap-2 mb-2 text-[10px] text-slate-400 font-mono">
                <span>◀ CABIN (FRONT AXLE)</span>
                <span>•</span>
                <span>TAILGATE (REAR) ▶</span>
              </div>

              <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-2">
                {Array.from({ length: currentVehicle.maxPallets }).map((_, index) => {
                  const isFilled = index < (validationResult.metrics?.totalPallets || 0);
                  const isOverLimit = index >= currentVehicle.maxPallets;

                  return (
                    <div
                      key={index}
                      className={`h-12 rounded-lg border flex flex-col items-center justify-center text-[10px] font-mono transition-all duration-300 ${
                        isFilled
                          ? validationResult.cargoSummary.requiresColdStorage
                            ? 'bg-sky-100 border-sky-300 text-sky-900 font-bold shadow-2xs'
                            : 'bg-[#1c3d4a] border-[#0d2026] text-white font-bold shadow-2xs'
                          : 'bg-white border-dashed border-slate-300 text-slate-400'
                      }`}
                    >
                      <span className="text-[9px] opacity-75">Bay {index + 1}</span>
                      <span className="text-[11px]">{isFilled ? (validationResult.cargoSummary.requiresColdStorage ? '❄️' : '📦') : '○'}</span>
                    </div>
                  );
                })}
              </div>

              <div className="mt-3 flex items-center justify-between text-[10px] text-slate-400 pt-2 border-t border-slate-200">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded bg-[#1c3d4a]"></span> Ambient Cargo Slot
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded bg-sky-200 border border-sky-300"></span> Cold-Chain Slot
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded bg-white border border-dashed border-slate-300"></span> Available Bay
                </span>
              </div>
            </div>
          </div>

          {/* Capacity Gauges Card */}
          {validationResult.metrics && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200/70 shadow-xs space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    REAL-TIME CAPACITY BREAKDOWN
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Multi-parameter physics check against vehicle thresholds
                  </p>
                </div>
                <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-800">
                  {validationResult.cargoSummary.itemsCount} Manifest Items
                </span>
              </div>

              {/* Weight Gauge */}
              <div className="space-y-1.5">
                <div className="flex items-baseline justify-between text-xs">
                  <span className="font-bold text-slate-700 flex items-center gap-1.5">
                    <Weight className="w-4 h-4 text-[#0f2b35]" />
                    Gross Payload Weight:
                  </span>
                  <div className="font-mono text-xs">
                    <strong className="text-slate-900 font-bold text-sm">
                      {validationResult.metrics.totalWeightKg.toLocaleString()} kg
                    </strong>
                    <span className="text-slate-400"> / {validationResult.metrics.maxWeightKg.toLocaleString()} kg </span>
                    <span className="font-bold text-slate-800">({validationResult.metrics.weightUtilizationPct}%)</span>
                  </div>
                </div>

                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ${
                      validationResult.metrics.weightUtilizationPct > 100 ? 'bg-rose-500' :
                      validationResult.metrics.weightUtilizationPct >= 90 ? 'bg-amber-500' :
                      'bg-[#1c3d4a]'
                    }`}
                    style={{ width: `${Math.min(100, validationResult.metrics.weightUtilizationPct)}%` }}
                  ></div>
                </div>

                <div className="flex justify-between text-[11px] text-slate-400">
                  <span>Available Margin: {validationResult.metrics.remainingWeightKg.toLocaleString()} kg</span>
                  {validationResult.metrics.totalWeightKg > validationResult.metrics.maxWeightKg && (
                    <span className="text-rose-600 font-bold">
                      Excess: +{(validationResult.metrics.totalWeightKg - validationResult.metrics.maxWeightKg).toFixed(1)} kg
                    </span>
                  )}
                </div>
              </div>

              {/* Volume Gauge */}
              <div className="space-y-1.5">
                <div className="flex items-baseline justify-between text-xs">
                  <span className="font-bold text-slate-700 flex items-center gap-1.5">
                    <Box className="w-4 h-4 text-[#0f2b35]" />
                    Cargo Cubic Volume:
                  </span>
                  <div className="font-mono text-xs">
                    <strong className="text-slate-900 font-bold text-sm">
                      {validationResult.metrics.totalVolumeM3} m³
                    </strong>
                    <span className="text-slate-400"> / {validationResult.metrics.maxVolumeM3} m³ </span>
                    <span className="font-bold text-slate-800">({validationResult.metrics.volumeUtilizationPct}%)</span>
                  </div>
                </div>

                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ${
                      validationResult.metrics.volumeUtilizationPct > 100 ? 'bg-rose-500' :
                      validationResult.metrics.volumeUtilizationPct >= 90 ? 'bg-amber-500' :
                      'bg-teal-700'
                    }`}
                    style={{ width: `${Math.min(100, validationResult.metrics.volumeUtilizationPct)}%` }}
                  ></div>
                </div>
              </div>

              {/* Pallet Bays */}
              <div className="space-y-1.5">
                <div className="flex items-baseline justify-between text-xs">
                  <span className="font-bold text-slate-700 flex items-center gap-1.5">
                    <Truck className="w-4 h-4 text-[#0f2b35]" />
                    Pallet Bay Footprint:
                  </span>
                  <div className="font-mono text-xs">
                    <strong className="text-slate-900 font-bold text-sm">
                      {validationResult.metrics.totalPallets} bays
                    </strong>
                    <span className="text-slate-400"> / {validationResult.metrics.maxPallets} max</span>
                  </div>
                </div>
                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-amber-500 rounded-full"
                    style={{ width: `${Math.min(100, validationResult.metrics.palletUtilizationPct)}%` }}
                  ></div>
                </div>
              </div>

              {/* Cold-Chain Check */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <Snowflake className={`w-4 h-4 ${
                    validationResult.cargoSummary.requiresColdStorage ? 'text-sky-600' : 'text-slate-400'
                  }`} />
                  <div>
                    <span className="font-bold text-slate-800">Cold Chain Compatibility</span>
                    <p className="text-[10px] text-slate-500">
                      {validationResult.cargoSummary.requiresColdStorage ? 'Cargo requires refrigerated vehicle' : 'Ambient freight'}
                    </p>
                  </div>
                </div>

                {validationResult.cargoSummary.requiresColdStorage ? (
                  currentVehicle.coldStorageSupported ? (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#e8f5e9] text-[#2e7d32]">
                      ✓ Certified ({currentVehicle.tempRange})
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#ffebee] text-[#c62828]">
                      ✗ Non-Refrigerated
                    </span>
                  )
                ) : (
                  <span className="text-slate-400 text-xs">N/A</span>
                )}
              </div>
            </div>
          )}

          {/* Recommendations if Failed */}
          {validationResult.recommendedVehicles && validationResult.recommendedVehicles.length > 0 && (
            <div className="bg-[#1c3d4a]/10 p-5 rounded-2xl border border-[#1c3d4a]/20 space-y-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Alternative Vehicle Recommendations
                </h4>
              </div>
              <p className="text-xs text-slate-600">
                The current vehicle does not meet optimal parameters. The following available fleet vehicles satisfy the load:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {validationResult.recommendedVehicles.slice(0, 2).map(({ vehicle, weightUtilizationPct, volumeUtilizationPct, isColdSupported }) => (
                  <div key={vehicle.id} className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs flex flex-col justify-between">
                    <div>
                      <div className="font-mono font-bold text-xs text-slate-900">{vehicle.regNumber}</div>
                      <div className="text-xs text-slate-700 font-semibold">{vehicle.makeModel}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5 font-mono">
                        {vehicle.maxWeightKg.toLocaleString()} kg • {vehicle.maxVolumeM3} m³ {isColdSupported ? '• ❄️ Cold' : ''}
                      </div>
                    </div>
                    <button
                      onClick={() => handleSelectRecommended(vehicle)}
                      className="mt-3 w-full py-1.5 px-3 rounded-lg bg-[#0f2b35] hover:bg-[#091c23] text-white font-bold text-xs transition-colors flex items-center justify-center gap-1"
                    >
                      <span>Switch to {vehicle.id}</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Dispatch Audit History Log Table */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/70 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-slate-400" />
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Dispatch Validation Audit Trail
                </h4>
              </div>
              <span className="text-[11px] text-slate-400 font-mono">
                {auditLog.length} verified allocations
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 uppercase font-bold text-[10px] border-y border-slate-100">
                    <th className="py-2 px-3">Audit ID / Time</th>
                    <th className="py-2 px-3">Vehicle</th>
                    <th className="py-2 px-3">Weight Payload</th>
                    <th className="py-2 px-3">Status</th>
                    <th className="py-2 px-3 text-right">Certificate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {auditLog.map(log => (
                    <tr key={log.id} className="hover:bg-slate-50/80">
                      <td className="py-2.5 px-3">
                        <span className="font-bold text-slate-800">{log.id}</span>
                        <div className="text-[10px] text-slate-400 font-sans">{log.timestamp}</div>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="font-bold text-slate-900">{log.vehiclePlate}</span>
                        <div className="text-[10px] text-slate-400 font-sans">{log.vehicleModel}</div>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="font-bold text-slate-800">{log.totalWeightKg.toLocaleString()} kg</span>
                        <span className="text-slate-400 text-[10px] ml-1">({log.utilizationPct}%)</span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#e8f5e9] text-[#2e7d32]">
                          ● {log.status}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          onClick={() => onOpenReport(currentVehicle, validationResult, activeCargoItems)}
                          className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-sans font-semibold text-[11px]"
                        >
                          View Slip
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
