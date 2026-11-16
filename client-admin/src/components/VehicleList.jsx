import React, { useState, useMemo } from 'react';
import { 
  Truck, ShieldCheck, Eye, Search, Filter, LayoutGrid, 
  ListFilter, Snowflake, Plus, Weight, Box, MapPin, Wrench
} from 'lucide-react';

export default function VehicleList({ 
  vehicles, 
  stores, 
  onSelectVehicle, 
  onValidateVehicle, 
  onOpenAddModal 
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [storeFilter, setStoreFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [coldOnly, setColdOnly] = useState(false);
  const [viewMode, setViewMode] = useState('table'); // Default to table matching user's screenshot

  // Summary statistics
  const stats = useMemo(() => {
    const total = vehicles.length;
    const available = vehicles.filter(v => v.status === 'AVAILABLE').length;
    const onTrip = vehicles.filter(v => v.status === 'ON_TRIP').length;
    const maintenance = vehicles.filter(v => v.status === 'MAINTENANCE').length;
    const reserved = vehicles.filter(v => v.status === 'RESERVED').length;
    const refrigerated = vehicles.filter(v => v.coldStorageSupported).length;

    return { total, available, onTrip, maintenance, reserved, refrigerated };
  }, [vehicles]);

  // Filtered vehicles
  const filteredVehicles = useMemo(() => {
    return vehicles.filter(v => {
      const q = searchQuery.toLowerCase();
      const matchSearch = 
        v.regNumber.toLowerCase().includes(q) ||
        v.makeModel.toLowerCase().includes(q) ||
        v.id.toLowerCase().includes(q) ||
        v.driver?.name?.toLowerCase().includes(q);

      if (!matchSearch) return false;
      if (statusFilter !== 'ALL' && v.status !== statusFilter) return false;
      if (storeFilter !== 'ALL' && v.baseStoreId !== storeFilter) return false;
      if (typeFilter !== 'ALL' && v.type !== typeFilter) return false;
      if (coldOnly && !v.coldStorageSupported) return false;

      return true;
    });
  }, [vehicles, searchQuery, statusFilter, storeFilter, typeFilter, coldOnly]);

  const uniqueTypes = useMemo(() => {
    return Array.from(new Set(vehicles.map(v => v.type)));
  }, [vehicles]);

  const getStoreName = (storeId) => {
    const st = stores.find(s => s.id === storeId);
    return st ? st.name.split(' - ')[0] : storeId;
  };

  const renderStatusPill = (status) => {
    switch (status) {
      case 'AVAILABLE':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-semibold bg-[#e8f5e9] text-[#2e7d32] border border-[#c8e6c9]/60">
            <span className="w-1.5 h-1.5 rounded-full bg-[#2e7d32]"></span>
            Available
          </span>
        );
      case 'ON_TRIP':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-semibold bg-[#e3f2fd] text-[#1565c0] border border-[#bbdefb]/60">
            <span className="w-1.5 h-1.5 rounded-full bg-[#1565c0]"></span>
            In transit
          </span>
        );
      case 'RESERVED':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-semibold bg-[#fff3e0] text-[#e65100] border border-[#ffe0b2]/60">
            <span className="w-1.5 h-1.5 rounded-full bg-[#e65100]"></span>
            Reserved
          </span>
        );
      case 'MAINTENANCE':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-semibold bg-[#ffebee] text-[#c62828] border border-[#ffcdd2]/60">
            <span className="w-1.5 h-1.5 rounded-full bg-[#c62828]"></span>
            Needs service
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Page Title & Main Action (Themed in dark teal & amber) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-[10px] font-bold text-slate-400 tracking-wider uppercase font-mono">
            OPERATIONS / VEHICLE FLEET & CAPACITY
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-0.5">
            Vehicle Management
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Review fleet availability, track physical load limits and validate vehicle capacity.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => onValidateVehicle(vehicles[0])}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl text-[#0d2026] bg-amber-400 hover:bg-amber-500 shadow-xs transition-all"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Validate Capacity</span>
          </button>

          <button
            onClick={onOpenAddModal}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl text-white bg-[#0f2b35] hover:bg-[#091c23] shadow-xs transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>+ New vehicle</span>
          </button>
        </div>
      </div>

      {/* 4 KPI Summary Cards Row (Matching screenshot's clean card structure) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* TOTAL VEHICLES */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/70 shadow-xs">
          <div className="text-[11px] font-bold text-slate-400 tracking-wider uppercase mb-1">
            TOTAL VEHICLES
          </div>
          <div className="flex items-baseline justify-between mt-2">
            <div className="text-3xl font-extrabold text-slate-900 font-mono">
              {stats.total < 10 ? `0${stats.total}` : stats.total}
            </div>
            <span className="text-[11px] font-semibold text-emerald-600 flex items-center">
              ↑ 12% today
            </span>
          </div>
        </div>

        {/* AVAILABLE */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/70 shadow-xs">
          <div className="text-[11px] font-bold text-slate-400 tracking-wider uppercase mb-1">
            AVAILABLE FLEET
          </div>
          <div className="flex items-baseline justify-between mt-2">
            <div className="text-3xl font-extrabold text-slate-900 font-mono">
              {stats.available < 10 ? `0${stats.available}` : stats.available}
            </div>
            <span className="text-[11px] font-semibold text-emerald-600">
              Ready to dispatch
            </span>
          </div>
        </div>

        {/* IN TRANSIT */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/70 shadow-xs">
          <div className="text-[11px] font-bold text-slate-400 tracking-wider uppercase mb-1">
            IN TRANSIT
          </div>
          <div className="flex items-baseline justify-between mt-2">
            <div className="text-3xl font-extrabold text-slate-900 font-mono">
              {stats.onTrip < 10 ? `0${stats.onTrip}` : stats.onTrip}
            </div>
            <span className="text-[11px] font-semibold text-blue-600">
              Active on route
            </span>
          </div>
        </div>

        {/* UNDER SERVICE / WORKSHOP */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/70 shadow-xs">
          <div className="text-[11px] font-bold text-slate-400 tracking-wider uppercase mb-1">
            NEEDS SERVICE
          </div>
          <div className="flex items-baseline justify-between mt-2">
            <div className="text-3xl font-extrabold text-slate-900 font-mono">
              {stats.maintenance < 10 ? `0${stats.maintenance}` : stats.maintenance}
            </div>
            <span className="text-[11px] font-semibold text-rose-600">
              Workshop
            </span>
          </div>
        </div>
      </div>

      {/* Main Container Card (White rounded card matching screenshot) */}
      <div className="bg-white rounded-2xl border border-slate-200/70 shadow-xs p-6 space-y-4">
        
        {/* Table/List Header with Search & Filters */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 tracking-tight">
              All vehicles
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {filteredVehicles.length} vehicles registered across Colombo Central, Kandy and Galle
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search plate, model, driver..."
                className="pl-8 pr-4 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-700 w-52 placeholder:text-slate-400"
              />
            </div>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-slate-50 text-slate-700 focus:outline-none"
            >
              <option value="ALL">All Statuses</option>
              <option value="AVAILABLE">Available</option>
              <option value="ON_TRIP">In Transit</option>
              <option value="RESERVED">Reserved</option>
              <option value="MAINTENANCE">Needs Service</option>
            </select>

            {/* Store Filter */}
            <select
              value={storeFilter}
              onChange={(e) => setStoreFilter(e.target.value)}
              className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-slate-50 text-slate-700 focus:outline-none"
            >
              <option value="ALL">All Stores</option>
              {stores.map(st => (
                <option key={st.id} value={st.id}>{st.name.split(' - ')[0]}</option>
              ))}
            </select>

            {/* Cold Chain Toggle */}
            <button
              onClick={() => setColdOnly(!coldOnly)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors flex items-center gap-1 ${
                coldOnly 
                  ? 'bg-sky-50 text-sky-800 border-sky-300 font-bold' 
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Snowflake className="w-3.5 h-3.5 text-sky-600" />
              <span>Refrigerated</span>
            </button>

            {/* Grid / Table Toggle */}
            <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200">
              <button
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-md text-xs font-medium transition-colors ${
                  viewMode === 'table' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                }`}
                title="Table Manifest View"
              >
                <ListFilter className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-md text-xs font-medium transition-colors ${
                  viewMode === 'grid' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                }`}
                title="Cards Grid View"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* TABLE VIEW (Matching User's Screenshot Layout) */}
        {viewMode === 'table' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/80 text-slate-500 uppercase font-bold text-[10px] tracking-wider border-y border-slate-100">
                  <th className="py-3 px-4 rounded-l-lg">VEHICLE / MODEL</th>
                  <th className="py-3 px-4">STORE LOCATION</th>
                  <th className="py-3 px-4">DRIVER</th>
                  <th className="py-3 px-4">CAPACITY (PAYLOAD / VOL)</th>
                  <th className="py-3 px-4">PALLETS</th>
                  <th className="py-3 px-4">STATUS</th>
                  <th className="py-3 px-4 text-right rounded-r-lg">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredVehicles.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="py-8 text-center text-slate-400">
                      No vehicles found matching filters.
                    </td>
                  </tr>
                ) : (
                  filteredVehicles.map(vehicle => {
                    const weightPct = vehicle.maxWeightKg > 0 
                      ? Math.round(((vehicle.currentWeightKg || 0) / vehicle.maxWeightKg) * 100) 
                      : 0;

                    return (
                      <tr key={vehicle.id} className="hover:bg-slate-50/80 transition-colors group">
                        
                        {/* VEHICLE / MODEL */}
                        <td className="py-3.5 px-4">
                          <div className="font-mono font-bold text-slate-900 group-hover:text-[#1c3d4a] transition-colors">
                            {vehicle.regNumber}
                          </div>
                          <div className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                            <span>{vehicle.makeModel}</span>
                            {vehicle.coldStorageSupported && (
                              <span className="text-sky-600 font-semibold">❄️ Cold-chain</span>
                            )}
                          </div>
                        </td>

                        {/* STORE */}
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-slate-800">
                            {getStoreName(vehicle.baseStoreId)}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {vehicle.baseStoreId}
                          </div>
                        </td>

                        {/* DRIVER */}
                        <td className="py-3.5 px-4">
                          <div className="font-medium text-slate-800">
                            {vehicle.driver?.name}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {vehicle.driver?.phone}
                          </div>
                        </td>

                        {/* CAPACITY METRIC */}
                        <td className="py-3.5 px-4 font-mono">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-slate-900">{vehicle.maxWeightKg.toLocaleString()} kg</span>
                            <span className="text-slate-400">•</span>
                            <span className="text-slate-600">{vehicle.maxVolumeM3} m³</span>
                          </div>
                          {vehicle.currentWeightKg > 0 ? (
                            <div className="text-[10px] text-blue-600 font-semibold mt-0.5">
                              {vehicle.currentWeightKg.toLocaleString()} kg loaded ({weightPct}%)
                            </div>
                          ) : (
                            <div className="text-[10px] text-slate-400 mt-0.5">
                              Bay empty (100% available)
                            </div>
                          )}
                        </td>

                        {/* PALLETS */}
                        <td className="py-3.5 px-4 font-mono font-bold text-slate-800">
                          {vehicle.maxPallets} bays
                        </td>

                        {/* STATUS PILL */}
                        <td className="py-3.5 px-4">
                          {renderStatusPill(vehicle.status)}
                        </td>

                        {/* ACTIONS */}
                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              onClick={() => onSelectVehicle(vehicle)}
                              className="px-2.5 py-1 text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg font-semibold text-xs transition-colors"
                            >
                              Details
                            </button>
                            <button
                              onClick={() => onValidateVehicle(vehicle)}
                              className="px-3 py-1 text-white bg-[#0f2b35] hover:bg-[#091c23] rounded-lg font-bold text-xs transition-colors flex items-center gap-1"
                            >
                              <ShieldCheck className="w-3.5 h-3.5" />
                              <span>Validate</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>

            {/* Pagination footer */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
              <div>
                Showing 1-{filteredVehicles.length} of {vehicles.length} vehicles
              </div>
              <div className="flex items-center gap-1 font-bold text-slate-700">
                <span className="px-2 py-1 rounded bg-slate-100 text-slate-900">1</span>
                <span>→</span>
              </div>
            </div>
          </div>
        ) : (
          
          /* GRID VIEW */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredVehicles.map(vehicle => {
              const weightPct = vehicle.maxWeightKg > 0 
                ? Math.round(((vehicle.currentWeightKg || 0) / vehicle.maxWeightKg) * 100) 
                : 0;

              return (
                <div 
                  key={vehicle.id} 
                  className="bg-slate-50/60 rounded-xl p-4 border border-slate-200/80 hover:border-slate-300 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="font-mono text-xs font-bold text-slate-900">
                          {vehicle.regNumber}
                        </span>
                        <h3 className="font-bold text-sm text-slate-800 mt-1">
                          {vehicle.makeModel}
                        </h3>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {vehicle.type} • {getStoreName(vehicle.baseStoreId)}
                        </div>
                      </div>
                      {renderStatusPill(vehicle.status)}
                    </div>

                    {/* Capacity Progress Bar */}
                    <div className="mt-4 pt-3 border-t border-slate-200/70 space-y-2 text-xs">
                      <div className="flex justify-between items-center text-[11px]">
                        <span className="text-slate-500 font-medium">Payload Limit</span>
                        <span className="font-mono font-bold text-slate-800">{vehicle.maxWeightKg.toLocaleString()} kg</span>
                      </div>
                      <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-[#1c3d4a] rounded-full" 
                          style={{ width: `${Math.min(100, Math.max(10, weightPct))}%` }}
                        ></div>
                      </div>
                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span>Volume: {vehicle.maxVolumeM3} m³</span>
                        <span>Pallets: {vehicle.maxPallets} bays</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-4 pt-3 border-t border-slate-200/70 flex items-center justify-between">
                    <span className="text-[11px] text-slate-500 font-medium">{vehicle.driver?.name}</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => onSelectVehicle(vehicle)}
                        className="px-2.5 py-1 text-xs font-semibold rounded-lg text-slate-700 bg-white border border-slate-200 hover:bg-slate-100"
                      >
                        Details
                      </button>
                      <button
                        onClick={() => onValidateVehicle(vehicle)}
                        className="px-3 py-1 text-xs font-bold rounded-lg text-white bg-[#0f2b35] hover:bg-[#091c23]"
                      >
                        Validate
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>

    </div>
  );
}
