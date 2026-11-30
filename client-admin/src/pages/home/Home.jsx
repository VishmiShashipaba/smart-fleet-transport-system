
import { Link } from "react-router-dom";
import "./home.css";

const LOGIN_URL = "/login";

const features = [
  {
    icon: "📋",
    title: "Booking Management",
    text: "Create, approve and manage store transport requests with complete visibility.",
  },
  {
    icon: "🗺️",
    title: "Multi-stop Trips",
    text: "Combine multiple store bookings into one optimized transportation journey.",
  },
  {
    icon: "🚚",
    title: "Vehicle Allocation",
    text: "Assign the right vehicle based on capacity, availability and trip schedules.",
  },
  {
    icon: "📅",
    title: "Store Time Slots",
    text: "Coordinate loading and unloading schedules while avoiding unnecessary delays.",
  },
  {
    icon: "📍",
    title: "Live Tracking",
    text: "Monitor vehicle locations, routes and trip progress through a live map.",
  },
  {
    icon: "📊",
    title: "Reports & Analytics",
    text: "View transportation activity, vehicle utilization and operational performance.",
  },
];

const steps = [
  {
    number: "01",
    icon: "📝",
    title: "Create Booking",
    text: "Stores submit transportation requests with required items and quantities.",
  },
  {
    number: "02",
    icon: "🚛",
    title: "Allocate Vehicle",
    text: "Administrators approve bookings and assign suitable vehicles and drivers.",
  },
  {
    number: "03",
    icon: "📅",
    title: "Plan the Trip",
    text: "Organize routes and reserve loading and unloading time slots.",
  },
  {
    number: "04",
    icon: "📍",
    title: "Track Journey",
    text: "Monitor vehicle movements and receive updates throughout the journey.",
  },
  {
    number: "05",
    icon: "✓",
    title: "Complete Delivery",
    text: "Stores confirm the handover and receipt of transported items.",
  },
];

const roles = [
  {
    icon: "🛡️",
    title: "System Administrators",
    text: "Manage users, stores, vehicles, bookings, trips and operational reports.",
  },
  {
    icon: "🏬",
    title: "Store Managers",
    text: "Manage store bookings, coordinate schedules and monitor deliveries.",
  },
  {
    icon: "👥",
    title: "Store Employees",
    text: "Submit booking requests and confirm item handovers and receipts.",
  },
  {
    icon: "🚚",
    title: "Drivers",
    text: "View assigned trips, follow routes and update delivery statuses.",
  },
];

function LoginButton({ className = "" }) {
  return (
    <Link to={LOGIN_URL} className={`sf-btn sf-btn-primary ${className}`}>
      Log in <span>→</span>
    </Link>
  );
}

export default function Home() {
  return (
    <div className="sf">
      {/* NAVBAR */}
      <header className="sf-header">
        <div className="sf-wrap sf-navbar">
          <Link to="/" className="sf-brand">
            <span className="sf-logo">SF</span>
            <span>
              <strong>Smart Fleet</strong>
              <small>TRANSPORT MANAGEMENT</small>
            </span>
          </Link>

          <nav className="sf-nav">
            <a href="#features">Features</a>
            <a href="#how-it-works">How it works</a>
            <a href="#roles">Who uses it</a>
            <LoginButton className="sf-nav-login" />
          </nav>
        </div>
      </header>

      {/* HERO */}
      <section className="sf-hero">
        <div className="sf-wrap sf-hero-grid">
          <div className="sf-hero-content">
            <div className="sf-eyebrow">
              <span className="sf-live-dot"></span>
              SMART TRANSPORTATION MANAGEMENT
            </div>

            <h1>
              Smarter journeys.
              <br />
              <span>Better connections.</span>
            </h1>

            <p className="sf-lead">
              Manage store bookings, coordinate vehicles and track every
              delivery through one intelligent fleet management platform.
            </p>

            <div className="sf-hero-actions">
              <LoginButton />
              <a href="#how-it-works" className="sf-btn sf-btn-outline">
                Explore platform <span>↓</span>
              </a>
            </div>

            <div className="sf-hero-note">
              <span>✓</span> One platform for stores, vehicles and deliveries
            </div>
          </div>

          {/* TRIP PREVIEW */}
          <div className="sf-preview">
            <div className="sf-preview-top">
              <div>
                <span className="sf-preview-label">TRANSPORT OVERVIEW</span>
                <h3>Trip overview</h3>
              </div>
              <span className="sf-status">
                <span></span> In progress
              </span>
            </div>

            <div className="sf-trip-info">
              <div>
                <small>TRIP ID</small>
                <strong>T-0409</strong>
              </div>
              <div>
                <small>VEHICLE</small>
                <strong>WP-4521</strong>
              </div>
              <div>
                <small>DRIVER</small>
                <strong>K. Perera</strong>
              </div>
            </div>

            <div className="sf-route-heading">
              <strong>Journey stops</strong>
              <span>3 Locations</span>
            </div>

            <div className="sf-route">
              <div className="sf-route-line"></div>

              <div className="sf-stop">
                <span className="sf-stop-marker completed">✓</span>
                <div className="sf-stop-details">
                  <strong>Colombo Central</strong>
                  <small>Loading completed</small>
                </div>
                <span className="sf-stop-time">08:15</span>
              </div>

              <div className="sf-stop active-stop">
                <span className="sf-stop-marker current">2</span>
                <div className="sf-stop-details">
                  <strong>Kandy Store</strong>
                  <small>Current destination</small>
                </div>
                <span className="sf-stop-time">09:40</span>
              </div>

              <div className="sf-stop">
                <span className="sf-stop-marker">3</span>
                <div className="sf-stop-details">
                  <strong>Kurunegala Store</strong>
                  <small>Upcoming delivery</small>
                </div>
                <span className="sf-stop-time">10:30</span>
              </div>
            </div>

            <div className="sf-preview-footer">
              <div className="sf-driver-avatar">KP</div>
              <div className="sf-driver-info">
                <strong>Driver K. Perera</strong>
                <small>Sample trip information</small>
              </div>
              <span className="sf-truck-icon">🚚</span>
            </div>
          </div>
        </div>

        <div className="sf-hero-decoration"></div>
      </section>

      {/* INTRO STRIP */}
      <section className="sf-intro-strip">
        <div className="sf-wrap sf-intro-content">
          <div>
            <strong>One connected platform</strong>
            <span>For smarter transportation operations</span>
          </div>
          <div className="sf-intro-points">
            <span>✓ Booking control</span>
            <span>✓ Fleet visibility</span>
            <span>✓ Delivery coordination</span>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <main className="sf-wrap">
        <section className="sf-section" id="features">
          <div className="sf-section-heading">
            <span className="sf-section-tag">PLATFORM FEATURES</span>
            <h2>
              Everything you need.
              <br />
              <span>All in one place.</span>
            </h2>
            <p>
              Simplify transportation operations with tools designed to
              connect stores, vehicles, drivers and administrators.
            </p>
          </div>

          <div className="sf-features">
            {features.map((feature, index) => (
              <article className="sf-feature-card" key={feature.title}>
                <div className="sf-feature-top">
                  <span className="sf-feature-icon">{feature.icon}</span>
                  <span className="sf-feature-number">
                    0{index + 1}
                  </span>
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
                <span className="sf-feature-arrow">↗</span>
              </article>
            ))}
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="sf-section sf-process-section" id="how-it-works">
          <div className="sf-section-heading">
            <span className="sf-section-tag">HOW IT WORKS</span>
            <h2>
              From booking
              <br />
              <span>to delivery.</span>
            </h2>
            <p>
              A simple and organized workflow that keeps every transportation
              activity connected.
            </p>
          </div>

          <div className="sf-steps">
            {steps.map((step) => (
              <div className="sf-step" key={step.number}>
                <div className="sf-step-number">{step.number}</div>
                <div className="sf-step-icon">{step.icon}</div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ROLES */}
        <section className="sf-section" id="roles">
          <div className="sf-section-heading">
            <span className="sf-section-tag">WHO USES THE PLATFORM</span>
            <h2>
              Designed for every
              <br />
              <span>part of the journey.</span>
            </h2>
            <p>
              Each user has a clear role in keeping transportation operations
              organized and efficient.
            </p>
          </div>

          <div className="sf-roles">
            {roles.map((role) => (
              <article className="sf-role-card" key={role.title}>
                <span className="sf-role-icon">{role.icon}</span>
                <div>
                  <h3>{role.title}</h3>
                  <p>{role.text}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      {/* CTA */}
      <section className="sf-cta-section">
        <div className="sf-wrap sf-cta-content">
          <div>
            <span className="sf-section-tag">GET STARTED</span>
            <h2>
              Ready to make every
              <br />
              journey smarter?
            </h2>
            <p>
              Access your Smart Fleet and Store management platform.
            </p>
          </div>
          <LoginButton className="sf-cta-login" />
        </div>
      </section>

      {/* FOOTER */}
      <footer className="sf-footer">
        <div className="sf-wrap sf-footer-content">
          <Link to="/" className="sf-brand sf-footer-brand">
            <span className="sf-logo">SF</span>
            <span>
              <strong>Smart Fleet</strong>
              <small>TRANSPORT MANAGEMENT</small>
            </span>
          </Link>

          <p>Connecting stores, vehicles and deliveries.</p>

          <span className="sf-copyright">
            © {new Date().getFullYear()} Smart Fleet and Store. All rights reserved.
          </span>
        </div>
      </footer>
    </div>
  );
}
