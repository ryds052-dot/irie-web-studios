import { useEffect, useMemo, useRef, useState } from "react";
import { GROUPS, TYPE, UNITS, money, moneyShort, niceDate, stayTotal, unitFree } from "./data";
import { Icon, calm, plural } from "./parts";

const clock = (h) => {
  const m = Math.round((h * 60) / 10) * 10, hh = Math.floor(m / 60) % 24;
  return `${hh % 12 || 12}:${String(m % 60).padStart(2, "0")} ${hh < 12 ? "am" : "pm"}`;
};

export default function HouseModel({ arrive, leave, nights, guests, selected, onSelect, onOpenType, onBook, onDates }) {
  const box = useRef(null);
  const host = useRef(null);
  const house = useRef(null);
  const labels = useRef({});
  const [state, setState] = useState("wait"); // wait, live, none
  const [hour, setHour] = useState(20.5);
  const [hover, setHover] = useState(null);
  const [view, setView] = useState(null);

  const status = useMemo(() => Object.fromEntries(UNITS.map((u) => {
    const t = TYPE[u.type];
    return [u.id, { free: unitFree(u.id, arrive, nights), fits: t.sleeps >= Number(guests) }];
  })), [arrive, nights, guests]);
  const open = UNITS.filter((u) => status[u.id].free && status[u.id].fits).length;

  // the model calls back with whatever these hold now
  const pick = useRef(onSelect);
  useEffect(() => { pick.current = onSelect; });

  // fetch and build the model only once the section is close
  useEffect(() => {
    let gone = false, made = null;
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    host.current.appendChild(canvas);
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      import("./house3d")
        .then(({ createHouse }) => {
          if (gone) return;
          made = createHouse(canvas, { calm: calm(), onHover: setHover, onPick: (id) => pick.current(id), onView: setView });
          for (const u of UNITS) made.labels.set(u.id, labels.current[u.id]);
          house.current = made;
          setState("live");
        })
        .catch(() => !gone && setState("none"));
    }, { rootMargin: "900px 0px" });
    io.observe(box.current);
    return () => { gone = true; io.disconnect(); made?.dispose(); house.current = null; canvas.remove(); };
  }, []);

  useEffect(() => { house.current?.setRooms(status); }, [status, state]);
  useEffect(() => { house.current?.setHour(hour); }, [hour, state]);
  useEffect(() => { house.current?.setHover(hover); }, [hover, state]);
  useEffect(() => { house.current?.setSelected(selected); }, [selected, state]);
  useEffect(() => {
    if (!view) return;
    const k = (e) => e.key === "Escape" && house.current?.exitView();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [view]);

  const unit = UNITS.find((u) => u.id === selected);
  const choose = (id) => { house.current?.exitView(); onSelect(id); };

  return (
    <div className={`sg-model is-${state}` + (view ? " is-view" : "") + (unit ? " has-unit" : "")} ref={box}>
      <div className="sg-model-stage">
        <div className="sg-model-canvas" ref={host} />
        <div className="sg-model-shade" aria-hidden="true" />
        <div className="sg-model-labels" aria-hidden="true">
          {UNITS.map((u) => (
            <span
              key={u.id}
              ref={(el) => { labels.current[u.id] = el; }}
              className={"sg-pin" + (status[u.id].free ? "" : " is-booked") + (u.id === selected ? " is-sel" : "") + (u.id === hover ? " is-hover" : "")}
            ><b>{u.id}</b></span>
          ))}
        </div>

        <div className="sg-model-head">
          <h2 className="sg-h2">Pick your window</h2>
          <p>Every lit window is a room free on your nights. Turn the house, tap a room, then step out onto its balcony.</p>
          <p className="sg-model-count" aria-live="polite"><strong>{open}</strong> of 12 free, {niceDate(arrive, { day: "numeric", month: "short" })} to {niceDate(leave, { day: "numeric", month: "short" })}, for {plural(guests, "guest")}</p>
          <button className="sg-btn sg-btn-line" onClick={onDates}>Change dates</button>
        </div>

        {view && (
          <p className="sg-model-view">The view from room {view}. Drag to look around.</p>
        )}

        {state === "live" && (
          <div className="sg-model-tools">
            <label className="sg-sun">
              <span>Time of day</span>
              <input type="range" min="6" max="24" step="0.1" value={hour} onChange={(e) => setHour(Number(e.target.value))} aria-valuetext={clock(hour)} />
              <output>{clock(hour)}</output>
            </label>
            {!view && (
              <div className="sg-turn">
                <button onClick={() => house.current?.turnBy(-0.7)} aria-label="Turn the house left"><Icon name="left" /></button>
                <button onClick={() => house.current?.turnBy(0.7)} aria-label="Turn the house right"><Icon name="right" /></button>
              </div>
            )}
          </div>
        )}

        {unit && (
          <UnitCard
            key={unit.id}
            unit={unit} nights={nights} arrive={arrive} status={status[unit.id]}
            inView={view === unit.id} canView={state === "live"}
            onView={() => (view === unit.id ? house.current?.exitView() : house.current?.enterView(unit.id))}
            onOpenType={onOpenType} onBook={onBook}
            onClose={() => choose(null)}
          />
        )}
      </div>

      {/* the key rack behind the front desk: the same twelve rooms as buttons */}
      <div className="sg-rack" role="group" aria-label="Rooms">
        {GROUPS.map((g) => (
          <div key={g.key} className="sg-rack-group">
            <p>{g.label}</p>
            <ul>
              {UNITS.filter((u) => TYPE[u.type].group === g.key).map((u) => {
                const s = status[u.id];
                return (
                  <li key={u.id}>
                    <button
                      className={"sg-key" + (s.free ? "" : " is-booked") + (s.fits ? "" : " is-small")}
                      aria-pressed={u.id === selected}
                      aria-label={`Room ${u.id}, ${TYPE[u.type].name}, ${s.free ? "free" : "booked"}${s.fits ? "" : `, sleeps ${TYPE[u.type].sleeps}`}`}
                      onClick={() => choose(u.id === selected ? null : u.id)}
                      onPointerEnter={(e) => e.pointerType === "mouse" && setHover(u.id)}
                      onPointerLeave={() => setHover(null)}
                      onFocus={() => setHover(u.id)}
                      onBlur={() => setHover(null)}
                    >
                      <span>{u.id}</span>
                      <small>{s.free ? (s.fits ? moneyShort(stayTotal(TYPE[u.type].from, arrive, nights)) : `Sleeps ${TYPE[u.type].sleeps}`) : "Booked"}</small>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

function UnitCard({ unit, arrive, nights, status, inView, canView, onView, onOpenType, onBook, onClose }) {
  const t = TYPE[unit.type];
  const ok = status.free && status.fits;
  return (
    <aside className="sg-card" aria-live="polite">
      <img src={t.gallery[0].src} alt="" />
      <div className="sg-card-in">
        <button className="sg-x" onClick={onClose} aria-label="Close room"><Icon name="close" /></button>
        <h3>Room {unit.id}</h3>
        <p className="sg-card-type">{t.name}, {unit.floor === "ground" ? "ground floor" : "upper floor"}</p>
        <p className="sg-card-facts">{t.bed}. {t.size}. Looks onto {t.view.toLowerCase()}.</p>
        {ok && <p className="sg-card-price"><strong>{money(stayTotal(t.from, arrive, nights))}</strong> for {plural(nights, "night")}</p>}
        {!status.free && <p className="sg-warn">Booked on at least one of your nights. Pick a lit window, or change your dates.</p>}
        {status.free && !status.fits && <p className="sg-warn">Sleeps {t.sleeps}, which is fewer than your party.</p>}
        <div className="sg-card-go">
          {ok && <button className="sg-btn" onClick={() => onBook(unit.id)}>Request room {unit.id}</button>}
          {canView && <button className="sg-btn sg-btn-line" onClick={onView}>{inView ? "Back to the house" : unit.type === "cottage" ? "Stand on the porch" : "See the view"}</button>}
          <button className="sg-link" onClick={() => onOpenType(t.key)}>Photos and floor plan</button>
        </div>
      </div>
    </aside>
  );
}
