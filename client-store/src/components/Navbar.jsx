import { Link, useLocation } from 'react-router-dom';
import { HiOutlineMagnifyingGlass, HiOutlinePlus } from 'react-icons/hi2';

export default function Navbar({ breadcrumb, title, subtitle, showNewBookingButton = false }) {
  const location = useLocation();

  return (
    <header className="bg-white border-b border-gray-200">
      {/* Top utility bar */}
      <div className="flex items-center justify-between px-4 sm:px-8 py-2.5 border-b border-gray-100 text-xs text-gray-500">
        <div className="flex items-center gap-2 pl-10 lg:pl-0">
          <span className="font-semibold text-gray-700 uppercase tracking-wide text-[11px]">
            Wednesday, 04 November 2026
          </span>
          <span className="text-gray-300">/</span>
          <span className="text-gray-600 font-medium">Colombo Central</span>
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

          <div className="w-7 h-7 rounded-full bg-[#1E4E5A] text-white flex items-center justify-center font-bold text-xs">
            YW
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

        {showNewBookingButton && (
          <Link
            to="/bookings/create"
            className="inline-flex items-center gap-2 bg-[#0F2B34] hover:bg-[#16383D] text-white text-xs font-semibold px-4 py-2.5 rounded-lg shadow-sm transition self-start sm:self-auto"
          >
            <HiOutlinePlus className="w-4 h-4" />
            New booking
          </Link>
        )}
      </div>
    </header>
  );
}
