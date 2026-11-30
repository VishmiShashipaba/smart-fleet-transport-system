
const navigation = [
  { label: "Overview", icon: "⌂" },
  { label: "Bookings", icon: "▣" },
  { label: "Trip Planning", icon: "↗" },
  { label: "My Assigned Vehicles", icon: "🚚" },
  { label: "Live Tracking", icon: "◎" },
  { label: "Reports", icon: "▤" },
];

export default function Sidebar({ activeItem, onNavigate }) {
  return (
    <aside className="relative flex min-h-[calc(100vh-64px)] w-56 shrink-0 flex-col bg-[#083344] text-slate-300">

      {/* Sidebar Header */}
      <div className="flex min-h-16 items-center gap-3 border-b border-[#0e4f63] px-5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#22d3ee] text-lg font-bold text-[#083344]">
          S
        </span>

        <span className="text-sm font-bold leading-5 text-white">
          Smart Fleet and Store
        </span>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-5" aria-label="Workplace navigation">

        {/* Workspace */}
        <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#22d3ee]">
          Workspace
        </p>

        {navigation.map(({ label, icon }) => (
          <button
            type="button"
            key={label}
            onClick={() => onNavigate(label)}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm transition ${
              activeItem === label
                ? "bg-[#0e7490] font-semibold text-white"
                : "text-slate-300 hover:bg-[#0e4f63] hover:text-white"
            }`}
          >
            <span className="w-5 shrink-0 text-center text-[#22d3ee]">
              {icon}
            </span>

            <span>{label}</span>
          </button>
        ))}
      </nav>

      {/* Store User Profile */}
      <div className="flex items-center gap-3 border-t border-[#0e4f63] bg-[#0e4f63]/60 px-4 py-4">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#22d3ee] text-xs font-bold text-[#083344]">
          SU
        </span>

        <div className="min-w-0">
          <p className="text-sm font-semibold text-white">
            Store User
          </p>

          <p className="text-xs text-slate-400">
            Workplace Account
          </p>
        </div>
      </div>

    </aside>
  );
}
