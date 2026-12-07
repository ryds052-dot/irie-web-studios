# /demo/estate: Earth Family Farms, Livity & The Land (concept)

A faithful rebuild of the **ELSEWHERE** template (OpenLandingPage, MIT, notice in
`public/demo/estate/LICENSE-ELSEWHERE.txt` and in the page footer) with the client's Livity & The Land content. The hero video is stand-in stock footage, not the property.
Layout, type (National Park, Spectral, Reddit Mono), palette, pacing, sections and interactions follow the template.
Copy and facts come from the client's own site (`ryds052-dot/earth-family-farms`, `templates/livity.html`, served at
/livity): Bonham Spring, St Ann; 100 acres split 61 canopy reserve / 37 development / 3 first release at US$100k an acre;
the material covenant; viewings by appointment on +1 876 520 6119. The viewing-stop minutes (0/10/25/40) and the season
lines are written for this page, not taken from the source.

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
Header readout (minutes to the pavilion, signal bars) driven by the walk posts; sticky hero with scroll and pointer parallax;
walk with reached posts and the walked counter; 400svh threshold: the aerial drifts in slightly (max 6%) and the interior opens from a window to the full frame, three caption beats;
inventory, count-ups and marquee; seasons tabs + month ruler (daylight computed for 18.4° N) linked to the viewing
panel; logbook pointer light; viewing panel (month, party, acreage with an indicative quote at $100k an acre) that writes a WhatsApp message in a live chat preview.
No forms: every enquiry (header, hero, menu, drawing places, invest numbers, questions, viewing panel, phone pill) opens
wa.me/18765206119 with a prefilled message carrying what the visitor picked. Links work without JS with a generic message. Menu with focus trap and Escape. Reduced motion: no video, no Lenis, no scroll-driven transforms, the
threshold stacks as plain images, reveals shown.

## Assets
| File | Source |
|---|---|
| `media/estate-hero-{1080,720}.{webm,mp4}` | **Stand-in footage, not the property.** Mixkit clip 529, "Forest stream in the sunlight" (1280×720), [Mixkit Stock Video Free License](https://mixkit.co/license/#videoFree): commercial use, no attribution required. The wide closing shots (30.3–36.3 s), mirrored, upscaled with Real-ESRGAN on CPU, film-graded, 6 s seamless loop. 1080p above ~1400 device px, else 720p. See `scripts/estate/encode.sh`. |
| `media/estate-poster-1280{,-lite}.avif` | First frame of the loop. |
| `media/trail, detail{-600,,-1350}`, `world, inside, plate-{1,2,3}{-960,,-2400}`, `pavilion-{960,1600,2400}.avif` | The client's renderings from `static/images/` on their site, upscaled 2x with Real-ESRGAN (tiled, CPU, `scripts/estate/upscale-still.py <in> <out.png> 0.3`) then cropped and encoded. Retina screens get the 2x sizes. |
| `fonts/*` | National Park, Spectral 400/400 italic, Reddit Mono. Latin subset, SIL OFL. |
| `lenis.min.js` | Lenis 1.3.27 (MIT), copied from `node_modules`. |

The template's foreground boughs layers have no equivalent in the footage and are omitted.
