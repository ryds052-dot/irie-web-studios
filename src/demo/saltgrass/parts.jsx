import { useEffect, useRef, useState } from "react";
import { PHOTOS } from "./data";

const calm = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* A room's photos stacked: hovering or focusing the card plays through them. */
export function RoomShow({ gallery, className = "" }) {
  const [i, setI] = useState(0);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!on || calm()) return;
    const t = setInterval(() => setI((n) => (n + 1) % gallery.length), 1300);
    return () => clearInterval(t);
  }, [on, gallery.length]);
  const ref = useRef(null);
  // listen on the card around the photo, since a button overlays it
  useEffect(() => {
    const card = ref.current?.parentElement;
    if (!card) return;
    const start = (e) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      setOn(true);
      setI((n) => (n + 1) % gallery.length);
    };
    const stop = () => { setOn(false); setI(0); };
    card.addEventListener("pointerenter", start);
    card.addEventListener("pointerleave", stop);
    card.addEventListener("focusin", start);
    card.addEventListener("focusout", stop);
    return () => {
      card.removeEventListener("pointerenter", start);
      card.removeEventListener("pointerleave", stop);
      card.removeEventListener("focusin", start);
      card.removeEventListener("focusout", stop);
    };
  }, [gallery.length]);
  return (
    <figure ref={ref} className={`sg-plate sg-show ${className}`}>
      {gallery.map((g, n) => (
        <img key={g.src + n} src={g.src} alt={n === 0 ? g.alt : ""} aria-hidden={n === 0 ? undefined : true}
          className={n === i ? "is-on" : ""} loading="lazy" decoding="async" />
      ))}
      <span className="sg-show-ticks" aria-hidden="true">
        {gallery.map((g, n) => <span key={n} className={n === i ? "is-on" : ""} />)}
      </span>
    </figure>
  );
}

/* A number that counts up the first time it scrolls into view. */
export function CountUp({ to, suffix = "" }) {
  const ref = useRef(null);
  const [n, setN] = useState(to);
  useEffect(() => {
    const el = ref.current;
    if (!el || calm() || !("IntersectionObserver" in window)) return;
    let raf;
    setN(0);
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t) => {
        const k = Math.min(1, (t - t0) / 1400);
        setN(Math.round(to * (1 - Math.pow(1 - k, 3))));
        if (k < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [to]);
  return <span ref={ref}>{n}{suffix}</span>;
}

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
