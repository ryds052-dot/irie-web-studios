import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { PROJECTS } from "../data/projects";

const base = (slug) => `/work/shots/${slug}`;

// The recording plays only while it is on screen, never with reduced motion or data saver,
// and always has a pause button. The still underneath is what loads first.
function useFilm(enabled) {
  const video = useRef(null);
  const wanted = useRef(true);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = video.current;
    if (!enabled || !el) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || navigator.connection?.saveData) wanted.current = false;
    const seen = new IntersectionObserver((entries) => {
      // a fast scroll can queue several entries; only the newest is true now
      const entry = entries.at(-1);
      if (!entry.isIntersecting) el.pause();
      else if (wanted.current) el.play().catch(() => {});
    }, { threshold: 0.35 });
    seen.observe(el);
    return () => seen.disconnect();
  }, [enabled]);

  const toggle = () => {
    const el = video.current;
    wanted.current = el.paused;
    if (el.paused) el.play().catch(() => {});
    else el.pause();
  };

  return { video, playing, setPlaying, toggle };
}

// A build shown in a plain window frame. view: "desktop" (home screen) or "detail" (inside page).
// film: play a recording of the real site being used, over the still.
export function ScreenShot({ project, view = "desktop", film = false, eager = false, sizes = "(min-width: 1200px) 1120px, 100vw" }) {
  const src = `${base(project.slug)}-${view}`;
  const { video, playing, setPlaying, toggle } = useFilm(film);
  const [started, setStarted] = useState(false);
  return (
    <div className="shot">
      <div className="shot-bar">
        <i aria-hidden="true" /><i aria-hidden="true" /><i aria-hidden="true" />
        <span aria-hidden="true">{project.title}</span>
        {film && (
          <button type="button" className="shot-toggle" onClick={toggle} aria-label={`${playing ? "Pause" : "Play"} the ${project.title} recording`}>
            <b className={playing ? "is-playing" : ""} aria-hidden="true" />
          </button>
        )}
      </div>
      <div className="shot-view">
        <img
          src={`${src}-1600.webp`}
          srcSet={`${src}-800.webp 800w, ${src}-1600.webp 1600w`}
          sizes={sizes}
          width="1600"
          height="1000"
          alt={project.shots[view]}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
        />
        {film && (
          <video
            ref={video}
            className={started ? "is-on" : ""}
            src={`/work/film/${project.slug}.mp4`}
            width="1280"
            height="800"
            preload="none"
            muted
            loop
            playsInline
            aria-hidden="true"
            tabIndex={-1}
            onPlaying={() => { setStarted(true); setPlaying(true); }}
            onPause={() => setPlaying(false)}
          />
        )}
      </div>
    </div>
  );
}

export function PhoneShot({ project, eager = false }) {
  return (
    <div className="shot-phone">
      <img
        src={`${base(project.slug)}-phone.webp`}
        width="560"
        height="1212"
        alt={project.shots.phone}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
      />
    </div>
  );
}

// Home page: one large build at a time, switched with tabs.
export function Showcase() {
  const [on, setOn] = useState(0);
  const tabs = useRef([]);

  const onKeyDown = (e) => {
    const last = PROJECTS.length - 1;
    const to = { ArrowRight: on === last ? 0 : on + 1, ArrowLeft: on === 0 ? last : on - 1, Home: 0, End: last }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    setOn(to);
    tabs.current[to]?.focus();
  };

  return (
    <div className="showcase">
      <div className="showcase-head">
        <h2 className="h3">Selected systems.</h2>
        <div className="showcase-tabs" role="tablist" aria-label="Selected systems" onKeyDown={onKeyDown}>
          {PROJECTS.map((p, i) => (
            <button
              key={p.slug}
              ref={(el) => { tabs.current[i] = el; }}
              type="button"
              role="tab"
              id={`show-tab-${p.slug}`}
              aria-controls={`show-${p.slug}`}
              aria-selected={on === i}
              tabIndex={on === i ? 0 : -1}
              onClick={() => setOn(i)}
            >
              {p.title}
            </button>
          ))}
        </div>
      </div>

      {PROJECTS.map((p, i) => (
        <div
          key={p.slug}
          role="tabpanel"
          id={`show-${p.slug}`}
          aria-labelledby={`show-tab-${p.slug}`}
          hidden={on !== i}
          className="showcase-panel"
        >
          <div className="stage" style={{ "--tone": p.tone }}>
            <ScreenShot project={p} film eager={i === 0} />
            <PhoneShot project={p} eager={i === 0} />
          </div>
          <div className="showcase-foot">
            <div>
              <p className="label">{p.sector}</p>
              <p className="showcase-line">{p.outcome}</p>
            </div>
            <Link to={`/work/${p.slug}`} className="btn btn-ghost">
              Read the case study <span className="sr-only">: {p.title}</span>
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
}

// Systems page: every build with its screen, name and result.
export function SystemsList() {
  return (
    <ul className="systems">
      {PROJECTS.map((p, i) => (
        <li key={p.slug}>
          <article className="system">
            <div className="stage" style={{ "--tone": p.tone }}>
              <ScreenShot project={p} film eager={i === 0} sizes="(min-width: 900px) 760px, 100vw" />
            </div>
            <div className="system-copy">
              <p className="label">{p.sector}</p>
              <h3 className="system-name">{p.title}</h3>
              <p className="body">{p.outcome}</p>
              <Link to={`/work/${p.slug}`} className="system-go" aria-label={`Read the ${p.title} case study`}>
                Read the case study <span aria-hidden="true">→</span>
              </Link>
            </div>
          </article>
        </li>
      ))}
    </ul>
  );
}
