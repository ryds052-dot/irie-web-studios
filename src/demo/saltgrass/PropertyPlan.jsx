import { useMemo, useState } from "react";
import { GROUPS, TYPE, UNITS, money, niceDate, stayTotal, unitFree } from "./data";

const TREES = [[70, 330, 34], [96, 392, 22], [940, 360, 30], [915, 420, 20], [560, 470, 26], [610, 520, 18], [400, 520, 24], [345, 470, 16], [60, 560, 26], [950, 560, 22]];

export default function PropertyPlan({ arrive, nights, guests, selected, onSelect, onOpenType, onBook, onChangeDates }) {
  const [floor, setFloor] = useState(() => UNITS.find((u) => u.id === selected)?.floor ?? "ground");
  const [group, setGroup] = useState("all");
  const [hover, setHover] = useState(null);

  const status = useMemo(() => {
    const s = {};
    for (const u of UNITS) {
      const t = TYPE[u.type];
      const free = unitFree(u.id, arrive, nights);
      const fits = t.sleeps >= Number(guests);
      const match = group === "all" || t.group === group;
      s[u.id] = { free, fits, match, ok: free && fits && match };
    }
    return s;
  }, [arrive, nights, guests, group]);

  const freeCount = UNITS.filter((u) => status[u.id].free && status[u.id].fits).length;
  const focusId = hover ?? selected;
  const focus = UNITS.find((u) => u.id === focusId);
  const visible = UNITS.filter((u) => u.floor === floor);

  const pick = (u) => {
    if (u.floor !== floor) setFloor(u.floor);
    onSelect(u.id === selected ? null : u.id);
  };
  const key = (u) => (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(u); }
  };

  return (
    <div className="sg-plan">
      <div className="sg-plan-bar">
        <div className="sg-seg" role="group" aria-label="Floor">
          {[["ground", "Ground floor"], ["upper", "Upper floor"]].map(([k, l]) => (
            <button key={k} aria-pressed={floor === k} onClick={() => setFloor(k)}>{l}</button>
          ))}
        </div>
        <div className="sg-chips" role="group" aria-label="Room type">
          {[{ key: "all", label: "All rooms" }, ...GROUPS].map((g) => (
            <button key={g.key} aria-pressed={group === g.key} onClick={() => setGroup(g.key)}>{g.label}</button>
          ))}
        </div>
      </div>

      <div className="sg-plan-grid">
        <div className="sg-plan-canvas">
          <p className="sg-plan-dates">
            <span><strong>{freeCount} of 12</strong> rooms free for {niceDate(arrive)} · {nights} {Number(nights) === 1 ? "night" : "nights"} · {guests} {Number(guests) === 1 ? "guest" : "guests"}</span>
            <button className="sg-link" onClick={onChangeDates}>Change dates</button>
          </p>
          <p className="sg-plan-swipe" aria-hidden="true">Swipe to explore the plan →</p>
          <div className="sg-plan-scroll">
          <svg viewBox="0 0 1000 620" className="sg-plan-svg" role="group" aria-label={`Property plan, ${floor} floor`}>
            <defs>
              <pattern id="sg-hatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="10" height="10" fill="#e9e2d6" />
                <line x1="0" y1="0" x2="0" y2="10" stroke="#cfc5b4" strokeWidth="4" />
              </pattern>
              <pattern id="sg-waves" width="60" height="16" patternUnits="userSpaceOnUse">
                <path d="M0 8c10 0 10-6 20-6s10 6 20 6 10-6 20-6" fill="none" stroke="rgba(255,255,255,.22)" strokeWidth="1.4" />
              </pattern>
            </defs>

            {/* sea + reef */}
            <rect x="0" y="0" width="1000" height="104" fill="#2a7d78" />
            <rect x="0" y="0" width="1000" height="104" fill="url(#sg-waves)" />
            <path d="M40 34c60-10 120 8 190-2s140-12 210 2 150 8 230-4 170 2 290 6" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="2" strokeDasharray="2 8" strokeLinecap="round" />
            <text x="40" y="26" className="sg-plan-lbl sg-plan-lbl-light">Reef · 40 m out</text>
            <text x="960" y="80" textAnchor="end" className="sg-plan-lbl sg-plan-lbl-light">Caribbean Sea</text>

            {/* sea wall + terrace */}
            <rect x="0" y="104" width="1000" height="10" fill="#b7a98f" />
            <rect x="100" y="114" width="820" height="30" fill="#efe6d6" />
            <text x="110" y="134" className="sg-plan-lbl">Sea wall terrace · breakfast 7 to 11</text>

            {/* garden */}
            <rect x="0" y="114" width="1000" height="506" fill="#dfe6cf" opacity=".55" />
            {TREES.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#a9bf8e" opacity=".75" />)}
            <path d="M500 620V560c0-30-20-40-60-60s-60-30-60-60" fill="none" stroke="#e9dfcc" strokeWidth="16" strokeLinecap="round" />
            <text x="500" y="606" textAnchor="middle" className="sg-plan-lbl">Gate · Main Street</text>

            {/* pool */}
            <rect x="420" y="360" width="240" height="70" rx="35" fill="#8fd0cb" stroke="#fff" strokeWidth="4" />
            <text x="540" y="400" textAnchor="middle" className="sg-plan-lbl">Pool</text>

            {/* main house shell */}
            <rect x="110" y="140" width="540" height={floor === "ground" ? 175 : 175} rx="4" fill="#f7f2ea" stroke="#12302e" strokeWidth="2" />
            <rect x="660" y="140" width="250" height="175" rx="4" fill="#f7f2ea" stroke="#12302e" strokeWidth="2" />
            {floor === "ground" && (
              <>
                <rect x="120" y="248" width="340" height="57" fill="#efe6d6" />
                <text x="290" y="282" textAnchor="middle" className="sg-plan-lbl">Sea Wall Kitchen</text>
                <rect x="460" y="248" width="180" height="57" fill="#efe6d6" />
                <text x="550" y="282" textAnchor="middle" className="sg-plan-lbl">Lobby + stairs</text>
              </>
            )}
            {floor === "upper" && (
              <>
                <rect x="120" y="120" width="520" height="22" fill="#e7dccb" />
                <text x="380" y="135" textAnchor="middle" className="sg-plan-lbl">Upper veranda</text>
                <rect x="130" y="450" width="170" height="105" fill="#efe6d6" opacity=".6" />
                <rect x="720" y="450" width="170" height="105" fill="#efe6d6" opacity=".6" />
                <text x="215" y="508" textAnchor="middle" className="sg-plan-lbl sg-plan-lbl-dim">Cottage (ground)</text>
                <text x="805" y="508" textAnchor="middle" className="sg-plan-lbl sg-plan-lbl-dim">Cottage (ground)</text>
              </>
            )}

            {/* rooms */}
            {visible.map((u) => {
              const [x, y, w, h] = u.r;
              const s = status[u.id];
              const t = TYPE[u.type];
              const cls = ["sg-unit", s.free ? "is-free" : "is-booked", s.ok ? "" : "is-dim", u.id === selected ? "is-sel" : "", u.id === hover ? "is-hover" : ""].join(" ");
              return (
                <g
                  key={u.id}
                  className={cls}
                  role="button"
                  tabIndex={0}
                  aria-pressed={u.id === selected}
                  aria-label={`Room ${u.id}, ${t.name}, ${s.free ? "available" : "booked"} for your dates${s.fits ? "" : `, sleeps ${t.sleeps}`}`}
                  onClick={() => pick(u)}
                  onKeyDown={key(u)}
                  onPointerEnter={() => setHover(u.id)}
                  onPointerLeave={() => setHover(null)}
                  onFocus={() => setHover(u.id)}
                  onBlur={() => setHover(null)}
                >
                  <rect x={x + 4} y={y + 4} width={w - 8} height={h - 8} rx="3" fill={s.free ? undefined : "url(#sg-hatch)"} />
                  <text x={x + 14} y={y + 28} className="sg-unit-id">{u.id}</text>
                  <text x={x + 14} y={y + 46} className="sg-unit-name">{t.name.replace("The ", "")}</text>
                  {u.id === selected && <circle cx={x + w - 18} cy={y + 20} r="8" className="sg-unit-dot" />}
                </g>
              );
            })}

            <g className="sg-plan-north" transform="translate(955 560)">
              <circle r="22" fill="#fbf8f2" stroke="#12302e" strokeOpacity=".2" />
              <path d="M0 -14 L6 6 L0 2 L-6 6Z" fill="#12302e" />
              <text y="-26" textAnchor="middle" className="sg-plan-lbl">N</text>
            </g>
          </svg>
          </div>
          <div className="sg-plan-key">
            <span><i className="k-free" />Free for your dates</span>
            <span><i className="k-booked" />Booked</span>
            <span><i className="k-sel" />Your pick</span>
          </div>
        </div>

        <aside className="sg-plan-side" aria-live="polite">
          {focus ? (
            <UnitCard
              unit={focus}
              arrive={arrive}
              nights={nights}
              status={status[focus.id]}
              chosen={focus.id === selected}
              onOpenType={onOpenType}
              onBook={onBook}
              onSelect={() => onSelect(focus.id)}
            />
          ) : (
            <div className="sg-plan-empty">
              <p className="sg-eyebrow">Choose your exact room</p>
              <p className="sg-plan-empty-t">Tap a room on the plan to see its view, its layout and the price for your dates.</p>
              <ul className="sg-plan-sum">
                {GROUPS.map((g) => {
                  const units = UNITS.filter((u) => TYPE[u.type].group === g.key);
                  const free = units.filter((u) => status[u.id].free).length;
                  return (
                    <li key={g.key}>
                      <button onClick={() => setGroup(g.key)}><span>{g.label}</span><em>{free} of {units.length} free</em></button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

function UnitCard({ unit, arrive, nights, status, chosen, onOpenType, onBook, onSelect }) {
  const t = TYPE[unit.type];
  const total = stayTotal(t.from, arrive, nights);
  return (
    <div className="sg-unit-card">
      <div className="sg-unit-card-top">
        <p className="sg-eyebrow">Room {unit.id} · {unit.floor === "ground" ? "Ground floor" : "Upper floor"}</p>
        <span className={"sg-badge " + (status.free ? "is-free" : "is-booked")}>{status.free ? "Free" : "Booked"}</span>
      </div>
      <h3>{t.name}</h3>
      <dl className="sg-unit-facts">
        <div><dt>View</dt><dd>{t.view}</dd></div>
        <div><dt>Bed</dt><dd>{t.bed}</dd></div>
        <div><dt>Sleeps</dt><dd>{t.sleeps}</dd></div>
        <div><dt>Size</dt><dd>{t.size}</dd></div>
      </dl>
      {status.free ? (
        <p className="sg-unit-price"><span>{nights} {Number(nights) === 1 ? "night" : "nights"}</span><strong>{money(total)}</strong></p>
      ) : (
        <p className="sg-unit-warn">Booked on at least one of your nights. Try other dates, or pick a free room.</p>
      )}
      {!status.fits && <p className="sg-unit-warn">Sleeps {t.sleeps}, which is fewer than your party.</p>}
      <div className="sg-unit-actions">
        {status.free && status.fits && (
          chosen
            ? <button className="sg-btn" onClick={() => onBook(unit.id)}>Request room {unit.id}</button>
            : <button className="sg-btn" onClick={onSelect}>Choose room {unit.id}</button>
        )}
        <button className="sg-link" onClick={() => onOpenType(t.key)}>Photos + floor plan →</button>
      </div>
    </div>
  );
}
