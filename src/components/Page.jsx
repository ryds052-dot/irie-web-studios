import { Link } from "react-router-dom";

// Eyebrow with index and hairline rule: CAPABILITIES / 01 ————
export function Eyebrow({ children, n, className = "" }) {
  return (
    <p className={`eyebrow ${className}`}>
      <span>{children}</span>
      {n && (
        <>
          <span className="sep" aria-hidden="true">/</span>
          <span className="n">{n}</span>
        </>
      )}
    </p>
  );
}

// Structured header band at the top of every inner page.
export function PageBand({ eyebrow, n = "01", title, children }) {
  return (
    <header className="band surface">
      <div className="wrap">
        <Eyebrow n={n}>{eyebrow}</Eyebrow>
        <h1 className="display">{title}</h1>
        {children && <p className="lede">{children}</p>}
      </div>
    </header>
  );
}

export function SectionHead({ eyebrow, n, title, children }) {
  return (
    <div className="sec-head">
      <Eyebrow n={n}>{eyebrow}</Eyebrow>
      <div>
        <h2 className="h2">{title}</h2>
        {children && <p className="lede mt-4">{children}</p>}
      </div>
    </div>
  );
}

export function Closer({
  eyebrow = "Start a project",
  title = "Define the scope.",
  body = "Tell us what you are building, fixing or automating. A principal replies within one business day.",
  primary = ["Book technical discovery", "/contact"],
  secondary,
}) {
  return (
    <section className="block surface closer">
      <div className="wrap closer-inner">
        <div>
          <Eyebrow>{eyebrow}</Eyebrow>
          <h2 className="h2">{title}</h2>
          <p className="lede">{body}</p>
        </div>
        <div className="cta-row">
          <Link to={primary[1]} className="btn btn-primary">{primary[0]}</Link>
          {secondary && (
            <Link to={secondary[1]} className="btn btn-text">
              {secondary[0]} <span className="arr" aria-hidden="true">→</span>
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
