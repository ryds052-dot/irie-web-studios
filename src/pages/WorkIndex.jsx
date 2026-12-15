import { Link } from "react-router-dom";
import Seo from "../components/Seo";
import { PageBand, SectionHead, Closer } from "../components/Page";
import { PROJECTS } from "../data/projects";
import { META } from "../data/firm";

const meta = META["/work"];

export default function WorkIndex() {
  return (
    <>
      <Seo title={meta.t} description={meta.d} path="/work" />

      <PageBand eyebrow="Systems" title="Selected systems.">
        Working preview builds across private real estate, food ordering and hospitality. Each one documents the
        brief, the architecture and the result. Open it and use it the way a customer would.
      </PageBand>

      <section className="block">
        <div className="wrap rise">
          <SectionHead eyebrow="Previews" n="02" title="Open, clickable, documented." />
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

      <Closer secondary={["View capabilities", "/services"]} />
    </>
  );
}
