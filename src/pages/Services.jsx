import Seo from "../components/Seo";
import { PageBand, SectionHead, Closer } from "../components/Page";
import { PILLARS, ENGAGEMENTS, META } from "../data/firm";

const meta = META["/services"];

const STANDARDS = [
  ["Written scope", "Architecture, milestones and fee documented and signed before work begins."],
  ["Principal access", "You work directly with the people designing and writing the system."],
  ["Production defaults", "Typed code, automated deploys, performance budgets and security headers as standard."],
  ["Full handover", "Repository, infrastructure, data and documentation transferred in your name."],
];

export default function Services() {
  return (
    <>
      <Seo title={meta.t} description={meta.d} path="/services" />

      <PageBand n="03" eyebrow="Capabilities" title="Systems built for leverage.">
        From full-stack software products to revenue automation and security hardening, every engagement is
        architected from scratch and scoped in writing.
      </PageBand>

      <section className="block">
        <div className="wrap rise">
          <SectionHead eyebrow="Engineering pillars" n="03.1" title="What we architect and ship." />
          <div className="hgrid hgrid-2">
            {PILLARS.map((p) => (
              <article key={p.n} className="cell cell-lg">
                <span className="cell-n">{p.n}</span>
                <h2 className="h3">{p.title}</h2>
                <p className="body">{p.body}</p>
                <ul className="tags" aria-label="Typical stack">
                  {p.tags.map((t) => <li key={t} className="tag">{t}</li>)}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="block">
        <div className="wrap rise">
          <SectionHead eyebrow="Engagement models" n="03.2" title="Three ways to engage.">
            Every engagement starts with technical discovery and a written scope. The fee is fixed for that scope and quoted before work begins.
          </SectionHead>
          <div className="hgrid hgrid-3">
            {ENGAGEMENTS.map((e) => (
              <article key={e.n} className="cell cell-lg flex flex-col">
                <span className="cell-n">{e.n}</span>
                <h2 className="h3">{e.title}</h2>
                <p className="model-span">{e.span}</p>
                <p className="body flex-1">{e.body}</p>
                <p className="model-note">{e.note}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="block">
        <div className="wrap rise">
          <SectionHead eyebrow="Standards" n="03.3" title="Included in every engagement." />
          <ul className="index">
            {STANDARDS.map(([k, v], i) => (
              <li key={k}>
                <div className="index-row">
                  <span className="index-n">{String(i + 1).padStart(2, "0")}</span>
                  <span className="index-name">{k}</span>
                  <span className="index-meta">{v}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Closer secondary={["Explore systems", "/work"]} />
    </>
  );
}
