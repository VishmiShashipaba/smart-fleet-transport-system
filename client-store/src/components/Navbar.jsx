
export default function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-cyan-100 bg-white">
      <div className="flex h-16 items-center justify-between px-6">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#64748b]">
            Tuesday, Nov 17 2026
          </p>
          <p className="text-base font-bold text-[#083344]">
            Transport Operations
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label>
            <span className="sr-only">Search dashboard</span>
            <input
              type="search"
              placeholder="Search anything..."
              className="w-60 rounded-lg border border-cyan-100 px-3 py-2 text-sm outline-none transition focus:border-[#0e7490] focus:ring-2 focus:ring-[#cffafe]"
            />
          </label>

          <button
            type="button"
            className="rounded-full border border-cyan-100 p-2 text-[#0e7490] transition hover:bg-[#ecfeff]"
            aria-label="View notifications"
          >
            🔔
          </button>

          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#cffafe] text-xs font-bold text-[#083344]">
            SU
          </div>
        </div>
      </div>
    </header>
  );
}
