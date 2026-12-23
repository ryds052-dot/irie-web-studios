import { useEffect, useRef } from "react";

export const calm = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const plural = (n, one, many = one + "s") => `${n} ${Number(n) === 1 ? one : many}`;

export function Icon({ name, size = 20 }) {
  const d = {
    close: "M5 5l10 10M15 5L5 15",
    left: "M12 4l-6 6 6 6",
    right: "M8 4l6 6-6 6",
    down: "M5 8l5 5 5-5",
    check: "M4 10.5l4 4 8-9",
  }[name];
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
  );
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
