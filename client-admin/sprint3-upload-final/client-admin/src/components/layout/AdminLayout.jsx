import { NavLink } from "react-router-dom";

const workspace = [
  { label: "Overview" },
  { label: "Bookings", to: "/bookings" },
  { label: "Trip planning" },
  { label: "Vehicle allocation" },
  { label: "Live tracking", to: "/live-tracking" },
  { label: "Reports" },
];
const admin = [
  { label: "User management" },
  { label: "Store management" },
  { label: "Vehicle management" },
  { label: "Item management" },
];

const itemBase = "mb-1 flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm";
const Dot = () => <span className="h-3 w-3 rounded-full border-[1.5px] border-[#cfdde5]" />;

function NavItem({ label, to }) {
  if (!to) {
    // pages not built yet (other sprints / teammates)
    return (
      <div className={`${itemBase} cursor-default text-[#dbe6ec]`}>
        <Dot />
        {label}
      </div>
    );
  }
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `${itemBase} ${isActive ? "border-l-[3px] border-[#f08a3c] bg-[#21494c] text-white" : "text-[#dbe6ec]"}`
      }
    >
      <Dot />
      {label}
    </NavLink>
  );
}

export default function AdminLayout({ children }) {
  return (
    <div className="flex min-h-screen bg-[#f5f7f9]">
      <aside className="hidden w-[260px] shrink-0 flex-col bg-[#153538] px-3.5 py-6 text-[#dbe6ec] lg:flex">
        <div className="flex items-center gap-2.5 px-1.5 pb-4 font-bold text-white">
          <span className="rounded-md bg-[#f08a3c] px-2 py-1 text-sm">SF</span>
          Smart Fleet and Store
        </div>

        <p className="mx-1.5 mb-2 mt-3 text-[11px] tracking-[0.12em] text-[#8fa6b3]">WORKSPACE</p>
        {workspace.map((n) => <NavItem key={n.label} {...n} />)}

        <p className="mx-1.5 mb-2 mt-4 text-[11px] tracking-[0.12em] text-[#8fa6b3]">ADMIN</p>
        {admin.map((n) => <NavItem key={n.label} {...n} />)}

        <div className="mt-auto flex items-center gap-2.5 rounded-xl bg-[#21494c] p-2.5 text-sm text-white">
          <div className="grid h-8 w-8 place-items-center rounded-full bg-[#f4b583] text-xs font-bold text-[#153538]">AD</div>
          <div>
            Admin User
            <small className="block text-[11px] text-[#a9bcc7]">System administrator</small>
          </div>
        </div>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 py-3.5 md:px-8">
          <div>
            <small className="text-[11px] uppercase tracking-widest text-slate-500">
              {new Date().toLocaleDateString("en-US", { weekday: "long", month: "short", day: "2-digit", year: "numeric" })}
            </small>
            <b className="block text-[17px] text-[#153538]">Transport Operations</b>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="text"
              placeholder="Search anything..."
              className="hidden w-70 rounded-md border border-slate-400 px-3.5 py-2.5 text-sm md:block"
            />
            <div className="grid h-9 w-9 place-items-center rounded-full bg-[#f08a3c] text-xs font-bold text-white">AD</div>
          </div>
        </header>
        <div className="flex-1">{children}</div>
      </main>
    </div>
  );
}
