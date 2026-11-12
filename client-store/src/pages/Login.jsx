import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth, DEMO_ACCOUNTS } from '../context/AuthContext';
import {
  HiOutlineBuildingStorefront,
  HiOutlineEnvelope,
  HiOutlineLockClosed,
  HiOutlineEye,
  HiOutlineEyeSlash,
  HiOutlineShieldCheck,
  HiOutlineTruck,
  HiOutlineArrowRight,
  HiOutlineCheckCircle,
} from 'react-icons/hi2';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('yasith@smartfleet.com');
  const [password, setPassword] = useState('password123');
  const [selectedStore, setSelectedStore] = useState('colombo');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const from = location.state?.from?.pathname || '/bookings/status';

  const handleQuickFill = (account) => {
    setEmail(account.email);
    setPassword(account.password);
    setSelectedStore(account.storeId);
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please provide both your work email and password.');
      return;
    }

    setLoading(true);

    setTimeout(() => {
      const res = login(email, password, selectedStore);
      setLoading(false);
      if (res.success) {
        navigate(from, { replace: true });
      } else {
        setError(res.error || 'Invalid credentials.');
      }
    }, 400);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col lg:flex-row">
      {/* ─── Left Branding Panel (Hidden on Mobile) ──────────────────── */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#0F2B34] text-white p-12 flex-col justify-between relative overflow-hidden">
        {/* Subtle background grid pattern */}
        <div
          className="absolute inset-0 opacity-5 pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(#38bdf8 1px, transparent 1px)`,
            backgroundSize: '24px 24px',
          }}
        />

        {/* Top Brand Identity */}
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-teal-500/20 border border-teal-400/30 flex items-center justify-center font-black text-teal-300 text-2xl shadow-inner">
              M
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white leading-tight">
                Smart Fleet and Store
              </h1>
              <p className="text-xs font-bold text-teal-400 uppercase tracking-widest mt-0.5">
                Store Operations Portal
              </p>
            </div>
          </div>
        </div>

        {/* Center Feature Highlights */}
        <div className="relative z-10 my-12 max-w-lg space-y-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-400/20 text-xs font-semibold text-teal-300 mb-4">
              <HiOutlineBuildingStorefront className="w-4 h-4" />
              Store Logistics & Dispatch Management
            </div>
            <h2 className="text-3xl font-extrabold text-white tracking-tight leading-snug">
              Centralized Store Dispatch & Transportation Network
            </h2>
            <p className="mt-3 text-sm text-teal-100/70 leading-relaxed">
              Empowering store managers and authorized warehouse staff to request transportation,
              manage loading bay slots, track transit progress, and record verified goods handovers.
            </p>
          </div>

          <div className="space-y-4 pt-2">
            <div className="flex items-start gap-3.5">
              <div className="w-8 h-8 rounded-lg bg-teal-500/15 border border-teal-400/20 flex items-center justify-center text-teal-300 flex-shrink-0 mt-0.5">
                <HiOutlineTruck className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                  Store-Specific Booking & Bay Scheduling
                </h3>
                <p className="text-xs text-teal-100/60 mt-0.5">
                  Coordinate vehicle bookings with store dock availability to prevent vehicle congestion.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-8 h-8 rounded-lg bg-teal-500/15 border border-teal-400/20 flex items-center justify-center text-teal-300 flex-shrink-0 mt-0.5">
                <HiOutlineShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                  Role-Based Facility Access & Auditing
                </h3>
                <p className="text-xs text-teal-100/60 mt-0.5">
                  Protected store permissions for managers and employees with verified handover audits.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Store Hub Badges */}
        <div className="relative z-10 border-t border-white/10 pt-6 flex items-center justify-between text-xs text-teal-200/60 font-medium">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>Facility Network: Colombo Central · Kandy Branch · Galle Store</span>
          </div>
          <span className="font-mono text-[11px] text-teal-300/40">v2.0 Store App</span>
        </div>
      </div>

      {/* ─── Right Form Panel ────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col justify-center px-6 sm:px-12 lg:px-16 py-12">
        <div className="max-w-md w-full mx-auto space-y-7">
          {/* Mobile Brand Header */}
          <div className="lg:hidden flex items-center gap-3 pb-4 border-b border-gray-200">
            <div className="w-9 h-9 rounded-lg bg-[#0F2B34] flex items-center justify-center font-bold text-teal-300 text-lg">
              M
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900 leading-tight">Smart Fleet and Store</h2>
              <p className="text-[10px] font-bold text-teal-600 uppercase tracking-wider">Store Operations</p>
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-black text-gray-900 tracking-tight">
              Sign In to Store Portal
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              Select your facility and enter your store credentials to access operations.
            </p>
          </div>

          {/* Quick Demo Credentials Autofill Helper */}
          <div className="p-3.5 rounded-xl bg-teal-50/60 border border-teal-200/60 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-teal-800">
                Quick Demo Accounts (Click to Fill)
              </span>
              <span className="text-[10px] text-teal-600 font-medium">Sprint 2 Ready</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleQuickFill(DEMO_ACCOUNTS[0])}
                className={`p-2 rounded-lg text-left text-xs border transition ${
                  email === DEMO_ACCOUNTS[0].email
                    ? 'bg-[#0F2B34] text-white border-[#0F2B34] shadow-sm font-semibold'
                    : 'bg-white text-gray-800 border-teal-200/80 hover:bg-teal-50'
                }`}
              >
                <div className="font-bold flex items-center gap-1">
                  <span>Yasith (Store Mgr)</span>
                </div>
                <div className={`text-[10px] mt-0.5 ${email === DEMO_ACCOUNTS[0].email ? 'text-teal-300' : 'text-gray-500'}`}>
                  Colombo Central
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickFill(DEMO_ACCOUNTS[1])}
                className={`p-2 rounded-lg text-left text-xs border transition ${
                  email === DEMO_ACCOUNTS[1].email
                    ? 'bg-[#0F2B34] text-white border-[#0F2B34] shadow-sm font-semibold'
                    : 'bg-white text-gray-800 border-teal-200/80 hover:bg-teal-50'
                }`}
              >
                <div className="font-bold">N. Perera (Employee)</div>
                <div className={`text-[10px] mt-0.5 ${email === DEMO_ACCOUNTS[1].email ? 'text-teal-300' : 'text-gray-500'}`}>
                  Colombo Central
                </div>
              </button>
            </div>
          </div>

          {error && (
            <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
              <span className="font-bold">Error:</span>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Assigned Store Selection */}
            <div>
              <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                Assigned Store Facility
              </label>
              <div className="relative">
                <HiOutlineBuildingStorefront className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                <select
                  value={selectedStore}
                  onChange={(e) => setSelectedStore(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-lg pl-10 pr-3.5 py-2.5 text-xs font-semibold text-gray-900 focus:outline-none focus:border-brand-900 focus:ring-1 focus:ring-brand-900 transition"
                >
                  <option value="colombo">Colombo Central Store (Main Logistics Hub)</option>
                  <option value="kandy">Kandy Branch Store (Central Regional Hub)</option>
                  <option value="galle">Galle Store (Southern Depot)</option>
                </select>
              </div>
            </div>

            {/* Email Address */}
            <div>
              <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                Work Email Address
              </label>
              <div className="relative">
                <HiOutlineEnvelope className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="user@smartfleet.com"
                  className="w-full bg-white border border-gray-200 rounded-lg pl-10 pr-3.5 py-2.5 text-xs text-gray-900 font-medium placeholder-gray-400 focus:outline-none focus:border-brand-900 focus:ring-1 focus:ring-brand-900 transition"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                  Password
                </label>
                <span className="text-[11px] text-gray-400 font-medium">Default: password123</span>
              </div>
              <div className="relative">
                <HiOutlineLockClosed className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-white border border-gray-200 rounded-lg pl-10 pr-10 py-2.5 text-xs text-gray-900 font-medium placeholder-gray-400 focus:outline-none focus:border-brand-900 focus:ring-1 focus:ring-brand-900 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <HiOutlineEyeSlash className="w-4 h-4" /> : <HiOutlineEye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded text-brand-900 focus:ring-brand-900 border-gray-300"
                />
                <span className="text-xs text-gray-600 font-medium">Remember this workstation</span>
              </label>

              <span className="text-xs text-teal-700 font-semibold cursor-pointer hover:underline">
                Forgot password?
              </span>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 bg-[#0F2B34] hover:bg-[#16383D] text-white py-3 rounded-lg text-xs font-bold tracking-wide shadow-sm flex items-center justify-center gap-2 transition disabled:opacity-50"
            >
              {loading ? (
                <span>Signing in...</span>
              ) : (
                <>
                  <span>Sign In to Store Workspace</span>
                  <HiOutlineArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Security Badge */}
          <div className="pt-4 border-t border-gray-200/80 flex items-center justify-center gap-2 text-[11px] text-gray-400 font-medium">
            <HiOutlineShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Secured with Store Role-Based Permissions (SRS 7.2)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
