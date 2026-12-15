import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { NAV } from "../data/firm";
import { EMAIL, PHONE, PHONE_DISPLAY, WHATSAPP_URL, WHATSAPP_DISPLAY, INSTAGRAM_URL, GITHUB_URL } from "../lib/site";

const MAIL = `mailto:${EMAIL}?subject=${encodeURIComponent("Project inquiry")}`;

function Wordmark() {
  return (
    <Link to="/" className="wordmark inline-flex min-h-11 items-center" aria-label="IRIE. home">
      IRIE<span className="dot">.</span>
    </Link>
  );
}

export default function Layout({ children }) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const btnRef = useRef(null);
  const menuRef = useRef(null);
  const wasOpen = useRef(false);

  // focus moves into the menu on open and back to the trigger on close
  useEffect(() => {
    if (open) menuRef.current?.querySelector("a")?.focus();
    else if (wasOpen.current) btnRef.current?.focus();
    wasOpen.current = open;
  }, [open]);

  // close the menu and return to the top on route change
  useEffect(() => { wasOpen.current = false; setOpen(false); window.scrollTo(0, 0); }, [pathname]);

  // lock page scroll while the menu is open
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  // Escape closes; widening past the mobile breakpoint closes
  useEffect(() => {
    const k = (e) => e.key === "Escape" && setOpen(false);
    const mq = window.matchMedia("(min-width: 768px)");
    const w = (e) => e.matches && setOpen(false);
    window.addEventListener("keydown", k);
    mq.addEventListener("change", w);
    return () => { window.removeEventListener("keydown", k); mq.removeEventListener("change", w); };
  }, []);

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[300] focus:rounded-md focus:bg-gold focus:px-3 focus:py-2 focus:text-ink">
        Skip to content
      </a>

      <header className="sticky top-0 z-50 border-b border-white/[0.07] bg-[#070708]/80 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
        <div className="wrap grid h-16 grid-cols-[1fr_auto] items-center md:grid-cols-[1fr_auto_1fr]">
          <div><Wordmark /></div>

          <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
            {NAV.slice(1).map((n) => (
              <NavLink key={n.to} to={n.to} className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}>
                {n.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center justify-end gap-2">
            <Link
              to="/contact"
              className="hidden h-9 items-center rounded-md bg-gold px-4 text-[13px] font-medium tracking-[-0.005em] text-[#0b0a08] shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] transition-colors hover:bg-[#e6cd9a] md:inline-flex"
            >
              Start a Project
            </Link>

            <Link
              to="/contact"
              className="relative inline-flex h-8 items-center rounded-md border border-gold/40 px-3 text-[12px] font-medium text-gold transition-colors before:absolute before:-inset-x-1 before:-inset-y-1.5 before:content-[''] hover:border-gold md:hidden"
            >
              Start
            </Link>
            <button
              ref={btnRef}
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="site-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className="menu-btn md:hidden"
            >
              <span className="bars" aria-hidden="true"><i /><i /></span>
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div id="site-menu" ref={menuRef} className="mnav" role="dialog" aria-modal="true" aria-label="Site menu">
          <ul className="mnav-list">
            {NAV.map((n, i) => (
              <li key={n.to}>
                <NavLink
                  to={n.to}
                  end={n.to === "/"}
                  style={{ animationDelay: `${0.04 * i}s` }}
                  className={({ isActive }) => "mnav-link" + (isActive ? " active" : "")}
                >
                  <span className="idx">0{i + 1}</span>{n.label}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="mnav-foot">
            <Link to="/contact" className="btn btn-primary btn-full">Start a Project</Link>
            <div className="mnav-direct">
              <a href={MAIL}>{EMAIL}</a>
              <a href={`tel:${PHONE}`}>{PHONE_DISPLAY}</a>
            </div>
            <div className="mnav-social">
              <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">WhatsApp</a>
              <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">Instagram</a>
              <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">GitHub</a>
            </div>
          </div>
        </div>
      )}

      <main id="main" inert={open}>{children}</main>

      <footer className="foot" inert={open}>
        <div className="wrap">
          <div className="foot-grid">
            <div>
              <Wordmark />
              <p className="foot-tag">
                Independent software engineering firm. Custom applications, automation and digital infrastructure, built by the principals.
              </p>
            </div>
            <div>
              <p className="foot-h">Navigate</p>
              <ul className="foot-list">
                {NAV.slice(1).map((n) => <li key={n.to}><Link to={n.to}>{n.label}</Link></li>)}
              </ul>
            </div>
            <div>
              <p className="foot-h">Direct</p>
              <ul className="foot-list">
                <li><a href={MAIL}>{EMAIL}</a></li>
                <li><a href={`tel:${PHONE}`}>{PHONE_DISPLAY}</a></li>
                <li><a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">WhatsApp {WHATSAPP_DISPLAY}</a></li>
              </ul>
            </div>
            <div>
              <p className="foot-h">Elsewhere</p>
              <ul className="foot-list">
                <li><a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">Instagram</a></li>
                <li><a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">GitHub</a></li>
              </ul>
            </div>
          </div>
          <div className="foot-base">
            <span>Kingston · Global delivery</span>
            <span>&copy; {new Date().getFullYear()} IRIE. Software Engineering</span>
          </div>
        </div>
      </footer>
    </>
  );
}
