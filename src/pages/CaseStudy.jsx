import { Link, useParams } from "react-router-dom";
import Seo from "../components/Seo";
import { PROJECTS, getProject } from "../data/projects";
import { ScreenShot, PhoneShot } from "../components/Shots";
import { Closer } from "../components/Page";
import NotFound from "./NotFound";

export default function CaseStudy() {
  const { slug } = useParams();
  const p = getProject(slug);
  if (!p) return <NotFound />;

  const i = PROJECTS.findIndex((x) => x.slug === slug);
  const next = PROJECTS[(i + 1) % PROJECTS.length];

  return (
    <>
      <Seo title={`${p.title} — IRIE. Systems`} description={p.brief} path={`/work/${slug}`} />

      <article className="band surface border-b-0 pb-0 md:pb-0">
        <div className="wrap">
          <Link to="/work" className="back-link">&larr; All systems</Link>

          <div className="case-meta mt-7">
            <span className="case-status">{p.status}</span>
            <span className="case-sep" aria-hidden="true">/</span>
            <span className="label">{p.sector}</span>
            <span className="label case-year">{p.year}</span>
          </div>

          <h1 className="display">{p.title}</h1>
          <p className="case-outcome mt-5">{p.outcome}</p>

          <div className="mt-7">
            <a href={p.href} target="_blank" rel="noreferrer" className="btn btn-primary">
              Open the preview <span aria-hidden="true">→</span>
            </a>
          </div>

          <div className="stage mt-12 md:mt-16" style={{ "--tone": p.tone }}>
            <ScreenShot key={p.slug} project={p} film eager />
          </div>

          <dl className="case-figures">
            {p.results.map(([v, l]) => (
              <div key={l}>
                <dt className="case-fig-v">{v}</dt>
                <dd className="case-fig-l">{l}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-12 grid gap-12 md:grid-cols-[1fr_2fr] md:mt-16">
            <div>
              <p className="mono">Stack</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {p.stack.map((s) => (
                  <span key={s} className="case-tag">{s}</span>
                ))}
              </div>

            </div>

            <div>
              <h2 className="mono">The brief</h2>
              <p className="case-body mt-3">{p.brief}</p>

              <h2 className="mono mt-10">Approach</h2>
              <ol className="case-steps mt-3">
                {p.approach.map((a, idx) => (
                  <li key={a}>
                    <span className="case-step-n">{String(idx + 1).padStart(2, "0")}</span>
                    <span className="case-step-t">{a}</span>
                  </li>
                ))}
              </ol>

              {p.quote && (
                <figure className="case-quote mt-12">
                  <blockquote>{p.quote[0]}</blockquote>
                  <figcaption>{p.quote[1]} — {p.quote[2]}</figcaption>
                </figure>
              )}
            </div>
          </div>

          <div className="case-pair mt-16">
            <ScreenShot project={p} view="detail" sizes="(min-width: 900px) 800px, 100vw" />
            <PhoneShot project={p} />
          </div>

          <Link to={`/work/${next.slug}`} className="case-next mt-16">
            <p className="mono">Next system</p>
            <p className="case-next-t">{next.title} <span aria-hidden="true">&rarr;</span></p>
          </Link>
        </div>
      </article>

      <Closer title="Planning something similar?" secondary={["All systems", "/work"]} />
    </>
  );
}
