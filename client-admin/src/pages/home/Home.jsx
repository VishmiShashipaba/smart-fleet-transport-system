import { useRef, useState } from "react";
import { Link } from "react-router-dom";

const LOGIN_URL = "/login";
const wrap = "mx-auto max-w-[1160px] px-5 sm:px-8";
const h2 = "text-[clamp(26px,3.4vw,36px)] leading-[1.15] font-bold tracking-[-0.01em]";

const stops = [
  { key: "A", name: "Store A", note: "Loaded 120 units", time: "8:15" },
  { key: "B", name: "Store B", note: "Slot reserved, Dock 1", time: "ETA 9:40", active: true },
  { key: "C", name: "Store C", note: "Unload 80 units", time: "10:30" },
];

const features = [
  { title: "Bookings", text: "Stores request items and quantities. Admins approve, edit or cancel and track each request." },
  { title: "Multi-stop trips", text: "Combine compatible bookings into one trip with an ordered list of stops." },
  { title: "Vehicle allocation", text: "Pick vehicles by capacity, schedule, route and availability. Conflicts are caught before you confirm." },
  { title: "Store time slots", text: "Reserve loading and unloading slots so too many vehicles never arrive at once." },
  { title: "Live tracking", text: "See routes, current vehicle positions, next stop and arrival times on a map." },
  { title: "Alerts and reports", text: "Get notified of assignments, delays and completions, and review vehicle usage and store activity." },
];

const steps = [
  { title: "Book", text: "A store creates a booking with items and quantities." },
  { title: "Allocate", text: "Admin approves and assigns a vehicle and driver." },
  { title: "Reserve", text: "Loading and unloading slots are booked at each store." },
  { title: "Drive", text: "The driver shares GPS and updates each stop." },
  { title: "Confirm", text: "Stores confirm handover and receipt." },
];

const roles = [
  { title: "System administrators", text: "Manage users, vehicles, stores, trips, schedules and reports." },
  { title: "Store managers", text: "Oversee store bookings and schedules, and confirm loading and unloading." },
  { title: "Store employees", text: "Create bookings, enter quantities and confirm handover or receipt." },
  { title: "Drivers", text: "See assigned trips and stops, navigate, share location and update status from the mobile app." },
];

const navItems = [
  { key: "features", label: "Features" },
  { key: "how", label: "How it works" },
  { key: "roles", label: "Who uses it" },
];

function LoginButton({ className = "px-[22px] py-3" }) {
  return (
    <Link
      className={`inline-block rounded-lg bg-brand font-semibold text-navy focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-brand ${className}`}
      to={LOGIN_URL}
    >
      Log in
    </Link>
  );
}

export default function Home() {
  const [active, setActive] = useState(null);
  const panelRef = useRef(null);

  const show = (key) => {
    setActive(key);
    setTimeout(() => panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };

  return (
    <div className="bg-page leading-relaxed text-ink">
      <header className="bg-navy text-white">
        <div className={wrap}>
          <div className="flex items-center justify-between py-6">
            <span className="flex items-center gap-2.5 font-semibold">
              <span className="rounded-md bg-brand px-2 py-[5px] text-[13px] font-bold text-navy">SF</span>
              Smart Fleet and Store
            </span>
            <nav className="flex items-center gap-7" aria-label="Main">
              {navItems.map((n) => (
                <button
                  key={n.key}
                  type="button"
                  onClick={() => show(n.key)}
                  className={`cursor-pointer text-[15px] font-medium hover:text-white max-[900px]:hidden ${
                    active === n.key ? "text-white" : "text-[#c3d1d9]"
                  }`}
                >
                  {n.label}
                </button>
              ))}
              <LoginButton className="px-[18px] py-[9px]" />
            </nav>
          </div>

          <div className="grid items-center gap-14 pt-10 pb-16 min-[900px]:grid-cols-[1.1fr_1fr] min-[900px]:pt-[72px] min-[900px]:pb-24">
            <div>
              <h1 className="text-[clamp(36px,5.2vw,58px)] leading-[1.08] font-bold tracking-[-0.02em]">
                Every store, vehicle and trip in sync.
              </h1>
              <p className="mt-5 max-w-[30em] text-lg text-[#c3d1d9]">
                Book transport between your three stores, group bookings into multi-stop trips and
                follow every vehicle on the map.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <LoginButton />
                <button
                  type="button"
                  onClick={() => show("how")}
                  className="inline-block cursor-pointer rounded-lg border border-[#4a6677] px-[22px] py-3 font-semibold text-white hover:border-white"
                >
                  See how it works
                </button>
              </div>
            </div>

            <div className="rounded-[14px] bg-card p-[22px] text-ink shadow-[0_20px_50px_rgba(0,0,0,0.28)]" aria-label="Example trip">
              <div className="mb-[18px] flex items-center justify-between">
                <b className="text-[15px]">Trip T-0409 · WP-4521</b>
                <span className="rounded-full bg-pill px-2.5 py-0.5 text-xs font-semibold text-pillfg">On the way</span>
              </div>
              <ul className="relative before:absolute before:top-3 before:bottom-3 before:left-[11px] before:w-0.5 before:bg-line before:content-['']">
                {stops.map((s) => (
                  <li key={s.key} className="relative grid grid-cols-[24px_1fr_auto] items-center gap-3.5 py-[9px]">
                    <span
                      className={`relative grid size-6 place-items-center rounded-full text-xs font-bold ${
                        s.active ? "bg-brand text-navy" : "bg-navy text-white"
                      }`}
                    >
                      {s.key}
                    </span>
                    <div>
                      {s.name}
                      <br />
                      <small className="text-muted">{s.note}</small>
                    </div>
                    <small className="text-muted">{s.time}</small>
                  </li>
                ))}
              </ul>
              <div className="mt-3.5 flex flex-wrap justify-between gap-2 border-t border-line pt-3.5 text-[13px] text-muted">
                <span>Driver: K. Perera</span>
                <span>Last GPS update: 1 min ago</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {active && (
        <main ref={panelRef} className={`${wrap} scroll-mt-4 pb-4`}>
          <div className="flex justify-end pt-6">
            <button type="button" onClick={() => setActive(null)} className="cursor-pointer text-sm text-muted hover:text-ink">
              Close ✕
            </button>
          </div>
        {active === "features" && (
        <section className="pt-6">
          <h2 className={`${h2} max-w-[20em]`}>One place to run transport between stores</h2>
          <p className="mt-3 max-w-[36em] text-muted">
            No more vehicles queuing at the same loading area or leaving half empty.
          </p>
          <div className="mt-10 grid gap-x-10 min-[560px]:grid-cols-2 min-[900px]:grid-cols-3">
            {features.map((f) => (
              <div key={f.title} className="border-t-2 border-featline pt-[18px] pb-[34px]">
                <h3 className="text-lg font-semibold">{f.title}</h3>
                <p className="mt-1.5 text-[15px] text-muted">{f.text}</p>
              </div>
            ))}
          </div>
        </section>
        )}

        {active === "how" && (
        <section className="pt-6">
          <h2 className={`${h2} max-w-[20em]`}>From request to handover in five steps</h2>
          <ol className="mt-10 grid gap-5 min-[560px]:grid-cols-2 min-[900px]:grid-cols-5">
            {steps.map((s, i) => (
              <li key={s.title} className="rounded-xl bg-card px-[18px] py-5 shadow-sm">
                <span className="mb-3 grid size-7 place-items-center rounded-full bg-brand text-[13px] font-bold text-navy">
                  {i + 1}
                </span>
                <b className="mb-1 block">{s.title}</b>
                <span className="text-sm text-muted">{s.text}</span>
              </li>
            ))}
          </ol>
        </section>
        )}

        {active === "roles" && (
        <section className="pt-6">
          <h2 className={`${h2} max-w-[20em]`}>Built for everyone on the route</h2>
          <div className="mt-9 grid gap-x-14 min-[900px]:grid-cols-2">
            {roles.map((r) => (
              <div key={r.title} className="border-t border-line py-[18px]">
                <h3 className="text-lg font-semibold">{r.title}</h3>
                <p className="mt-1.5 text-[15px] text-muted">{r.text}</p>
              </div>
            ))}
          </div>
        </section>
        )}
      </main>
      )}

      <section className="mt-16 bg-navy py-16 text-white">
        <div className={`${wrap} flex flex-wrap items-center justify-between gap-6`}>
          <h2 className={`${h2} max-w-[16em]`}>Sign in to manage today&rsquo;s trips.</h2>
          <LoginButton />
        </div>
      </section>

      <footer className="bg-navy pb-7 text-[13px] text-[#8fa5b2]">
        <div className={`${wrap} flex flex-wrap justify-between gap-3 border-t border-navy2 pt-[22px]`}>
          <span>Transportation Management System</span>
          <span>Smart Fleet and Store</span>
        </div>
      </footer>
    </div>
  );
}
