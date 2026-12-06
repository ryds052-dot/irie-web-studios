# /demo/estate: Mount Quiet estate preview (concept)

A faithful rebuild of the **ELSEWHERE** template (OpenLandingPage, MIT, notice in
`public/demo/estate/LICENSE-ELSEWHERE.txt` and in the page footer) with estate copy and the client's drone footage.
Layout, type (National Park, Spectral, Reddit Mono), palette, pacing, sections and interactions follow the template.
Mount Quiet, its acreage, parcels, distances and the logbook entries are placeholders.

Standalone static page in the Vite build (`vite.config.js` → `rollupOptions.input.estate`). No React, no site bundle.

## Build
Edit the sources in `demo/estate/src/`, then run `python3 scripts/estate/build-page.py`. It writes:
- `demo/estate/index.html`: `page.html` with `critical.css`, the LQIP, the lite poster (base64) and `boot.js` inlined
- `public/demo/estate/ew.css` from `rest.css` (linked at the end of `<body>`)
- `public/demo/estate/ew.js` from `ew.js`

## Load order (enforced)
1. HTML + critical CSS. The 8 kB lite AVIF poster is inlined, over a 32×18 blurred WebP, so first paint needs no second request.
2. Poster. The sharp 39 kB AVIF swaps in once decoded, after type.
3. Type. Web fonts switch on (and so only download) once the poster has loaded (`html.f`).
4. Video. Mounted after window load and fonts (capped 4 s), 400 ms crossfade in. Muted, playsinline, loop, preload none.
   Skipped for reduced motion, Save-Data and 2g effective type. Paused when the hero is covered or the tab is hidden.
5. Everything else: `ew.js` once the video request starts, then Lenis (not under reduced motion), then stills near the viewport.

## Mechanics (from the template)
Header readout (metres to the top, signal bars) driven by the walk posts; sticky hero with scroll and pointer parallax;
walk with reached posts and the walked counter; 400svh threshold push-in over the hill with three caption beats;
inventory, count-ups and marquee; seasons tabs + month ruler (daylight computed for 18.4° N) linked to the viewing
panel; logbook pointer light; viewing panel (month, people, walk); demo form with validation, shake, busy bar and a
viewing tag. Menu with focus trap and Escape. Reduced motion: no video, no Lenis, no scroll-driven transforms, the
threshold stacks as plain images, reveals shown.

## Assets
| File | Source |
|---|---|
| `media/estate-hero-480.{webm,mp4}` | Client drone footage, 6 s seamless loop, native 848×480 (`scripts/estate/encode.sh`). |
| `media/estate-poster-848{,-lite}.avif` | First frame of the loop. |
| `media/trail, world, inside, detail, plate-{1,2,3}.avif` | Stills from the same footage. They replace the template's photography. |
| `fonts/*` | National Park, Spectral 400/400 italic, Reddit Mono. Latin subset, SIL OFL. |
| `lenis.min.js` | Lenis 1.3.27 (MIT), copied from `node_modules`. |

The template's foreground boughs layers have no equivalent in the footage and are omitted.
