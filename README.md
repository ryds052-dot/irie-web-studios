# IRIE. Software Engineering — iriewebstudios.com

Marketing site for IRIE., a principal-led software engineering firm in Kingston.

## Stack
- React 19 + Vite 6, React Router 7, Tailwind CSS 4 (utilities) + `src/premium.css` (design system, `@layer components`)
- Geist and Geist Mono, self-hosted via `@fontsource-variable` and preloaded by the prerender step
- Static prerender per route (`prerender.mjs`): real HTML, titles, meta, JSON-LD and `sitemap.xml` at build time, plus `404.html`
- Vercel hosting with security headers and a strict CSP (`vercel.json`), Vercel Web Analytics
- Inquiries: Formspree (`src/sections/Contact.jsx`) with client validation, honeypot + time trap, timeout and retry, session draft and UTM/referrer attribution captured by `public/boot.js`

## Inquiry backup (`api/inquiry.js`)
Every inquiry goes to Formspree (email) and, in parallel, to a Vercel function that saves it to
Postgres and posts it to Slack. Either path landing counts as received.
- Env: `DATABASE_URL` (Neon via Vercel Marketplace), `SLACK_WEBHOOK_URL` (Slack incoming webhook), optional `IP_SALT`
- Table `inquiries` is created on first write. Max 5 inquiries per IP per hour. Honeypot and origin checks.
- `GET /api/inquiry` shows which sinks are configured, e.g. `{"database":true,"slack":true}`

## Commands
```bash
npm install
npm run dev      # local dev server
npm run build    # vite build + prerender
npm run lint
```

## Where things live
- Copy and metadata: `src/data/firm.js` (pages and prerender both read it)
- Service directory and rates: `src/data/directory.js` (`SHOW_RATES` toggles prices)
- Case studies: `src/data/projects.js`
- Page anatomy: `src/components/Page.jsx` (PageBand, SectionHead, Closer)

See `HANDOFF.md` for the design rules.
