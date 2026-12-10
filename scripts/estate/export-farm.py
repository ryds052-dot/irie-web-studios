#!/usr/bin/env python3
"""Copy the built estate page into the Earth Family Farms repo as its live home page.

Usage: python3 scripts/estate/build-page.py && npm run build &&
       python3 scripts/estate/export-farm.py /path/to/earth-family-farms
Writes <farm>/static/estate/ (served at / by the farm's vercel.json), rewriting
/demo/estate/ paths and the concept-page wording for the live site.
"""
import re, shutil, sys
from pathlib import Path

src = Path(__file__).resolve().parents[2] / "dist" / "demo" / "estate"
dst = Path(sys.argv[1]) / "static" / "estate"
if dst.exists():
    shutil.rmtree(dst)
shutil.copytree(src, dst)

p = dst / "index.html"
h = p.read_text()
h = h.replace("/demo/estate/", "/static/estate/")
h = re.sub(r"<title>[^<]*</title>", "<title>Livity &amp; The Land | Earth Family Farms, Ocho Rios</title>", h, count=1)
h = re.sub(r'<meta name="description" content="[^"]*">',
    '<meta name="description" content="A hundred acres above Ocho Rios at Bonham Spring, St Ann: coconut groves, live spring water and hardwood canopy. Pre-development, planning in progress. Private viewings, one party at a time.">\n'
    '<meta property="og:title" content="Earth Family Farms | Livity &amp; The Land, Ocho Rios">\n'
    '<meta property="og:description" content="A hundred acres above Ocho Rios at Bonham Spring, St Ann. Pre-development, planning in progress. Private viewings on WhatsApp.">\n'
    '<meta property="og:type" content="website">\n'
    '<meta property="og:image" content="https://earth-family-farms.vercel.app/static/images/ridge-aerial.jpg">\n'
    '<link rel="apple-touch-icon" href="/static/images/logo.png">', h, count=1)
h = h.replace('<meta name="robots" content="noindex, follow">', '<meta name="robots" content="index, follow">')
h = h.replace('<link rel="icon" href="/favicon.ico" sizes="any">', '<link rel="icon" href="/static/favicon.svg" type="image/svg+xml">')
a = h.index('A concept page by <a href="/">Irie Web Studios</a>')
b = h.index('MIT licence</a>.</p>', a)
h = h[:a] + ('Images are renderings of the plan as drawn. Enquiries go straight to the farm on WhatsApp. '
    'Site by <a href="https://iriewebstudios.com">Irie Web Studios</a>. Layout, type, motion and copy structure from ELSEWHERE, '
    '&copy; 2026 OpenLandingPage, <a href="/static/estate/LICENSE-ELSEWHERE.txt">') + h[b:]
h = h.replace("© 2026 Earth Family Farms. A concept page.", "© 2026 Earth Family Farms.")
assert "concept" not in h.lower(), "concept wording left in the live page"
assert "/demo/estate" not in h
p.write_text(h)
print("exported", sum(1 for _ in dst.rglob("*")), "files to", dst)
