
const navigation = [
  { label: 'Overview', icon: '⌂' },
  { label: 'Bookings', icon: '▣' },
  { label: 'Trip planning', icon: '↗' },
  { label: 'Vehicle allocation', icon: '🚚' },
];

const administration = [
  'User management',
  'Store management',
  'Vehicle management',
  'Item management',
];

export default function Sidebar({ activeItem, onNavigate }) {
  return (
    <aside className="relative min-h-screen w-48 shrink-0 bg-cyan-950 text-slate-300">

      {/* Sidebar Header */}
      <div className="flex h-16 items-center gap-3 border-b border-cyan-900 px-5">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-300 font-bold text-orange-950">
          S
        </span>

        <span className="text-sm font-bold text-white">
          Smart Fleet and Store
        </span>
      </div>

      <nav className="space-y-1 px-3 py-5" aria-label="Primary navigation">

        {/* Workspace */}
        <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-cyan-400">
          Workspace
        </p>

        {navigation.map(({ label, icon }) => (
          <button
            type="button"
            key={label}
            onClick={() => onNavigate(label)}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition ${
              activeItem === label
                ? 'bg-cyan-800 font-semibold text-white'
                : 'hover:bg-cyan-900 hover:text-white'
            }`}
          >
            <span className="w-5 text-center text-cyan-300">
              {icon}
            </span>
            <span>{label}</span>
          </button>
        ))}

        {/* Administration */}
        <p className="px-3 pb-2 pt-6 text-[10px] font-semibold uppercase tracking-[0.18em] text-cyan-400">
          Administration
        </p>

        {administration.map((label) => (
          <button
            type="button"
            key={label}
            onClick={() => onNavigate(label)}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition ${
              activeItem === label
                ? 'bg-cyan-800 font-semibold text-white'
                : 'hover:bg-cyan-900 hover:text-white'
            }`}
          >
            <span className="w-5 text-center text-cyan-300">
              •
            </span>
            <span>{label}</span>
          </button>
        ))}

      </nav>

      {/* Admin Profile */}
      <div className="absolute bottom-0 flex w-48 items-center gap-3 border-t border-cyan-900 bg-cyan-900/60 px-4 py-4">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-300 text-xs font-bold text-orange-950">
          AU
        </span>

        <div>
          <p className="text-sm font-semibold text-white">
            Admin User
          </p>
          <p className="text-xs text-slate-400">
            System administrator
          </p>
        </div>
      </div>

    </aside>
  );
}
