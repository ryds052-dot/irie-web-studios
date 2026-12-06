# /demo/estate — Mount Quiet private estate preview (concept)

Standalone static page in the Vite build (`vite.config.js` → `rollupOptions.input.estate`). No React, no site bundle,
no Lenis: one inline bootstrap script and `public/demo/estate/estate.js`. All CSS is inline in the HTML.

Mount Quiet, its acreage, parcels and copy are placeholders. Crop months are typical Jamaican windows.
Hero footage, posters, trail stills and room tone are **stand-ins** (see "Assets").

## Load order (enforced)
1. HTML + inline CSS. The 7 kB inline AVIF poster (`media/estate-poster-1280-lite.avif`, base64) is the LCP element.
2. Poster. A 102-byte blurred WebP sits under it; the sharp 26 kB AVIF swaps in after type, once decoded.
3. Type. Font families only switch on (and so only download) when the poster has loaded (`html.f`).
4. Video. Mounted after window load and fonts (capped 4 s). Skipped for reduced motion, Save-Data and 2g effective type.
5. Everything else: `estate.js` (after the video request starts), then trail stills as they near the viewport.

## Mechanics
- **Season Ruler**: pinned 340vh block, scroll → month (snapped to month centres), playhead + current month in the accent.
  Bars draw in with a 40 ms stagger when they enter view. Narrow screens: the row slides to centre the current month.
  Reduced motion: block unpinned, bars static, playhead fixed on today, no stagger.
- **Trail Walk**: three waypoints, each a 140vh block whose 100vh frame is `position: sticky` (≈40vh hold), driven by
  scroll position only. Narrow screens and reduced motion: three stills stacked with the same copy.

## Assets
| File | Status |
|---|---|
| `media/estate-hero-{1080,720}.{webm,mp4}` | Stand-in. Procedural layered-depth render (`scripts/estate/render-standin.py`), 6 s, 24 fps, push-in toward the gate, last 0.75 s cross-dissolved into frame 0 for a seamless loop. |
| `media/estate-poster-1280.avif`, `-lite.avif` | Stand-in, first frame of the loop. |
| `media/trail-{1,2,3}-{800,1200}.avif` | Stand-in, same renderer, ridge → mid-slope → gate. |
| `media/room-tone.m4a` | Stand-in. Filtered brown noise, 10 s seamless loop. |
| `fonts/*` | Real. Fraunces (opsz 144 instance, wght 300–400) and Instrument Sans 400/500, Latin subset, SIL OFL. |

To drop in the real drone loop: `scripts/estate/encode.sh <loop.mov>`, then paste the new lite poster's base64 into
the `<img id="poster">` and regenerate the LQIP. Keep the file names and nothing else changes.

## Licence
Structure and both mechanics adapted from ELSEWHERE, © 2026 OpenLandingPage, MIT — `public/demo/estate/LICENSE-ELSEWHERE.txt`.
