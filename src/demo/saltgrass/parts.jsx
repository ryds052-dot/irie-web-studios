import { useEffect, useRef } from "react";
import { PHOTOS } from "./data";

/* A photo slot. Pass `id` for a named slot in PHOTOS, or `photo` ({src, scene, alt}). */
// `inline` renders spans instead of figure, for use inside buttons.
export function Plate({ id, photo, className = "", caption = true, inline = false }) {
  const p = photo ?? PHOTOS[id];
  const Box = inline ? "span" : "figure";
  const Cap = inline ? "span" : "figcaption";
  if (p.src) {
    return (
      <Box className={`sg-plate ${className}`}>
        <img src={p.src} alt={inline ? "" : p.alt} loading="lazy" decoding="async" />
      </Box>
    );
  }
  return (
    <Box className={`sg-plate sg-scene-${p.scene} ${className}`} role={inline ? undefined : "img"} aria-label={inline ? undefined : p.alt}>
      <span className="sg-sky" aria-hidden="true" />
      <span className="sg-sun" aria-hidden="true" />
      <span className="sg-ground" aria-hidden="true" />
      {caption && <Cap className="sg-plate-cap">Photo · {p.alt}</Cap>}
    </Box>
  );
}

export function Icon({ name, size = 28 }) {
  const common = { width: size, height: size, viewBox: "0 0 28 28", fill: "none", stroke: "currentColor", strokeWidth: 1.4, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };
  switch (name) {
    case "car":
      return (<svg {...common}><path d="M4 17h20v4H4zM6 17l2.5-6h11L22 17" /><circle cx="9" cy="21" r="1.6" /><circle cx="19" cy="21" r="1.6" /></svg>);
    case "sun":
      return (<svg {...common}><circle cx="14" cy="15" r="4.5" /><path d="M14 5v3M5 15h3M20 15h3M7.6 8.6l2 2M20.4 8.6l-2 2M3 22h22" /></svg>);
    case "wave":
      return (<svg {...common}><path d="M3 12c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M3 18c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2" /></svg>);
    case "check":
      return (<svg {...common}><path d="M6 14.5l5 5 11-12" /></svg>);
    case "close":
      return (<svg {...common}><path d="M7 7l14 14M21 7L7 21" /></svg>);
    case "cal":
      return (<svg {...common}><rect x="4" y="6" width="20" height="18" rx="2" /><path d="M4 11h20M9 3v5M19 3v5" /></svg>);
    default:
      return (<svg {...common}><path d="M5 20.5 6.3 17A8.5 8.5 0 1 1 9.5 20z" /><path d="M10 12.5h8M10 15.5h5" /></svg>);
  }
}

/* A <dialog> that opens while `open` is true and reports closes (Esc, backdrop, button). */
export function Modal({ open, onClose, className, labelledBy, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      className={className}
      aria-labelledby={labelledBy}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      {open && children}
    </dialog>
  );
}
