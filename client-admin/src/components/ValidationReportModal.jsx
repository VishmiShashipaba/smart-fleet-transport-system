import React from 'react';
import { X, Printer, ShieldCheck, CheckCircle2, AlertTriangle, XCircle, Truck, Calendar, QrCode } from 'lucide-react';

export default function ValidationReportModal({ vehicle, validationResult, cargoItems, onClose }) {
  if (!vehicle || !validationResult) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden my-6">
        
        {/* Header */}
        <div className="bg-[#0d2026] px-6 py-4 text-white flex items-center justify-between print:hidden border-b border-[#16313b]">
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 rounded-md bg-[#ea8e24] text-white font-black text-xs flex items-center justify-center">
              M
            </div>
            <div>
              <h3 className="font-bold text-xs">Smart Fleet and Store • Capacity Verification</h3>
              <p className="text-[10px] text-slate-400">STORE OPERATIONS</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold"
            >
              <Printer className="w-4 h-4" />
              <span>Print Slip</span>
            </button>
            <button onClick={onClose} className="text-slate-400 hover:text-white p-1">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Certificate Content */}
        <div className="p-8 space-y-6 text-slate-800 bg-white">
          
          {/* Certificate Header */}
          <div className="border-b-2 border-slate-900 pb-4 flex justify-between items-start">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#ea8e24] text-white font-black text-xl flex items-center justify-center shadow-xs">
                M
              </div>
              <div>
                <div className="text-lg font-black tracking-tight text-slate-900">SMART FLEET AND STORE</div>
                <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">STORE OPERATIONS • FREIGHT COMPLIANCE</div>
                <div className="text-[10px] text-slate-400">Sprint 1 Capacity Audit Module</div>
              </div>
            </div>
            <div className="text-right">
              <div className="font-mono text-xs font-bold text-slate-900">CERT-{Date.now().toString().slice(-6)}</div>
              <div className="text-[11px] text-slate-500">Date: {new Date().toLocaleDateString()}</div>
              <div className="text-[11px] text-slate-500">Inspector: Oditha</div>
            </div>
          </div>

          {/* Validation Status Banner */}
          <div className={`p-4 rounded-xl border flex items-center justify-between ${
            validationResult.isValid 
              ? 'bg-[#e8f5e9] border-[#c8e6c9] text-[#1b5e20]' 
              : 'bg-[#ffebee] border-[#ffcdd2] text-[#c62828]'
          }`}>
            <div className="flex items-center gap-3">
              {validationResult.isValid ? (
                <CheckCircle2 className="w-7 h-7 text-[#2e7d32]" />
              ) : (
                <XCircle className="w-7 h-7 text-[#c62828]" />
              )}
              <div>
                <div className="font-extrabold text-xs uppercase tracking-wide">
                  {validationResult.isValid ? 'VEHICLE CAPACITY ALLOCATION: APPROVED' : 'VEHICLE CAPACITY ALLOCATION: REJECTED'}
                </div>
                <div className="text-xs">
                  {validationResult.verdictMessage}
                </div>
              </div>
            </div>
            <div className="font-mono font-bold text-xs text-right">
              STATUS: {validationResult.validationStatus}
            </div>
          </div>

          {/* Vehicle Profile */}
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <span className="font-bold text-slate-400 uppercase tracking-wider block mb-2 text-[10px]">Vehicle Profile</span>
              <div className="space-y-1">
                <div>Registration: <strong className="font-mono text-slate-900">{vehicle.regNumber}</strong></div>
                <div>Model: <strong className="text-slate-800">{vehicle.makeModel}</strong></div>
                <div>Type: <span className="text-slate-700">{vehicle.type}</span></div>
                <div>Base Store: <span className="text-slate-700">{vehicle.baseStoreId}</span></div>
                <div>Driver: <span className="text-slate-700">{vehicle.driver?.name} ({vehicle.driver?.phone})</span></div>
              </div>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <span className="font-bold text-slate-400 uppercase tracking-wider block mb-2 text-[10px]">Certified Limits</span>
              <div className="space-y-1 font-mono">
                <div>Max Payload: <strong>{vehicle.maxWeightKg.toLocaleString()} kg</strong></div>
                <div>Max Volume: <strong>{vehicle.maxVolumeM3} m³</strong></div>
                <div>Pallet Bays: <strong>{vehicle.maxPallets} bays</strong></div>
                <div>Refrigeration: <strong>{vehicle.coldStorageSupported ? `Active (${vehicle.tempRange})` : 'Ambient Only'}</strong></div>
              </div>
            </div>
          </div>

          {/* Load Comparison Table */}
          {validationResult.metrics && (
            <div>
              <span className="font-bold text-[10px] text-slate-400 uppercase tracking-wider block mb-2">Capacity Verification Metrics</span>
              <table className="w-full text-xs text-left border border-slate-200">
                <thead className="bg-slate-100 font-bold text-slate-700">
                  <tr>
                    <th className="p-2 border">Parameter</th>
                    <th className="p-2 border">Max Limit</th>
                    <th className="p-2 border">Simulated Load</th>
                    <th className="p-2 border">Utilization</th>
                    <th className="p-2 border">Remaining Margin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 font-mono">
                  <tr>
                    <td className="p-2 border font-sans font-medium">Gross Weight</td>
                    <td className="p-2 border">{validationResult.metrics.maxWeightKg.toLocaleString()} kg</td>
                    <td className="p-2 border font-bold">{validationResult.metrics.totalWeightKg.toLocaleString()} kg</td>
                    <td className="p-2 border">{validationResult.metrics.weightUtilizationPct}%</td>
                    <td className="p-2 border font-bold">{validationResult.metrics.remainingWeightKg.toLocaleString()} kg remaining</td>
                  </tr>
                  <tr>
                    <td className="p-2 border font-sans font-medium">Cubic Volume</td>
                    <td className="p-2 border">{validationResult.metrics.maxVolumeM3} m³</td>
                    <td className="p-2 border font-bold">{validationResult.metrics.totalVolumeM3} m³</td>
                    <td className="p-2 border">{validationResult.metrics.volumeUtilizationPct}%</td>
                    <td className="p-2 border font-bold">{validationResult.metrics.remainingVolumeM3} m³ remaining</td>
                  </tr>
                  <tr>
                    <td className="p-2 border font-sans font-medium">Pallet Bay Slots</td>
                    <td className="p-2 border">{validationResult.metrics.maxPallets} bays</td>
                    <td className="p-2 border font-bold">{validationResult.metrics.totalPallets} bays</td>
                    <td className="p-2 border">{validationResult.metrics.palletUtilizationPct}%</td>
                    <td className="p-2 border font-bold">{validationResult.metrics.remainingPallets} bays remaining</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {/* Cargo Itemized Manifest */}
          <div>
            <span className="font-bold text-[10px] text-slate-400 uppercase tracking-wider block mb-1">Manifest Items</span>
            <div className="space-y-1 text-xs">
              {cargoItems.map((item, idx) => (
                <div key={idx} className="flex justify-between py-1 border-b border-slate-100">
                  <span>{item.quantity}x {item.name} {item.isColdChain ? '(❄️ Cold-chain)' : ''}</span>
                  <span className="font-mono text-slate-600">{(item.unitWeightKg * item.quantity).toLocaleString()} kg • {(item.unitVolumeM3 * item.quantity).toFixed(2)} m³</span>
                </div>
              ))}
            </div>
          </div>

          {/* Signoff footer */}
          <div className="pt-6 border-t-2 border-slate-200 flex justify-between items-end text-xs text-slate-500">
            <div>
              <div className="font-bold text-slate-900">Dispatch Officer: Oditha</div>
              <div>Smart Fleet and Store Operations</div>
            </div>
            <div className="text-center">
              <div className="w-24 h-8 border-b border-slate-400 mb-1"></div>
              <div className="text-[10px]">Authorized Signature</div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
