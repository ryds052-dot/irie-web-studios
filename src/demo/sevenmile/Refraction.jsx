import { useEffect } from "react";
import { DUR, decay } from "../../motion";

// SIGNATURE: water refraction on the hero headline.
// SVG feTurbulence -> feDisplacementMap, one filter per headline line. The visitor's
// pointer, finger or scroll disturbs the water; the line under the pointer moves most
// and its neighbours less, so the ripple follows the hand. When input stops it settles
// over --dur-slow and the filters are removed, so idle cost is zero. No WebGL.

const ID = "sm-refract";
const LINES = 4;
// Per CSS pixel: long horizontal swells, like a surface seen from below.
const FREQ = { x: 0.011, y: 0.028 };
const SEEDS = [11, 23, 37, 51];

export function RefractDefs() {
  return (
    <svg className="sm-refract-defs" aria-hidden="true" focusable="false">
      {SEEDS.slice(0, LINES).map((seed, i) => (
        <filter
          key={seed}
          id={`${ID}-${i}`}
          x="-4%" y="-20%" width="108%" height="140%"
          primitiveUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          {/* one octave: a second one reads as jitter, not water */}
          <feTurbulence type="fractalNoise" baseFrequency={`${FREQ.x} ${FREQ.y}`} numOctaves="1" seed={seed} result="wave" />
          <feDisplacementMap in="SourceGraphic" in2="wave" scale="0" xChannelSelector="R" yChannelSelector="G" result="bent" />
          {/* displacement samples the nearest pixel; a sub-pixel soften, scaled with energy, hides the stair-steps */}
          <feGaussianBlur in="bent" stdDeviation="0" />
        </filter>
      ))}
    </svg>
  );
}

const canFilter = () =>
  typeof CSS !== "undefined" && typeof CSS.supports === "function" && CSS.supports("filter", `url(#${ID}-0)`);

// zone: the element that listens (the hero). target: the headline, whose children are the lines.
export function useRefraction(zoneRef, targetRef) {
  useEffect(() => {
    const zone = zoneRef.current;
    const head = targetRef.current;
    if (!zone || !head || !canFilter()) return; // fallback: the still headline

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const lite = coarse || (navigator.hardwareConcurrency || 8) <= 4 || navigator.connection?.saveData;
    const MAX = lite ? 14 : 24; // peak displacement in px

    const lines = [...head.children].slice(0, LINES).map((el, i) => {
      const f = document.getElementById(`${ID}-${i}`);
      return {
        el,
        url: `url(#${ID}-${i})`,
        turb: f.querySelector("feTurbulence"),
        disp: f.querySelector("feDisplacementMap"),
        soft: f.querySelector("feGaussianBlur"),
        target: 0, // input energy, decays over --dur-slow
        energy: 0, // what is shown, follows target over --dur-base
        on: false,
        phase: i * 1.7,
      };
    });

    let raf = 0;
    let last = 0;
    let clock = 0;
    let visible = true;
    let px = null;
    let py = null;
    let lastY = window.scrollY;

    const park = (l) => {
      l.target = l.energy = 0;
      l.disp.setAttribute("scale", "0");
      l.soft.setAttribute("stdDeviation", "0");
      l.el.style.filter = "";
      l.on = false;
    };
    const rest = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      lines.forEach(park);
    };

    const frame = (now) => {
      const dt = Math.min(now - last, 64);
      last = now;
      clock += dt;
      const fall = decay(dt, DUR.slow);
      const rise = 1 - decay(dt, DUR.base);
      let live = false;
      for (const l of lines) {
        if (!l.on) continue;
        l.target *= fall;
        l.energy += (l.target - l.energy) * rise;
        if (l.target < 0.003 && l.energy < 0.003) { park(l); continue; }
        live = true;
        l.disp.setAttribute("scale", (l.energy * MAX).toFixed(2));
        l.soft.setAttribute("stdDeviation", Math.min(0.6, l.energy).toFixed(2));
        // the swell drifts while it is disturbed, so it reads as water, not a warp
        const fx = FREQ.x * (1 + 0.12 * Math.sin(clock / 640 + l.phase));
        const fy = FREQ.y * (1 + 0.1 * Math.sin(clock / 520 + l.phase + 1.3));
        l.turb.setAttribute("baseFrequency", `${fx.toFixed(5)} ${fy.toFixed(5)}`);
      }
      raf = live ? requestAnimationFrame(frame) : 0;
    };

    // weights: how much each line feels this input (1 = all of it)
    const kick = (amount, weights) => {
      if (reduce.matches || !visible || amount <= 0) return;
      lines.forEach((l, i) => {
        const a = amount * weights[i];
        if (a < 0.004) return;
        l.target = Math.min(1, l.target + a);
        if (!l.on) { l.on = true; l.el.style.filter = l.url; }
      });
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    };

    // gaussian falloff by vertical distance from the pointer to each line's centre
    const near = (y) => lines.map((l) => {
      const r = l.el.getBoundingClientRect();
      const d = (y - (r.top + r.height / 2)) / (r.height * 0.85);
      return Math.exp(-d * d);
    });
    const ALL = lines.map(() => 1);

    const onMove = (e) => {
      if (!e.isPrimary) return;
      const dist = px === null ? 0 : Math.hypot(e.clientX - px, e.clientY - py);
      px = e.clientX;
      py = e.clientY;
      kick(Math.min(0.3, dist / 80), near(e.clientY));
    };
    const onDown = (e) => {
      if (!e.isPrimary) return;
      px = e.clientX;
      py = e.clientY;
      kick(0.55, near(e.clientY)); // a tap is a drop in the water
    };
    const onLeave = () => { px = py = null; };
    const onScroll = () => {
      const y = window.scrollY;
      const d = Math.abs(y - lastY);
      lastY = y;
      if (visible && d) kick(Math.min(0.18, d / 260), ALL);
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) rest();
    });
    io.observe(zone);

    const onPref = () => reduce.matches && rest();
    zone.addEventListener("pointermove", onMove, { passive: true });
    zone.addEventListener("pointerdown", onDown, { passive: true });
    zone.addEventListener("pointerleave", onLeave, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    reduce.addEventListener("change", onPref);

    return () => {
      rest();
      io.disconnect();
      zone.removeEventListener("pointermove", onMove);
      zone.removeEventListener("pointerdown", onDown);
      zone.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      reduce.removeEventListener("change", onPref);
    };
  }, [zoneRef, targetRef]);
}
