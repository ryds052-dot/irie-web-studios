import { useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import Seo from "../../components/Seo";
import SeaCanvas from "./SeaCanvas";
import { CREW, DIVES, FAQ, GEAR, LANDMARKS, PERKS, PLACES, SITES, ZONES, money, negrilTime, nextDays } from "./data";
import "./sevenmile.css";

gsap.registerPlugin(ScrollTrigger);

const FONTS =
  "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Geist:wght@300..800&display=swap";

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// swap state inside a View Transition where the browser supports it
const morph = (fn) => {
  if (!document.startViewTransition || reduced()) return fn();
  document.startViewTransition(() => flushSync(fn));
};

const STATEMENT =
  "Negril sits on the far western tip of Jamaica, where seven miles of sand give way to limestone cliffs. Under the water it is the same story: soft reef off the beach, caves and walls under the West End.";

function CountUp({ value, format = money }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    if (reduced()) { setShown(value); from.current = value; return; }
    const o = { v: from.current };
    const t = gsap.to(o, { v: value, duration: 0.7, ease: "power3.out", onUpdate: () => setShown(Math.round(o.v)) });
    from.current = value;
    return () => t.kill();
  }, [value]);
  return <>{format(shown)}</>;
}

function Clock() {
  const [t, setT] = useState(negrilTime);
  useEffect(() => {
    const id = setInterval(() => setT(negrilTime()), 15000);
    return () => clearInterval(id);
  }, []);
  return <span className="sm-clock"><i aria-hidden="true" />Negril {t}</span>;
}

export default function SevenMile() {
  const root = useRef(null);
  const descent = useRef(null);
  const crewRef = useRef(null);
  const lenisRef = useRef(null);
  const days = useMemo(() => nextDays(10), []);
  const [depth, setDepth] = useState(0);
  const [site, setSite] = useState(SITES[4].key);
  const [dive, setDive] = useState(DIVES[1].key);
  const [day, setDay] = useState(() => (days.find((d) => d.calm && d.seats > 2) || days.find((d) => d.seats > 0)).iso);
  const [divers, setDivers] = useState(2);
  const [gear, setGear] = useState(true);
  const [sent, setSent] = useState(null);
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const chosenSite = SITES.find((s) => s.key === site);
  const chosenDive = DIVES.find((d) => d.key === dive);
  const chosenDay = days.find((d) => d.iso === day);
  const each = chosenDive.price + (gear ? GEAR : 0);
  const total = divers * each;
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
    document.body.style.background = "#031a22";
    return () => { link.remove(); document.body.style.background = prevBg; };
  }, []);

  // smooth scroll, tied into ScrollTrigger
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    if (reduced()) return () => window.removeEventListener("scroll", onScroll);
    const lenis = new Lenis({ lerp: 0.09 });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      window.removeEventListener("scroll", onScroll);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // magnetic buttons and spotlight cards (fine pointers only)
  useEffect(() => {
    if (reduced() || !window.matchMedia("(pointer: fine)").matches) return;
    const el = root.current;
    const move = (e) => {
      const mag = e.target.closest?.("[data-mag]");
      if (mag) {
        const r = mag.getBoundingClientRect();
        gsap.to(mag, { x: (e.clientX - r.left - r.width / 2) * 0.25, y: (e.clientY - r.top - r.height / 2) * 0.3, duration: 0.4, ease: "power3.out" });
      }
      const spot = e.target.closest?.("[data-spot]");
      if (spot) {
        const r = spot.getBoundingClientRect();
        spot.style.setProperty("--mx", `${e.clientX - r.left}px`);
        spot.style.setProperty("--my", `${e.clientY - r.top}px`);
      }
    };
    const leave = (e) => {
      const mag = e.target.closest?.("[data-mag]");
      if (mag && !mag.contains(e.relatedTarget)) gsap.to(mag, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1, 0.4)" });
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerout", leave);
    return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerout", leave); };
  }, []);

  // scroll choreography
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (reduced()) return;
      gsap.from(".sm-hero-c", { yPercent: 115, rotate: 6, duration: 1.3, ease: "expo.out", stagger: 0.025, delay: 0.15 });
      gsap.from(".sm-hero-fade", { opacity: 0, y: 24, duration: 1, ease: "power3.out", delay: 0.7, stagger: 0.1 });

      // statement lights up word by word
      gsap.fromTo(".sm-stmt-w", { opacity: 0.14 }, {
        opacity: 1, stagger: 0.05, ease: "none",
        scrollTrigger: { trigger: ".sm-stmt", start: "top 75%", end: "bottom 45%", scrub: true },
      });

      // the descent: scroll drives depth, colour and which zone is lit
      const st = { trigger: descent.current, start: "top top", end: "bottom bottom", scrub: true };
      ScrollTrigger.create({ ...st, onUpdate: (self) => setDepth(Math.round(self.progress * 30)) });
      gsap.fromTo(".sm-descent-sky", { "--d": 0 }, { "--d": 1, ease: "none", scrollTrigger: st });
      gsap.to(".sm-descent .sm-fish", {
        x: (i) => (i % 2 ? -1 : 1) * (140 + i * 50),
        ease: "none",
        scrollTrigger: { trigger: descent.current, start: "top bottom", end: "bottom top", scrub: true },
      });

      // crew rail moves sideways while pinned
      const mm = gsap.matchMedia();
      mm.add("(min-width: 900px)", () => {
        const rail = crewRef.current.querySelector(".sm-rail");
        const dist = () => rail.scrollWidth - window.innerWidth + 80;
        gsap.to(rail, {
          x: () => -dist(),
          ease: "none",
          scrollTrigger: { trigger: crewRef.current, start: "top top", end: () => `+=${dist()}`, pin: true, scrub: true, invalidateOnRefresh: true },
        });
      });

      gsap.utils.toArray("[data-rv]").forEach((el) => {
        gsap.from(el, { opacity: 0, y: 48, duration: 1.1, ease: "power4.out", scrollTrigger: { trigger: el, start: "top 88%" } });
      });
      gsap.from(".sm-foot-word span", {
        yPercent: 100, duration: 1.2, ease: "expo.out", stagger: 0.04,
        scrollTrigger: { trigger: ".sm-foot", start: "top 70%" },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  const go = (id) => {
    setMenu(false);
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) lenisRef.current.scrollTo(el, { offset: id === "top" || id === "descent" ? 0 : -80, duration: 1.4 });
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

  const heroLines = [["Seven", "Mile"], ["Beach."], ["Seventy", "feet"], ["down."]];

  return (
    <div className="sm" ref={root}>
      <Seo
        title="Seven Mile Dive Co., Negril - Concept Dive Shop Site | Irie Web Studios"
        description="A concept build for a dive shop on Seven Mile Beach, Negril, Jamaica. Scroll down the reef, pick a site, price the trip. Designed and built by Irie Web Studios."
        path="/demo/seven-mile"
        noindex
      />
      <div className="sm-grain" aria-hidden="true" />

      <header className={`sm-nav ${scrolled ? "is-scrolled" : ""}`}>
        <a href="#top" className="sm-logo" onClick={(e) => { e.preventDefault(); go("top"); }}>
          <svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" /><path d="M3 18c4-3 8-3 13 0s9 3 13 0M5 23c4-2 7-2 11 0s8 2 11 0" /><path d="M16 4v8" /></svg>
          <span>Seven Mile<em>Dive Co.</em></span>
        </a>
        <nav className={menu ? "open" : ""} aria-label="Main">
          <button type="button" onClick={() => go("descent")}>The reef</button>
          <button type="button" onClick={() => go("sites")}>Dive sites</button>
          <button type="button" onClick={() => go("crew")}>Crew</button>
          <button type="button" onClick={() => go("faq")}>Questions</button>
        </nav>
        <Clock />
        <button type="button" className="sm-btn sm-btn-sm" onClick={() => go("book")}>Book a dive</button>
        <button type="button" className="sm-burger" aria-expanded={menu} aria-label="Menu" onClick={() => setMenu((m) => !m)}>
          <span /><span />
        </button>
      </header>

      <main>
        <section className="sm-hero" id="top">
          <SeaCanvas />
          <div className="sm-hero-shade" aria-hidden="true" />
          <div className="sm-wrap sm-hero-in">
            <p className="sm-eyebrow sm-hero-fade">Seven Mile Beach · Negril · Jamaica</p>
            <h1 className="sm-hero-h" aria-label="Seven Mile Beach. Seventy feet down.">
              {heroLines.map((words, li) => (
                <span className={`sm-hero-line l${li}`} key={li} aria-hidden="true">
                  {words.map((w, wi) => (
                    <span className="sm-word" key={wi}>
                      {[...w].map((c, ci) => <span className="sm-mask" key={ci}><span className="sm-hero-c">{c}</span></span>)}
                    </span>
                  ))}
                </span>
              ))}
            </h1>
            <div className="sm-hero-foot">
              <p className="sm-lede sm-hero-fade">Small boats off the sand at Long Bay. Reef, caves and walls from Booby Cay to the lighthouse. First dive or five hundredth.</p>
              <div className="sm-hero-cta sm-hero-fade">
                <button type="button" className="sm-btn" data-mag onClick={() => go("book")}>Price your dive <span aria-hidden="true">→</span></button>
                <button type="button" className="sm-btn sm-btn-glass" data-mag onClick={() => go("descent")}>Scroll down the reef</button>
              </div>
            </div>
            <dl className="sm-stats sm-hero-fade">
              <div><dt>Water</dt><dd>27–29°C</dd></div>
              <div><dt>Visibility</dt><dd>25–30 m</dd></div>
              <div><dt>Sand to reef</dt><dd>8 min</dd></div>
              <div><dt>Boat size</dt><dd>8 divers</dd></div>
            </dl>
          </div>
        </section>

        <div className="sm-marquee" aria-hidden="true">
          <div className="sm-marquee-track">
            {[0, 1].map((k) => (
              <span key={k}>{PLACES.map((p) => <span key={p}>{p}<i>✦</i></span>)}</span>
            ))}
          </div>
        </div>

        <section className="sm-sec sm-stmt-sec">
          <div className="sm-wrap">
            <p className="sm-eyebrow" data-rv>Why Negril</p>
            <p className="sm-stmt">
              {STATEMENT.split(" ").map((w, i) => <span className="sm-stmt-w" key={i}>{w} </span>)}
            </p>
          </div>
        </section>

        <section className="sm-descent" id="descent" ref={descent} aria-label="What you see at each depth">
          <div className="sm-descent-sky">
            <div className="sm-rays" aria-hidden="true" />
            <div className="sm-plankton" aria-hidden="true">{Array.from({ length: 24 }, (_, i) => <i key={i} style={{ "--i": i, top: `${(i * 37 + 11) % 100}%` }} />)}</div>
            {[["22%", "6%", ""], ["36%", null, "flip small"], ["64%", "16%", "small"], ["78%", null, "flip"]].map(([top, left, cls], i) => (
              <svg key={i} className={`sm-fish ${cls}`} style={{ top, left: left ?? "auto", right: left ? "auto" : `${10 + i * 6}%` }} viewBox="0 0 60 24" aria-hidden="true">
                <path d="M2 12 C14 0 36 0 46 12 C36 24 14 24 2 12 Z M46 12 L58 3 L56 12 L58 21 Z" />
              </svg>
            ))}
            <div className="sm-wrap sm-descent-in">
              <div className="sm-gauge" aria-live="polite">
                <span className="sm-gauge-n">{String(depth).padStart(2, "0")}</span>
                <span className="sm-gauge-u">metres below Seven Mile</span>
              </div>
              <div className="sm-zone" key={zone.name}>
                <p className="sm-eyebrow">{zone.m} m · {zone.sees}</p>
                <h2 className="sm-h2">{zone.name}</h2>
                <p className="sm-lede">{zone.line}</p>
              </div>
              <ol className="sm-ruler" aria-hidden="true">
                {ZONES.map((z) => (
                  <li key={z.m} className={depth >= z.m ? "on" : ""} style={{ "--p": z.m / 30 }}><span>{z.m} m</span></li>
                ))}
                <li className="sm-ruler-dot" style={{ "--p": depth / 30 }} />
              </ol>
            </div>
          </div>
        </section>

        <section className="sm-sec sm-sites" id="sites">
          <div className="sm-wrap">
            <div className="sm-head">
              <p className="sm-eyebrow" data-rv>Dive sites</p>
              <h2 className="sm-h2" data-rv>Booby Cay to the <em>lighthouse.</em></h2>
              <p className="sm-lede" data-rv>Five sites along Negril's west coast. The furthest is twenty minutes from the sand.</p>
            </div>
            <div className="sm-sites-grid">
              <div className="sm-map" data-rv>
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                  <defs>
                    <linearGradient id="sm-shelf" x1="1" x2="0"><stop offset="0" stopColor="#7fe6da" stopOpacity="0.55" /><stop offset="1" stopColor="#7fe6da" stopOpacity="0" /></linearGradient>
                  </defs>
                  <path className="sm-map-shelf" d="M100 0 L60 0 C52 8 50 16 48 22 C58 34 62 44 60 54 C56 64 44 72 38 82 C34 90 32 96 32 100 L100 100 Z" fill="url(#sm-shelf)" />
                  <path className="sm-map-land" d="M100 0 L74 0 C70 4 78 10 72 14 C68 17 62 17 60 21 C64 30 74 38 74 48 C74 56 70 60 66 63 C60 68 54 74 51 82 C48 89 44 94 44 100 L100 100 Z" />
                  <path className="sm-map-beach" d="M60 21 C64 30 74 38 74 48 C74 56 70 60 66 63" />
                  <path className="sm-map-cliff" d="M66 63 C60 68 54 74 51 82 C48 89 44 94 44 100" />
                  <ellipse className="sm-map-land" cx="47" cy="10" rx="2.6" ry="1.6" />
                  <path className="sm-map-road" d="M86 0 C84 10 80 20 82 34 C84 46 80 58 72 68 C64 78 58 88 54 100" />
                </svg>
                {LANDMARKS.map((l) => (
                  <span key={l.name} className={`sm-mark ${l.big ? "big" : ""} ${l.lighthouse ? "lh" : ""}`} style={{ left: `${l.x}%`, top: `${l.y}%` }}>
                    {l.lighthouse && <i aria-hidden="true" />}{l.name}
                  </span>
                ))}
                <span className="sm-mark sm-mark-sea" style={{ left: "8%", top: "60%" }}>Caribbean Sea</span>
                <span className="sm-compass" aria-hidden="true">N</span>
                {SITES.map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    className={`sm-pin ${s.key === site ? "on" : ""}`}
                    style={{ left: `${s.x}%`, top: `${s.y}%` }}
                    onClick={() => morph(() => setSite(s.key))}
                    aria-pressed={s.key === site}
                  >
                    <span className="sm-pin-dot" /><span className="sm-pin-name">{s.name}</span>
                  </button>
                ))}
              </div>
              <div className="sm-site-card" data-rv>
                <div className="sm-site-top" style={{ viewTransitionName: "sm-site" }}>
                  <p className="sm-eyebrow">{chosenSite.level}</p>
                  <h3 className="sm-h3">{chosenSite.name}</h3>
                  <p className="sm-site-line">{chosenSite.line}</p>
                  <div className="sm-site-depth">
                    <span className="sm-site-n">{chosenSite.depth}<small>m</small></span>
                    <div className="sm-depthbar" aria-hidden="true"><span style={{ "--p": chosenSite.depth / 30 }} /></div>
                  </div>
                </div>
                <ul className="sm-site-list">
                  {SITES.map((s, i) => (
                    <li key={s.key}>
                      <button type="button" className={s.key === site ? "on" : ""} onClick={() => morph(() => setSite(s.key))}>
                        <span className="sm-idx">0{i + 1}</span>{s.name}<span>{s.depth} m</span>
                      </button>
                    </li>
                  ))}
                </ul>
                <button type="button" className="sm-btn" data-mag onClick={() => go("book")}>Dive {chosenSite.name} <span aria-hidden="true">→</span></button>
              </div>
            </div>
          </div>
        </section>

        <section className="sm-sec sm-perks">
          <div className="sm-wrap">
            <div className="sm-head">
              <p className="sm-eyebrow" data-rv>The shop</p>
              <h2 className="sm-h2" data-rv>A hut on the sand, <em>not a marina.</em></h2>
            </div>
            <div className="sm-bento">
              {PERKS.map((p, i) => (
                <article key={p.t} className={`sm-perk p${i}`} data-spot data-rv>
                  <strong>{p.k}</strong>
                  <h3>{p.t}</h3>
                  <p>{p.d}</p>
                </article>
              ))}
              <article className="sm-perk sm-perk-sun" data-spot data-rv>
                <p className="sm-eyebrow">Every evening</p>
                <h3 className="sm-h3">Sunset at the cliffs</h3>
                <p>We drop in along the West End at a quarter to five and surface as the sun goes into the sea.</p>
                <button type="button" className="sm-btn sm-btn-glass" data-mag onClick={() => { setDive("sunset"); go("book"); }}>Book the sunset dive</button>
              </article>
            </div>
          </div>
        </section>

        <section className="sm-sec sm-book" id="book">
          <div className="sm-wrap">
            <div className="sm-head">
              <p className="sm-eyebrow" data-rv>Book</p>
              <h2 className="sm-h2" data-rv>Pick a day. <em>See the price.</em></h2>
            </div>
            <form className="sm-builder" onSubmit={send}>
              <div className="sm-builder-main">
                <fieldset>
                  <legend><span className="sm-step-n">01</span>What kind of dive</legend>
                  <div className="sm-dives">
                    {DIVES.map((d) => (
                      <label key={d.key} className={d.key === dive ? "on" : ""} data-spot>
                        <input type="radio" name="dive" value={d.key} checked={d.key === dive} onChange={() => setDive(d.key)} />
                        <span className="sm-dive-time">{d.time}</span>
                        <strong>{d.name}</strong>
                        <span>{d.note}</span>
                        <em>{money(d.price)}<small> per diver</small></em>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <fieldset>
                  <legend><span className="sm-step-n">02</span>Which day <small>Our reef forecast for the next ten days</small></legend>
                  <div className="sm-days">
                    {days.map((d) => (
                      <label key={d.iso} className={`${d.iso === day ? "on" : ""} ${d.seats === 0 ? "full" : ""}`}>
                        <input type="radio" name="day" value={d.iso} checked={d.iso === day} disabled={d.seats === 0} onChange={() => { setDay(d.iso); setDivers((n) => Math.min(n, d.seats)); }} />
                        <span className="sm-day-d">{d.dow}</span>
                        <strong>{d.day}</strong>
                        <span className={`sm-cond ${d.calm ? "calm" : "chop"}`}>{d.calm ? "Calm" : "Choppy"}</span>
                        <span className="sm-day-m">{d.seats === 0 ? "Full" : `${d.seats} left`}</span>
                      </label>
                    ))}
                  </div>
                  <p className="sm-forecast">
                    <span className={`sm-dot ${chosenDay.calm ? "calm" : "chop"}`} aria-hidden="true" />
                    Waves {chosenDay.wave} m, about {chosenDay.viz} m visibility.
                    {!chosenDay.calm && " If it's too rough we'll move you to the sheltered side, free."}
                  </p>
                </fieldset>

                <div className="sm-row">
                  <fieldset>
                    <legend><span className="sm-step-n">03</span>Divers</legend>
                    <div className="sm-stepper">
                      <button type="button" aria-label="One fewer diver" onClick={() => setDivers((n) => Math.max(1, n - 1))} disabled={divers <= 1}>−</button>
                      <output aria-live="polite">{divers}</output>
                      <button type="button" aria-label="One more diver" onClick={() => setDivers((n) => Math.min(chosenDay.seats, n + 1))} disabled={divers >= chosenDay.seats}>+</button>
                    </div>
                  </fieldset>
                  <fieldset>
                    <legend><span className="sm-step-n">04</span>Gear</legend>
                    <label className="sm-toggle">
                      <input type="checkbox" checked={gear} onChange={(e) => setGear(e.target.checked)} />
                      <span className="sm-toggle-ui" aria-hidden="true" />
                      Rent ours <small>+{money(GEAR)} each</small>
                    </label>
                  </fieldset>
                </div>
              </div>

              <aside className="sm-receipt" aria-label="Your trip">
                <p className="sm-eyebrow">Your trip</p>
                <h3 className="sm-h3">{chosenDive.name}</h3>
                <dl>
                  <div><dt>Day</dt><dd>{chosenDay.dow} {chosenDay.day} {chosenDay.month}, {chosenDive.time}</dd></div>
                  <div><dt>Site</dt><dd>{chosenSite.name}</dd></div>
                  <div><dt>Divers</dt><dd>{divers} × {money(each)}</dd></div>
                  <div><dt>Gear</dt><dd>{gear ? "Included" : "Bringing my own"}</dd></div>
                </dl>
                <div className="sm-total">
                  <span>Total</span>
                  <strong><CountUp value={total} /></strong>
                </div>
                <button type="submit" className="sm-btn sm-btn-block" data-mag>Send on WhatsApp</button>
                <p className="sm-fine">Pay at the hut. Free cancellation up to 24 hours before.</p>
              </aside>
            </form>
          </div>
        </section>

        <section className="sm-crew" id="crew" ref={crewRef}>
          <div className="sm-crew-in">
            <div className="sm-wrap sm-head">
              <p className="sm-eyebrow">Crew and boats</p>
              <h2 className="sm-h2">Two boats. Two instructors. <em>That's the shop.</em></h2>
            </div>
            <div className="sm-rail">
              {CREW.map((c, i) => (
                <article key={c.name} className={`sm-crew-card ${c.img ? "has-img" : ""}`} style={{ "--h": i }} data-spot>
                  {c.img && <img src={c.img} alt={`${c.name}, ${c.kind.toLowerCase()} at Seven Mile Dive Co.`} loading="lazy" decoding="async" width="880" height="1173" />}
                  <span className="sm-crew-n">{c.n}</span>
                  <div>
                    <p className="sm-eyebrow">{c.kind}</p>
                    <h3 className="sm-h3">{c.name}</h3>
                    <p>{c.line}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="sm-sec sm-faq" id="faq">
          <div className="sm-wrap sm-faq-in">
            <div>
              <p className="sm-eyebrow" data-rv>Questions</p>
              <h2 className="sm-h2" data-rv>Before you <em>ask.</em></h2>
            </div>
            <div>
              {FAQ.map(([q, a]) => (
                <details key={q} data-rv name="sm-faq">
                  <summary>{q}</summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="sm-foot">
        <div className="sm-sun" aria-hidden="true" />
        <div className="sm-wrap sm-foot-in">
          <p className="sm-eyebrow">Boats leave 8:30, 13:30 and 16:45</p>
          <h2 className="sm-foot-cta">See you on <em>the sand.</em></h2>
          <button type="button" className="sm-btn" data-mag onClick={() => go("book")}>Book a dive <span aria-hidden="true">→</span></button>
          <p className="sm-foot-word" aria-hidden="true">{[..."Seven Mile"].map((c, i) => <span key={i}>{c === " " ? " " : c}</span>)}</p>
          <div className="sm-foot-row">
            <p>Long Bay, Seven Mile Beach, Negril, Westmoreland, Jamaica</p>
            <p className="sm-credit">Concept build by <Link to="/work">Irie Web Studios</Link>. Seven Mile Dive Co. is not a real business.</p>
          </div>
        </div>
      </footer>

      {sent && (
        <div className="sm-modal" role="dialog" aria-modal="true" aria-labelledby="sm-dlg-t" onClick={() => setSent(null)}>
          <div className="sm-dialog" onClick={(e) => e.stopPropagation()}>
            <p className="sm-eyebrow">Request ready</p>
            <h2 id="sm-dlg-t" className="sm-h3">{sent.dive}, {sent.day}</h2>
            <div className="sm-wa">
              Hi Seven Mile, I'd like the {sent.dive.toLowerCase()} on {sent.day} at {sent.site}, for {sent.divers} {sent.divers === 1 ? "diver" : "divers"}{sent.gear ? ", with gear" : ""}. Quoted {money(sent.total)}.
            </div>
            <p className="sm-note">On a live site this message opens in the shop's WhatsApp, ready to confirm. This is a concept build, so nothing has been sent.</p>
            <button type="button" className="sm-btn" onClick={() => setSent(null)} autoFocus>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
