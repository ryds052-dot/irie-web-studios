import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import Seo from "../../components/Seo";
import { CREW, DIVES, FAQ, GEAR, SITES, ZONES, money, nextDays } from "./data";
import "./sixfathom.css";

gsap.registerPlugin(ScrollTrigger);

const FONTS =
  "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&family=DM+Sans:opsz,wght@9..40,400..700&display=swap";

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function Fish({ className = "", style }) {
  return (
    <svg className={`sf-fish ${className}`} style={style} viewBox="0 0 60 24" aria-hidden="true">
      <path d="M2 12 C14 0 36 0 46 12 C36 24 14 24 2 12 Z M46 12 L58 3 L56 12 L58 21 Z" fill="currentColor" />
    </svg>
  );
}

function CountUp({ value }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    if (reduced()) { setShown(value); from.current = value; return; }
    const o = { v: from.current };
    const t = gsap.to(o, { v: value, duration: 0.6, ease: "power2.out", onUpdate: () => setShown(Math.round(o.v)) });
    from.current = value;
    return () => t.kill();
  }, [value]);
  return <>{money(shown)}</>;
}

export default function Sixfathom() {
  const root = useRef(null);
  const descent = useRef(null);
  const crewRef = useRef(null);
  const lenisRef = useRef(null);
  const days = useMemo(() => nextDays(10), []);
  const [depth, setDepth] = useState(0);
  const [site, setSite] = useState(SITES[0].key);
  const [dive, setDive] = useState(DIVES[1].key);
  const [day, setDay] = useState(() => (days.find((d) => d.calm && d.seats > 2) || days[0]).iso);
  const [divers, setDivers] = useState(2);
  const [gear, setGear] = useState(true);
  const [sent, setSent] = useState(null);
  const [menu, setMenu] = useState(false);

  const chosenSite = SITES.find((s) => s.key === site);
  const chosenDive = DIVES.find((d) => d.key === dive);
  const chosenDay = days.find((d) => d.iso === day);
  const total = divers * (chosenDive.price + (gear ? GEAR : 0));
  const zone = [...ZONES].reverse().find((z) => depth >= z.m) || ZONES[0];

  // own fonts, own page chrome
  useEffect(() => {
    document.getElementById("boot")?.remove();
    document.documentElement.style.overflow = "";
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = FONTS;
    document.head.appendChild(link);
    const prevBg = document.body.style.background;
    document.body.style.background = "#061821";
    return () => { link.remove(); document.body.style.background = prevBg; };
  }, []);

  // smooth scroll, tied into ScrollTrigger
  useEffect(() => {
    if (reduced()) return;
    const lenis = new Lenis({ lerp: 0.1 });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(tick); lenis.destroy(); lenisRef.current = null; };
  }, []);

  // scroll choreography
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (reduced()) return;
      gsap.from(".sf-hero-w", { yPercent: 110, duration: 1.1, ease: "expo.out", stagger: 0.08, delay: 0.1 });
      gsap.from(".sf-hero-fade", { opacity: 0, y: 20, duration: 0.9, ease: "power2.out", delay: 0.6, stagger: 0.1 });

      // the descent: scroll drives depth, colour and which zone is lit
      ScrollTrigger.create({
        trigger: descent.current,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => setDepth(Math.round(self.progress * 32)),
      });
      gsap.fromTo(".sf-descent-sky",
        { "--sf-d": 0 },
        { "--sf-d": 1, ease: "none", scrollTrigger: { trigger: descent.current, start: "top top", end: "bottom bottom", scrub: true } });
      gsap.to(".sf-descent .sf-fish", {
        x: (i) => (i % 2 ? -1 : 1) * (120 + i * 40),
        ease: "none",
        scrollTrigger: { trigger: descent.current, start: "top bottom", end: "bottom top", scrub: true },
      });

      // crew rail moves sideways while the section is pinned
      const mm = gsap.matchMedia();
      mm.add("(min-width: 900px)", () => {
        const rail = crewRef.current.querySelector(".sf-rail");
        const dist = () => rail.scrollWidth - window.innerWidth + 80;
        gsap.to(rail, {
          x: () => -dist(),
          ease: "none",
          scrollTrigger: { trigger: crewRef.current, start: "top top", end: () => `+=${dist()}`, pin: true, scrub: true, invalidateOnRefresh: true },
        });
      });

      gsap.utils.toArray("[data-rv]").forEach((el) => {
        gsap.from(el, { opacity: 0, y: 40, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 85%" } });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  const go = (id) => {
    setMenu(false);
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) lenisRef.current.scrollTo(el, { offset: id === "top" || id === "descent" ? 0 : -70 });
    else el.scrollIntoView();
  };

  const send = (e) => {
    e.preventDefault();
    setSent({ dive: chosenDive.name, site: chosenSite.name, day: `${chosenDay.dow} ${chosenDay.day} ${chosenDay.month}`, divers, gear, total });
  };

  useEffect(() => {
    if (!sent) return;
    const esc = (e) => e.key === "Escape" && setSent(null);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [sent]);

  return (
    <div className="sf" ref={root}>
      <Seo
        title="Sixfathom Dive, Negril - Concept Dive Shop Site | Irie Web Studios"
        description="A concept build for a dive shop in Negril, Jamaica. Scroll down the reef, pick a site, price the trip. Designed and built by Irie Web Studios."
        path="/demo/sixfathom"
        noindex
      />

      <header className="sf-nav">
        <a href="#top" className="sf-logo" onClick={(e) => { e.preventDefault(); go("top"); }}>
          <span className="sf-logo-mark" aria-hidden="true" />Sixfathom
        </a>
        <nav className={menu ? "open" : ""} aria-label="Main">
          <button type="button" onClick={() => go("descent")}>The reef</button>
          <button type="button" onClick={() => go("sites")}>Dive sites</button>
          <button type="button" onClick={() => go("crew")}>Crew</button>
          <button type="button" onClick={() => go("faq")}>Questions</button>
        </nav>
        <button type="button" className="sf-btn sf-btn-sm" onClick={() => go("book")}>Book a dive</button>
        <button type="button" className="sf-burger" aria-expanded={menu} aria-label="Menu" onClick={() => setMenu((m) => !m)}>
          <span /><span />
        </button>
      </header>

      <main>
        <section className="sf-hero" id="top">
          <div className="sf-caustics" aria-hidden="true" />
          <div className="sf-bubbles" aria-hidden="true">
            {Array.from({ length: 14 }, (_, i) => <i key={i} style={{ "--i": i }} />)}
          </div>
          <div className="sf-wrap sf-hero-in">
            <p className="sf-eyebrow sf-hero-fade">Long Bay, Negril · Jamaica</p>
            <h1 className="sf-hero-h">
              {["Negril,", "from six", "fathoms", "down."].map((w, i) => (
                <span className="sf-mask" key={i}><span className="sf-hero-w">{w}</span></span>
              ))}
            </h1>
            <p className="sf-lede sf-hero-fade">Small boats, calm reefs, and instructors who have dived these walls for twenty years. First dive or fiftieth.</p>
            <div className="sf-hero-cta sf-hero-fade">
              <button type="button" className="sf-btn" onClick={() => go("book")}>Price your dive</button>
              <button type="button" className="sf-btn sf-btn-ghost" onClick={() => go("descent")}>Scroll down the reef ↓</button>
            </div>
          </div>
        </section>

        <section className="sf-descent" id="descent" ref={descent} aria-label="What you see at each depth">
          <div className="sf-descent-sky">
            <Fish style={{ top: "22%", left: "8%" }} />
            <Fish className="flip sm" style={{ top: "38%", right: "10%" }} />
            <Fish className="sm" style={{ top: "62%", left: "18%" }} />
            <Fish className="flip" style={{ top: "76%", right: "22%" }} />
            <div className="sf-wrap sf-descent-in">
              <div className="sf-gauge" aria-live="polite">
                <span className="sf-gauge-n">{depth}</span>
                <span className="sf-gauge-u">metres</span>
              </div>
              <div className="sf-zone" key={zone.name}>
                <p className="sf-eyebrow">{zone.m} m · {zone.sees}</p>
                <h2 className="sf-h2">{zone.name}</h2>
                <p className="sf-lede">{zone.line}</p>
              </div>
              <ol className="sf-ruler" aria-hidden="true">
                {ZONES.map((z) => (
                  <li key={z.m} className={depth >= z.m ? "on" : ""} style={{ "--p": z.m / 32 }}><span>{z.m}</span></li>
                ))}
                <li className="sf-ruler-dot" style={{ "--p": depth / 32 }} />
              </ol>
            </div>
          </div>
        </section>

        <section className="sf-sec sf-sites" id="sites">
          <div className="sf-wrap">
            <p className="sf-eyebrow" data-rv>Dive sites</p>
            <h2 className="sf-h2" data-rv>Five sites, all under twenty minutes out.</h2>
            <div className="sf-sites-grid">
              <div className="sf-map" data-rv>
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                  <path className="sf-map-land" d="M100 0 L100 46 C92 40 86 24 74 18 C66 13 60 8 52 0 Z" />
                  <path className="sf-map-reef" d="M8 60 C24 44 44 30 66 22" />
                  <path className="sf-map-reef" d="M14 82 C34 74 56 70 80 54" />
                </svg>
                <span className="sf-map-label">Long Bay</span>
                {SITES.map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    className={`sf-pin ${s.key === site ? "on" : ""}`}
                    style={{ left: `${s.x}%`, top: `${s.y}%` }}
                    onClick={() => setSite(s.key)}
                    aria-pressed={s.key === site}
                  >
                    <span className="sf-pin-dot" /><span className="sf-pin-name">{s.name}</span>
                  </button>
                ))}
              </div>
              <div className="sf-site-card" key={chosenSite.key}>
                <p className="sf-eyebrow">{chosenSite.level} · {chosenSite.depth} m max</p>
                <h3 className="sf-h3">{chosenSite.name}</h3>
                <p>{chosenSite.line}</p>
                <div className="sf-depthbar" aria-hidden="true"><span style={{ "--p": chosenSite.depth / 32 }} /></div>
                <button type="button" className="sf-btn" onClick={() => go("book")}>Dive {chosenSite.name}</button>
                <ul className="sf-site-list">
                  {SITES.map((s) => (
                    <li key={s.key}>
                      <button type="button" className={s.key === site ? "on" : ""} onClick={() => setSite(s.key)}>
                        {s.name}<span>{s.depth} m</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="sf-sec sf-book" id="book">
          <div className="sf-wrap">
            <p className="sf-eyebrow" data-rv>Book</p>
            <h2 className="sf-h2" data-rv>Pick a day. See the price. Done.</h2>
            <form className="sf-builder" onSubmit={send} data-rv>
              <fieldset>
                <legend>What kind of dive</legend>
                <div className="sf-dives">
                  {DIVES.map((d) => (
                    <label key={d.key} className={d.key === dive ? "on" : ""}>
                      <input type="radio" name="dive" value={d.key} checked={d.key === dive} onChange={() => setDive(d.key)} />
                      <strong>{d.name}</strong>
                      <span>{d.note}</span>
                      <em>{money(d.price)} pp</em>
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset>
                <legend>Which day <small>Wave height and visibility are our forecast for the reef</small></legend>
                <div className="sf-days">
                  {days.map((d) => (
                    <label key={d.iso} className={`${d.iso === day ? "on" : ""} ${d.seats === 0 ? "full" : ""}`}>
                      <input type="radio" name="day" value={d.iso} checked={d.iso === day} disabled={d.seats === 0} onChange={() => setDay(d.iso)} />
                      <span className="sf-day-d">{d.dow}</span>
                      <strong>{d.day}</strong>
                      <span className={`sf-sea ${d.calm ? "calm" : "chop"}`}>{d.calm ? "Calm" : "Choppy"}</span>
                      <span className="sf-day-m">{d.seats === 0 ? "Full" : `${d.seats} seats`}</span>
                    </label>
                  ))}
                </div>
                <p className="sf-forecast">
                  {chosenDay.dow} {chosenDay.day} {chosenDay.month}: waves {chosenDay.wave} m, about {chosenDay.viz} m visibility.
                  {!chosenDay.calm && " If it's too rough we'll move you, free."}
                </p>
              </fieldset>

              <div className="sf-row">
                <fieldset>
                  <legend>Divers</legend>
                  <div className="sf-step">
                    <button type="button" aria-label="One fewer diver" onClick={() => setDivers((n) => Math.max(1, n - 1))} disabled={divers <= 1}>−</button>
                    <output aria-live="polite">{divers}</output>
                    <button type="button" aria-label="One more diver" onClick={() => setDivers((n) => Math.min(chosenDay.seats || 1, n + 1))} disabled={divers >= chosenDay.seats}>+</button>
                  </div>
                </fieldset>
                <label className="sf-toggle">
                  <input type="checkbox" checked={gear} onChange={(e) => setGear(e.target.checked)} />
                  <span className="sf-toggle-ui" aria-hidden="true" />
                  Rent our gear <small>+{money(GEAR)} each</small>
                </label>
                <div className="sf-total">
                  <span>Total</span>
                  <strong><CountUp value={total} /></strong>
                </div>
              </div>

              <button type="submit" className="sf-btn sf-btn-block">Send request on WhatsApp</button>
            </form>
          </div>
        </section>

        <section className="sf-crew" id="crew" ref={crewRef}>
          <div className="sf-crew-in">
            <div className="sf-wrap">
              <p className="sf-eyebrow">Crew and boats</p>
              <h2 className="sf-h2">Two boats. Two instructors. That's the whole shop.</h2>
            </div>
            <div className="sf-rail">
              {CREW.map((c, i) => (
                <article key={c.name} className="sf-crew-card" style={{ "--h": i }}>
                  <p className="sf-eyebrow">{c.kind}</p>
                  <h3 className="sf-h3">{c.name}</h3>
                  <p>{c.line}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="sf-sec sf-faq" id="faq">
          <div className="sf-wrap sf-faq-in">
            <h2 className="sf-h2" data-rv>Before you ask.</h2>
            <div>
              {FAQ.map(([q, a]) => (
                <details key={q} data-rv>
                  <summary>{q}</summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="sf-foot">
        <div className="sf-wrap sf-foot-in">
          <p className="sf-logo"><span className="sf-logo-mark" aria-hidden="true" />Sixfathom</p>
          <p>Long Bay, Negril. Boats out at 8:30 and 1:30.</p>
          <p className="sf-credit">Concept build by <Link to="/work">Irie Web Studios</Link>. Sixfathom is not a real business.</p>
        </div>
      </footer>

      {sent && (
        <div className="sf-modal" role="dialog" aria-modal="true" aria-labelledby="sf-dlg-t" onClick={() => setSent(null)}>
          <div className="sf-dialog" onClick={(e) => e.stopPropagation()}>
            <p className="sf-eyebrow">Request ready</p>
            <h2 id="sf-dlg-t" className="sf-h3">{sent.dive}, {sent.day}</h2>
            <div className="sf-wa">
              Hi Sixfathom, I'd like the {sent.dive.toLowerCase()} on {sent.day} at {sent.site}, for {sent.divers} {sent.divers === 1 ? "diver" : "divers"}{sent.gear ? ", with gear" : ""}. Quoted {money(sent.total)}.
            </div>
            <p className="sf-note">On a live site this message opens in the shop's WhatsApp, ready to confirm. This is a concept build, so nothing has been sent.</p>
            <button type="button" className="sf-btn" onClick={() => setSent(null)} autoFocus>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
