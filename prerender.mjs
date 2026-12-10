import fs from "node:fs";
import path from "node:path";

const SITE = "https://iriewebstudios.com";
const base = fs.readFileSync("dist/index.html", "utf8");

const { PROJECTS } = await import("./src/data/projects.js");
const { MARKETS } = await import("./src/data/markets.js");

const FAQ = [
  ["How long is a build?", "A landing page is 7 days, fixed date in writing before you pay a dollar. Bigger builds get quoted to the day."],
  ["Small budget?", "The US$285 landing page is the floor. Under that we will point you somewhere useful."],
  ["Who does the work?", "Two people, both named, both on WhatsApp. One builds, one runs the brief."],
  ["Do I own it?", "Completely. Code, domain, files and accounts are yours at launch."],
  ["Changes later?", "Three rounds included. After that US$45 a round, or a care plan."],
];

const offers = [
  ["Launch", "285", "One offer, one page, launched this month."],
  ["Signature", "985", "So you look like the biggest name in the room."],
  ["Commerce", "2165", "Sell direct and keep the cut marketplaces take."],
];

// Titles and descriptions match what each page's <Seo> sets after it loads,
// so Google sees one consistent title per URL before and after rendering.
const pages = [
  { p: "/", t: "Hand-Coded Websites, Launched in 7 Days | Irie Web Studios", d: "Websites that look expensive, launched in 7 days from US$285. Written scope, full ownership. For the US, UK, Canada and Jamaica. Book a free 15 min call." },
  { p: "/work", t: "Web Design Portfolio Jamaica - Selected Work | Irie Web Studios", d: "Preview builds with the brief, the approach and the result. Private land viewings, WhatsApp ordering and a boutique hotel, built in Kingston, Jamaica." },
  { p: "/services", t: "Website Prices and Services in US$ | Irie Web Studios", d: "Websites US$285, launched in 7 days. Every rate is printed on this page in US$: web, brand, SEO, security and more. Quoted in writing before you pay." },
  { p: "/studio", t: "The Studio - Irie Web Studios", d: "Ryder Lee engineers every build, Nelson Denny runs the front of house. Two people in Kingston, Jamaica. No account managers, no juniors." },
  { p: "/contact", t: "Contact - Irie Web Studios", d: "Tell us what you are building. Kingston, Jamaica. Replies within one business day." },
  ...PROJECTS.map((pr) => ({
    p: `/work/${pr.slug}`,
    t: `${pr.title} - Irie Web Studios`,
    d: pr.brief,
    h1: pr.title,
  })),
  ...MARKETS.map((m) => ({ p: m.path, t: m.title, d: m.description, h1: m.h1.join(" "), market: m })),
  // concept builds: own look, no Irie boot screen, kept out of search
  { p: "/demo/saltgrass", t: "Saltgrass House, Ocho Rios - Concept Hotel Site | Irie Web Studios", d: "A concept build for a twelve-room boutique hotel on the sea wall in Ocho Rios, Jamaica. Designed and built by Irie Web Studios.", demo: true },
];

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const NAV = [["/", "Home"], ["/work", "Work"], ["/services", "Services"], ["/studio", "Studio"], ["/contact", "Contact"]];

// Static content inside #root so crawlers get a real heading, text and links
// in the first HTML response. React's createRoot replaces it on load, and the
// boot screen covers it until then, so visitors never see it.
const body = (o) => {
  const links = [...NAV, ...MARKETS.map((m) => [m.path, m.nav]), ...PROJECTS.map((pr) => [`/work/${pr.slug}`, pr.title])]
    .map(([href, label]) => `<li><a href="${href}">${esc(label)}</a></li>`).join("");
  // market pages carry their full copy, so the first response is the real page
  const m = o.market;
  const content = m
    ? `<p>${esc(m.lede)}</p>` +
      m.sections.map((s) => `<section><h2>${esc(s.h2)}</h2><ul>${s.rows.map(([n, t, to]) => `<li>${to ? `<a href="${to}">${esc(n)}</a>` : `<strong>${esc(n)}</strong>`}: ${esc(t)}</li>`).join("")}</ul></section>`).join("") +
      `<section><h2>Questions</h2>${m.faqs.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join("")}</section>`
    : `<p>${esc(o.d)}</p>`;
  return `<main><h1>${esc(o.h1 || o.t.split(" | ")[0].split(" - ")[0])}</h1>${content}<nav aria-label="Site"><ul>${links}</ul></nav></main>`;
};

const head = (o) => {
  const ld = [];
  if (o.p === "/") {
    ld.push({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });
  }
  if (o.p === "/services") {
    ld.push({ "@context": "https://schema.org", "@type": "OfferCatalog", name: "Web design packages", itemListElement: offers.map(([n, price, desc]) => ({ "@type": "Offer", name: n, description: desc, price, priceCurrency: "USD", url: SITE + "/contact" })) });
  }
  if (o.p.startsWith("/work/")) {
    ld.push({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Work", item: SITE + "/work" },
      { "@type": "ListItem", position: 2, name: o.t.split(" - ")[0], item: SITE + o.p },
    ]});
  }
  if (o.market) {
    const m = o.market;
    ld.push({ "@context": "https://schema.org", "@type": "Service", name: m.nav, serviceType: m.service, url: SITE + m.path, description: m.description, areaServed: m.areaServed, provider: { "@id": SITE + "/#studio" } });
    ld.push({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE + "/" },
      { "@type": "ListItem", position: 2, name: m.nav, item: SITE + m.path },
    ]});
    ld.push({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: m.faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });
  }
  return ld.map((x) => `<script type="application/ld+json">${JSON.stringify(x)}</script>`).join("");
};

let count = 0;
for (const o of pages) {
  const url = SITE + o.p;
    let html = base
    .replace(/<title>[^<]*<\/title>/, () => `<title>${esc(o.t)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, (m, a, b) => a + esc(o.d) + b)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, (m, a, b) => a + esc(o.t) + b)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, (m, a, b) => a + esc(o.d) + b)
    .replace(/(<meta name="twitter:title" content=")[^"]*(")/, (m, a, b) => a + esc(o.t) + b)
    .replace(/(<meta name="twitter:description" content=")[^"]*(")/, (m, a, b) => a + esc(o.d) + b)
    .replace(/(<meta property="og:url" content=")[^"]*(")/, (m, a, b) => a + url + b)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, (m, a, b) => a + url + b)
    .replace("</head>", `${head(o)}</head>`);
  if (!o.demo) html = html.replace('<div id="root"></div>', `<div id="root">${body(o)}</div>`);
  if (o.demo) {
    html = html
      .replace(/<div id="boot"[^>]*>[\s\S]*?<\/div>/, "")
      .replace("</head>", '<meta name="robots" content="noindex, follow" /></head>');
  }
  const out = o.p === "/" ? "dist/index.html" : path.join("dist", o.p, "index.html");
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  count++;
}
console.log("prerendered", count, "routes");

// sitemap is generated from the same list, so every indexable route is in it
const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.filter((o) => !o.demo).map((o) => `  <url><loc>${SITE}${o.p}</loc><lastmod>${today}</lastmod></url>`).join("\n")}
</urlset>
`;
fs.writeFileSync("dist/sitemap.xml", sitemap);
console.log("sitemap", pages.filter((o) => !o.demo).length, "urls");
