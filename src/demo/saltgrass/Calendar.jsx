import { useEffect, useRef, useState } from "react";
import { LOWEST, addDays, houseFull, iso, moneyShort, nightlyRate, todayIso } from "./data";
import { Icon } from "./parts";

const WEEK = ["M", "T", "W", "T", "F", "S", "S"];

function monthDays(year, month) {
  const first = new Date(year, month, 1, 12);
  const lead = (first.getDay() + 6) % 7; // Monday first
  const count = new Date(year, month + 1, 0).getDate();
  return [...Array(lead).fill(null), ...Array.from({ length: count }, (_, i) => iso(new Date(year, month, i + 1, 12)))];
}

function Month({ year, month, arrive, nights, onPick }) {
  const min = addDays(todayIso(), 1);
  const end = addDays(arrive, Number(nights));
  const label = new Date(year, month, 1, 12).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  return (
    <div className="sg-cal-month">
      <p className="sg-cal-title">{label}</p>
      <div className="sg-cal-grid" role="grid" aria-label={label}>
        {WEEK.map((w, i) => <span key={i} className="sg-cal-w" aria-hidden="true">{w}</span>)}
        {monthDays(year, month).map((day, i) => {
          if (!day) return <span key={`x${i}`} />;
          const past = day < min;
          const full = !past && houseFull(day);
          const inStay = day >= arrive && day < end;
          const rate = nightlyRate(LOWEST, day);
          const n = Number(day.slice(8));
          return (
            <button
              key={day}
              type="button"
              disabled={past || full}
              className={"sg-cal-d" + (inStay ? " is-stay" : "") + (day === arrive ? " is-start" : "") + (full ? " is-full" : "") + (rate > LOWEST * 1.2 ? " is-peak" : "")}
              aria-pressed={day === arrive}
              aria-label={`${new Date(day + "T12:00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}${full ? ", fully booked" : past ? "" : `, from US$${rate}`}`}
              onClick={() => onPick(day)}
            >
              <span className="sg-cal-n">{n}</span>
              <span className="sg-cal-p">{past ? "" : full ? "Full" : moneyShort(rate)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function Calendar({ arrive, nights, onPick, onClose }) {
  const ref = useRef(null);
  const a = new Date(arrive + "T12:00:00");
  const [cursor, setCursor] = useState({ y: a.getFullYear(), m: a.getMonth() });
  const now = new Date();
  const atStart = cursor.y === now.getFullYear() && cursor.m === now.getMonth();
  const next = cursor.m === 11 ? { y: cursor.y + 1, m: 0 } : { y: cursor.y, m: cursor.m + 1 };

  useEffect(() => {
    const down = (e) => ref.current && !ref.current.contains(e.target) && !e.target.closest?.("[data-cal-toggle]") && onClose();
    const key = (e) => e.key === "Escape" && onClose();
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    ref.current?.querySelector(".sg-cal-d.is-start, .sg-cal-d:not(:disabled)")?.focus({ preventScroll: true });
    return () => { document.removeEventListener("pointerdown", down); document.removeEventListener("keydown", key); };
  }, [onClose]);

  const shift = (d) => setCursor((c) => {
    const m = c.m + d;
    return { y: c.y + Math.floor(m / 12), m: ((m % 12) + 12) % 12 };
  });

  return (
    <div className="sg-cal" ref={ref} role="dialog" aria-label="Choose your arrival date">
      <div className="sg-cal-head">
        <p><strong>Arrival</strong> · prices are the lowest nightly rate</p>
        <div className="sg-cal-nav">
          <button type="button" onClick={() => shift(-1)} disabled={atStart} aria-label="Previous month">←</button>
          <button type="button" onClick={() => shift(1)} aria-label="Next month">→</button>
          <button type="button" onClick={onClose} aria-label="Close calendar" className="sg-cal-x"><Icon name="close" size={18} /></button>
        </div>
      </div>
      <div className="sg-cal-months">
        <Month year={cursor.y} month={cursor.m} arrive={arrive} nights={nights} onPick={onPick} />
        <Month year={next.y} month={next.m} arrive={arrive} nights={nights} onPick={onPick} />
      </div>
      <div className="sg-cal-key">
        <span><i className="k-stay" />Your stay</span>
        <span><i className="k-peak" />Peak nights</span>
        <span><i className="k-full" />Fully booked</span>
      </div>
    </div>
  );
}
