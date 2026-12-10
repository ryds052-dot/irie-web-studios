import fs from "node:fs";
import path from "node:path";

const SITE = "https://iriewebstudios.com";
const base = fs.readFileSync("dist/index.html", "utf8");

const { PROJECTS } = await import("./src/data/projects.js");

const { FAQS: FAQ } = await import("./src/data/faqs.js");

const offers = [
  ["Launch", "285", "Get your business online fast with a clean, high-impact, professional site."],
  ["Presence", "985", "A fuller website that showcases your business, services, and brand authority."],
  ["Store", "2165", "Sell your products online with your own automated, frictionless store."],
];

// Titles and descriptions match what each page's <Seo> sets after it loads,
// so Google sees one consistent title per URL before and after rendering.
const pages = [
  { p: "/", t: "Hand-Coded Websites, Launched in 7 Days | Irie Web Studios", d: "Websites that look expensive, launched in 7 days from US$285. Written scope, full ownership. For the US, UK, Canada and Jamaica. Book a free 15 min call." },
  { p: "/work", t: "Web Design Portfolio Jamaica - Selected Work | Irie Web Studios", d: "Preview builds with the brief, the approach and the result. Private land viewings, WhatsApp ordering and a boutique hotel, built in Kingston, Jamaica." },
  { p: "/services", t: "Web Design Kingston Jamaica - Services and Rates | Irie Web Studios", d: "Websites US$285, launched in 7 days. Every rate is printed on this page in US$: web, brand, SEO, security and more. Quoted in writing before you pay." },
  { p: "/studio", t: "The Studio - Irie Web Studios", d: "Ryder Lee engineers every build, Nelson Denny runs the front of house. Two people in Kingston, Jamaica. No account managers, no juniors." },
  { p: "/contact", t: "Contact - Irie Web Studios", d: "Tell us what you are building. Kingston, Jamaica. Replies within one business day." },
  ...PROJECTS.map((pr) => ({
    p: `/work/${pr.slug}`,
    t: `${pr.title} - Irie Web Studios`,
    d: pr.brief,
    h1: pr.title,
  })),
  // concept builds: own look, no Irie boot screen, kept out of search
  { p: "/demo/saltgrass", t: "Saltgrass House, Ocho Rios - Concept Hotel Site | Irie Web Studios", d: "A concept build for a twelve-room boutique hotel on the sea wall in Ocho Rios, Jamaica. Designed and built by Irie Web Studios.", demo: true },
];

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const NAV = [["/", "Home"], ["/work", "Work"], ["/services", "Services"], ["/studio", "Studio"], ["/contact", "Contact"]];

// Static content inside #root so crawlers get a real heading, text and links
// in the first HTML response. React's createRoot replaces it on load, and the
// boot screen covers it until then, so visitors never see it.
const body = (o) => {
  const links = [...NAV, ...PROJECTS.map((pr) => [`/work/${pr.slug}`, pr.title])]
    .map(([href, label]) => `<li><a href="${href}">${esc(label)}</a></li>`).join("");
  return `<main><h1>${esc(o.h1 || o.t.split(" | ")[0].split(" - ")[0])}</h1><p>${esc(o.d)}</p><nav aria-label="Site"><ul>${links}</ul></nav></main>`;
};

const head = (o) => {
  const ld = [];
  if (o.p === "/") {
    ld.push({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });
  }
  if (o.p === "/services") {
    // names and descriptions must match the packages shown on /services
    ld.push({ "@context": "https://schema.org", "@type": "OfferCatalog", "@id": SITE + "/services#catalog", name: "Website packages", provider: { "@id": SITE + "/#studio" }, itemListElement: offers.map(([n, price, desc]) => ({ "@type": "Offer", name: n, description: desc, price, priceCurrency: "USD", url: SITE + "/services", itemOffered: { "@type": "Service", name: n + " website", serviceType: "Web design", areaServed: "Worldwide" } })) });
  }
  if (o.p.startsWith("/work/")) {
    ld.push({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Work", item: SITE + "/work" },
      { "@type": "ListItem", position: 2, name: o.t.split(" - ")[0], item: SITE + o.p },
    ]});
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

// Vercel serves dist/404.html, with a real 404 status, for any URL that has no
// file. Without it visitors got Vercel's bare error page. React then renders
// the site's own NotFound page over it.
{
  const nf = base
    .replace(/<title>[^<]*<\/title>/, "<title>404 - Irie Web Studios</title>")
    .replace(/(<meta name="description" content=")[^"]*(")/, (m, a, b) => a + "That page does not exist." + b)
    .replace(/<link rel="canonical"[^>]*>\s*/, "")
    .replace("</head>", '<meta name="robots" content="noindex" /></head>');
  fs.writeFileSync("dist/404.html", nf);
}

// sitemap is generated from the same list, so every indexable route is in it
const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.filter((o) => !o.demo).map((o) => `  <url><loc>${SITE}${o.p}</loc><lastmod>${today}</lastmod></url>`).join("\n")}
</urlset>
`;
fs.writeFileSync("dist/sitemap.xml", sitemap);
console.log("sitemap", pages.filter((o) => !o.demo).length, "urls");
