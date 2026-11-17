import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import {
  HiOutlineClipboardDocumentCheck,
  HiOutlineTruck,
  HiOutlinePrinter,
  HiOutlineCheck,
  HiOutlinePlus,
  HiOutlineMinus,
  HiOutlineArrowsRightLeft,
  HiOutlineShieldCheck,
  HiOutlineUser,
  HiOutlineDocumentText,
  HiOutlineXMark,
  HiOutlineCheckCircle,
  HiOutlineExclamationTriangle,
  HiOutlineArrowDownTray,
} from 'react-icons/hi2';

export default function GoodsHandover() {
  const [searchParams] = useSearchParams();
  const tripParam = searchParams.get('trip');
  const { user } = useAuth();

  // Active Tab: Outgoing Dispatches vs Incoming Deliveries
  const [activeTab, setActiveTab] = useState('Outgoing'); // 'Outgoing' | 'Incoming'

  // Trips data
  const availableTrips = useMemo(
    () => [
      {
        id: 'TR-1048',
        tripNo: 'Trip #TR-1048',
        type: 'Outgoing',
        destination: 'Kandy Branch Store',
        status: 'Ready for Loading',
        truck: 'WP CAB 4821',
        driver: 'Sunil Shantha',
        driverPhone: '+94 77 123 4567',
        bay: 'Bay 1',
        items: [
          {
            id: 'item-1',
            name: 'High-Grade Textile Rolls (Blue)',
            code: 'RM-402',
            expectedQty: 120,
            unit: 'Cartons',
            countedQty: 120,
            condition: 'Good Condition',
          },
          {
            id: 'item-2',
            name: 'Corrugated Cardboard Boxes #4',
            code: 'PKG-110',
            expectedQty: 45,
            unit: 'Bundles',
            countedQty: 45,
            condition: 'Good Condition',
          },
          {
            id: 'item-3',
            name: 'Industrial Thread Cones (Pack 24)',
            code: 'MT-204',
            expectedQty: 30,
            unit: 'Crates',
            countedQty: 30,
            condition: 'Damaged',
          },
        ],
        notes: '2 boxes slightly torn, approved by supervisor',
      },
      {
        id: 'BK-1045',
        tripNo: 'Trip #BK-1045',
        type: 'Outgoing',
        destination: 'Galle Store',
        status: 'Scheduled',
        truck: 'WP DA 7182',
        driver: 'Sunil Rathnayake',
        driverPhone: '+94 71 889 0012',
        bay: 'Bay 3',
        items: [
          {
            id: 'b1045-1',
            name: 'Finished Garments (Polo Shirts)',
            code: 'FG-901',
            expectedQty: 150,
            unit: 'Cartons',
            countedQty: 150,
            condition: 'Good Condition',
          },
        ],
        notes: 'Standard dispatch for retail store distribution.',
      },
      {
        id: 'BK-1047',
        tripNo: 'Trip #BK-1047',
        type: 'Incoming',
        destination: 'Colombo Central (From Galle)',
        status: 'At Gate',
        truck: 'BK-1047 (10T Curtain-side)',
        driver: 'Manjula Fernando',
        driverPhone: '+94 75 432 1987',
        bay: 'Bay 2',
        items: [
          {
            id: 'b1047-1',
            name: 'Raw Cotton Bales (Grade A)',
            code: 'RM-101',
            expectedQty: 45,
            unit: 'Bales',
            countedQty: 45,
            condition: 'Good Condition',
          },
        ],
        notes: 'Received from Galle Southern Depot, in good order.',
      },
    ],
    []
  );

  // Selected Trip
  const [selectedTripId, setSelectedTripId] = useState(
    tripParam && availableTrips.some((t) => t.id === tripParam || t.tripNo.includes(tripParam))
      ? availableTrips.find((t) => t.id === tripParam || t.tripNo.includes(tripParam)).id
      : 'TR-1048'
  );

  const selectedTrip = useMemo(
    () => availableTrips.find((t) => t.id === selectedTripId) || availableTrips[0],
    [availableTrips, selectedTripId]
  );

  // Checklist Items State
  const [checklist, setChecklist] = useState(selectedTrip.items);
  const [notes, setNotes] = useState(selectedTrip.notes || '');

  // Driver PIN verification state
  const [driverVerified, setDriverVerified] = useState(true);
  const [showDriverPinModal, setShowDriverPinModal] = useState(false);
  const [driverPinInput, setDriverPinInput] = useState('');

  // Modals
  const [showSwitchTripModal, setShowSwitchTripModal] = useState(false);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [showReleaseModal, setShowReleaseModal] = useState(false);
  const [truckReleased, setTruckReleased] = useState(false);

  // Update item count
  const handleCountChange = (id, delta) => {
    setChecklist((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, countedQty: Math.max(0, item.countedQty + delta) } : item
      )
    );
  };

  const handleConditionChange = (id, newCondition) => {
    setChecklist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, condition: newCondition } : item))
    );
  };

  const getItemStatus = (item) => {
    if (item.condition === 'Damaged' || item.countedQty !== item.expectedQty) {
      return {
        label: 'Discrepancy',
        style: 'bg-amber-50 text-amber-800 border-amber-200/80',
      };
    }
    return {
      label: 'Verified',
      style: 'bg-emerald-50 text-emerald-800 border-emerald-200/80',
    };
  };

  const handleSelectTrip = (trip) => {
    setSelectedTripId(trip.id);
    setChecklist(trip.items);
    setNotes(trip.notes || '');
    setShowSwitchTripModal(false);
  };

  const handleConfirmRelease = () => {
    setTruckReleased(true);
    setShowReleaseModal(false);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar
        breadcrumb="OPERATIONS / STORE PORTAL WORKSPACE"
        title="Goods Handover & Receipt"
        subtitle="Check items when loading outbound trucks or receiving incoming deliveries."
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-7">
        {/* ─── Top Tabs: Outgoing vs Incoming ─────────────────────────── */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveTab('Outgoing')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition shadow-xs ${
              activeTab === 'Outgoing'
                ? 'bg-[#0F2B34] text-white'
                : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
            }`}
          >
            <span>Outgoing Dispatches</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                activeTab === 'Outgoing' ? 'bg-teal-500/30 text-teal-200' : 'bg-gray-100 text-gray-600'
              }`}
            >
              4
            </span>
          </button>

          <button
            onClick={() => setActiveTab('Incoming')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition shadow-xs ${
              activeTab === 'Incoming'
                ? 'bg-[#0F2B34] text-white'
                : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
            }`}
          >
            <span>Incoming Deliveries</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                activeTab === 'Incoming' ? 'bg-teal-500/30 text-teal-200' : 'bg-gray-100 text-gray-600'
              }`}
            >
              3
            </span>
          </button>
        </div>

        {/* ─── Selected Trip Details Header Card ──────────────────────── */}
        <div className="bg-white rounded-xl border border-gray-200/90 shadow-sm p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-lg font-black text-gray-900 tracking-tight">
                  {selectedTrip.tripNo} <span className="text-gray-400 font-normal">to</span>{' '}
                  {selectedTrip.destination}
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {truckReleased ? 'Released & Dispatched' : selectedTrip.status}
                </span>
              </div>
              <p className="text-xs text-gray-600 mt-1.5">
                <strong>Truck:</strong> {selectedTrip.truck} • <strong>Driver:</strong>{' '}
                {selectedTrip.driver} (Phone: {selectedTrip.driverPhone}) • <strong>Loading at:</strong>{' '}
                {selectedTrip.bay}
              </p>
            </div>

            <button
              onClick={() => setShowSwitchTripModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-gray-50 hover:bg-gray-100 text-gray-700 font-semibold text-xs border border-gray-200 transition self-start sm:self-auto"
            >
              <HiOutlineArrowsRightLeft className="w-4 h-4 text-gray-500" />
              Switch Trip
            </button>
          </div>
        </div>

        {/* ─── Item Checklist Card ────────────────────────────────────── */}
        <div className="bg-white rounded-xl border border-gray-200/90 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2.5">
                <h3 className="text-base font-extrabold text-gray-900 tracking-tight">
                  Item Checklist
                </h3>
                <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-gray-100 text-gray-700">
                  {checklist.length} items total
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                Verify item count and quality before loading onto truck.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200/80 bg-gray-50/70 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                  <th className="py-3 px-6">Item Name & Code</th>
                  <th className="py-3 px-6">Expected Quantity</th>
                  <th className="py-3 px-6 text-center">Actual Counted</th>
                  <th className="py-3 px-6">Condition</th>
                  <th className="py-3 px-6 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs">
                {checklist.map((item) => {
                  const status = getItemStatus(item);
                  return (
                    <tr key={item.id} className="hover:bg-gray-50/75 transition">
                      <td className="py-4 px-6">
                        <p className="font-bold text-gray-900">{item.name}</p>
                        <span className="inline-block mt-0.5 text-[11px] font-mono text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">
                          {item.code}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <p className="font-semibold text-gray-800">
                          {item.expectedQty} {item.unit}
                        </p>
                      </td>
                      <td className="py-4 px-6 text-center">
                        <div className="inline-flex items-center rounded-lg border border-gray-200 bg-gray-50 p-1">
                          <button
                            onClick={() => handleCountChange(item.id, -1)}
                            className="w-6 h-6 rounded flex items-center justify-center bg-white hover:bg-gray-100 text-gray-700 shadow-2xs transition"
                          >
                            <HiOutlineMinus className="w-3 h-3" />
                          </button>
                          <span className="w-10 font-bold text-center text-gray-900">
                            {item.countedQty}
                          </span>
                          <button
                            onClick={() => handleCountChange(item.id, 1)}
                            className="w-6 h-6 rounded flex items-center justify-center bg-white hover:bg-gray-100 text-gray-700 shadow-2xs transition"
                          >
                            <HiOutlinePlus className="w-3 h-3" />
                          </button>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <select
                          value={item.condition}
                          onChange={(e) => handleConditionChange(item.id, e.target.value)}
                          className={`bg-gray-50 border rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:border-brand-900 ${
                            item.condition === 'Damaged'
                              ? 'border-amber-300 text-amber-800 bg-amber-50/40'
                              : 'border-gray-200 text-gray-800'
                          }`}
                        >
                          <option value="Good Condition">Good Condition</option>
                          <option value="Damaged">Damaged</option>
                          <option value="Minor Wear">Minor Wear</option>
                          <option value="Repackaged">Repackaged</option>
                        </select>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${status.style}`}
                        >
                          {status.label === 'Verified' ? (
                            <HiOutlineCheck className="w-3 h-3 text-emerald-600 stroke-[3]" />
                          ) : (
                            <HiOutlineExclamationTriangle className="w-3 h-3 text-amber-600" />
                          )}
                          {status.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* ─── Notes / Discrepancies Box ──────────────────────────────── */}
        <div className="bg-white rounded-xl border border-gray-200/90 shadow-sm p-6 space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-gray-900">Notes / Discrepancies (if any)</label>
            <span className="text-[11px] font-semibold text-gray-400">Optional</span>
          </div>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            placeholder="Document any minor damages, supervisor overrides, or loading adjustments..."
            className="w-full bg-gray-50 border border-gray-200 rounded-lg p-3 text-xs text-gray-800 focus:outline-none focus:border-brand-900 focus:bg-white transition"
          />
        </div>

        {/* ─── Dual Sign-Off & Verification Cards ─────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* DRIVER CONFIRMATION */}
          <div className="bg-white rounded-xl border border-gray-200/90 shadow-sm p-5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
              Driver Confirmation
            </p>
            <div className="mt-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center text-lg">
                  <HiOutlineShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-900">
                    {driverVerified ? 'Driver Verified (PIN: ****)' : 'PIN Verification Required'}
                  </p>
                  <p className="text-[11px] text-gray-500">
                    {selectedTrip.driver} • License Verified
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowDriverPinModal(true)}
                className="px-2.5 py-1 text-[11px] font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100/70 border border-teal-200/70 rounded-md transition"
              >
                {driverVerified ? 'Re-verify' : 'Enter PIN'}
              </button>
            </div>
          </div>

          {/* STORE STAFF */}
          <div className="bg-white rounded-xl border border-gray-200/90 shadow-sm p-5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
              Store Staff
            </p>
            <div className="mt-3 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 flex items-center justify-center font-bold text-sm">
                YW
              </div>
              <div>
                <p className="text-xs font-bold text-gray-900">
                  Verified by {user?.name || 'Yasith Wijesinghe'}
                </p>
                <p className="text-[11px] text-gray-500">
                  {user?.role || 'Store Manager'} • Colombo Central Hub
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ─── Action Bottom Bar ──────────────────────────────────────── */}
        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-end gap-3.5">
          <button
            onClick={() => setShowPrintModal(true)}
            className="inline-flex items-center justify-center gap-2 bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 text-xs font-semibold px-4 py-2.5 rounded-lg shadow-xs transition"
          >
            <HiOutlinePrinter className="w-4 h-4 text-gray-500" />
            Print Handover Slip
          </button>

          <button
            onClick={() => setShowReleaseModal(true)}
            disabled={truckReleased}
            className={`inline-flex items-center justify-center gap-2 text-white text-xs font-semibold px-5 py-2.5 rounded-lg shadow-sm transition ${
              truckReleased
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-[#0F2B34] hover:bg-[#16383D]'
            }`}
          >
            <HiOutlineTruck className="w-4 h-4" />
            {truckReleased ? 'Truck Released' : 'Confirm & Release Truck'}
          </button>
        </div>
      </div>

      {/* ─── Modal: Switch Trip ──────────────────────────────────────── */}
      {showSwitchTripModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full border border-gray-200 overflow-hidden animate-fadeIn">
            <div className="p-5 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-sm font-bold text-gray-900">Select Trip for Verification</h3>
              <button
                onClick={() => setShowSwitchTripModal(false)}
                className="text-gray-400 hover:text-gray-600 p-1"
              >
                <HiOutlineXMark className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-2 max-h-96 overflow-y-auto">
              {availableTrips.map((t) => (
                <div
                  key={t.id}
                  onClick={() => handleSelectTrip(t)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition flex items-center justify-between ${
                    selectedTripId === t.id
                      ? 'border-brand-900 bg-teal-50/40 shadow-xs'
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-gray-900">{t.tripNo}</span>
                      <span className="text-[10px] font-bold px-2 py-0.2 rounded-full bg-gray-100 text-gray-600">
                        {t.type}
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      {t.truck} • {t.destination}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-emerald-700">{t.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ─── Modal: Driver PIN ───────────────────────────────────────── */}
      {showDriverPinModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-xs w-full border border-gray-200 p-5 space-y-4 animate-fadeIn">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-gray-900">Driver Security PIN</h3>
              <button
                onClick={() => setShowDriverPinModal(false)}
                className="text-gray-400 hover:text-gray-600 p-1"
              >
                <HiOutlineXMark className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-gray-500">
              Ask driver <strong className="text-gray-800">{selectedTrip.driver}</strong> for the 4-digit mobile verification PIN.
            </p>
            <input
              type="password"
              maxLength={4}
              value={driverPinInput}
              onChange={(e) => setDriverPinInput(e.target.value)}
              placeholder="e.g. 1234"
              className="w-full text-center tracking-widest text-lg font-mono font-bold bg-gray-50 border border-gray-200 rounded-lg py-2 focus:outline-none focus:border-brand-900"
            />
            <button
              onClick={() => {
                setDriverVerified(true);
                setShowDriverPinModal(false);
                setDriverPinInput('');
              }}
              className="w-full py-2 bg-[#0F2B34] hover:bg-[#16383D] text-white text-xs font-bold rounded-lg shadow-xs transition"
            >
              Verify PIN
            </button>
          </div>
        </div>
      )}

      {/* ─── Modal: Printable Handover Slip ──────────────────────────── */}
      {showPrintModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full border border-gray-200 overflow-hidden animate-fadeIn">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/70">
              <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                Print Preview: Official Goods Handover Slip
              </h3>
              <button
                onClick={() => setShowPrintModal(false)}
                className="text-gray-400 hover:text-gray-600 p-1"
              >
                <HiOutlineXMark className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 text-xs text-gray-800">
              <div className="flex items-start justify-between border-b pb-4">
                <div>
                  <h4 className="text-base font-black text-gray-900">
                    Smart Fleet and Store Transportation
                  </h4>
                  <p className="text-[11px] text-gray-500">
                    Goods Dispatch & Verification Handover Manifest
                  </p>
                  <p className="text-[11px] text-gray-400 mt-1">
                    Origin: Colombo Central Logistics Hub • Date: Nov 04, 2026
                  </p>
                </div>
                <div className="text-right">
                  <span className="font-mono font-bold text-sm bg-gray-100 px-2.5 py-1 rounded">
                    {selectedTrip.tripNo}
                  </span>
                  <p className="text-[10px] text-gray-400 mt-1">Dock: {selectedTrip.bay}</p>
                </div>
              </div>

              <div>
                <p className="font-bold text-gray-700 mb-1">Assigned Vehicle & Personnel:</p>
                <p className="text-[11px] text-gray-600">
                  Vehicle: {selectedTrip.truck} | Driver: {selectedTrip.driver} | Destination:{' '}
                  {selectedTrip.destination}
                </p>
              </div>

              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-100 text-gray-600 font-bold text-[10px] uppercase">
                    <tr>
                      <th className="p-2.5">Item</th>
                      <th className="p-2.5">Code</th>
                      <th className="p-2.5">Count</th>
                      <th className="p-2.5">Condition</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {checklist.map((item) => (
                      <tr key={item.id}>
                        <td className="p-2.5 font-semibold">{item.name}</td>
                        <td className="p-2.5 font-mono text-[10px]">{item.code}</td>
                        <td className="p-2.5">
                          {item.countedQty} {item.unit}
                        </td>
                        <td className="p-2.5">{item.condition}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {notes && (
                <div className="p-2.5 bg-gray-50 rounded-lg text-[11px] text-gray-600">
                  <strong>Notes:</strong> {notes}
                </div>
              )}

              <div className="pt-4 grid grid-cols-2 gap-4 border-t text-center text-[10px] text-gray-500">
                <div className="p-3 border border-gray-200 rounded-lg">
                  <p className="font-bold text-gray-800">Driver Signature</p>
                  <p className="text-emerald-700 font-semibold mt-1">PIN Verified: {selectedTrip.driver}</p>
                </div>
                <div className="p-3 border border-gray-200 rounded-lg">
                  <p className="font-bold text-gray-800">Store Staff Signature</p>
                  <p className="text-emerald-700 font-semibold mt-1">Authorized: Yasith Wijesinghe</p>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-gray-100 flex items-center justify-end gap-2.5 bg-gray-50/70">
              <button
                onClick={() => setShowPrintModal(false)}
                className="px-4 py-2 rounded-lg border border-gray-200 text-gray-700 font-semibold hover:bg-white transition text-xs"
              >
                Close
              </button>
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F2B34] hover:bg-[#16383D] text-white font-semibold shadow-xs transition text-xs"
              >
                <HiOutlinePrinter className="w-4 h-4" />
                Print / Save PDF
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Modal: Confirm & Release Truck ─────────────────────────── */}
      {showReleaseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-gray-200 p-6 space-y-4 animate-fadeIn">
            <div className="w-12 h-12 rounded-full bg-teal-50 border border-teal-200 text-teal-800 flex items-center justify-center mx-auto text-2xl">
              <HiOutlineTruck className="w-7 h-7" />
            </div>
            <div className="text-center">
              <h3 className="text-base font-bold text-gray-900">Confirm Dispatch & Release?</h3>
              <p className="text-xs text-gray-500 mt-1">
                You are about to authorize departure for <strong>{selectedTrip.truck}</strong> bound for{' '}
                <strong>{selectedTrip.destination}</strong>. Bay dock <strong>{selectedTrip.bay}</strong> will be freed.
              </p>
            </div>

            <div className="pt-2 flex items-center justify-center gap-3">
              <button
                onClick={() => setShowReleaseModal(false)}
                className="px-4 py-2 rounded-lg border border-gray-200 text-gray-700 text-xs font-semibold hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmRelease}
                className="px-4 py-2 rounded-lg bg-[#0F2B34] hover:bg-[#16383D] text-white text-xs font-semibold shadow-xs transition"
              >
                Confirm & Release
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
