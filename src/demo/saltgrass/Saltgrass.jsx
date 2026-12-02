import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Seo from "../../components/Seo";
import { PHOTOS, NAV, ROOM_GROUPS, OCHI, PERKS, MENU, REVIEWS, STEPS, HOSTS } from "./data";
import "./saltgrass.css";

const FONTS =
  "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..600;1,9..144,300..500&family=Manrope:wght@400;500;600;700&display=swap";

const ALL_ROOMS = ROOM_GROUPS.flatMap((g) => g.rooms);

/* ---------- small pieces ---------- */

function Plate({ id, className = "", caption = true }) {
  const p = PHOTOS[id];
  if (p.src) {
    return (
      <figure className={`sg-plate ${className}`}>
        <img src={p.src} alt={p.alt} loading="lazy" decoding="async" />
      </figure>
    );
  }
  return (
    <figure className={`sg-plate sg-scene-${p.scene} ${className}`} role="img" aria-label={p.alt}>
      <span className="sg-sky" aria-hidden="true" />
      <span className="sg-sun" aria-hidden="true" />
      <span className="sg-ground" aria-hidden="true" />
      {caption && <figcaption className="sg-plate-cap">Photo · {p.alt}</figcaption>}
    </figure>
  );
}

function Icon({ name }) {
  const common = { width: 28, height: 28, viewBox: "0 0 28 28", fill: "none", stroke: "currentColor", strokeWidth: 1.4, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };
  switch (name) {
    case "car":
      return (<svg {...common}><path d="M4 17h20v4H4zM6 17l2.5-6h11L22 17" /><circle cx="9" cy="21" r="1.6" /><circle cx="19" cy="21" r="1.6" /></svg>);
    case "sun":
      return (<svg {...common}><circle cx="14" cy="15" r="4.5" /><path d="M14 5v3M5 15h3M20 15h3M7.6 8.6l2 2M20.4 8.6l-2 2M3 22h22" /></svg>);
    case "wave":
      return (<svg {...common}><path d="M3 12c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M3 18c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2" /></svg>);
    default:
      return (<svg {...common}><path d="M5 20.5 6.3 17A8.5 8.5 0 1 1 9.5 20z" /><path d="M10 12.5h8M10 15.5h5" /></svg>);
  }
}

const money = (n) => `US$${n.toLocaleString("en-US")}`;

function todayPlus(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

/* ---------- page ---------- */

export default function Saltgrass() {
  const root = useRef(null);
  const slider = useRef(null);
  const [menu, setMenu] = useState(false);
  const [tab, setTab] = useState(ROOM_GROUPS[0].key);
  const [rev, setRev] = useState(0);
  const [form, setForm] = useState({ arrive: todayPlus(21), nights: 4, guests: 2, room: ALL_ROOMS[0].name });
  const [sent, setSent] = useState(null);
  const dialog = useRef(null);

  // own fonts, own page chrome: undo the Irie boot screen and dark body
  useEffect(() => {
    document.getElementById("boot")?.remove();
    document.documentElement.style.overflow = "";
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = FONTS;
    document.head.appendChild(link);
    const prevBg = document.body.style.background;
    document.body.style.background = "#F4EEE4";
    return () => {
      link.remove();
      document.body.style.background = prevBg;
    };
  }, []);

  // scroll reveals
  useEffect(() => {
    const els = root.current.querySelectorAll("[data-rv]");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      els.forEach((e) => e.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), io.unobserve(e.target))),
      { rootMargin: "0px 0px -8% 0px" }
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);

  // menu: lock scroll, Escape closes
  useEffect(() => {
    document.body.style.overflow = menu ? "hidden" : "";
    const k = (e) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", k);
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [menu]);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (sent && !d.open) d.showModal();
    if (!sent && d.open) d.close();
  }, [sent]);

  const go = (id) => (e) => {
    e.preventDefault();
    setMenu(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const slide = (dir) => {
    const el = slider.current;
    const card = el.querySelector(".sg-ochi-card");
    el.scrollBy({ left: dir * (card ? card.offsetWidth + 20 : 320), behavior: "smooth" });
  };

  const pickRoom = (name) => {
    setForm((f) => ({ ...f, room: name }));
    document.getElementById("book")?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const room = ALL_ROOMS.find((r) => r.name === form.room) ?? ALL_ROOMS[0];
  const total = room.from * Number(form.nights);
  const group = ROOM_GROUPS.find((g) => g.key === tab);

  const submit = (e) => {
    e.preventDefault();
    const nice = new Date(form.arrive + "T12:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
    setSent({ ...form, nice, total });
  };

  return (
    <div className="sg" ref={root}>
      <Seo
        title="Saltgrass House, Ocho Rios - Concept Hotel Site | Irie Web Studios"
        description="A concept build for a twelve-room boutique hotel on the sea wall in Ocho Rios, Jamaica. Designed and built by Irie Web Studios."
        path="/demo/saltgrass"
        noindex
      />

      {/* concept ribbon */}
      <div className="sg-ribbon">
        <p>
          <span className="sg-dot" aria-hidden="true" />
          Concept build. Saltgrass House is not a real hotel.
        </p>
        <Link to="/work">Made by Irie Web Studios →</Link>
      </div>

      {/* header */}
      <header className="sg-head">
        <a href="#top" onClick={go("top")} className="sg-mark" aria-label="Saltgrass House, back to top">
          Saltgrass<span>House · Ocho Rios</span>
        </a>
        <nav className="sg-nav" aria-label="Sections">
          {NAV.map((n) => (
            <a key={n.id} href={`#${n.id}`} onClick={go(n.id)}>{n.label}</a>
          ))}
        </nav>
        <a href="#book" onClick={go("book")} className="sg-btn sg-btn-sm sg-head-cta">Check rates</a>
        <button className="sg-burger" onClick={() => setMenu(!menu)} aria-expanded={menu} aria-controls="sg-menu">
          {menu ? "Close" : "Menu"}
        </button>
      </header>

      {menu && (
        <div id="sg-menu" className="sg-menu" role="dialog" aria-label="Menu">
          {NAV.map((n, i) => (
            <a key={n.id} href={`#${n.id}`} onClick={go(n.id)} style={{ animationDelay: `${i * 0.05}s` }}>
              <small>0{i + 1}</small>{n.label}
            </a>
          ))}
          <a href="#book" onClick={go("book")} className="sg-btn">Check rates</a>
        </div>
      )}

      <main id="top">
        {/* hero */}
        <section className="sg-hero">
          <Plate id="hero" className="sg-hero-plate" caption={false} />
          <div className="sg-hero-shade" aria-hidden="true" />
          <div className="sg-hero-copy">
            <p className="sg-eyebrow sg-light">Twelve rooms · St Ann, Jamaica</p>
            <h1>
              A small house<br />on the <em>sea wall</em>,<br />eight minutes from the falls.
            </h1>
          </div>

          <form id="book" className="sg-book" onSubmit={submit} aria-label="Check rates">
            <label className="sg-book-arrive">
              <span>Arrive</span>
              <input type="date" required min={todayPlus(1)} value={form.arrive}
                onChange={(e) => setForm({ ...form, arrive: e.target.value })} />
            </label>
            <label>
              <span>Nights</span>
              <select value={form.nights} onChange={(e) => setForm({ ...form, nights: e.target.value })}>
                {Array.from({ length: 14 }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
            <label>
              <span>Guests</span>
              <select value={form.guests} onChange={(e) => setForm({ ...form, guests: e.target.value })}>
                {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
            <label className="sg-book-room">
              <span>Room</span>
              <select value={form.room} onChange={(e) => setForm({ ...form, room: e.target.value })}>
                {ALL_ROOMS.map((r) => <option key={r.name} value={r.name}>{r.name}, from {money(r.from)}</option>)}
              </select>
            </label>
            <div className="sg-book-go">
              <p><span>{form.nights} nights from</span><strong>{money(total)}</strong></p>
              <button type="submit" className="sg-btn">Check rates</button>
            </div>
          </form>
        </section>

        {/* intro */}
        <section className="sg-sec sg-intro">
          <div className="sg-wrap sg-intro-grid">
            <div data-rv>
              <p className="sg-eyebrow">The house</p>
              <h2 className="sg-h2">Built in 1962 as a family house. Since then it has grown by eight rooms and one very long breakfast table.</h2>
            </div>
            <div className="sg-intro-side" data-rv>
              <p className="sg-lede">
                Saltgrass sits right on the water on the east side of Ocho Rios. Town is close enough to walk to for dinner. It's far enough away that at night all you hear is the reef.
              </p>
              <dl className="sg-facts">
                <div><dt>12</dt><dd>Rooms & suites</dd></div>
                <div><dt>40 m</dt><dd>To the reef</dd></div>
                <div><dt>90 min</dt><dd>From MBJ airport</dd></div>
              </dl>
            </div>
          </div>
        </section>

        {/* rooms */}
        <section id="rooms" className="sg-sec sg-rooms">
          <div className="sg-wrap">
            <div className="sg-sec-head" data-rv>
              <div>
                <p className="sg-eyebrow">Rooms & suites</p>
                <h2 className="sg-h2">Pick your side of the house.</h2>
              </div>
              <div className="sg-tabs" role="tablist" aria-label="Room types">
                {ROOM_GROUPS.map((g) => (
                  <button key={g.key} role="tab" id={`tab-${g.key}`} aria-selected={tab === g.key}
                    aria-controls="sg-room-panel" onClick={() => setTab(g.key)}>
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            <div id="sg-room-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="sg-room-grid" key={tab}>
              {group.rooms.map((r) => (
                <article key={r.name} className="sg-room">
                  <Plate id={r.photo} className="sg-room-plate" />
                  <div className="sg-room-body">
                    <div className="sg-room-top">
                      <h3>{r.name}</h3>
                      <p className="sg-rate"><span>from</span>{money(r.from)}<span>/night</span></p>
                    </div>
                    <p className="sg-room-meta">Sleeps {r.sleeps} · {r.size}</p>
                    <p className="sg-room-note">{r.note}</p>
                    <button className="sg-link" onClick={() => pickRoom(r.name)}>Check dates for this room →</button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* around ochi */}
        <section id="ochi" className="sg-sec sg-ochi">
          <div className="sg-wrap">
            <div className="sg-sec-head" data-rv>
              <div>
                <p className="sg-eyebrow sg-light">Around Ochi</p>
                <h2 className="sg-h2">The best of St Ann, all within twenty minutes.</h2>
              </div>
              <div className="sg-arrows">
                <button onClick={() => slide(-1)} aria-label="Previous">←</button>
                <button onClick={() => slide(1)} aria-label="Next">→</button>
              </div>
            </div>
          </div>
          <ol className="sg-ochi-track" ref={slider} tabIndex={0} aria-label="Places near the hotel">
            {OCHI.map((o, i) => (
              <li key={o.name} className="sg-ochi-card">
                <div className="sg-ochi-top">
                  <span className="sg-ochi-n">{String(i + 1).padStart(2, "0")}</span>
                  <span className="sg-ochi-kind">{o.kind}</span>
                </div>
                <h3>{o.name}</h3>
                <p>{o.line}</p>
                <p className="sg-ochi-time"><strong>{o.time}</strong> by car</p>
              </li>
            ))}
          </ol>
        </section>

        {/* perks */}
        <section className="sg-sec sg-perks">
          <div className="sg-wrap">
            <div className="sg-sec-head" data-rv>
              <div>
                <p className="sg-eyebrow">Included</p>
                <h2 className="sg-h2">Every booking comes with these.</h2>
              </div>
            </div>
            <ul className="sg-perk-grid">
              {PERKS.map((p) => (
                <li key={p.t} data-rv>
                  <span className="sg-perk-i"><Icon name={p.icon} /></span>
                  <h3>{p.t}</h3>
                  <p>{p.d}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* dining */}
        <section id="dining" className="sg-sec sg-dining">
          <div className="sg-wrap sg-dining-grid">
            <Plate id="dining" className="sg-dining-plate" />
            <div data-rv>
              <p className="sg-eyebrow">The Sea Wall Kitchen</p>
              <h2 className="sg-h2">Dinner at eight. Whatever came in on the boats that morning.</h2>
              <p className="sg-lede">
                Delroy cooks a short menu, and it changes with the catch. Guests eat first, and the six tables left over go to whoever messages soonest.
              </p>
              <ul className="sg-menu-list">
                {MENU.map(([dish, side]) => (
                  <li key={dish}><span>{dish}</span><em>{side}</em></li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* reviews */}
        <section className="sg-sec sg-reviews" aria-roledescription="carousel" aria-label="Guest reviews">
          <div className="sg-wrap">
            <p className="sg-eyebrow">Guests say <span className="sg-note">(sample reviews)</span></p>
            <figure className="sg-quote" key={rev} aria-live="polite">
              <blockquote>“{REVIEWS[rev].q}”</blockquote>
              <figcaption>{REVIEWS[rev].who} · {REVIEWS[rev].from}</figcaption>
            </figure>
            <div className="sg-quote-nav">
              <button onClick={() => setRev((rev - 1 + REVIEWS.length) % REVIEWS.length)} aria-label="Previous review">←</button>
              <div className="sg-dots">
                {REVIEWS.map((r, i) => (
                  <button key={r.who} onClick={() => setRev(i)} aria-label={`Review ${i + 1}`} aria-current={i === rev} />
                ))}
              </div>
              <button onClick={() => setRev((rev + 1) % REVIEWS.length)} aria-label="Next review">→</button>
            </div>
          </div>
        </section>

        {/* how to book */}
        <section id="stay" className="sg-sec sg-steps">
          <div className="sg-wrap">
            <div className="sg-sec-head" data-rv>
              <div>
                <p className="sg-eyebrow">How to book</p>
                <h2 className="sg-h2">Three steps. No booking engine.</h2>
              </div>
            </div>
            <ol className="sg-step-grid">
              {STEPS.map(([t, d], i) => (
                <li key={t} data-rv>
                  <span className="sg-step-n">{i + 1}</span>
                  <h3>{t}</h3>
                  <p>{d}</p>
                </li>
              ))}
            </ol>

            <div className="sg-hosts" data-rv>
              <p className="sg-eyebrow">Who answers</p>
              <ul>
                {HOSTS.map((h) => (
                  <li key={h.n}><span className="sg-mono" aria-hidden="true">{h.i}</span><strong>{h.n}</strong><em>{h.r}</em></li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* closing */}
        <section className="sg-close">
          <Plate id="intro" className="sg-close-plate" caption={false} />
          <div className="sg-close-copy" data-rv>
            <h2>Come for the falls. <em>Stay for the sea wall.</em></h2>
            <a href="#book" onClick={go("book")} className="sg-btn sg-btn-light">Check rates</a>
          </div>
        </section>
      </main>

      <footer className="sg-foot">
        <div className="sg-wrap sg-foot-grid">
          <div>
            <p className="sg-mark sg-mark-foot">Saltgrass<span>House · Ocho Rios</span></p>
            <p className="sg-foot-small">Ocho Rios, St Ann, Jamaica</p>
          </div>
          <ul>
            {NAV.map((n) => <li key={n.id}><a href={`#${n.id}`} onClick={go(n.id)}>{n.label}</a></li>)}
          </ul>
          <div className="sg-foot-irie">
            <p>This is a concept site. Saltgrass House, its rooms, prices, staff and reviews are all made up to show what a hotel site can do.</p>
            <Link to="/contact" className="sg-link sg-link-light">Want one for your property? Talk to Irie →</Link>
          </div>
        </div>
      </footer>

      {/* request summary */}
      <dialog ref={dialog} className="sg-dialog" onClose={() => setSent(null)} aria-labelledby="sg-dlg-t">
        {sent && (
          <div>
            <p className="sg-eyebrow">Request ready</p>
            <h2 id="sg-dlg-t">{sent.room}</h2>
            <dl className="sg-dlg-list">
              <div><dt>Arrive</dt><dd>{sent.nice}</dd></div>
              <div><dt>Nights</dt><dd>{sent.nights}</dd></div>
              <div><dt>Guests</dt><dd>{sent.guests}</dd></div>
              <div><dt>From</dt><dd>{money(sent.total)}</dd></div>
            </dl>
            <p className="sg-dlg-note">
              On a live site, this would arrive in the hotel's WhatsApp as a filled-in message, ready to confirm. Because this is a concept build, nothing has been sent.
            </p>
            <div className="sg-dlg-actions">
              <Link to="/contact" className="sg-btn">Get this for your hotel</Link>
              <button className="sg-link" onClick={() => setSent(null)}>Back to the demo</button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
