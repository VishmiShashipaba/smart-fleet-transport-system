
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "SU";

  return (
    <header className="sticky top-0 z-30 border-b border-cyan-100 bg-white">
      <div className="flex h-16 items-center justify-between px-6">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#64748b]">
            Transport Operations
          </p>

          <p className="text-base font-bold text-[#083344]">
            Store Dashboard
          </p>
        </div>

        <div className="flex items-center gap-4">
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

          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#cffafe] text-xs font-bold text-[#083344]">
              {initials}
            </div>

            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-[#083344]">
                {user?.name || "Store User"}
              </p>

              <p className="text-xs text-gray-500">
                {user?.storeName || "Store Account"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
