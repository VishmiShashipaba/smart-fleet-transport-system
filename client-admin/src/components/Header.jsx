import React from 'react';
import { Truck, ShieldCheck, Plus, CalendarCheck, Sparkles } from 'lucide-react';

export default function Header({ 
  activeSprint = 'sprint2',
  setActiveSprint,
  activeTab, 
  setActiveTab, 
  stats, 
  onQuickValidate,
  onOpenAddVehicle 
}) {
  return (
    <header className="bg-white border-b border-slate-200/80 sticky top-0 z-30 shadow-2xs">
      {/* Top bar with Branding & Sprint Selector - Fitted for Desktop Screens */}
      <div className="max-w-[1600px] w-full mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo and Company Name from screenshot */}
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-lg bg-[#ea8e24] text-white font-black flex items-center justify-center text-base shadow-xs shrink-0">
              M
            </div>
            <div>
              <h1 className="font-extrabold text-sm sm:text-base tracking-tight text-slate-900 leading-tight">
                Smart Fleet and Store
              </h1>
              <p className="text-[9px] font-bold text-slate-400 tracking-wider uppercase">
                STORE OPERATIONS
              </p>
            </div>
          </div>

          {/* Sprint Switcher & Action Buttons */}
          <div className="flex items-center space-x-3">
            {/* Sprint Milestone Toggle Tabs */}
            <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
              <button
                onClick={() => setActiveSprint('sprint1')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 ${
                  activeSprint === 'sprint1'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <span>Sprint 1</span>
                <span className="text-[10px] text-slate-400 font-normal hidden sm:inline">(Fleet & Capacity)</span>
              </button>

              <button
                onClick={() => setActiveSprint('sprint2')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 ${
                  activeSprint === 'sprint2'
                    ? 'bg-[#1c3d4a] text-white shadow-2xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Sprint 2</span>
                <span className="text-[10px] text-amber-300 font-normal hidden sm:inline">(Booking Approval)</span>
              </button>
            </div>

            {/* Developer Tag */}
            <div className="hidden xl:flex flex-col items-end text-xs pl-2 border-l border-slate-200">
              <span className="font-bold text-slate-800 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                Oditha Deliverables
              </span>
              <span className="text-slate-400 text-[10px]">
                {activeSprint === 'sprint1' ? 'Sprint 1 (Nov 7-9)' : 'Sprint 2 (Nov 10-13)'}
              </span>
            </div>

            {activeSprint === 'sprint1' && (
              <>
                <button
                  onClick={onQuickValidate}
                  className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold rounded-xl text-[#0d2026] bg-amber-400 hover:bg-amber-500 shadow-xs transition-all"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Validate Capacity</span>
                </button>

                <button
                  onClick={onOpenAddVehicle}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl text-white bg-[#0f2b35] hover:bg-[#091c23] shadow-xs transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>+ Add Vehicle</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Sub-navigation for Sprint 1 vs Sprint 2 */}
        <div className="flex items-center justify-between border-t border-slate-100 pt-2 pb-2">
          {activeSprint === 'sprint1' ? (
            <div className="flex space-x-2">
              <button
                onClick={() => setActiveTab('vehicles')}
                className={`px-4 py-1.5 text-xs sm:text-sm font-bold rounded-lg transition-all flex items-center gap-2 ${
                  activeTab === 'vehicles'
                    ? 'bg-[#1c3d4a] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Truck className="w-4 h-4" />
                <span>Vehicle Fleet & Details</span>
                <span className={`text-[11px] px-2 py-0.5 rounded-full font-mono ${
                  activeTab === 'vehicles' ? 'bg-[#0d2026] text-amber-300' : 'bg-slate-100 text-slate-700'
                }`}>
                  {stats.total}
                </span>
              </button>

              <button
                onClick={() => setActiveTab('validation')}
                className={`px-4 py-1.5 text-xs sm:text-sm font-bold rounded-lg transition-all flex items-center gap-2 ${
                  activeTab === 'validation'
                    ? 'bg-[#1c3d4a] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Capacity Validation Simulator</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-400 text-[#0d2026] font-extrabold uppercase">
                  Core S1
                </span>
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <div className="px-3.5 py-1.5 text-xs sm:text-sm font-bold rounded-lg bg-[#1c3d4a] text-white shadow-xs flex items-center gap-2">
                <CalendarCheck className="w-4 h-4 text-amber-400" />
                <span>Booking Management Dashboard</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-400 text-[#0d2026] font-extrabold uppercase">
                  Sprint 2 Oditha
                </span>
              </div>
              <span className="text-xs text-slate-500 hidden sm:inline pl-2 border-l border-slate-200">
                Booking Filters • Search • Booking Approval UI
              </span>
            </div>
          )}

          <div className="text-xs text-slate-400 hidden md:block font-mono">
            Smart Fleet & Store Transportation System
          </div>
        </div>
      </div>
    </header>
  );
}
