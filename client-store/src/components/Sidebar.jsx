import { Link, useLocation } from 'react-router-dom';
import {
  HiOutlineHome,
  HiOutlinePlusCircle,
  HiOutlineClipboardDocumentCheck,
  HiOutlineCalendarDays,
  HiOutlineArrowPathRoundedSquare,
  HiOutlineUser,
  HiOutlineArrowRightOnRectangle,
  HiOutlineBars3,
  HiOutlineXMark,
} from 'react-icons/hi2';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const navigation = [
  { name: 'Store Dashboard', href: '/dashboard', icon: HiOutlineHome, activeMatch: '/dashboard' },
  { name: 'Create Booking', href: '/bookings/create', icon: HiOutlinePlusCircle, activeMatch: '/bookings/create' },
  { name: 'Booking Status', href: '/bookings/status', icon: HiOutlineClipboardDocumentCheck, activeMatch: '/bookings/status' },
  { name: 'Store Schedule', href: '/schedule', icon: HiOutlineCalendarDays, activeMatch: '/schedule' },
  { name: 'Goods Handover', href: '/handover', icon: HiOutlineArrowPathRoundedSquare, activeMatch: '/handover' },
];

export default function Sidebar() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();

  const isActive = (item) => {
    if (item.activeMatch) {
      if (item.activeMatch === '/bookings/status') {
        return (
          location.pathname === '/bookings/status' ||
          location.pathname === '/' ||
          (location.pathname.startsWith('/bookings') && !location.pathname.includes('/create'))
        );
      }
      return location.pathname.startsWith(item.activeMatch);
    }
    return false;
  };

  const isProfileActive = location.pathname.startsWith('/profile');

  const navContent = (
    <div className="flex flex-col h-full bg-[#0F2B34] text-white">
      {/* Brand Header */}
      <div className="p-5 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-teal-500/20 border border-teal-400/30 flex items-center justify-center font-bold text-teal-300 text-lg shadow-sm">
            M
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-white leading-tight">
              Smart Fleet and Store
            </h1>
            <p className="text-[10px] font-semibold text-teal-400 uppercase tracking-wider mt-0.5">
              Store Operations
            </p>
          </div>
        </div>

        {/* Current Store Pill */}
        <div className="mt-4 p-3 rounded-lg bg-[#163842] border border-white/5 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400/50" />
              <span className="text-xs font-bold text-white">
                {user?.store ? user.store.replace(' Store', '') : 'Colombo Central'}
              </span>
            </div>
            <p className="text-[10px] text-gray-400 pl-4 mt-0.5">
              {user?.storeHub || 'Main Logistics Hub'}
            </p>
          </div>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navigation.map((item) => {
          const Icon = item.icon;
          const active = isActive(item);

          if (item.disabled) {
            return (
              <div
                key={item.name}
                className="flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium text-gray-400/50 cursor-not-allowed select-none"
                title="Available in later sprint"
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4 text-gray-500/50" />
                  <span>{item.name}</span>
                </div>
                <span className="text-[9px] bg-white/5 px-1.5 py-0.5 rounded text-gray-400/60 font-mono">
                  Sprint 3
                </span>
              </div>
            );
          }

          return (
            <Link
              key={item.name}
              to={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-all duration-150 ${
                active
                  ? 'bg-[#183F4C] text-teal-300 font-semibold shadow-inner border-l-4 border-teal-400 pl-2'
                  : 'text-gray-300 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? 'text-teal-300' : 'text-gray-400'}`} />
              <span>{item.name}</span>
            </Link>
          );
        })}

        {/* User Profile nav link */}
        <Link
          to="/profile"
          onClick={() => setMobileOpen(false)}
          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-all duration-150 ${
            isProfileActive
              ? 'bg-[#183F4C] text-teal-300 font-semibold shadow-inner border-l-4 border-teal-400 pl-2'
              : 'text-gray-300 hover:text-white hover:bg-white/5'
          }`}
        >
          <HiOutlineUser className={`w-4 h-4 ${isProfileActive ? 'text-teal-300' : 'text-gray-400'}`} />
          <span>User Profile & Settings</span>
        </Link>
      </nav>

      {/* Bottom User Profile with Quick Access */}
      <div className="p-3.5 border-t border-white/10 bg-[#0C242C]">
        <div className="flex items-center justify-between gap-2">
          <Link
            to="/profile"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-3 min-w-0 flex-1 hover:opacity-90 transition p-1 rounded-lg hover:bg-white/5"
            title="View & Edit Profile"
          >
            <div className="w-9 h-9 rounded-full bg-[#1E4E5A] border border-teal-400/30 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
              {user?.avatarInitials || 'YW'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-white truncate">{user?.name || 'Yasith'}</p>
              <p className="text-[10px] text-teal-400/80 truncate">{user?.role || 'Store Manager'}</p>
            </div>
          </Link>

          <button
            type="button"
            onClick={logout}
            title="Sign Out"
            className="p-2 text-gray-400 hover:text-red-400 hover:bg-white/5 rounded-lg transition"
          >
            <HiOutlineArrowRightOnRectangle className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Toggle Button */}
      <button
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed top-3 left-4 z-50 p-2 rounded-lg bg-[#0F2B34] text-white shadow-md border border-white/10"
      >
        <HiOutlineBars3 className="w-5 h-5" />
      </button>

      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile Sidebar */}
      <aside
        className={`lg:hidden fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-200 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <button
          onClick={() => setMobileOpen(false)}
          className="absolute top-4 right-3 text-gray-400 hover:text-white p-1"
        >
          <HiOutlineXMark className="w-5 h-5" />
        </button>
        {navContent}
      </aside>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 shadow-lg z-20">
        {navContent}
      </aside>
    </>
  );
}
