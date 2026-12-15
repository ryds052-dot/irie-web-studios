# IRIE. Software Engineering

Vite + React SPA, prerendered per route (`prerender.mjs`). Deploys to Vercel.

## Positioning
Principal-led custom software engineering firm, Kingston, global delivery.
No scarcity counters, no "launched in 7 days" promises. Engagements are scoped after technical
discovery and quoted in writing. The service directory on /work shows the published US$ rates
(`SHOW_RATES` in `src/data/directory.js`).

## Never
- Report before `npm run build` exits clean.
- Set-Content -Encoding UTF8 on .json/.xml/.html (BOM breaks Vite).
- Add a fixed bottom bar on mobile. The sticky top header is the only chrome.
- Purple gradients, 3D blobs, stock icons, buzzword copy.

## System
- Type: Geist (headlines 600, -0.035 to -0.045em, line-height ~1.05) and Geist Mono for
  uppercase labels, indices, tags and metadata only.
- Colour: obsidian #070708, champagne gold #D4B475 (accent only), hairlines rgba(255,255,255,.08).
- `src/premium.css` sits in `@layer components`, so Tailwind utilities override it.
  Class-scoped only: no bare `section`/`header`/`main` rules (the /demo builds share the bundle).
- Shared copy and metadata live in `src/data/firm.js` (pages and prerender both read it).
- Page anatomy: `PageBand` (eyebrow / headline / two-line summary / bottom hairline),
  then `.block` sections with `SectionHead`, then `Closer`. Components in `src/components/Page.jsx`.
- Nav labels: Systems (/work), Capabilities (/services), Firm (/studio), Contact (/contact).

## Infrastructure
- No inline scripts: the CSP in `vercel.json` forbids them. Early-run code goes in `public/boot.js`.
- A new third-party origin (script, font, API) must be added to the CSP or it will be blocked in production.
- Fonts are self-hosted; do not add Google Fonts links to the main site.

## Pending
PASTE_GOOGLE / PASTE_BING in index.html.
