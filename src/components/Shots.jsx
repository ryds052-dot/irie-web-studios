import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { PROJECTS } from "../data/projects";

const base = (slug) => `/work/shots/${slug}`;

// A build shown in a plain window frame. view: "desktop" (home screen) or "detail" (inside page).
export function ScreenShot({ project, view = "desktop", eager = false, sizes = "(min-width: 1200px) 1120px, 100vw" }) {
  const src = `${base(project.slug)}-${view}`;
  return (
    <div className="shot">
      <div className="shot-bar" aria-hidden="true"><i /><i /><i /><span>{project.title}</span></div>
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
          <div className="stage">
            <ScreenShot project={p} eager={i === 0} />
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
          <Link to={`/work/${p.slug}`} className="system">
            <ScreenShot project={p} eager={i === 0} sizes="(min-width: 900px) 680px, 100vw" />
            <div className="system-copy">
              <p className="label">{p.sector}</p>
              <h3 className="system-name">{p.title}</h3>
              <p className="body">{p.outcome}</p>
              <span className="system-go">Read the case study <span aria-hidden="true">→</span></span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
