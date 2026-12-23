import { useState } from "react";
import { ROOM_TYPES, UNITS, money, stayTotal, unitFree } from "./data";
import { plural } from "./parts";

// Six tall windows side by side. Open one and the rest step back.
export default function Rooms({ arrive, nights, guests, onDetails, onBook }) {
  const [open, setOpen] = useState(0);
  return (
    <ul className="sg-windows">
      {ROOM_TYPES.map((t, i) => {
        const on = i === open;
        const units = UNITS.filter((u) => u.type === t.key).map((u) => ({ ...u, free: unitFree(u.id, arrive, nights) }));
        const small = t.sleeps < guests;
        const none = !units.some((u) => u.free);
        return (
          <li key={t.key} className={on ? "is-open" : ""}>
            <img src={t.gallery[0].src} alt={t.gallery[0].alt} loading="lazy" style={{ objectPosition: t.crop }} />
            <button className="sg-window-tab" onClick={() => setOpen(i)} aria-expanded={on} aria-controls={`win-${t.key}`}>
              <span>{t.name}</span><b>{money(t.from)}</b>
            </button>
            <div className="sg-window-in" id={`win-${t.key}`} inert={!on}>
              <h3>{t.name}</h3>
              <p>{t.note}</p>
              <p className="sg-window-price"><strong>{money(stayTotal(t.from, arrive, nights))}</strong> for {plural(nights, "night")}, sleeps {t.sleeps}</p>
              <div className="sg-window-go">
                {units.map((u) => (
                  <button key={u.id} className="sg-btn" disabled={!u.free || small} onClick={() => onBook(u.id)}>
                    {u.free ? `Request ${u.id}` : `${u.id} is booked`}
                  </button>
                ))}
                <button className="sg-link" onClick={() => onDetails(t.key)}>Photos and floor plan</button>
              </div>
              {(small || none) && <p className="sg-window-warn">{small ? `Too small for ${guests} guests.` : "Booked on your dates. Try moving your stay."}</p>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
