import React from 'react';
import { Filter, X, Snowflake, Calendar, MapPin, Check } from 'lucide-react';
import { SPRINT2_STORES } from './mockBookingsData';

export default function BookingFilters({
  statusFilter,
  setStatusFilter,
  originFilter,
  setOriginFilter,
  destinationFilter,
  setDestinationFilter,
  priorityFilter,
  setPriorityFilter,
  timeframeFilter,
  setTimeframeFilter,
  coldOnly,
  setColdOnly,
  onResetFilters,
  isOpen,
  onClose
}) {
  if (!isOpen) return null;

  const hasActiveFilters = 
    statusFilter !== 'ALL' || 
    originFilter !== 'ALL' || 
    destinationFilter !== 'ALL' || 
    priorityFilter !== 'ALL' || 
    timeframeFilter !== 'ALL' || 
    coldOnly;

  return (
    <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-4 animate-in fade-in duration-150 text-xs">
      <div className="flex items-center justify-between border-b border-slate-200/80 pb-3">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-[#0f2b35]" />
          <h3 className="font-extrabold text-slate-900 text-sm">
            Advanced Booking Filters
          </h3>
        </div>

        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <button
              onClick={onResetFilters}
              className="text-xs font-bold text-amber-600 hover:text-amber-700"
            >
              Reset All
            </button>
          )}
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700">
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filter Inputs Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* 1. Status Filter */}
        <div>
          <label className="font-bold text-slate-600 block mb-1 text-[11px] uppercase tracking-wider">
            Approval & Trip Status
          </label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2 border rounded-xl bg-white font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-700"
          >
            <option value="ALL">All Statuses (18)</option>
            <option value="PENDING">Awaiting Approval (Needs review)</option>
            <option value="CONFIRMED">Confirmed (Ready to dispatch)</option>
            <option value="NEEDS_VEHICLE">Needs Vehicle Allocation</option>
            <option value="IN_TRANSIT">In Transit (Dispatched)</option>
            <option value="REJECTED">Rejected Requests</option>
          </select>
        </div>

        {/* 2. Origin Store */}
        <div>
          <label className="font-bold text-slate-600 block mb-1 text-[11px] uppercase tracking-wider">
            Origin Pickup Store
          </label>
          <select
            value={originFilter}
            onChange={(e) => setOriginFilter(e.target.value)}
            className="w-full px-3 py-2 border rounded-xl bg-white font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-700"
          >
            <option value="ALL">All Origin Stores</option>
            {SPRINT2_STORES.map(s => (
              <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
            ))}
          </select>
        </div>

        {/* 3. Destination Store */}
        <div>
          <label className="font-bold text-slate-600 block mb-1 text-[11px] uppercase tracking-wider">
            Destination Store
          </label>
          <select
            value={destinationFilter}
            onChange={(e) => setDestinationFilter(e.target.value)}
            className="w-full px-3 py-2 border rounded-xl bg-white font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-700"
          >
            <option value="ALL">All Destinations</option>
            {SPRINT2_STORES.map(s => (
              <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
            ))}
          </select>
        </div>

        {/* 4. Timeframe Filter */}
        <div>
          <label className="font-bold text-slate-600 block mb-1 text-[11px] uppercase tracking-wider">
            Schedule Timeframe
          </label>
          <select
            value={timeframeFilter}
            onChange={(e) => setTimeframeFilter(e.target.value)}
            className="w-full px-3 py-2 border rounded-xl bg-white font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-700"
          >
            <option value="ALL">All Dates (Full Horizon)</option>
            <option value="TODAY">Today (Nov 11)</option>
            <option value="TOMORROW">Tomorrow (Nov 12)</option>
            <option value="THIS_WEEK">This Week (Nov 10-16)</option>
          </select>
        </div>

      </div>

      {/* Row 2: Priority & Cold Chain Toggle */}
      <div className="pt-2 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="font-bold text-slate-600 text-[11px] uppercase tracking-wider">
            Priority Tier:
          </span>
          <div className="flex gap-1.5">
            {['ALL', 'URGENT_COLD', 'HIGH', 'NORMAL', 'LOW'].map(p => (
              <button
                key={p}
                onClick={() => setPriorityFilter(p)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                  priorityFilter === p
                    ? 'bg-[#1c3d4a] text-white shadow-2xs'
                    : 'bg-white border text-slate-600 hover:bg-slate-100'
                }`}
              >
                {p === 'ALL' ? 'All' : p.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={() => setColdOnly(!coldOnly)}
          className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 border transition-all ${
            coldOnly 
              ? 'bg-sky-50 text-sky-800 border-sky-300' 
              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
          }`}
        >
          <Snowflake className={`w-3.5 h-3.5 ${coldOnly ? 'text-sky-600' : 'text-slate-400'}`} />
          <span>Cold-Chain Only</span>
        </button>
      </div>

    </div>
  );
}

