import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import {
  HiOutlineUser,
  HiOutlineBuildingStorefront,
  HiOutlineLockClosed,
  HiOutlineEnvelope,
  HiOutlinePhone,
  HiOutlineBriefcase,
  HiOutlineClock,
  HiOutlineShieldCheck,
  HiOutlineCheckCircle,
  HiOutlineArrowRightOnRectangle,
  HiOutlineTruck,
  HiOutlinePlusCircle,
  HiOutlineClipboardDocumentCheck,
} from 'react-icons/hi2';

export default function UserProfile() {
  const { user, updateProfile, changePassword, logout } = useAuth();
  const navigate = useNavigate();

  // Profile Form State
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [department, setDepartment] = useState(user?.department || '');
  const [shift, setShift] = useState(user?.shift || '');

  // Password Form State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // UI Feedback
  const [profileMessage, setProfileMessage] = useState(null);
  const [passwordMessage, setPasswordMessage] = useState(null);

  const handleProfileSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setProfileMessage({ type: 'error', text: 'Name and email are required.' });
      return;
    }

    const success = updateProfile({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      department: department.trim(),
      shift: shift.trim(),
    });

    if (success) {
      setProfileMessage({ type: 'success', text: 'Profile details updated successfully.' });
      setTimeout(() => setProfileMessage(null), 3500);
    }
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    setPasswordMessage(null);

    if (!currentPassword || !newPassword) {
      setPasswordMessage({ type: 'error', text: 'Please fill in all password fields.' });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordMessage({ type: 'error', text: 'New password and confirmation do not match.' });
      return;
    }

    const res = changePassword(currentPassword, newPassword);
    if (res.success) {
      setPasswordMessage({ type: 'success', text: 'Password changed successfully.' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setPasswordMessage(null), 3500);
    } else {
      setPasswordMessage({ type: 'error', text: res.error || 'Failed to change password.' });
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar
        breadcrumb="OPERATIONS / USER MANAGEMENT / PROFILE"
        title="Store User Profile & Account Settings"
        subtitle="Manage your personal credentials, assigned facility details, and dispatch permissions."
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-7">
        {/* ─── Profile Header Hero Card ───────────────────────────────── */}
        <div className="bg-white rounded-xl border border-gray-200/90 shadow-sm p-6 sm:p-7">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <div className="relative">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#0F2B34] border-2 border-teal-400/40 text-teal-300 flex items-center justify-center text-2xl font-black shadow-md">
                  {user?.avatarInitials || 'YW'}
                </div>
                <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white shadow-sm" />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
                    {user?.name}
                  </h2>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-teal-50 text-teal-800 border border-teal-200/80">
                    {user?.role}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200/80">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    Active On Duty
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-gray-500 font-medium">
                  <span className="flex items-center gap-1 text-gray-700">
                    <HiOutlineBuildingStorefront className="w-4 h-4 text-teal-700" />
                    <strong>{user?.store}</strong> ({user?.storeHub})
                  </span>
                  <span>·</span>
                  <span>Employee ID: <strong className="font-mono text-gray-700">{user?.employeeId}</strong></span>
                  <span>·</span>
                  <span>Joined: {user?.joinedDate}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto border-t sm:border-t-0 pt-3 sm:pt-0 border-gray-100">
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 text-xs font-semibold transition"
              >
                <HiOutlineArrowRightOnRectangle className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </div>
        </div>

        {/* ─── Main Content Grid ───────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column (Forms: Personal, Facility, Security) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Card 1: Personal Information */}
            <div className="bg-white rounded-xl border border-gray-200/90 shadow-sm p-6 sm:p-7">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#0F2B34] text-white flex items-center justify-center text-sm font-bold shadow-sm">
                    1
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-gray-900">Personal Information</h3>
                    <p className="text-xs text-gray-500">Update your store operator contact credentials.</p>
                  </div>
                </div>
              </div>

              {profileMessage && (
                <div
                  className={`mb-5 p-3.5 rounded-lg text-xs font-medium ${
                    profileMessage.type === 'success'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-red-50 text-red-800 border border-red-200'
                  }`}
                >
                  {profileMessage.text}
                </div>
              )}

              <form onSubmit={handleProfileSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <HiOutlineUser className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full bg-white border border-gray-200 rounded-lg pl-9 pr-3 py-2 text-xs font-semibold text-gray-900 focus:outline-none focus:border-brand-900 focus:ring-1 focus:ring-brand-900 transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                      Work Email <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <HiOutlineEnvelope className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-white border border-gray-200 rounded-lg pl-9 pr-3 py-2 text-xs font-semibold text-gray-900 focus:outline-none focus:border-brand-900 focus:ring-1 focus:ring-brand-900 transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                      Contact Phone
                    </label>
                    <div className="relative">
                      <HiOutlinePhone className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full bg-white border border-gray-200 rounded-lg pl-9 pr-3 py-2 text-xs font-semibold text-gray-900 focus:outline-none focus:border-brand-900 focus:ring-1 focus:ring-brand-900 transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                      Department
                    </label>
                    <div className="relative">
                      <HiOutlineBriefcase className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        className="w-full bg-white border border-gray-200 rounded-lg pl-9 pr-3 py-2 text-xs font-semibold text-gray-900 focus:outline-none focus:border-brand-900 focus:ring-1 focus:ring-brand-900 transition"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                    Operating Shift Schedule
                  </label>
                  <div className="relative">
                    <HiOutlineClock className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={shift}
                      onChange={(e) => setShift(e.target.value)}
                      className="w-full bg-white border border-gray-200 rounded-lg pl-9 pr-3 py-2 text-xs font-semibold text-gray-900 focus:outline-none focus:border-brand-900 focus:ring-1 focus:ring-brand-900 transition"
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    className="bg-[#0F2B34] hover:bg-[#16383D] text-white text-xs font-bold px-4 py-2.5 rounded-lg shadow-sm transition"
                  >
                    Save Profile Changes
                  </button>
                </div>
              </form>
            </div>

            {/* Card 2: Facility Assignment & Permissions */}
            <div className="bg-white rounded-xl border border-gray-200/90 shadow-sm p-6 sm:p-7">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-8 h-8 rounded-full bg-[#0F2B34] text-white flex items-center justify-center text-sm font-bold shadow-sm">
                  2
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900">Facility Assignment & Access Scope</h3>
                  <p className="text-xs text-gray-500">Your authorized warehouse facility and role capabilities.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-gray-50/70 border border-gray-200/80 mb-5 text-xs">
                <div>
                  <span className="text-[10px] uppercase font-bold text-gray-400 block">Assigned Store Facility</span>
                  <span className="font-bold text-gray-900 text-sm mt-0.5 block">{user?.store}</span>
                  <span className="text-gray-500 text-[11px] mt-0.5 block">{user?.storeAddress}</span>
                </div>

                <div>
                  <span className="text-[10px] uppercase font-bold text-gray-400 block">Primary Dock / Bay</span>
                  <span className="font-bold text-gray-900 text-sm mt-0.5 block">{user?.bay}</span>
                  <span className="text-gray-500 text-[11px] mt-0.5 block">Workstation: {user?.workstation}</span>
                </div>
              </div>

              <div>
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-3">
                  Authorized Role Permissions (SRS Section 3 & 7.2)
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {[
                    { label: 'Create Inter-Store Transport Bookings', auth: true },
                    { label: 'Edit & Modify Pending Bookings', auth: true },
                    { label: 'Cancel Store Bookings with Reason', auth: user?.role === 'Store Manager' },
                    { label: 'Reserve Store Loading Bay Slots', auth: true },
                    { label: 'Confirm Goods Handover to Drivers', auth: user?.role === 'Store Manager' },
                    { label: 'Record Actual Receipt Item Counts', auth: true },
                    { label: 'View Real-Time GPS Vehicle Telemetry', auth: true },
                    { label: 'Manage Multi-Stop Facility Schedules', auth: user?.role === 'Store Manager' },
                  ].map((perm, idx) => (
                    <div
                      key={idx}
                      className={`flex items-center gap-2 p-2.5 rounded-lg border ${
                        perm.auth
                          ? 'bg-emerald-50/50 border-emerald-200/60 text-emerald-900'
                          : 'bg-gray-50 border-gray-200 text-gray-400 opacity-60'
                      }`}
                    >
                      <HiOutlineCheckCircle
                        className={`w-4 h-4 flex-shrink-0 ${
                          perm.auth ? 'text-emerald-600' : 'text-gray-300'
                        }`}
                      />
                      <span className="font-medium text-[11px]">{perm.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Card 3: Security & Password Update */}
            <div className="bg-white rounded-xl border border-gray-200/90 shadow-sm p-6 sm:p-7">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-8 h-8 rounded-full bg-[#0F2B34] text-white flex items-center justify-center text-sm font-bold shadow-sm">
                  3
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900">Security & Password Management</h3>
                  <p className="text-xs text-gray-500">Update your password to protect store access.</p>
                </div>
              </div>

              {passwordMessage && (
                <div
                  className={`mb-5 p-3.5 rounded-lg text-xs font-medium ${
                    passwordMessage.type === 'success'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-red-50 text-red-800 border border-red-200'
                  }`}
                >
                  {passwordMessage.text}
                </div>
              )}

              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                      Current Password
                    </label>
                    <div className="relative">
                      <HiOutlineLockClosed className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                      <input
                        type="password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-white border border-gray-200 rounded-lg pl-9 pr-3 py-2 text-xs font-semibold text-gray-900 focus:outline-none focus:border-brand-900 focus:ring-1 focus:ring-brand-900 transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                      New Password
                    </label>
                    <div className="relative">
                      <HiOutlineLockClosed className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                      <input
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-white border border-gray-200 rounded-lg pl-9 pr-3 py-2 text-xs font-semibold text-gray-900 focus:outline-none focus:border-brand-900 focus:ring-1 focus:ring-brand-900 transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                      Confirm New Password
                    </label>
                    <div className="relative">
                      <HiOutlineLockClosed className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-white border border-gray-200 rounded-lg pl-9 pr-3 py-2 text-xs font-semibold text-gray-900 focus:outline-none focus:border-brand-900 focus:ring-1 focus:ring-brand-900 transition"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    className="bg-[#0F2B34] hover:bg-[#16383D] text-white text-xs font-bold px-4 py-2.5 rounded-lg shadow-sm transition"
                  >
                    Update Password
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Right Column: Sticky Summary Panel */}
          <div className="lg:col-span-4 sticky top-6 space-y-4">
            <div className="bg-white rounded-xl border border-gray-200/90 shadow-sm p-6 space-y-5">
              <div className="border-b border-gray-100 pb-3">
                <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">
                  Account Summary
                </span>
                <h3 className="text-base font-extrabold text-gray-900 mt-0.5">Store Operator Status</h3>
              </div>

              <div className="space-y-3.5 text-xs">
                <div className="flex justify-between py-1 border-b border-gray-50">
                  <span className="text-gray-400">Operator Role</span>
                  <span className="font-semibold text-gray-900 text-right">{user?.role}</span>
                </div>

                <div className="flex justify-between py-1 border-b border-gray-50">
                  <span className="text-gray-400">Facility Location</span>
                  <span className="font-semibold text-gray-900 text-right">{user?.store}</span>
                </div>

                <div className="flex justify-between py-1 border-b border-gray-50">
                  <span className="text-gray-400">Employee ID</span>
                  <span className="font-mono font-bold text-gray-900 text-right">{user?.employeeId}</span>
                </div>

                <div className="flex justify-between py-1 border-b border-gray-50">
                  <span className="text-gray-400">Primary Loading Bay</span>
                  <span className="font-semibold text-gray-900 text-right">Bay 2 Ramp</span>
                </div>

                <div className="flex justify-between py-1">
                  <span className="text-gray-400">Last Authentication</span>
                  <span className="font-semibold text-gray-900 text-right">{user?.lastLogin}</span>
                </div>
              </div>

              {/* Status Banner */}
              <div className="p-3 bg-emerald-50/70 border border-emerald-200/80 rounded-lg flex items-center gap-2.5 text-xs text-emerald-800">
                <HiOutlineShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                <span className="font-medium text-[11px]">Workstation session is active & verified.</span>
              </div>

              {/* Navigation Shortcuts */}
              <div className="pt-2 space-y-2.5">
                <Link
                  to="/bookings/status"
                  className="w-full bg-[#0F2B34] hover:bg-[#16383D] text-white py-2.5 rounded-lg text-xs font-bold tracking-wide shadow-sm flex items-center justify-center gap-2 transition"
                >
                  <HiOutlineClipboardDocumentCheck className="w-4 h-4" />
                  <span>Booking Status & Tracking</span>
                </Link>

                <Link
                  to="/bookings/create"
                  className="w-full bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 py-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition"
                >
                  <HiOutlinePlusCircle className="w-4 h-4" />
                  <span>Create Transportation Booking</span>
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full text-center text-xs text-red-600 hover:text-red-700 font-semibold pt-1 flex items-center justify-center gap-1.5 transition"
                >
                  <HiOutlineArrowRightOnRectangle className="w-3.5 h-3.5" />
                  Sign Out of Workstation
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
