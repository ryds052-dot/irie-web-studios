import { useEffect, useRef, useState } from "react";
import { SCENES } from "./scenes";
import { calm } from "./parts";

const BASE = "/demo/saltgrass/walk-";
const clamp = (x) => Math.min(1, Math.max(0, x));

// The opening of the site: scroll and you walk in from the pool, through the
// front door, out to dinner, and wake up to breakfast. `captions` holds one
// block per scene; children sit over the first scene (the booking bar).
export default function Walk({ captions, children }) {
  const root = useRef(null);
  const host = useRef(null);
  const img = useRef(null);
  const walk = useRef(null);
  const [live, setLive] = useState(false);
  const [plain, setPlain] = useState(false); // no WebGL or reduced motion: photographs that change
  const [scene, setScene] = useState(0);

  useEffect(() => {
    if (calm()) { setPlain(true); return; }
    let gone = false, w = null;
    // a fresh canvas per mount: a released context cannot be reused
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    host.current.appendChild(canvas);
    Promise.all([import("./walk"), img.current.decode().catch(() => {})])
      .then(([{ createWalk }]) => {
        if (gone) return;
        w = createWalk(canvas, SCENES, { small: window.innerWidth < 900, first: img.current.currentSrc });
        if (!w) { setPlain(true); return; }
        walk.current = w;
        root.current.dispatchEvent(new Event("walk"));
        return w.ready.then(() => !gone && setLive(true));
      })
      .catch(() => { if (!gone) setPlain(true); });
    const aim = (e) => e.pointerType === "mouse" && w?.aim((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    window.addEventListener("pointermove", aim, { passive: true });
    return () => {
      gone = true;
      window.removeEventListener("pointermove", aim);
      w?.dispose();
      walk.current = null;
      canvas.remove();
    };
  }, []);

  // scroll position, measured in scenes, drives the camera and the captions
  useEffect(() => {
    const el = root.current;
    let raf = 0;
    const read = () => {
      raf = 0;
      const run = el.offsetHeight - window.innerHeight;
      const at = clamp(-el.getBoundingClientRect().top / Math.max(1, run)) * SCENES.length * 0.9999;
      walk.current?.go(at);
      setScene(Math.floor(at));
      el.querySelectorAll(".sg-cap").forEach((c, i) => {
        const t = at - i;
        // the first caption is there on arrival; the rest come and go
        const on = i === 0 ? 1 - clamp((t - 0.12) / 0.16)
          : i === SCENES.length - 1 ? clamp((t - 0.06) / 0.12)
          : clamp((t - 0.06) / 0.12) * (1 - clamp((t - 0.48) / 0.12));
        c.style.opacity = on.toFixed(3);
        c.style.translate = `0 ${((i === 0 ? 0 : 1 - clamp((t - 0.06) / 0.12)) * 40).toFixed(1)}px`;
        c.inert = on < 0.4;
      });
    };
    const on = () => { raf ||= requestAnimationFrame(read); };
    read();
    el.addEventListener("walk", on);
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("walk", on);
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, []);

  const jump = (i) => {
    const el = root.current;
    const run = el.offsetHeight - window.innerHeight;
    const top = el.getBoundingClientRect().top + window.scrollY + (run * (i + (i ? 0.24 : 0))) / SCENES.length;
    window.scrollTo({ top, behavior: "auto" });
  };

  return (
    <section id="top" className={"sg-walk is-" + SCENES[scene].key} ref={root} aria-label="Walk through the house">
      <div className="sg-walk-pin">
        <div className={"sg-walk-view" + (live ? " is-live" : "")} ref={host}>
          <img
            ref={img}
            className={scene === 0 ? "is-on" : ""}
            src={`${BASE}arrive-m.webp`}
            srcSet={`${BASE}arrive-m.webp 1600w, ${BASE}arrive.webp 2560w`}
            sizes="max(100vw, 179svh)"
            width="2560" height="1434"
            fetchPriority="high"
            alt="Saltgrass House at dusk: a white two-storey house with green shutters beside a long pool on the sea wall"
          />
          {plain && SCENES.slice(1).map((s, i) => (
            <img key={s.key} src={`${BASE}${s.key}.webp`} alt="" loading="lazy" className={scene === i + 1 ? "is-on" : ""} />
          ))}
        </div>
        <div className="sg-walk-shade" aria-hidden="true" />
        {captions.map((c, i) => <div className="sg-cap" key={SCENES[i].key}>{c}{i === 0 && children}</div>)}
        <ol className="sg-walk-nav" aria-label="Jump to a room">
          {SCENES.map((s, i) => (
            <li key={s.key}><button onClick={() => jump(i)} aria-current={i === scene ? "step" : undefined}>{s.label}</button></li>
          ))}
        </ol>
      </div>
    </section>
  );
}
