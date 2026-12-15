import Seo from "../components/Seo";
import { PageBand, SectionHead, Closer } from "../components/Page";
import { META } from "../data/firm";

const meta = META["/studio"];

const LEADERS = [
  {
    n: "01",
    name: "Ryder Lee",
    role: "Co-Founder & Principal Engineer",
    body: "Leads system architecture, full-stack software engineering, database design, and security infrastructure. Every codebase is written for production reliability, sub-second mobile performance, and full client ownership.",
    focus: ["Architecture", "Full-stack", "Databases", "Security"],
  },
  {
    n: "02",
    name: "Nelson Denny",
    role: "Co-Founder & Principal, Client Strategy",
    body: "Leads client strategy, scope architecture, and delivery operations. Owns every engagement from the first conversation through the written scope, milestone reporting, and launch, as a single point of accountability.",
    focus: ["Client strategy", "Scope", "Delivery", "Operations"],
  },
];

const PRINCIPLES = [
  ["Principal-led", "The people who scope the system are the people who build it. No account layer, no handoffs."],
  ["Scoped in writing", "Architecture, milestones and fee are documented and agreed before work begins."],
  ["Production by default", "Typed code, automated deploys, performance budgets and hardened configuration from day one."],
  ["Yours outright", "Code, infrastructure, data and accounts are transferred to you at launch."],
];

const DISCIPLINES = [
  "System architecture", "React / Next.js", "TypeScript", "Node", "Postgres / Supabase",
  "Payment gateways", "POS integration", "Booking engines", "WhatsApp automation", "CRM architecture",
  "Technical SEO + JSON-LD", "Core Web Vitals", "Performance budgets", "Edge deployment", "DNS",
  "SPF / DKIM / DMARC / BIMI", "Security hardening", "MFA rollout", "Cloud config review",
  "PCI scope reduction", "Malware recovery", "Smart contract review", "Wallet security audits", "WebGL / Three.js",
];

const FACTS = [
  ["Headquarters", "Kingston, Jamaica"],
  ["Delivery", "Global, remote-first"],
  ["Core stack", "TypeScript, React, Node, Postgres"],
  ["Engagements", "Fixed scope, in writing"],
];

export default function Studio() {
  return (
    <>
      <Seo title={meta.t} description={meta.d} path="/studio" />

      <PageBand n="04"
        eyebrow="The firm"
        title={<>Principal-led engineering.<br /><span className="soft">Zero layers.</span></>}
      >
        IRIE. is an independent software engineering firm based in Kingston, serving operators worldwide. Every
        system is architected and shipped directly by the principals, never handed off to junior teams.
      </PageBand>

      <section className="block-tight">
        <div className="wrap">
          <dl className="facts">
            {FACTS.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="block">
        <div className="wrap rise">
          <SectionHead eyebrow="Leadership" n="04.1" title="The principals." />
          <div className="hgrid hgrid-2">
            {LEADERS.map((l) => (
              <article key={l.name} className="cell cell-lg leader">
                <span className="cell-n">{l.n}</span>
                <h2 className="leader-name">{l.name}</h2>
                <p className="leader-role">{l.role}</p>
                <p className="body">{l.body}</p>
                <ul className="tags" aria-label="Focus">
                  {l.focus.map((t) => <li key={t} className="tag">{t}</li>)}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="block">
        <div className="wrap rise">
          <SectionHead eyebrow="Operating principles" n="04.2" title="How the firm runs." />
          <ul className="index">
            {PRINCIPLES.map(([k, v], i) => (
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

      <section className="block">
        <div className="wrap rise">
          <SectionHead eyebrow="Disciplines" n="04.3" title="Depth across the stack.">
            The technical ground the principals cover directly, from interface to infrastructure.
          </SectionHead>
          <ul className="tags mt-0">
            {DISCIPLINES.map((d) => <li key={d} className="tag">{d}</li>)}
          </ul>
        </div>
      </section>

      <Closer secondary={["View capabilities", "/services"]} />
    </>
  );
}
