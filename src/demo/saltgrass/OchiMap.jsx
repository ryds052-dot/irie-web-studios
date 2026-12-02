import { HOTEL_PIN, OCHI } from "./data";

// A stylised map of the coast around Ocho Rios. Not to scale.
const COAST = "M0 150 C80 138 150 160 220 160 S320 150 380 162 S470 176 520 168 S600 150 660 160 S760 150 820 140 S920 150 1000 136";

export default function OchiMap({ active, onPick }) {
  const a = OCHI[active];
  const mx = (HOTEL_PIN.x + a.x) / 2;
  const my = Math.max(HOTEL_PIN.y, a.y) + 46;
  return (
    <div className="sg-map">
      <svg viewBox="0 0 1000 420" className="sg-map-svg" role="group" aria-label="Map of places near the hotel, not to scale">
        <defs>
          <linearGradient id="sg-land" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1f4a45" />
            <stop offset="1" stopColor="#163a37" />
          </linearGradient>
        </defs>
        <rect width="1000" height="420" fill="#0f3633" />
        <path d={`${COAST} L1000 420 L0 420Z`} fill="url(#sg-land)" />
        <path d={COAST} fill="none" stroke="rgba(241,217,181,.55)" strokeWidth="2" />
        {/* hills */}
        {[[180, 300, 140], [470, 380, 190], [760, 330, 160]].map(([x, y, r], i) => (
          <g key={i} fill="none" stroke="rgba(244,238,228,.07)">
            <circle cx={x} cy={y} r={r * 0.4} /><circle cx={x} cy={y} r={r * 0.65} /><circle cx={x} cy={y} r={r} />
          </g>
        ))}
        {/* main road */}
        <path d="M0 196 C140 196 220 200 330 196 S520 200 640 192 S860 178 1000 172" fill="none" stroke="rgba(244,238,228,.18)" strokeWidth="3" />
        <path d="M470 196 C470 240 480 280 478 318 S560 350 600 362" fill="none" stroke="rgba(244,238,228,.12)" strokeWidth="2" />

        <text x="40" y="60" className="sg-map-lbl sg-map-sea">Caribbean Sea</text>
        <text x="500" y="226" textAnchor="middle" className="sg-map-lbl">Ocho Rios</text>
        <text x="960" y="404" textAnchor="end" className="sg-map-lbl sg-map-note">Not to scale</text>

        {/* route */}
        <path key={active} d={`M${HOTEL_PIN.x} ${HOTEL_PIN.y} Q${mx} ${my} ${a.x} ${a.y}`} className="sg-map-route" pathLength="1" />

        {/* places */}
        {OCHI.map((o, i) => (
          <g
            key={o.name}
            className={"sg-map-pin" + (i === active ? " is-on" : "")}
            transform={`translate(${o.x} ${o.y})`}
            role="button"
            tabIndex={0}
            aria-pressed={i === active}
            aria-label={`${o.name}, ${o.time} by car`}
            onClick={() => onPick(i)}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onPick(i))}
          >
            <circle r="22" className="sg-map-halo" />
            <circle r="9" className="sg-map-dot" />
            <text y={o.y > 300 ? 34 : -18} textAnchor="middle" className="sg-map-name">{o.name}</text>
          </g>
        ))}

        {/* hotel */}
        <g transform={`translate(${HOTEL_PIN.x} ${HOTEL_PIN.y})`} className="sg-map-hotel">
          <circle r="14" />
          <path d="M-6 3V-2l6-5 6 5v5z" />
          <text x="20" y="-12" className="sg-map-name">Saltgrass</text>
        </g>
      </svg>
      <p className="sg-map-tag" aria-live="polite"><strong>{a.time}</strong> by car to {a.name}</p>
    </div>
  );
}
