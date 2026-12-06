# Irie Web Studios: project rules for Claude

Vite + React SPA on Vercel. Read HANDOFF.md first; its "Never" list still applies.
Concept builds live in `src/demo/<name>/`, are scoped under their own root class, and are prerendered with `demo: true`.

## Motion tokens

Every duration and easing in new work comes from this table. CSS reads the custom properties; JS imports `src/motion.js`, which mirrors the same numbers. Do not hardcode a new value: add it here first.

| Token | Value | Use |
|---|---|---|
| `--dur-fast` | 200ms | state feedback: hover, press, focus, colour changes |
| `--dur-base` | 450ms | small layout changes, attack (rise) time of an input-driven effect |
| `--dur-slow` | 900ms | settle time: how long an input-driven effect takes to come back to rest |
| `--ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` (expo out) | anything that responds to the visitor |
| `--ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | anything that moves between two resting states |

In JS, "expo out over `--dur-slow`" for a continuously fed value means exponential decay that reaches 0.1% of its peak at 900ms: `value *= Math.exp(-dt * Math.log(1000) / 900)`.

## Motion rules

- One signature technique per build. Everything else stays still. A second effect needs a one-line justification in the PR or it gets cut.
- Motion starts from the visitor's own input or scroll. No autoplay, no loops, no intro choreography.
- Idle cost is zero: when the visitor stops, the effect settles and its rAF loop and filters are removed.
- `prefers-reduced-motion: reduce` gets the still page with full content, and it is checked live (the setting can change while the page is open).
- Anything that needs WebGL, or an SVG filter on HTML, has a feature check and a still fallback.
- Mobile: coarse pointers, low-core and Save-Data devices get lighter settings (smaller displacement, smaller area), and effects pause when off screen.

## Performance budget

Mobile Lighthouse performance 90 or higher on every page that carries an effect. Measure it on the production build (`npm run build && npx vite preview`) and report the real number.
