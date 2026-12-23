import { useState } from "react";
import { LOWEST, MAX_NIGHTS, addDays, houseFull, iso, money, moneyShort, nightlyRate, niceDate, stayNights, todayIso } from "./data";
import { Icon, Modal, plural } from "./parts";

const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function monthDays(year, month) {
  const lead = (new Date(year, month, 1, 12).getDay() + 6) % 7; // Monday first
  const count = new Date(year, month + 1, 0).getDate();
  return [...Array(lead).fill(null), ...Array.from({ length: count }, (_, i) => iso(new Date(year, month, i + 1, 12)))];
}
const gap = (a, b) => Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5);

function Month({ year, month, from, to, onPick, onPeek }) {
  const min = addDays(todayIso(), 1);
  const label = new Date(year, month, 1, 12).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  return (
    <div className="sg-cal-month">
      <h3>{label}</h3>
      <div className="sg-cal-grid">
        {WEEK.map((w) => <span key={w} className="sg-cal-w" aria-hidden="true">{w}</span>)}
        {monthDays(year, month).map((day, i) => {
          if (!day) return <span key={`x${i}`} />;
          const past = day < min, full = !past && houseFull(day);
          const rate = nightlyRate(LOWEST, day);
          const cls = ["sg-cal-d", day === from && "is-from", day === to && "is-to", to && day > from && day < to && "is-in", full && "is-full"].filter(Boolean).join(" ");
          return (
            <button
              key={day} type="button" disabled={past} className={cls} data-day={day}
              aria-pressed={day === from || day === to}
              aria-label={`${niceDate(day, { weekday: "long", day: "numeric", month: "long" })}${full ? ", house full" : past ? "" : `, from ${money(rate)}`}`}
              onClick={() => onPick(day)} onPointerEnter={() => onPeek(day)} onFocus={() => onPeek(day)}
            >
              <span>{Number(day.slice(8))}</span>
              <small>{past ? "" : full ? "Full" : moneyShort(rate)}</small>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Body({ arrive, nights, onSave, onClose }) {
  const [from, setFrom] = useState(arrive);
  const [to, setTo] = useState(addDays(arrive, nights));
  const [peek, setPeek] = useState(null);
  const [note, setNote] = useState("");
  const [cursor, setCursor] = useState(() => ({ y: Number(arrive.slice(0, 4)), m: Number(arrive.slice(5, 7)) - 1 }));
  const now = new Date();
  const atStart = cursor.y === now.getFullYear() && cursor.m === now.getMonth();
  const shift = (d) => setCursor((c) => ({ y: c.y + Math.floor((c.m + d) / 12), m: (((c.m + d) % 12) + 12) % 12 }));
  const next = cursor.m === 11 ? { y: cursor.y + 1, m: 0 } : { y: cursor.y, m: cursor.m + 1 };

  const problem = (a, b) => {
    const n = gap(a, b);
    if (n > MAX_NIGHTS) return `Stays run up to ${MAX_NIGHTS} nights. Pick an earlier day to leave.`;
    const full = stayNights(a, n).find(houseFull);
    return full ? `The house is full on ${niceDate(full)}. Pick a day before that to leave.` : "";
  };
  const pick = (day) => {
    setNote("");
    if (to || day <= from) {
      if (houseFull(day)) return setNote(`The house is full on ${niceDate(day)}. Pick another day to arrive.`);
      setFrom(day);
      setTo(null);
      return;
    }
    const p = problem(from, day);
    if (p) return setNote(p);
    setTo(day);
  };
  const end = to ?? (peek && peek > from && !problem(from, peek) ? peek : null);
  const n = to ? gap(from, to) : 0;

  return (
    <div className="sg-cal">
      <div className="sg-cal-head">
        <h2 id="sg-cal-t">{to ? "Your nights" : "Now pick the day you leave"}</h2>
        <button type="button" onClick={onClose} aria-label="Close calendar" className="sg-x"><Icon name="close" /></button>
      </div>
      <div className="sg-cal-body">
        <button type="button" className="sg-cal-step" onClick={() => shift(-1)} disabled={atStart} aria-label="Earlier month"><Icon name="left" /></button>
        <div className="sg-cal-months" onPointerLeave={() => setPeek(null)}>
          {[cursor, next].map((c) => <Month key={`${c.y}-${c.m}`} year={c.y} month={c.m} from={from} to={end} onPick={pick} onPeek={setPeek} />)}
        </div>
        <button type="button" className="sg-cal-step" onClick={() => shift(1)} aria-label="Later month"><Icon name="right" /></button>
      </div>
      <div className="sg-cal-foot">
        <p aria-live="polite">
          {note || (to
            ? <><strong>{niceDate(from)} to {niceDate(to)}</strong> {plural(n, "night")}</>
            : <><strong>Arriving {niceDate(from)}</strong> Prices are the lowest room that night</>)}
        </p>
        <button type="button" className="sg-btn" disabled={!to} onClick={() => onSave({ arrive: from, nights: n })}>Use these dates</button>
      </div>
    </div>
  );
}

export default function Calendar({ open, onClose, ...rest }) {
  return (
    <Modal open={open} onClose={onClose} className="sg-dialog sg-dialog-cal" labelledBy="sg-cal-t">
      <Body onClose={onClose} {...rest} />
    </Modal>
  );
}
