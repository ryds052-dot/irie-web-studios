import { Link } from "react-router-dom";
import Seo from "../components/Seo";
import { PageBand, SectionHead, Closer } from "../components/Page";
import ServiceDirectory from "../components/ServiceDirectory";
import { PROJECTS } from "../data/projects";
import { META } from "../data/firm";
import { CARE_PLANS, TERMS, SERVICE_COUNT, DIRECTORY, SHOW_RATES } from "../data/directory";

const meta = META["/work"];
const us = (v) => v.replace(/\$/g, "US$");

export default function WorkIndex() {
  return (
    <>
      <Seo title={meta.t} description={meta.d} path="/work" />

      <PageBand n="02" eyebrow="Systems" title="Selected systems.">
        Working preview builds across private real estate, food ordering and hospitality, and the full directory
        of systems and services we deliver.
      </PageBand>

      <div className="wrap">
        <dl className="facts facts-band">
          <div><dt>Preview builds</dt><dd>{PROJECTS.length}</dd></div>
          <div><dt>Service lines</dt><dd>{SERVICE_COUNT}</dd></div>
          <div><dt>Disciplines</dt><dd>{DIRECTORY.length}</dd></div>
          <div><dt>Scope</dt><dd>In writing</dd></div>
        </dl>
      </div>

      <section className="block border-t-0">
        <div className="wrap rise">
          <SectionHead eyebrow="Previews" n="02.1" title="Open, clickable, documented.">
            Each one documents the brief, the architecture and the result. Open it and use it the way a customer would.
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

      <section className="block" id="directory">
        <div className="wrap">
          <SectionHead eyebrow="Service directory" n="02.2" title={`${SERVICE_COUNT} systems and services.`}>
            Everything we build, secure and run, grouped by discipline. Any line can stand alone or sit inside a larger engagement.
          </SectionHead>
          <ServiceDirectory />
        </div>
      </section>

      <section className="block">
        <div className="wrap rise">
          <SectionHead eyebrow="Ongoing care" n="02.3" title="Plans for after launch.">
            Month to month, cancel with 30 days' notice. No forced retainer.
          </SectionHead>
          <div className="hgrid hgrid-4 hgrid-stack">
            {CARE_PLANS.map(([name, body, rate], i) => (
              <article key={name} className="cell">
                <span className="cell-n">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="h3">{name}</h3>
                <p className="body">{body}</p>
                {SHOW_RATES && <p className="model-note">{us(rate)}</p>}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="block">
        <div className="wrap rise">
          <SectionHead eyebrow="Terms" n="02.4" title="How engagements run." />
          <ul className="index">
            {TERMS.map((t, i) => (
              <li key={t}>
                <div className="index-row index-row-text">
                  <span className="index-n">{String(i + 1).padStart(2, "0")}</span>
                  <span className="index-meta">{t}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Closer secondary={["View capabilities", "/services"]} />
    </>
  );
}
