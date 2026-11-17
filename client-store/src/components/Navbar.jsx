import { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  HiOutlineMagnifyingGlass,
  HiOutlinePlus,
  HiOutlineUser,
  HiOutlineArrowRightOnRectangle,
  HiOutlineBuildingStorefront,
} from 'react-icons/hi2';

export default function Navbar({
  breadcrumb,
  title,
  subtitle,
  showNewBookingButton = false,
  action = null,
}) {
  const location = useLocation();
  const { user, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="bg-white border-b border-gray-200">
      {/* Top utility bar */}
      <div className="flex items-center justify-between px-4 sm:px-8 py-2.5 border-b border-gray-100 text-xs text-gray-500">
        <div className="flex items-center gap-2 pl-10 lg:pl-0">
          <span className="font-semibold text-gray-700 uppercase tracking-wide text-[11px]">
            Wednesday, 04 November 2026
          </span>
          <span className="text-gray-300">/</span>
          <span className="text-gray-600 font-medium">
            {user?.store ? user.store.replace(' Store', '') : 'Colombo Central'}
          </span>
          <span className="text-gray-300">/</span>
          <span className="text-gray-400">Store Portal Workspace</span>
        </div>

        <div className="flex items-center gap-4">
          {/* Global search */}
          <div className="relative hidden md:block w-72">
            <HiOutlineMagnifyingGlass className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search bookings, items, vehicles..."
              className="w-full bg-gray-50 border border-gray-200 rounded-lg pl-9 pr-3 py-1.5 text-xs text-gray-700 placeholder-gray-400 focus:outline-none focus:border-brand-800 focus:bg-white transition"
            />
          </div>

          <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-md bg-gray-100 border border-gray-200 text-[11px] font-semibold text-gray-700">
            <span>Store Transfer Dispatch</span>
            <span className="bg-brand-900 text-white px-1.5 py-0.2 rounded text-[10px]">Hub 01</span>
          </div>

          {/* User Avatar with Profile Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="w-7 h-7 rounded-full bg-[#1E4E5A] hover:ring-2 hover:ring-teal-400/50 text-white flex items-center justify-center font-bold text-xs transition"
              title="Account Menu"
            >
              {user?.avatarInitials || 'YW'}
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-200/90 py-2 z-50 text-xs text-gray-700">
                <div className="px-3.5 py-2.5 border-b border-gray-100">
                  <p className="font-bold text-gray-900 truncate">{user?.name || 'Yasith'}</p>
                  <p className="text-[11px] text-gray-400 truncate">{user?.email}</p>
                  <div className="mt-1 flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-teal-50 text-teal-800 border border-teal-200/60">
                      {user?.role || 'Store Manager'}
                    </span>
                    <span className="text-[10px] text-gray-500 truncate">
                      {user?.store ? user.store.replace(' Store', '') : 'Colombo'}
                    </span>
                  </div>
                </div>

                <div className="py-1">
                  <Link
                    to="/profile"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-3.5 py-2 hover:bg-gray-50 text-gray-700 font-medium transition"
                  >
                    <HiOutlineUser className="w-4 h-4 text-gray-400" />
                    <span>User Profile & Settings</span>
                  </Link>

                  <Link
                    to="/bookings/status"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-3.5 py-2 hover:bg-gray-50 text-gray-700 font-medium transition"
                  >
                    <HiOutlineBuildingStorefront className="w-4 h-4 text-gray-400" />
                    <span>Store Status & Bookings</span>
                  </Link>
                </div>

                <div className="border-t border-gray-100 pt-1">
                  <button
                    onClick={() => {
                      setDropdownOpen(false);
                      logout();
                    }}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 hover:bg-red-50 text-red-600 font-medium transition"
                  >
                    <HiOutlineArrowRightOnRectangle className="w-4 h-4 text-red-500" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main page header */}
      <div className="px-4 sm:px-8 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold text-gray-400 tracking-widest uppercase mb-1">
            {breadcrumb || 'OPERATIONS / BOOKINGS'}
          </p>
          <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900 tracking-tight">
            {title}
          </h1>
          {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
        </div>

        {action ? (
          <div className="self-start sm:self-auto">{action}</div>
        ) : showNewBookingButton ? (
          <Link
            to="/bookings/create"
            className="inline-flex items-center gap-2 bg-[#0F2B34] hover:bg-[#16383D] text-white text-xs font-semibold px-4 py-2.5 rounded-lg shadow-sm transition self-start sm:self-auto"
          >
            <HiOutlinePlus className="w-4 h-4" />
            New booking
          </Link>
        ) : null}
      </div>
    </header>
  );
}
