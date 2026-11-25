import React, { useState } from 'react';
import { X, Truck, Weight, Box, MapPin, User, Snowflake, Check } from 'lucide-react';

export default function AddVehicleModal({ stores, onClose, onAddVehicle }) {
  const [formData, setFormData] = useState({
    regNumber: 'WP-NC-9912',
    makeModel: 'Toyota Dyna 150 Flatbed',
    type: 'Light Cargo Van',
    year: 2024,
    fuelType: 'Diesel Turbo',
    baseStoreId: stores[0]?.id || 'STR-01',
    maxWeightKg: 2500,
    maxVolumeM3: 14.0,
    maxPallets: 6,
    coldStorageSupported: false,
    tempRange: '',
    driverName: 'Saman Kumara',
    driverPhone: '+94 77 654 3210',
    driverLicense: 'B-998812',
    driverRating: 4.8,
    driverExp: 5
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.regNumber || !formData.makeModel) return;

    const newVehicle = {
      id: `VH-${Math.floor(100 + Math.random() * 900)}`,
      regNumber: formData.regNumber.toUpperCase(),
      makeModel: formData.makeModel,
      type: formData.type,
      year: Number(formData.year),
      fuelType: formData.fuelType,
      status: 'AVAILABLE',
      baseStoreId: formData.baseStoreId,
      maxWeightKg: Number(formData.maxWeightKg),
      maxVolumeM3: Number(formData.maxVolumeM3),
      maxPallets: Number(formData.maxPallets),
      currentWeightKg: 0,
      currentVolumeM3: 0,
      currentPallets: 0,
      coldStorageSupported: Boolean(formData.coldStorageSupported),
      tempRange: formData.coldStorageSupported ? (formData.tempRange || '-18°C to +4°C') : null,
      dimensions: { lengthM: 4.5, widthM: 2.0, heightM: 2.1 },
      driver: {
        name: formData.driverName,
        phone: formData.driverPhone,
        license: formData.driverLicense,
        rating: Number(formData.driverRating),
        experienceYears: Number(formData.driverExp)
      },
      odometerKm: 12000,
      fuelLevelPercent: 100,
      nextServiceDate: '2027-01-15',
      lastInspection: '2026-11-01',
      gpsDeviceId: `GPS-TRK-${Math.floor(10000 + Math.random() * 90000)}`,
      gpsSignal: 'Strong (Active)',
      currentTrip: null
    };

    onAddVehicle(newVehicle);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden my-6">
        
        <div className="bg-[#0d2026] px-6 py-4 text-white flex items-center justify-between border-b border-[#16313b]">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm">Register Fleet Vehicle</h3>
              <p className="text-[11px] text-slate-300">Add vehicle and configure physical capacity parameters</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
          <div>
            <h4 className="font-bold text-slate-400 uppercase tracking-wider mb-2 text-[10px]">Vehicle Identity</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Registration Plate *</label>
                <input
                  type="text"
                  required
                  value={formData.regNumber}
                  onChange={(e) => setFormData({ ...formData, regNumber: e.target.value })}
                  placeholder="e.g. WP-CAD-4291"
                  className="w-full px-3 py-2 border rounded-xl uppercase font-mono font-bold"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-600 block mb-1">Make & Model *</label>
                <input
                  type="text"
                  required
                  value={formData.makeModel}
                  onChange={(e) => setFormData({ ...formData, makeModel: e.target.value })}
                  placeholder="e.g. Isuzu Elf NLR 85"
                  className="w-full px-3 py-2 border rounded-xl font-semibold"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-600 block mb-1">Vehicle Classification</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl"
                >
                  <option value="Light Cargo Van">Light Cargo Van</option>
                  <option value="Medium Box Truck">Medium Box Truck</option>
                  <option value="Heavy Duty Box Truck">Heavy Duty Box Truck</option>
                  <option value="Refrigerated Truck">Refrigerated Truck</option>
                  <option value="High-Capacity Cold Storage Lorry">High-Capacity Cold Storage Lorry</option>
                  <option value="Eco Heavy Hauler (EV)">Eco Heavy Hauler (EV)</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-600 block mb-1">Assigned Base Store</label>
                <select
                  value={formData.baseStoreId}
                  onChange={(e) => setFormData({ ...formData, baseStoreId: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl font-medium"
                >
                  {stores.map(st => (
                    <option key={st.id} value={st.id}>{st.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200">
            <h4 className="font-bold text-slate-400 uppercase tracking-wider mb-2 text-[10px]">Physical Capacity Limits</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Max Payload (kg) *</label>
                <input
                  type="number"
                  required
                  value={formData.maxWeightKg}
                  onChange={(e) => setFormData({ ...formData, maxWeightKg: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl font-mono font-bold"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-600 block mb-1">Max Volume (m³) *</label>
                <input
                  type="number"
                  step="0.5"
                  required
                  value={formData.maxVolumeM3}
                  onChange={(e) => setFormData({ ...formData, maxVolumeM3: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl font-mono font-bold"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-600 block mb-1">Pallet Bays *</label>
                <input
                  type="number"
                  required
                  value={formData.maxPallets}
                  onChange={(e) => setFormData({ ...formData, maxPallets: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl font-mono font-bold"
                />
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200">
            <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-800">
              <input
                type="checkbox"
                checked={formData.coldStorageSupported}
                onChange={(e) => setFormData({ ...formData, coldStorageSupported: e.target.checked })}
                className="rounded border-slate-300 text-teal-800 focus:ring-teal-700 w-4 h-4"
              />
              <span className="flex items-center gap-1.5">
                <Snowflake className="w-4 h-4 text-sky-600" />
                Equipped with Refrigerated Active Cold-Storage Unit
              </span>
            </label>
          </div>

          <div className="pt-4 border-t border-slate-200 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border text-slate-700 hover:bg-slate-50 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#0f2b35] hover:bg-[#091c23] text-white font-bold flex items-center gap-1.5 shadow-sm"
            >
              <Check className="w-4 h-4 text-amber-400" />
              Save to Fleet
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
