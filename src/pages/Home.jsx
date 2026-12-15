import { useState } from "react";
import { Link } from "react-router-dom";
import Seo from "../components/Seo";
import { Eyebrow, SectionHead, Closer } from "../components/Page";
import { CREDIBILITY, PILLARS, PROCESS, FAQS, META } from "../data/firm";
import { PROJECTS } from "../data/projects";

const meta = META["/"];

export default function Home() {
  const [open, setOpen] = useState(-1);

  return (
    <>
      <Seo title={meta.t} description={meta.d} path="/" />

      {/* hero */}
      <section className="hero surface">
        <div className="wrap">
          <div className="hero-meta">
            <p className="mono text-mute">Software engineering · Digital infrastructure</p>
            <span className="status">Kingston · Global delivery</span>
          </div>

          <h1 className="display">
            Custom software.
            <br />
            <span className="soft">Engineered to scale.</span>
          </h1>

          <p className="lede">
            We architect and ship custom web applications, operational automation, and hardened digital
            infrastructure for ambitious businesses worldwide. Principal-led engineering, scoped in writing
            before a dollar moves.
          </p>

          <div className="cta-row">
            <Link to="/contact" className="btn btn-primary">Book technical discovery</Link>
            <Link to="/work" className="btn btn-text">
              Explore systems <span className="arr" aria-hidden="true">→</span>
            </Link>
          </div>

          <ul className="hgrid hgrid-4 cred mt-14 md:mt-24" aria-label="How we work">
            {CREDIBILITY.map(([n, k, v]) => (
              <li key={k} className="cell">
                <span className="cell-n">{n}</span>
                <p className="cred-k">{k}</p>
                <p className="cred-v">{v}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* capabilities */}
      <section className="block">
        <div className="wrap rise">
          <SectionHead eyebrow="Capabilities" n="01.1" title="Four disciplines. One accountable team.">
            Every engagement is architected from scratch around the system you need, not a template you have to fit.
          </SectionHead>
          <div className="hgrid hgrid-2">
            {PILLARS.map((p) => (
              <Link key={p.n} to="/services" className="cell cell-lg">
                <span className="cell-n">{p.n}</span>
                <h3 className="h3">{p.title}</h3>
                <p className="body">{p.body}</p>
              </Link>
            ))}
          </div>
          <div className="mt-8">
            <Link to="/services" className="link">View capabilities and engagement models <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </section>

      {/* systems */}
      <section className="block">
        <div className="wrap rise">
          <SectionHead eyebrow="Systems" n="01.2" title="Selected systems.">
            Working preview builds across private real estate, food ordering and hospitality. Open one and use it the way a customer would.
          </SectionHead>
          <ul className="index">
            {PROJECTS.map((p, i) => (
              <li key={p.slug}>
                <Link to={`/work/${p.slug}`} className="index-row">
                  <span className="index-n">{String(i + 1).padStart(2, "0")}</span>
                  <span className="index-name">{p.title}</span>
                  <span className="index-meta">{p.outcome}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* process */}
      <section className="block">
        <div className="wrap rise">
          <SectionHead eyebrow="Process" n="01.3" title="Scoped before a line is written.">
            A fixed sequence from first call to production, with the scope and fee agreed in writing up front.
          </SectionHead>
          <ol className="hgrid hgrid-4 hgrid-stack">
            {PROCESS.map(([n, t, d]) => (
              <li key={n} className="cell">
                <span className="cell-n">{n}</span>
                <h3 className="h3">{t}</h3>
                <p className="body">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* faq */}
      <section className="block">
        <div className="wrap rise">
          <div className="sec-head mb-0">
            <Eyebrow n="01.4">Questions</Eyebrow>
            <div className="faq">
              {FAQS.map(([q, a], i) => (
                <div key={q} className="faq-item">
                  <button
                    type="button"
                    className="faq-q"
                    onClick={() => setOpen(open === i ? -1 : i)}
                    aria-expanded={open === i}
                    aria-controls={`faq-${i}`}
                  >
                    {q}
                    <span className="plus" aria-hidden="true" />
                  </button>
                  <div id={`faq-${i}`} className={"faq-a" + (open === i ? " open" : "")}>
                    <div><p>{a}</p></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Closer secondary={["Explore systems", "/work"]} />
    </>
  );
}
