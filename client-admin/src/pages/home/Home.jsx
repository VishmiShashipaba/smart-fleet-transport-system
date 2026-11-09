import { Link } from "react-router-dom";
import "./home.css";

const LOGIN_URL = "/login";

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

function LoginButton({ className = "" }) {
  return (
    <Link className={`sf-btn sf-btn-orange ${className}`} to={LOGIN_URL}>
      Log in
    </Link>
  );
}

export default function Home() {
  return (
    <div className="sf">
      <header className="sf-hero">
        <div className="sf-wrap">
          <div className="sf-bar">
            <span className="sf-brand">
              <span className="sf-logo">SF</span>
              Smart Fleet and Store
            </span>
            <nav className="sf-links" aria-label="Main">
              <span>Features</span>
              <span>How it works</span>
              <span>Who uses it</span>
              <LoginButton className="sf-btn-sm" />
            </nav>
          </div>

          <div className="sf-hero-grid">
            <div>
              <h1>Every store, vehicle and trip in sync.</h1>
              <p className="sf-lead">
                Book transport between your three stores, group bookings into multi-stop trips and
                follow every vehicle on the map.
              </p>
              <div className="sf-cta">
                <LoginButton />
                <span className="sf-btn sf-btn-ghost">See how it works</span>
              </div>
            </div>

            <div className="sf-trip" aria-label="Example trip">
              <div className="sf-trip-h">
                <b>Trip T-0409 · WP-4521</b>
                <span className="sf-pill">On the way</span>
              </div>
              <ul className="sf-stops">
                {stops.map((s) => (
                  <li key={s.key}>
                    <span className={`sf-n ${s.active ? "on" : ""}`}>{s.key}</span>
                    <div>
                      {s.name}
                      <br />
                      <small>{s.note}</small>
                    </div>
                    <small>{s.time}</small>
                  </li>
                ))}
              </ul>
              <div className="sf-trip-f">
                <span>Driver: K. Perera</span>
                <span>Last GPS update: 1 min ago</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="sf-wrap">
        <section className="sf-section">
          <h2>One place to run transport between stores</h2>
          <p className="sf-intro">No more vehicles queuing at the same loading area or leaving half empty.</p>
          <div className="sf-feat">
            {features.map((f) => (
              <div key={f.title}>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="sf-section">
          <h2>From request to handover in five steps</h2>
          <ol className="sf-steps">
            {steps.map((s) => (
              <li key={s.title}>
                <b>{s.title}</b>
                <span>{s.text}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="sf-section">
          <h2>Built for everyone on the route</h2>
          <div className="sf-roles">
            {roles.map((r) => (
              <div key={r.title}>
                <h3>{r.title}</h3>
                <p>{r.text}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <section className="sf-band">
        <div className="sf-wrap">
          <h2>Sign in to manage today&rsquo;s trips.</h2>
          <LoginButton />
        </div>
      </section>

      <footer className="sf-footer">
        <div className="sf-wrap">
          <span>Transportation Management System</span>
          <span>Smart Fleet and Store</span>
        </div>
      </footer>
    </div>
  );
}
