import { useRef, useState } from "react";
import { TYPE, UNITS, money, stayTotal, unitFree } from "./data";
import { Icon, Modal, Plate } from "./parts";

function FloorPlan({ plan, name }) {
  return (
    <svg viewBox="-4 -4 308 208" className="sg-fp" role="img" aria-label={`Floor plan of the ${name}`}>
      {plan.map(([x, y, w, h, label]) => {
        const outside = /Balcony|Patio|veranda|Porch/i.test(label);
        return (
          <g key={label}>
            <rect x={x} y={y} width={w} height={h} className={outside ? "sg-fp-out" : "sg-fp-in"} />
            <text x={x + w / 2} y={y + h / 2 + 4} textAnchor="middle" className="sg-fp-t">{label}</text>
          </g>
        );
      })}
      <rect x="0" y="0" width="300" height="200" fill="none" stroke="#12302e" strokeWidth="3" />
    </svg>
  );
}

function Body({ typeKey, arrive, nights, guests, selected, onPickUnit, onClose }) {
  const t = TYPE[typeKey];
  const [shot, setShot] = useState(0);
  const swipe = useRef(null);
  const n = t.gallery.length;
  const step = (d) => setShot((s) => (s + d + n) % n);
  const units = UNITS.filter((u) => u.type === typeKey);
  const total = stayTotal(t.from, arrive, nights);
  const tooSmall = t.sleeps < Number(guests);

  return (
    <div className="sg-drawer-in">
      <div className="sg-drawer-head">
        <p className="sg-eyebrow">{t.view}</p>
        <button className="sg-drawer-x" onClick={onClose} aria-label="Close"><Icon name="close" size={20} /></button>
      </div>
      <h2 id="sg-drawer-t">{t.name}</h2>

      <div className="sg-gal">
        <div
          className="sg-gal-stage"
          role="group"
          aria-roledescription="carousel"
          aria-label={`${t.name} photos, ${shot + 1} of ${n}. Use the arrow keys or swipe.`}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
            if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
          }}
          onPointerDown={(e) => { swipe.current = e.clientX; }}
          onPointerUp={(e) => {
            const dx = e.clientX - (swipe.current ?? e.clientX);
            swipe.current = null;
            if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
          }}
        >
          <Plate photo={t.gallery[shot]} className="sg-gal-main" key={shot} />
          <button type="button" className="sg-gal-nav sg-gal-prev" onClick={() => step(-1)} aria-label="Previous photo">←</button>
          <button type="button" className="sg-gal-nav sg-gal-next" onClick={() => step(1)} aria-label="Next photo">→</button>
          <span className="sg-gal-count" aria-hidden="true">{shot + 1} / {n}</span>
        </div>
        <div className="sg-gal-thumbs" role="group" aria-label="Photos">
          {t.gallery.map((g, i) => (
            <button key={g.alt} aria-pressed={i === shot} aria-label={g.alt} onClick={() => setShot(i)}>
              <Plate photo={g} caption={false} inline />
            </button>
          ))}
        </div>
      </div>

      <p className="sg-drawer-note">{t.note}</p>

      <dl className="sg-unit-facts sg-drawer-facts">
        <div><dt>Bed</dt><dd>{t.bed}</dd></div>
        <div><dt>Sleeps</dt><dd>{t.sleeps}</dd></div>
        <div><dt>Size</dt><dd>{t.size}</dd></div>
        <div><dt>From</dt><dd>{money(t.from)}/night</dd></div>
      </dl>

      <h3 className="sg-drawer-h">Floor plan</h3>
      <FloorPlan plan={t.plan} name={t.name} />

      <h3 className="sg-drawer-h">In the room</h3>
      <ul className="sg-amen">
        {t.amenities.map((a) => <li key={a}><Icon name="check" size={16} />{a}</li>)}
      </ul>

      <h3 className="sg-drawer-h">Pick your room</h3>
      <p className="sg-drawer-sub">{money(total)} for {nights} {Number(nights) === 1 ? "night" : "nights"} from your arrival date.{tooSmall ? ` Sleeps ${t.sleeps}, fewer than your ${guests} guests.` : ""}</p>
      <ul className="sg-drawer-units">
        {units.map((u) => {
          const free = unitFree(u.id, arrive, nights);
          return (
            <li key={u.id}>
              <button disabled={!free || tooSmall} aria-pressed={u.id === selected} onClick={() => onPickUnit(u.id)}>
                <strong>Room {u.id}</strong>
                <span>{u.floor === "ground" ? "Ground" : "Upper"} floor</span>
                <em>{free ? (u.id === selected ? "Chosen" : "Free") : "Booked"}</em>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function RoomDrawer({ typeKey, onClose, ...rest }) {
  return (
    <Modal open={Boolean(typeKey)} onClose={onClose} className="sg-drawer" labelledBy="sg-drawer-t">
      {typeKey && <Body key={typeKey} typeKey={typeKey} onClose={onClose} {...rest} />}
    </Modal>
  );
}
