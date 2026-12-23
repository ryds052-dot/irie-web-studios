import fs from "node:fs";
import path from "node:path";

const SITE = "https://iriewebstudios.com";
const bare = fs.readFileSync("dist/index.html", "utf8");
let base = bare;

// Preload the two latin font files the first paint needs (hashed names from the build).
const fonts = fs.readdirSync("dist/assets").filter((f) => /^geist(-mono)?-latin-wght-normal-.*\.woff2$/.test(f));
base = base.replace(
  "</title>",
  "</title>" + fonts.map((f) => `<link rel="preload" href="/assets/${f}" as="font" type="font/woff2" crossorigin />`).join("")
);

const { PROJECTS } = await import("./src/data/projects.js");

const { META, FAQS, NAV: SITE_NAV, PILLARS } = await import("./src/data/firm.js");

// Titles and descriptions come from src/data/firm.js, the same source each
// page's <Seo> reads, so Google sees one consistent title per URL before and
// after rendering.
const pages = [
  ...["/", "/work", "/services", "/studio", "/contact"].map((p) => ({ p, ...META[p] })),
  ...PROJECTS.map((pr) => ({
    p: `/work/${pr.slug}`,
    t: `${pr.title} — IRIE. Systems`,
    d: pr.brief,
    h1: pr.title,
  })),
  // served by Vercel for any unknown URL; the app renders its own not-found view
  { p: "/404", t: "Not found — IRIE.", d: "That page does not exist.", h1: "No route at this address.", noindex: true },
  // concept builds: own look, no boot screen, kept out of search
  { p: "/demo/saltgrass", t: "Saltgrass House, Ocho Rios - Concept Hotel Site | IRIE.", d: "A concept build for a twelve-room boutique hotel on the sea wall in Ocho Rios, Jamaica. Designed and built by IRIE.", demo: true },
];

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const NAV = SITE_NAV.map((n) => [n.to, n.label]);

// Static content inside #root so crawlers get a real heading, text and links
// in the first HTML response. React's createRoot replaces it on load, and the
// boot screen covers it until then, so visitors never see it.
const body = (o) => {
  const links = [...NAV, ...PROJECTS.map((pr) => [`/work/${pr.slug}`, pr.title])]
    .map(([href, label]) => `<li><a href="${href}">${esc(label)}</a></li>`).join("");
  return `<main><h1>${esc(o.h1 || o.t.split(" — ")[0])}</h1><p>${esc(o.d)}</p><nav aria-label="Site"><ul>${links}</ul></nav></main>`;
};

const head = (o) => {
  const ld = [];
  if (o.p === "/") {
    ld.push({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQS.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });
  }
  if (o.p === "/services") {
    ld.push({ "@context": "https://schema.org", "@type": "OfferCatalog", name: "Engineering capabilities", itemListElement: PILLARS.map((pl) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: pl.title, description: pl.body, provider: { "@id": SITE + "/#studio" } }, url: SITE + "/contact" })) });
  }
  if (o.p.startsWith("/work/")) {
    ld.push({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Systems", item: SITE + "/work" },
      { "@type": "ListItem", position: 2, name: o.h1, item: SITE + o.p },
    ]});
  }
  return ld.map((x) => `<script type="application/ld+json">${JSON.stringify(x)}</script>`).join("");
};

// The hotel demo has its own look: preload its fonts and hero, not the studio's.
const demoFonts = fs.readdirSync("dist/assets").filter((f) => /^(marcellus-latin-400-normal|instrument-sans-latin-wght-normal)-.*\.woff2$/.test(f));
const demoPreload = [
  ...demoFonts.map((f) => `<link rel="preload" href="/assets/${f}" as="font" type="font/woff2" crossorigin />`),
  '<link rel="preload" as="image" imagesrcset="/demo/saltgrass/hero-dusk-1600.webp 1600w, /demo/saltgrass/hero-dusk-2560.webp 2560w" imagesizes="max(100vw, 179svh)" fetchpriority="high" />',
].join("");

let count = 0;
for (const o of pages) {
  const url = SITE + o.p;
    let html = (o.demo ? bare.replace("</title>", "</title>" + demoPreload) : base)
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
  if (o.noindex) html = html.replace("</head>", '<meta name="robots" content="noindex, follow" /></head>');
  if (o.demo) {
    html = html
      .replace(/<div id="boot"[^>]*>[\s\S]*?<\/div>/, "")
      .replace("</head>", '<meta name="robots" content="noindex, follow" /></head>');
  }
  const out = o.p === "/" ? "dist/index.html" : o.p === "/404" ? "dist/404.html" : path.join("dist", o.p, "index.html");
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  count++;
}
console.log("prerendered", count, "routes");

// sitemap is generated from the same list, so every indexable route is in it
const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.filter((o) => !o.demo && !o.noindex).map((o) => `  <url><loc>${SITE}${o.p}</loc><lastmod>${today}</lastmod></url>`).join("\n")}
</urlset>
`;
fs.writeFileSync("dist/sitemap.xml", sitemap);
console.log("sitemap", pages.filter((o) => !o.demo && !o.noindex).length, "urls");
