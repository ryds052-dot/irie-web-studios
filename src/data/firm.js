// Shared copy for the firm's pages. Plain JS (no JSX) so prerender.mjs can
// import it and keep structured data in step with what the pages render.

export const NAV = [
  { to: "/", label: "Home" },
  { to: "/work", label: "Systems" },
  { to: "/services", label: "Capabilities" },
  { to: "/studio", label: "Firm" },
  { to: "/contact", label: "Contact" },
];

export const PILLARS = [
  {
    n: "01",
    title: "Custom Web Applications & SaaS",
    body: "Production Next.js, TypeScript and Postgres/Supabase platforms, internal tools, client portals and MVPs built for speed and maintainability.",
    tags: ["Next.js", "TypeScript", "Postgres", "Supabase", "Node"],
  },
  {
    n: "02",
    title: "Commerce & Operations Automation",
    body: "Custom ordering pipelines, direct-booking engines, payment and POS integrations, and API workflows that eliminate manual overhead.",
    tags: ["Payments", "POS", "Booking engines", "Webhooks", "REST APIs"],
  },
  {
    n: "03",
    title: "Web & Email Security Infrastructure",
    body: "Technical security audits, DNS, SPF, DKIM, DMARC and BIMI enforcement, authentication architecture and production deployment hardening.",
    tags: ["DNS", "SPF / DKIM", "DMARC / BIMI", "Auth", "Headers"],
  },
  {
    n: "04",
    title: "Flagship Web Engineering",
    body: "Hand-coded, sub-second commercial sites engineered for conversion and brand authority.",
    tags: ["React", "Edge delivery", "Core Web Vitals", "Technical SEO"],
  },
];

export const ENGAGEMENTS = [
  {
    n: "01",
    title: "Targeted Systems Build",
    span: "1–2 weeks",
    body: "Focused internal tools, ordering and booking engines, security and DNS hardening, or flagship launches.",
    note: "Fixed scope, quoted in writing.",
  },
  {
    n: "02",
    title: "Full-Stack Software & MVP",
    span: "3–6 weeks",
    body: "End-to-end web applications, SaaS platforms, customer portals and multi-system integrations.",
    note: "Milestone-based delivery.",
  },
  {
    n: "03",
    title: "Dedicated Engineering Partner",
    span: "Ongoing",
    body: "Priority architecture, feature sprints and infrastructure oversight for scaling teams.",
    note: "No forced retainers.",
  },
];

export const CREDIBILITY = [
  ["01", "Full-stack systems", "Interface, API, database and infrastructure under one roof."],
  ["02", "Zero delegation", "Principals architect and write every system. Nothing is subcontracted."],
  ["03", "Fixed-scope delivery", "Scope, milestones and fee agreed in writing before work begins."],
  ["04", "100% code ownership", "Repository, data, domain and accounts transfer to you at launch."],
];

export const PROCESS = [
  ["01", "Technical discovery", "A focused call to map the system, its constraints and what success looks like."],
  ["02", "Written scope", "Architecture, milestones and a fixed fee, agreed in writing before a dollar moves."],
  ["03", "Principal-led build", "Working software to review at every milestone, built directly by the principals."],
  ["04", "Production handover", "Deployment, documentation and full transfer of code, data and accounts."],
];

export const FAQS = [
  ["Who writes the code?", "The principals. Every system is architected and built directly by the founders. Nothing is subcontracted or handed to a junior team."],
  ["How is an engagement priced?", "Every engagement is scoped after technical discovery and quoted in writing. The fee is fixed for the agreed scope, and nothing is added without a signed change order."],
  ["Do you work with clients outside Jamaica?", "Yes. We are based in Kingston and deliver remotely for clients across North America, the United Kingdom and the Caribbean."],
  ["Who owns the code and infrastructure?", "You do. The repository, hosting and infrastructure accounts, domain and data are transferred to you at launch."],
  ["What happens after launch?", "Ongoing work runs as a dedicated engineering partnership, month to month, with no forced retainer or minimum term."],
];

export const PROJECT_TYPES = ["Custom software", "Automation", "Security", "Flagship web"];

// Titles and descriptions, shared by each page's <Seo> and by prerender.mjs.
export const META = {
  "/": {
    t: "IRIE. — Custom Software Engineering & Digital Infrastructure",
    d: "Principal-led software engineering firm in Kingston, delivering globally. Custom web applications, operational automation and hardened digital infrastructure, scoped in writing.",
    h1: "Custom software. Engineered to scale.",
  },
  "/work": {
    t: "Systems — IRIE. Custom Software Engineering",
    d: "Selected systems from IRIE.: private real estate enquiry, direct food ordering and hotel direct booking. Working preview builds you can open and use.",
    h1: "Selected systems.",
  },
  "/services": {
    t: "Capabilities — IRIE. Custom Software Engineering",
    d: "Custom web applications and SaaS, commerce and operations automation, web and email security infrastructure, and flagship web engineering. Every engagement scoped in writing.",
    h1: "Systems built for leverage.",
  },
  "/studio": {
    t: "The Firm — IRIE. Custom Software Engineering",
    d: "IRIE. is an independent, principal-led software engineering firm based in Kingston, serving operators worldwide. Every system is architected and shipped by the principals.",
    h1: "Principal-led engineering. Zero layers.",
  },
  "/contact": {
    t: "Start a Project — IRIE. Custom Software Engineering",
    d: "Share what you are building, fixing or automating. A principal replies within one business day with clear next steps.",
    h1: "Define the scope.",
  },
};
