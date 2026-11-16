import React, { useState } from 'react';
import { 
  X, Truck, ShieldCheck, Gauge, Weight, Box, MapPin, 
  User, Phone, Award, Calendar, AlertCircle, CheckCircle2, 
  Snowflake, Fuel, Radio, BatteryCharging, ArrowRight, Wrench
} from 'lucide-react';

export default function VehicleDetailsModal({ 
  vehicle, 
  store, 
  onClose, 
  onValidateVehicle 
}) {
  const [activeSubTab, setActiveSubTab] = useState('overview');

  if (!vehicle) return null;

  const weightPct = vehicle.maxWeightKg > 0 
    ? Math.round(((vehicle.currentWeightKg || 0) / vehicle.maxWeightKg) * 100) 
    : 0;

  const volumePct = vehicle.maxVolumeM3 > 0 
    ? Math.round(((vehicle.currentVolumeM3 || 0) / vehicle.maxVolumeM3) * 100) 
    : 0;

  const palletPct = vehicle.maxPallets > 0 
    ? Math.round(((vehicle.currentPallets || 0) / vehicle.maxPallets) * 100) 
    : 0;

  const getStatusBadge = (status) => {
    switch (status) {
      case 'AVAILABLE':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#e8f5e9] text-[#2e7d32]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#2e7d32]"></span>
            Available for Dispatch
          </span>
        );
      case 'ON_TRIP':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#e3f2fd] text-[#1565c0]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#1565c0]"></span>
            On Active Trip
          </span>
        );
      case 'RESERVED':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#fff3e0] text-[#e65100]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#e65100]"></span>
            Reserved
          </span>
        );
      case 'MAINTENANCE':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#ffebee] text-[#c62828]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#c62828]"></span>
            Needs Service
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div className="bg-white rounded-2xl max-w-4xl w-full shadow-2xl border border-slate-200 overflow-hidden my-6">
        
        {/* Modal Top Header in Deep Dark Teal */}
        <div className="bg-[#0d2026] px-6 py-5 text-white flex items-center justify-between border-b border-[#16313b]">
          <div className="flex items-center space-x-4">
            <div className="w-11 h-11 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-extrabold tracking-tight">{vehicle.makeModel}</h2>
                <span className="font-mono text-xs px-2.5 py-0.5 rounded-md bg-white/10 text-amber-300 border border-white/20">
                  {vehicle.regNumber}
                </span>
              </div>
              <p className="text-xs text-slate-300 flex items-center gap-2 mt-0.5">
                <span>Fleet ID: <strong className="text-white">{vehicle.id}</strong></span>
                <span>•</span>
                <span>Type: <strong className="text-white">{vehicle.type}</strong></span>
                <span>•</span>
                <span>Base: <strong className="text-white">{store ? store.name.split(' - ')[0] : vehicle.baseStoreId}</strong></span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {getStatusBadge(vehicle.status)}
            <button 
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-6 pt-2">
          <button
            onClick={() => setActiveSubTab('overview')}
            className={`px-4 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${
              activeSubTab === 'overview'
                ? 'border-[#0f2b35] text-[#0f2b35] bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Weight className="w-4 h-4" />
            Capacity & Specifications
          </button>
          <button
            onClick={() => setActiveSubTab('driver')}
            className={`px-4 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${
              activeSubTab === 'driver'
                ? 'border-[#0f2b35] text-[#0f2b35] bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <User className="w-4 h-4" />
            Driver & Telematics
          </button>
          <button
            onClick={() => setActiveSubTab('trips')}
            className={`px-4 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${
              activeSubTab === 'trips'
                ? 'border-[#0f2b35] text-[#0f2b35] bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <MapPin className="w-4 h-4" />
            Trips & Operational Status
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 max-h-[70vh] overflow-y-auto space-y-6">

          {activeSubTab === 'overview' && (
            <div className="space-y-6">
              {/* Capacity Meters */}
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                      <Gauge className="w-4 h-4 text-[#0f2b35]" />
                      Capacity Indicators
                    </h3>
                    <p className="text-xs text-slate-500">
                      Live physical capacity against manufacturer rating
                    </p>
                  </div>
                  <button
                    onClick={() => onValidateVehicle(vehicle)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl text-white bg-[#0f2b35] hover:bg-[#091c23] shadow-xs"
                  >
                    <ShieldCheck className="w-4 h-4 text-amber-400" />
                    Simulate / Validate Load
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Weight */}
                  <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs">
                    <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                      <span className="font-semibold flex items-center gap-1">
                        <Weight className="w-3.5 h-3.5 text-indigo-500" />
                        Payload Weight
                      </span>
                      <span className="font-bold text-slate-900">{weightPct}%</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mb-2">
                      <div 
                        className="h-full bg-[#1c3d4a] rounded-full"
                        style={{ width: `${Math.min(100, weightPct)}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between items-baseline text-xs text-slate-500">
                      <span>Loaded: <strong className="text-slate-800">{vehicle.currentWeightKg.toLocaleString()} kg</strong></span>
                      <span>Max: <strong className="text-slate-800">{vehicle.maxWeightKg.toLocaleString()} kg</strong></span>
                    </div>
                  </div>

                  {/* Volume */}
                  <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs">
                    <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                      <span className="font-semibold flex items-center gap-1">
                        <Box className="w-3.5 h-3.5 text-teal-600" />
                        Cubic Volume
                      </span>
                      <span className="font-bold text-slate-900">{volumePct}%</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mb-2">
                      <div 
                        className="h-full bg-teal-700 rounded-full"
                        style={{ width: `${Math.min(100, volumePct)}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between items-baseline text-xs text-slate-500">
                      <span>Loaded: <strong className="text-slate-800">{vehicle.currentVolumeM3} m³</strong></span>
                      <span>Max: <strong className="text-slate-800">{vehicle.maxVolumeM3} m³</strong></span>
                    </div>
                  </div>

                  {/* Pallet Bays */}
                  <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs">
                    <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                      <span className="font-semibold flex items-center gap-1">
                        <Truck className="w-3.5 h-3.5 text-amber-500" />
                        Pallet Bays
                      </span>
                      <span className="font-bold text-slate-900">{palletPct}%</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mb-2">
                      <div 
                        className="h-full bg-amber-500 rounded-full"
                        style={{ width: `${Math.min(100, palletPct)}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between items-baseline text-xs text-slate-500">
                      <span>Loaded: <strong className="text-slate-800">{vehicle.currentPallets} bays</strong></span>
                      <span>Max: <strong className="text-slate-800">{vehicle.maxPallets} bays</strong></span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Specs */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="bg-white p-4 rounded-xl border border-slate-200">
                  <h4 className="font-bold text-slate-400 uppercase tracking-wider mb-2">Vehicle Identity</h4>
                  <div className="space-y-2 divide-y divide-slate-100">
                    <div className="flex justify-between py-1">
                      <span className="text-slate-500">Registration Plate:</span>
                      <span className="font-mono font-bold text-slate-900">{vehicle.regNumber}</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-slate-500">Make & Model:</span>
                      <span className="font-semibold text-slate-800">{vehicle.makeModel}</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-slate-500">Class & Year:</span>
                      <span>{vehicle.year} • {vehicle.type}</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-slate-500">Dimensions:</span>
                      <span className="font-mono">{vehicle.dimensions?.lengthM}m × {vehicle.dimensions?.widthM}m × {vehicle.dimensions?.heightM}m</span>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200">
                  <h4 className="font-bold text-slate-400 uppercase tracking-wider mb-2">Capabilities & Diagnostics</h4>
                  <div className="space-y-2 divide-y divide-slate-100">
                    <div className="flex justify-between py-1">
                      <span className="text-slate-500">Cold-Chain Unit:</span>
                      <span className="font-semibold">{vehicle.coldStorageSupported ? `Active (${vehicle.tempRange})` : 'None (Dry Cargo)'}</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-slate-500">Fuel / Battery SoC:</span>
                      <span className="font-bold font-mono text-emerald-600">{vehicle.fuelLevelPercent}%</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-slate-500">Odometer:</span>
                      <span className="font-mono">{vehicle.odometerKm.toLocaleString()} km</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-slate-500">GPS Transponder:</span>
                      <span className="font-mono text-slate-600">{vehicle.gpsDeviceId}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSubTab === 'driver' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-12 h-12 rounded-full bg-amber-500 text-slate-900 font-bold flex items-center justify-center text-base">
                    {vehicle.driver.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-900">{vehicle.driver.name}</h4>
                    <p className="text-slate-500">{vehicle.driver.experienceYears} Years Commercial Experience</p>
                  </div>
                </div>

                <div className="space-y-2 bg-white p-3 rounded-xl border border-slate-200">
                  <div className="flex justify-between py-1">
                    <span className="text-slate-500">Phone Contact:</span>
                    <span className="font-mono font-bold text-slate-900">{vehicle.driver.phone}</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-500">Commercial License:</span>
                    <span className="font-mono text-slate-800">{vehicle.driver.license}</span>
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                  Base Store Hub & Telematics
                </h4>
                <div className="space-y-2 bg-white p-3 rounded-xl border border-slate-200">
                  <div className="flex justify-between py-1">
                    <span className="text-slate-500">Assigned Base:</span>
                    <span className="font-bold text-slate-900">{store?.name || vehicle.baseStoreId}</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-500">Transponder Signal:</span>
                    <span className="font-semibold text-emerald-600">{vehicle.gpsSignal}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSubTab === 'trips' && (
            <div className="text-xs">
              {vehicle.currentTrip ? (
                <div className="p-4 rounded-xl border border-[#bbdefb] bg-[#e3f2fd]/40">
                  <div className="font-bold text-slate-900 mb-2">Trip: {vehicle.currentTrip.tripId}</div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>Origin: {vehicle.currentTrip.originStoreId}</div>
                    <div>Destination: {vehicle.currentTrip.destinationStoreId}</div>
                  </div>
                  <div className="mt-2 text-slate-600">Manifest: {vehicle.currentTrip.cargoSummary}</div>
                </div>
              ) : (
                <div className="text-center p-8 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                  <CheckCircle2 className="w-8 h-8 text-[#2e7d32] mx-auto mb-2" />
                  <div className="font-bold text-slate-800">Vehicle Available at {store?.name.split(' - ')[0] || vehicle.baseStoreId}</div>
                  <p className="text-slate-400 mt-1">Ready to be assigned to pending store transportation requests.</p>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold rounded-xl text-slate-700 bg-white border border-slate-200 hover:bg-slate-100"
          >
            Close Details
          </button>

          <button
            onClick={() => onValidateVehicle(vehicle)}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold rounded-xl text-white bg-[#0f2b35] hover:bg-[#091c23] shadow-sm transition-all"
          >
            <ShieldCheck className="w-4 h-4 text-amber-400" />
            <span>Launch Capacity Validation for this Vehicle</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
}
