export default function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
      <div className="flex h-16 items-center justify-between px-6">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
            Wednesday, Nov 04 2026
          </p>
          <p className="text-base font-bold text-slate-800">Transport Operations</p>
        </div>

        <div className="flex items-center gap-3">
          <label>
            <span className="sr-only">Search dashboard</span>
            <input
              type="search"
              placeholder="Search anything..."
              className="w-60 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none transition focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
            />
          </label>
          <button
            type="button"
            className="rounded-full border border-slate-200 p-2 text-slate-500 hover:bg-slate-50"
            aria-label="View notifications"
          >
            ΓÖº
          </button>
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-300 text-xs font-bold text-orange-950">
            AU
          </div>
        </div>
      </div>
    </header>
  );
}
