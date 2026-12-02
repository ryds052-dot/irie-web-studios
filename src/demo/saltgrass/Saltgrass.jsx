import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Seo from "../../components/Seo";
import { CURRENCIES, GROUPS, HOSTS, MENU, NAV, OCHI, PERKS, REVIEWS, ROOM_TYPES, STEPS, TYPE, UNITS, addDays, houseFull, money, niceDate, setCurrency, stayTotal, todayIso, unitFree } from "./data";
import { CountUp, Icon, Modal, Plate, RoomShow } from "./parts";
import Calendar from "./Calendar";
import PropertyPlan from "./PropertyPlan";
import RoomDrawer from "./RoomDrawer";
import OchiMap from "./OchiMap";
import "./saltgrass.css";

const FONTS =
  "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..600;1,9..144,300..500&family=Manrope:wght@400;500;600;700&display=swap";

// first arrival about three weeks out where the default stay is easy to book:
// the first room type has a free room and most of the house is open
function defaultArrive() {
  let d = addDays(todayIso(), 21);
  for (let i = 0; i < 60; i++, d = addDays(d, 1)) {
    if (houseFull(d)) continue;
    const open = UNITS.filter((u) => unitFree(u.id, d, 4));
    if (open.length >= 6 && open.some((u) => u.type === ROOM_TYPES[0].key)) return d;
  }
  return addDays(todayIso(), 21);
}

const CUR_KEY = "saltgrass-currency";
const savedCurrency = () => {
  try { return localStorage.getItem(CUR_KEY) || "USD"; } catch { return "USD"; }
};

const scrollTo = (id, block = "start") => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block });

export default function Saltgrass() {
  const root = useRef(null);
  const slider = useRef(null);
  const heroBook = useRef(null);
  const [menu, setMenu] = useState(false);
  const [tab, setTab] = useState(GROUPS[0].key);
  const [rev, setRev] = useState(0);
  const [place, setPlace] = useState(0);
  const [cal, setCal] = useState(false);
  const [drawer, setDrawer] = useState(null);
  const [form, setForm] = useState(() => ({ arrive: defaultArrive(), nights: 4, guests: 2, type: ROOM_TYPES[0].key, unit: null }));
  const [sent, setSent] = useState(null);
  const [showBar, setShowBar] = useState(false);
  const [cur, setCur] = useState(savedCurrency);
  const [active, setActive] = useState(null);

  // every price on the page reads the chosen currency while rendering
  setCurrency(cur);
  const pickCurrency = (code) => {
    setCur(code);
    try { localStorage.setItem(CUR_KEY, code); } catch { /* private mode */ }
  };

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  // own fonts, own page chrome: drop the Irie boot screen and dark body
  useEffect(() => {
    document.getElementById("boot")?.remove();
    document.documentElement.style.overflow = "";
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = FONTS;
    document.head.appendChild(link);
    const prevBg = document.body.style.background;
    document.body.style.background = "#F4EEE4";
    return () => { link.remove(); document.body.style.background = prevBg; };
  }, []);

  // scroll reveals
  useEffect(() => {
    const els = root.current.querySelectorAll("[data-rv], [data-clip]");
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

  // header link for the section in view
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    NAV.forEach((n) => { const el = document.getElementById(n.id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);

  // mobile booking bar appears once the hero booking form scrolls away
  useEffect(() => {
    const el = heroBook.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => setShowBar(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // menu: lock scroll, Escape closes
  useEffect(() => {
    document.body.style.overflow = menu ? "hidden" : "";
    const k = (e) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", k);
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [menu]);

  // a chosen room that becomes booked or too small for new dates is let go
  useEffect(() => {
    if (!form.unit) return;
    const t = TYPE[UNITS.find((u) => u.id === form.unit).type];
    if (!unitFree(form.unit, form.arrive, form.nights) || t.sleeps < Number(form.guests)) setForm((f) => ({ ...f, unit: null }));
  }, [form.unit, form.arrive, form.nights, form.guests]);

  const go = (id) => (e) => { e.preventDefault(); setMenu(false); scrollTo(id); };
  const toBooking = () => { scrollTo("book", "center"); };

  const closeCal = useCallback(() => setCal(false), []);

  const slideTo = (i) => {
    setPlace(i);
    const el = slider.current;
    const card = el?.children[i];
    if (card) el.scrollTo({ left: card.offsetLeft - parseFloat(getComputedStyle(el).paddingLeft), behavior: "smooth" });
  };
  const slide = (dir) => slideTo((place + dir + OCHI.length) % OCHI.length);

  const chooseUnit = (id) => {
    if (!id) return set({ unit: null });
    set({ unit: id, type: UNITS.find((u) => u.id === id).type });
  };

  const room = TYPE[form.type];
  const total = stayTotal(room.from, form.arrive, form.nights);
  const freeOfType = UNITS.filter((u) => u.type === form.type && unitFree(u.id, form.arrive, form.nights));
  const soldOut = freeOfType.length === 0;
  const tooSmall = room.sleeps < Number(form.guests);
  const roomsInTab = ROOM_TYPES.filter((t) => t.group === tab);

  const request = (f) => {
    const t = TYPE[f.type];
    const unit = f.unit ?? UNITS.find((u) => u.type === f.type && unitFree(u.id, f.arrive, f.nights))?.id;
    setCal(false);
    setSent({
      ...f, unit, name: t.name,
      nice: niceDate(f.arrive), out: niceDate(addDays(f.arrive, Number(f.nights))),
      total: stayTotal(t.from, f.arrive, f.nights),
    });
  };
  const submit = (e) => { e.preventDefault(); request(form); };
  const bookUnit = (id) => {
    const f = { ...form, unit: id, type: UNITS.find((u) => u.id === id).type };
    setForm(f);
    setDrawer(null);
    request(f);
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
        <p><span className="sg-dot" aria-hidden="true" />Concept build. Saltgrass House is not a real hotel.</p>
        <Link to="/work">Made by Irie Web Studios →</Link>
      </div>

      <div className="sg-progress" aria-hidden="true" />

      {/* header */}
      <header className="sg-head">
        <a href="#top" onClick={go("top")} className="sg-mark" aria-label="Saltgrass House, back to top">
          Saltgrass<span>House · Ocho Rios</span>
        </a>
        <nav className="sg-nav" aria-label="Sections">
          {NAV.map((n) => <a key={n.id} href={`#${n.id}`} onClick={go(n.id)} aria-current={active === n.id ? "location" : undefined}>{n.label}</a>)}
        </nav>
        <label className="sg-cur">
          <span className="sg-sr">Currency</span>
          <select value={cur} onChange={(e) => pickCurrency(e.target.value)}>
            {CURRENCIES.map((c) => <option key={c.code} value={c.code}>{c.code}</option>)}
          </select>
        </label>
        <a href="#book" onClick={(e) => { e.preventDefault(); toBooking(); }} className="sg-btn sg-btn-sm sg-head-cta">Check rates</a>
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
          <button onClick={() => { setMenu(false); setTimeout(toBooking, 50); }} className="sg-btn">Check rates</button>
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
              <span className="sg-line"><span>A small house</span></span>
              <span className="sg-line"><span>on the <em>sea wall</em>,</span></span>
              <span className="sg-line"><span>eight minutes from the falls.</span></span>
            </h1>
          </div>

          <div className="sg-book-wrap" ref={heroBook}>
            {cal && (
              <Calendar
                arrive={form.arrive}
                nights={form.nights}
                onPick={(d) => { set({ arrive: d }); setCal(false); }}
                onClose={closeCal}
              />
            )}
            <form id="book" className="sg-book" onSubmit={submit} aria-label="Check rates">
              <div className="sg-book-f sg-book-arrive">
                <span id="sg-arrive-l">Arrive</span>
                <button type="button" data-cal-toggle aria-expanded={cal} aria-labelledby="sg-arrive-l sg-arrive-v" onClick={() => setCal(!cal)}>
                  <span id="sg-arrive-v">{niceDate(form.arrive, { weekday: "short", day: "numeric", month: "short", year: "numeric" })}</span>
                  <Icon name="cal" size={18} />
                </button>
              </div>
              <label className="sg-book-f">
                <span>Nights</span>
                <select value={form.nights} onChange={(e) => set({ nights: Number(e.target.value) })}>
                  {Array.from({ length: 14 }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </label>
              <label className="sg-book-f">
                <span>Guests</span>
                <select value={form.guests} onChange={(e) => set({ guests: Number(e.target.value) })}>
                  {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </label>
              <label className="sg-book-f sg-book-room">
                <span>Room{form.unit ? ` · No. ${form.unit}` : ""}</span>
                <select value={form.type} onChange={(e) => set({ type: e.target.value, unit: null })}>
                  {ROOM_TYPES.map((t) => <option key={t.key} value={t.key}>{t.name}, from {money(t.from)}</option>)}
                </select>
              </label>
              <div className="sg-book-go">
                <p aria-live="polite">
                  <span>{soldOut ? "Fully booked" : tooSmall ? `Sleeps ${room.sleeps} max` : `${form.nights} ${form.nights === 1 ? "night" : "nights"}, total`}</span>
                  <strong className={soldOut || tooSmall ? "is-off" : ""}>{money(total)}</strong>
                </p>
                <button type="submit" className="sg-btn" disabled={soldOut || tooSmall}>Check rates</button>
              </div>
            </form>
            <p className="sg-book-hint">
              {soldOut
                ? <>No {room.name} is free for those nights. <button className="sg-link sg-link-light" onClick={() => scrollTo("plan")}>See what is free on the plan →</button></>
                : <>{freeOfType.length} {room.name}{freeOfType.length === 1 ? " is" : "s are"} free. <button className="sg-link sg-link-light" onClick={() => scrollTo("plan")}>Pick your exact room on the plan →</button></>}
            </p>
          </div>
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
                <div><dt><CountUp to={12} /></dt><dd>Rooms & suites</dd></div>
                <div><dt><CountUp to={40} suffix=" m" /></dt><dd>To the reef</dd></div>
                <div><dt><CountUp to={90} suffix=" min" /></dt><dd>From MBJ airport</dd></div>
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
                {GROUPS.map((g) => (
                  <button key={g.key} role="tab" id={`tab-${g.key}`} aria-selected={tab === g.key} aria-controls="sg-room-panel" onClick={() => setTab(g.key)}>
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            <div id="sg-room-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="sg-room-grid" key={tab}>
              {roomsInTab.map((r) => {
                const free = UNITS.filter((u) => u.type === r.key && unitFree(u.id, form.arrive, form.nights)).length;
                const count = UNITS.filter((u) => u.type === r.key).length;
                return (
                  <article key={r.key} className="sg-room">
                    <div className="sg-room-open" data-clip>
                      <RoomShow gallery={r.gallery} className="sg-room-plate" />
                      <button className="sg-room-peek" onClick={() => setDrawer(r.key)} aria-label={`${r.name}: photos and floor plan`}>Photos + floor plan</button>
                    </div>
                    <div className="sg-room-body">
                      <div className="sg-room-top">
                        <h3>{r.name}</h3>
                        <p className="sg-rate"><span>from</span>{money(r.from)}<span>/night</span></p>
                      </div>
                      <p className="sg-room-meta">Sleeps {r.sleeps} · {r.size} · <span className={free ? "is-free" : "is-booked"}>{free} of {count} free for your dates</span></p>
                      <p className="sg-room-note">{r.note}</p>
                      <div className="sg-room-actions">
                        <button className="sg-link" onClick={() => setDrawer(r.key)}>View room →</button>
                        <button className="sg-link" onClick={() => { set({ type: r.key, unit: null }); toBooking(); }}>Check dates →</button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* property plan */}
        <section id="plan" className="sg-sec sg-plan-sec">
          <div className="sg-wrap">
            <div className="sg-sec-head" data-rv>
              <div>
                <p className="sg-eyebrow">Property plan</p>
                <h2 className="sg-h2">Choose your exact room, not just a category.</h2>
              </div>
              <p className="sg-lede sg-plan-lede">Every room on the plan shows whether it is free for your dates. Switch floors, filter by type, and tap a room to see its price.</p>
            </div>
            <PropertyPlan
              arrive={form.arrive}
              nights={form.nights}
              guests={form.guests}
              selected={form.unit}
              onSelect={chooseUnit}
              onOpenType={setDrawer}
              onBook={bookUnit}
              onChangeDates={() => { toBooking(); setTimeout(() => setCal(true), 450); }}
            />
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
                <button onClick={() => slide(-1)} aria-label="Previous place">←</button>
                <button onClick={() => slide(1)} aria-label="Next place">→</button>
              </div>
            </div>
            <OchiMap active={place} onPick={slideTo} />
          </div>
          <ol className="sg-ochi-track" ref={slider} tabIndex={0} aria-label="Places near the hotel">
            {OCHI.map((o, i) => (
              <li key={o.name} className={"sg-ochi-card" + (i === place ? " is-on" : "")}>
                <button className="sg-ochi-hit" onClick={() => setPlace(i)} aria-pressed={i === place}>
                  <span className="sg-ochi-top">
                    <span>{String(i + 1).padStart(2, "0")}</span>
                    <span>{o.kind}</span>
                  </span>
                  <span className="sg-ochi-name">{o.name}</span>
                  <span className="sg-ochi-line">{o.line}</span>
                  <span className="sg-ochi-time"><strong>{o.time}</strong> by car · Kemar can drive you</span>
                </button>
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
            <div className="sg-dining-media" data-clip><Plate id="dining" className="sg-dining-plate" /></div>
            <div data-rv>
              <p className="sg-eyebrow">The Sea Wall Kitchen</p>
              <h2 className="sg-h2">Dinner at eight. Whatever came in on the boats that morning.</h2>
              <p className="sg-lede">
                Delroy cooks a short menu, and it changes with the catch. Guests eat first, and the six tables left over go to whoever messages soonest.
              </p>
              <ul className="sg-menu-list">
                {MENU.map(([dish, side]) => <li key={dish}><span>{dish}</span><em>{side}</em></li>)}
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
                {REVIEWS.map((r, i) => <button key={r.who} onClick={() => setRev(i)} aria-label={`Review ${i + 1}`} aria-current={i === rev} />)}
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
                {HOSTS.map((h) => <li key={h.n}><span className="sg-mono" aria-hidden="true">{h.i}</span><strong>{h.n}</strong><em>{h.r}</em></li>)}
              </ul>
            </div>
          </div>
        </section>

        {/* closing */}
        <section className="sg-close">
          <Plate id="intro" className="sg-close-plate" caption={false} />
          <div className="sg-close-copy" data-rv>
            <h2>Come for the falls. <em>Stay for the sea wall.</em></h2>
            <button onClick={toBooking} className="sg-btn sg-btn-light">Check rates</button>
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
            <p>This is a concept site. Saltgrass House, its rooms, prices, bookings, staff and reviews are all made up to show what a hotel site can do.</p>
            <Link to="/contact" className="sg-link sg-link-light">Want one for your property? Talk to Irie →</Link>
          </div>
        </div>
      </footer>

      {/* mobile booking bar */}
      <div className={"sg-mbar" + (showBar && !menu ? " is-on" : "")} aria-hidden={!showBar}>
        <p><span>{form.unit ? `Room ${form.unit}` : room.name} · {form.nights}n</span><strong>{money(total)}</strong></p>
        <button className="sg-btn sg-btn-sm" tabIndex={showBar ? 0 : -1} onClick={toBooking}>Check rates</button>
      </div>

      <RoomDrawer
        typeKey={drawer}
        onClose={() => setDrawer(null)}
        arrive={form.arrive}
        nights={form.nights}
        guests={form.guests}
        selected={form.unit}
        onPickUnit={(id) => { chooseUnit(id); setDrawer(null); setTimeout(() => scrollTo("plan"), 60); }}
      />

      <Modal open={Boolean(sent)} onClose={() => setSent(null)} className="sg-dialog" labelledBy="sg-dlg-t">
        {sent && (
          <div className="sg-dlg-in">
            <p className="sg-eyebrow">Request ready</p>
            <h2 id="sg-dlg-t">{sent.name}{sent.unit ? `, room ${sent.unit}` : ""}</h2>
            <dl className="sg-dlg-list">
              <div><dt>Arrive</dt><dd>{sent.nice}</dd></div>
              <div><dt>Leave</dt><dd>{sent.out}</dd></div>
              <div><dt>Guests</dt><dd>{sent.guests}</dd></div>
              <div><dt>Total</dt><dd>{money(sent.total)}</dd></div>
            </dl>
            <div className="sg-dlg-msg" aria-label="Message preview">
              <p>Hi Saltgrass, I'd like the {sent.name}{sent.unit ? ` (room ${sent.unit})` : ""} from {sent.nice} to {sent.out}, for {sent.guests} {Number(sent.guests) === 1 ? "guest" : "guests"}. Quoted {money(sent.total)}.</p>
            </div>
            <p className="sg-dlg-note">On a live site, this message would land in the hotel's WhatsApp, ready to confirm. This is a concept build, so nothing has been sent.</p>
            <div className="sg-dlg-actions">
              <Link to="/contact" className="sg-btn">Get this for your hotel</Link>
              <button className="sg-link" onClick={() => setSent(null)}>Back to the demo</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
