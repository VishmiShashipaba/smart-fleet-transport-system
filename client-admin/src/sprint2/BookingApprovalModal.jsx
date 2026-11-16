import React, { useState } from 'react';
import { 
  X, CheckCircle2, XCircle, AlertTriangle, Truck, MapPin, 
  Calendar, User, Phone, Box, Weight, Snowflake, ShieldCheck, 
  ArrowRight, Clock, FileText, Check, CornerDownLeft
} from 'lucide-react';
import { SPRINT2_VEHICLES_REF } from './mockBookingsData';

export default function BookingApprovalModal({ 
  booking, 
  onClose, 
  onApprove, 
  onReject, 
  onRequestRevision 
}) {
  const [selectedVehicle, setSelectedVehicle] = useState(
    booking.assignedVehicle !== 'Unassigned' ? booking.assignedVehicle : (SPRINT2_VEHICLES_REF[0]?.regNumber || '')
  );
  const [approvalNotes, setApprovalNotes] = useState('');
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [showRevisionForm, setShowRevisionForm] = useState(false);
  const [revisionNotes, setRevisionNotes] = useState('');

  if (!booking) return null;

  // Selected vehicle details
  const targetVehicle = SPRINT2_VEHICLES_REF.find(v => v.regNumber === selectedVehicle);
  const isColdIncompatible = booking.requiresColdStorage && targetVehicle && !targetVehicle.coldSupported;
  const isWeightOverload = targetVehicle && booking.totalWeightKg > targetVehicle.maxWeightKg;

  const handleApproveSubmit = () => {
    onApprove(booking.id, {
      assignedVehicle: selectedVehicle,
      vehicleModel: targetVehicle?.makeModel || 'Assigned Fleet Vehicle',
      notes: approvalNotes || 'Capacity and route schedule verified by Transport Coordinator (Oditha).'
    });
    onClose();
  };

  const handleRejectSubmit = () => {
    if (!rejectReason.trim()) return;
    onReject(booking.id, rejectReason);
    onClose();
  };

  const handleRevisionSubmit = () => {
    if (!revisionNotes.trim()) return;
    onRequestRevision(booking.id, revisionNotes);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden my-6">
        
        {/* Modal Top Header */}
        <div className="bg-[#0d2026] px-6 py-5 text-white flex items-center justify-between border-b border-[#16313b]">
          <div className="flex items-center space-x-3.5">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-sm px-2.5 py-0.5 rounded bg-white/10 text-amber-300 font-bold border border-white/20">
                  {booking.bookingRef}
                </span>
                <h2 className="text-base sm:text-lg font-bold tracking-tight">
                  Transportation Booking Review & Approval
                </h2>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Oditha • Sprint 2 Core Approval Workflow (Store Operations)
              </p>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 max-h-[72vh] overflow-y-auto space-y-5 text-xs">

          {/* Route & Schedule Card */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Route & Store Transfer
              </span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                booking.status === 'CONFIRMED' ? 'bg-[#e8f5e9] text-[#2e7d32]' :
                booking.status === 'PENDING' ? 'bg-[#fff3e0] text-[#e65100]' :
                booking.status === 'IN_TRANSIT' ? 'bg-[#e3f2fd] text-[#1565c0]' :
                booking.status === 'NEEDS_VEHICLE' ? 'bg-[#ffebee] text-[#c62828]' : 'bg-slate-200 text-slate-700'
              }`}>
                ● {booking.status.replace('_', ' ')}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white p-3.5 rounded-lg border border-slate-200">
              <div>
                <span className="text-[10px] text-slate-400 block font-semibold">ORIGIN STORE</span>
                <span className="font-bold text-slate-900 text-sm">{booking.originName}</span>
                <span className="text-slate-400 text-[11px] block">{booking.originStore} • Dock Loading Bay</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block font-semibold">DESTINATION STORE</span>
                <span className="font-bold text-slate-900 text-sm">{booking.destinationName}</span>
                <span className="text-slate-400 text-[11px] block">{booking.destinationStore} • Receiving Dock</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between text-slate-600 pt-1">
              <span className="flex items-center gap-1.5 font-medium">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                Pickup Window: <strong className="text-slate-900">{booking.pickupTime}</strong> ({booking.timeSlot})
              </span>
              <span className="flex items-center gap-1.5 font-medium">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                Scheduled Date: <strong className="text-slate-900">{booking.requestedDate}</strong>
              </span>
            </div>
          </div>

          {/* Requester Profile */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-800 font-bold flex items-center justify-center border border-slate-200 text-sm">
                <User className="w-5 h-5 text-slate-600" />
              </div>
              <div>
                <div className="font-bold text-slate-900 text-sm">{booking.requestedBy}</div>
                <div className="text-slate-500 text-[11px]">{booking.department}</div>
              </div>
            </div>

            <div className="text-right">
              <div className="font-mono font-semibold text-slate-800 flex items-center gap-1 justify-end">
                <Phone className="w-3.5 h-3.5 text-slate-400" /> {booking.requesterPhone}
              </div>
              <div className="text-slate-400 text-[10px]">Authorized Store Requester</div>
            </div>
          </div>

          {/* Cargo Manifest & Physical Metrics */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Box className="w-3.5 h-3.5 text-[#0f2b35]" />
                Cargo Manifest Items
              </span>
              {booking.requiresColdStorage && (
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-sky-100 text-sky-800 flex items-center gap-1">
                  <Snowflake className="w-3 h-3 text-sky-600" /> Cold-Chain Required
                </span>
              )}
            </div>

            <div className="space-y-1.5">
              {booking.items.map((item, idx) => (
                <div key={idx} className="p-2.5 bg-slate-50 rounded-lg flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-slate-800">{item.quantity}x {item.name}</span>
                    <span className="text-slate-400 block text-[11px] font-mono">
                      Unit: {item.unitWeight} kg • {item.unitVol} m³
                    </span>
                  </div>
                  <span className="font-mono font-bold text-slate-900">
                    {(item.unitWeight * item.quantity).toLocaleString()} kg
                  </span>
                </div>
              ))}
            </div>

            {/* Totals Summary */}
            <div className="pt-2 border-t border-slate-100 grid grid-cols-3 gap-2 text-center">
              <div className="p-2 bg-slate-50 rounded-lg">
                <span className="text-[10px] text-slate-400 block">Total Weight</span>
                <strong className="font-mono text-slate-900 text-xs">{booking.totalWeightKg.toLocaleString()} kg</strong>
              </div>
              <div className="p-2 bg-slate-50 rounded-lg">
                <span className="text-[10px] text-slate-400 block">Total Volume</span>
                <strong className="font-mono text-slate-900 text-xs">{booking.totalVolumeM3} m³</strong>
              </div>
              <div className="p-2 bg-slate-50 rounded-lg">
                <span className="text-[10px] text-slate-400 block">Pallet Bays</span>
                <strong className="font-mono text-slate-900 text-xs">{booking.totalPallets} bays</strong>
              </div>
            </div>

            <div className="p-2.5 bg-amber-50/70 border border-amber-200/80 rounded-lg text-amber-900 text-[11px]">
              <strong>Transfer Purpose:</strong> {booking.purpose}
            </div>
          </div>

          {/* Vehicle Assignment & Capacity Check (Sprint 1 Connection) */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-[#0f2b35]" />
                Designate Vehicle for Allocation
              </span>
              <span className="text-[11px] text-slate-500 font-mono">
                {SPRINT2_VEHICLES_REF.length} Fleet Vehicles
              </span>
            </div>

            <select
              value={selectedVehicle}
              onChange={(e) => setSelectedVehicle(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 font-semibold text-slate-800 bg-white focus:outline-none focus:ring-1 focus:ring-teal-700"
            >
              {SPRINT2_VEHICLES_REF.map(v => (
                <option key={v.id} value={v.regNumber}>
                  {v.regNumber} — {v.makeModel} ({v.maxWeightKg.toLocaleString()} kg max {v.coldSupported ? '• ❄️ Cold' : ''})
                </option>
              ))}
            </select>

            {/* Warnings if vehicle doesn't match cargo */}
            {isColdIncompatible && (
              <div className="p-2.5 rounded-lg bg-[#ffebee] border border-[#ffcdd2] text-[#c62828] font-semibold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Selected vehicle does NOT have a cold-chain refrigeration unit! This cargo requires active temperature control.</span>
              </div>
            )}
            {isWeightOverload && (
              <div className="p-2.5 rounded-lg bg-[#ffebee] border border-[#ffcdd2] text-[#c62828] font-semibold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Cargo payload ({booking.totalWeightKg.toLocaleString()} kg) exceeds vehicle payload limit ({targetVehicle?.maxWeightKg.toLocaleString()} kg)!</span>
              </div>
            )}
          </div>

          {/* Approval Notes */}
          <div>
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
              Coordinator Approval Notes (Optional)
            </label>
            <input
              type="text"
              value={approvalNotes}
              onChange={(e) => setApprovalNotes(e.target.value)}
              placeholder="e.g. Verified capacity and reserved store loading dock slot at Colombo Central."
              className="w-full px-3 py-2 border rounded-lg bg-white placeholder:text-slate-400"
            />
          </div>

          {/* Rejection Form Drawer if toggled */}
          {showRejectForm && (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl space-y-2 animate-in fade-in">
              <span className="font-bold text-rose-900 block">Specify Reason for Rejection:</span>
              <textarea
                rows="2"
                required
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="e.g. Exceeds available vehicle capacity; store slot conflict at destination; item specifications incomplete."
                className="w-full p-2 border border-rose-300 rounded-lg text-xs"
              />
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowRejectForm(false)}
                  className="px-3 py-1 rounded border text-slate-700 bg-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleRejectSubmit}
                  className="px-3 py-1 rounded bg-[#c62828] text-white font-bold"
                >
                  Confirm Rejection
                </button>
              </div>
            </div>
          )}

          {/* Request Revision Form if toggled */}
          {showRevisionForm && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-2 animate-in fade-in">
              <span className="font-bold text-amber-900 block">Notes to Requester for Changes:</span>
              <textarea
                rows="2"
                required
                value={revisionNotes}
                onChange={(e) => setRevisionNotes(e.target.value)}
                placeholder="e.g. Please split cargo into 2 separate bookings to match available 1.4T vans."
                className="w-full p-2 border border-amber-300 rounded-lg text-xs"
              />
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowRevisionForm(false)}
                  className="px-3 py-1 rounded border text-slate-700 bg-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleRevisionSubmit}
                  className="px-3 py-1 rounded bg-amber-500 text-slate-950 font-bold"
                >
                  Send Revision Request
                </button>
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer with Actions */}
        <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            {!showRejectForm && (
              <button
                type="button"
                onClick={() => { setShowRejectForm(true); setShowRevisionForm(false); }}
                className="px-3 py-2 text-xs font-bold rounded-xl text-[#c62828] hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors"
              >
                Reject Request
              </button>
            )}

            {!showRevisionForm && (
              <button
                type="button"
                onClick={() => { setShowRevisionForm(true); setShowRejectForm(false); }}
                className="px-3 py-2 text-xs font-bold rounded-xl text-amber-800 hover:bg-amber-50 border border-transparent hover:border-amber-200 transition-colors"
              >
                Request Revision
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold rounded-xl text-slate-700 bg-white border border-slate-200 hover:bg-slate-100"
            >
              Close
            </button>

            <button
              disabled={isColdIncompatible || isWeightOverload}
              onClick={handleApproveSubmit}
              className={`inline-flex items-center gap-2 px-5 py-2 text-xs font-bold rounded-xl text-white transition-all shadow-xs ${
                isColdIncompatible || isWeightOverload 
                  ? 'bg-slate-400 cursor-not-allowed'
                  : 'bg-[#2e7d32] hover:bg-[#1b5e20]'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Approve & Confirm Allocation</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

