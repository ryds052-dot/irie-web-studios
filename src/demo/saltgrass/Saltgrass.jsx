import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "@fontsource/marcellus/latin-400.css";
import "@fontsource-variable/instrument-sans/wght.css";
import Seo from "../../components/Seo";
import { COMMISSION, CURRENCIES, HOSTS, MENU, NAV, OCHI, PERKS, REVIEWS, ROOM_TYPES, STEPS, TYPE, UNITS, addDays, houseFull, money, niceDate, nightlyRate, setCurrency, stayNights, stayTotal, todayIso, unitFree } from "./data";
import { Icon, Modal, calm, plural } from "./parts";
import Calendar from "./Calendar";
import HeroScene from "./HeroScene";
import HouseModel from "./HouseModel";
import RoomDrawer from "./RoomDrawer";
import OchiMap from "./OchiMap";
import "./saltgrass.css";

// first arrival about three weeks out where the default stay is easy to book:
// the first room type has a free room, and enough of the house is open (and
// enough booked) for the lit windows to mean something
function defaultArrive() {
  let d = addDays(todayIso(), 21);
  for (let i = 0; i < 60; i++, d = addDays(d, 1)) {
    if (houseFull(d)) continue;
    const open = UNITS.filter((u) => unitFree(u.id, d, 4));
    if (open.length >= 6 && open.length <= 9 && open.some((u) => u.type === ROOM_TYPES[0].key)) return d;
  }
  return addDays(todayIso(), 21);
}

const CUR_KEY = "saltgrass-currency";
const savedCurrency = () => {
  try { return localStorage.getItem(CUR_KEY) || "USD"; } catch { return "USD"; }
};
const DAY = { weekday: "short", day: "numeric", month: "short" };
const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: calm() ? "auto" : "smooth" });

export default function Saltgrass() {
  const hero = useRef(null);
  const [menu, setMenu] = useState(false);
  const [solid, setSolid] = useState(false);
  const [rev, setRev] = useState(0);
  const [place, setPlace] = useState(0);
  const [shown, setShown] = useState(0);
  const [cal, setCal] = useState(false);
  const [drawer, setDrawer] = useState(null);
  const [form, setForm] = useState(() => ({ arrive: defaultArrive(), nights: 4, guests: 2, type: ROOM_TYPES[0].key, unit: null }));
  const [sent, setSent] = useState(null);
  const [cur, setCur] = useState(savedCurrency);
  const [active, setActive] = useState(null);

  // every price on the page reads the chosen currency while rendering
  setCurrency(cur);
  const pickCurrency = (code) => {
    setCur(code);
    try { localStorage.setItem(CUR_KEY, code); } catch { /* private mode */ }
  };
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  // own page chrome: drop the Irie boot screen and dark body
  useEffect(() => {
    document.getElementById("boot")?.remove();
    document.documentElement.style.overflow = "";
    const prev = document.body.style.background;
    document.body.style.background = "#0b2420";
    return () => { document.body.style.background = prev; };
  }, []);

  // scroll turns the hero from dusk to night
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const el = hero.current;
      if (!el) return;
      const run = el.offsetHeight - window.innerHeight;
      const k = Math.min(1, Math.max(0, -el.getBoundingClientRect().top / Math.max(1, run * 0.85)));
      el.style.setProperty("--n", run > 40 ? k.toFixed(3) : 0);
      setSolid(el.getBoundingClientRect().bottom < 90);
    };
    const on = () => { raf ||= requestAnimationFrame(read); };
    read();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", on); window.removeEventListener("resize", on); };
  }, []);

  // header link for the section in view
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    ["top", ...NAV.map((n) => n.id)].forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);

  // menu: lock scroll, Escape closes
  useEffect(() => {
    if (!menu) return;
    document.body.style.overflow = "hidden";
    const k = (e) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", k);
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [menu]);

  // a chosen room that becomes booked or too small stays on screen and says so;
  // only the booking bar lets it go
  const unitOk = form.unit && unitFree(form.unit, form.arrive, form.nights) && TYPE[form.type].sleeps >= form.guests;

  const go = (id) => (e) => { e.preventDefault(); setMenu(false); requestAnimationFrame(() => scrollTo(id)); };
  const openCal = () => { setMenu(false); setCal(true); };
  const closeCal = useCallback(() => setCal(false), []);
  const saveDates = (d) => { set(d); setCal(false); };
  const chooseUnit = (id) => set(id ? { unit: id, type: UNITS.find((u) => u.id === id).type } : { unit: null });

  const leave = addDays(form.arrive, form.nights);
  const room = TYPE[form.type];
  const total = stayTotal(room.from, form.arrive, form.nights);
  const freeOf = (key) => UNITS.filter((u) => u.type === key && unitFree(u.id, form.arrive, form.nights)).length;
  const free = freeOf(form.type);
  const tooSmall = room.sleeps < form.guests;

  const request = (f) => {
    const t = TYPE[f.type];
    const unit = f.unit && unitFree(f.unit, f.arrive, f.nights) ? f.unit : UNITS.find((u) => u.type === f.type && unitFree(u.id, f.arrive, f.nights))?.id;
    setSent({ ...f, unit, t, out: addDays(f.arrive, f.nights), total: stayTotal(t.from, f.arrive, f.nights) });
  };
  const bookUnit = (id) => {
    const f = { ...form, unit: id, type: UNITS.find((u) => u.id === id).type };
    setForm(f);
    request(f);
  };

  return (
    <div className="sg">
      <Seo
        title="Saltgrass House, Ocho Rios - Concept Hotel Site | Irie Web Studios"
        description="A concept build for a twelve-room boutique hotel on the sea wall in Ocho Rios, Jamaica. Designed and built by Irie Web Studios."
        path="/demo/saltgrass"
        noindex
      />

      <header className={"sg-head" + (solid || menu ? " is-solid" : "")}>
        <p className="sg-ribbon">Concept by <Link to="/work">Irie Web Studios</Link>. Not a real hotel.</p>
        <div className="sg-bar">
          <a href="#top" onClick={go("top")} className="sg-mark" aria-label="Saltgrass House, back to top">Saltgrass House</a>
          <nav className="sg-nav" aria-label="Sections">
            {NAV.map((n) => <a key={n.id} href={`#${n.id}`} onClick={go(n.id)} aria-current={active === n.id ? "location" : undefined}>{n.label}</a>)}
          </nav>
          <label className="sg-cur">
            <span className="sg-sr">Currency</span>
            <select value={cur} onChange={(e) => pickCurrency(e.target.value)}>
              {CURRENCIES.map((c) => <option key={c.code} value={c.code}>{c.code}</option>)}
            </select>
          </label>
          <button onClick={openCal} className="sg-btn sg-btn-sm sg-head-cta">Choose dates</button>
          <button className="sg-burger" onClick={() => setMenu(!menu)} aria-expanded={menu} aria-controls="sg-menu">{menu ? "Close" : "Menu"}</button>
        </div>
      </header>

      {menu && (
        <div id="sg-menu" className="sg-menu" role="dialog" aria-label="Menu">
          {NAV.map((n) => <a key={n.id} href={`#${n.id}`} onClick={go(n.id)}>{n.label}</a>)}
          <button onClick={openCal} className="sg-btn">Choose dates</button>
        </div>
      )}

      <main>
        {/* hero: dusk to night */}
        <section id="top" className="sg-hero" ref={hero}>
          <div className="sg-hero-pin">
            <HeroScene wrap={hero} />
            <div className="sg-hero-shade" aria-hidden="true" />
            <div className="sg-hero-copy">
              <h1>Twelve rooms on the sea wall</h1>
              <p className="sg-hero-sub">A family house in Ocho Rios since 1962. Eight minutes from Dunn’s River, forty metres from the reef.</p>
              <p className="sg-hero-night" aria-hidden="true">After dark, the lit windows are the free ones.</p>
            </div>

            <form className="sg-book" onSubmit={(e) => { e.preventDefault(); request(form); }} aria-label="Book a stay">
              <button type="button" className="sg-f sg-f-dates" onClick={openCal} aria-haspopup="dialog">
                <span>Dates</span>
                <b>{niceDate(form.arrive, DAY)} to {niceDate(leave, DAY)}</b>
              </button>
              <label className="sg-f sg-f-guests">
                <span>Guests</span>
                <select value={form.guests} onChange={(e) => set({ guests: Number(e.target.value) })}>
                  {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </label>
              <label className="sg-f sg-f-room">
                <span>{unitOk ? `Room ${form.unit}` : "Room"}</span>
                <select value={form.type} onChange={(e) => set({ type: e.target.value, unit: null })}>
                  {ROOM_TYPES.map((t) => <option key={t.key} value={t.key}>{t.name}</option>)}
                </select>
              </label>
              <div className="sg-f sg-f-total" aria-live="polite">
                <span>{plural(form.nights, "night")}</span>
                <b>{!free ? "Fully booked" : tooSmall ? `Sleeps ${room.sleeps}` : money(total)}</b>
              </div>
              <button type="submit" className="sg-btn" disabled={!free || tooSmall}>Request to book</button>
            </form>
          </div>
        </section>

        {/* the house, in 3D */}
        <section id="house" className="sg-house" aria-label="Pick your window">
          <HouseModel
            arrive={form.arrive} leave={leave} nights={form.nights} guests={form.guests} selected={form.unit}
            onSelect={chooseUnit} onOpenType={setDrawer} onBook={bookUnit} onDates={openCal}
          />
        </section>

        {/* rooms */}
        <section id="rooms" className="sg-rooms">
          <div className="sg-rooms-photo" aria-hidden="true">
            {ROOM_TYPES.map((t, i) => <img key={t.key} src={t.gallery[0].src} alt="" loading="lazy" className={i === shown ? "is-on" : ""} />)}
          </div>
          <div className="sg-rooms-list">
            <h2 className="sg-h2">Six kinds of room, each with its own side of the house</h2>
            <ul>
              {ROOM_TYPES.map((t, i) => {
                const n = freeOf(t.key);
                return (
                  <li key={t.key} className={i === shown ? "is-on" : ""} onPointerEnter={(e) => e.pointerType === "mouse" && setShown(i)}>
                    <button onClick={() => setDrawer(t.key)} onFocus={() => setShown(i)}>
                      <img src={t.gallery[0].src} alt={t.gallery[0].alt} loading="lazy" />
                      <span className="sg-room-name">{t.name}</span>
                      <span className="sg-room-price">{money(t.from)} a night</span>
                      <span className="sg-room-note">{t.note}</span>
                      <span className={"sg-room-free" + (n ? "" : " is-none")}>{n ? `${n} free on your dates` : "Booked on your dates"}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* kitchen */}
        <section id="kitchen" className="sg-kitchen">
          <img src="/demo/saltgrass/sea-wall-dinner.webp" alt="Lantern-lit tables along the sea wall, escovitch fish on the nearest" loading="lazy" />
          <div className="sg-kitchen-in">
            <h2 className="sg-h2">Dinner is whatever came in on the boats</h2>
            <p>Delroy cooks a short menu at eight, and it changes with the catch. Guests eat first. The six tables left over go to whoever messages soonest.</p>
            <ul>
              {MENU.map(([dish, side]) => <li key={dish}><strong>{dish}</strong><span>{side}</span></li>)}
            </ul>
          </div>
        </section>

        {/* around ochi */}
        <section id="ochi" className="sg-ochi">
          <div className="sg-wrap">
            <h2 className="sg-h2">Out the gate and in the water in minutes</h2>
            <div className="sg-ochi-grid">
              <OchiMap active={place} onPick={setPlace} />
              <ul className="sg-places">
                {OCHI.map((o, i) => (
                  <li key={o.name}>
                    <button onClick={() => setPlace(i)} aria-expanded={i === place}>
                      <span>{o.name}</span><b>{o.time}</b>
                    </button>
                    <div className="sg-place-more" inert={i !== place}><p>{o.line} Kemar can drive you.</p></div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* a word from guests */}
        <section className="sg-word" aria-label="Sample guest reviews">
          <div className="sg-wrap">
            <blockquote key={rev} aria-live="polite">{REVIEWS[rev].q}</blockquote>
            <div className="sg-word-by">
              {REVIEWS.map((r, i) => (
                <button key={r.who} onClick={() => setRev(i)} aria-pressed={i === rev}>{r.who}<span>{r.from}</span></button>
              ))}
            </div>
            <p className="sg-word-note">Sample reviews, written for this concept.</p>
          </div>
        </section>

        {/* your stay */}
        <section id="stay" className="sg-stay">
          <div className="sg-wrap">
            <h2 className="sg-h2">Book with the people who will meet you at the gate</h2>
            <div className="sg-stay-grid">
              <ol className="sg-steps">
                {STEPS.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}
              </ol>
              <div className="sg-perks">
                <h3>With every room</h3>
                <dl>{PERKS.map((p) => <div key={p.t}><dt>{p.t}</dt><dd>{p.d}</dd></div>)}</dl>
                <p>Who answers: {HOSTS.map((h) => `${h.n} (${h.r.toLowerCase()})`).join(", ")}.</p>
              </div>
            </div>
          </div>
        </section>

        {/* closing */}
        <section className="sg-close">
          <img src="/demo/saltgrass/house-night.webp" alt="The house at night with its windows lit" loading="lazy" />
          <div>
            <h2>We’ll leave a light on</h2>
            <button onClick={openCal} className="sg-btn">Choose dates</button>
          </div>
        </section>
      </main>

      <footer className="sg-foot">
        <div className="sg-wrap">
          <p>This is a concept site. Saltgrass House, its rooms, prices, bookings, staff and reviews are all made up to show what a hotel site can do.</p>
          <Link to="/contact" className="sg-btn sg-btn-line">Get one for your property</Link>
        </div>
      </footer>

      <Calendar open={cal} arrive={form.arrive} nights={form.nights} onSave={saveDates} onClose={closeCal} />

      <RoomDrawer
        typeKey={drawer}
        onClose={() => setDrawer(null)}
        arrive={form.arrive} nights={form.nights} guests={form.guests} selected={form.unit}
        onPickUnit={(id) => { chooseUnit(id); setDrawer(null); setTimeout(() => scrollTo("house"), 60); }}
      />

      <Modal open={Boolean(sent)} onClose={() => setSent(null)} className="sg-dialog" labelledBy="sg-dlg-t">
        {sent && <Request sent={sent} onClose={() => setSent(null)} />}
      </Modal>
    </div>
  );
}

function Request({ sent, onClose }) {
  const { t, unit, arrive, out, nights, guests, total } = sent;
  const cut = total * COMMISSION;
  return (
    <div className="sg-req">
      <img src={t.gallery[0].src} alt="" />
      <div className="sg-req-in">
        <button className="sg-x" onClick={onClose} aria-label="Close request"><Icon name="close" /></button>
        <h2 id="sg-dlg-t">Room {unit} is yours to ask for</h2>
        <p>{t.name}, {niceDate(arrive, DAY)} to {niceDate(out, DAY)}, {plural(guests, "guest")}</p>
        <ul className="sg-req-nights" aria-label="Price per night">
          {stayNights(arrive, nights).map((d) => <li key={d}><span>{niceDate(d, DAY)}</span><b>{money(nightlyRate(t.from, d))}</b></li>)}
          <li className="is-total"><span>Total</span><b>{money(total)}</b></li>
        </ul>
        <div className="sg-chat" aria-label="WhatsApp message preview">
          <p>Hi Saltgrass, I’d like room {unit} ({t.name}) from {niceDate(arrive, DAY)} to {niceDate(out, DAY)} for {plural(guests, "guest")}. Quoted {money(total)}.</p>
        </div>
        <p className="sg-req-note">On a live site this lands in the hotel’s WhatsApp. This is a concept, so nothing was sent. Through a booking site charging {COMMISSION * 100}%, the house would hand over {money(cut)} of this stay.</p>
        <div className="sg-req-go">
          <Link to="/contact" className="sg-btn">Get this for your hotel</Link>
          <button className="sg-link" onClick={onClose}>Back to the demo</button>
        </div>
      </div>
    </div>
  );
}
