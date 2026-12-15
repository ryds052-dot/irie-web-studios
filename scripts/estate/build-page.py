#!/usr/bin/env python3
"""Assemble the Mount Quiet estate page from demo/estate/src.

  critical.css  -> inlined in <head>
  lqip.txt      -> 32x18 WebP placeholder (base64) under the hero
  poster lite   -> public/demo/estate/media/estate-poster-1280-lite.avif inlined as the LCP image
  boot.js       -> minified, inlined at the end of <body>
  rest.css      -> public/demo/estate/ew.css (linked at the end of <body>)
  ew.js         -> public/demo/estate/ew.js (minified, injected by boot.js after the video starts loading)

Run from the repo root: python3 scripts/estate/build-page.py
"""
import base64, pathlib, subprocess

ROOT = pathlib.Path(__file__).resolve().parents[2]
SRC = ROOT / "demo/estate/src"
PUB = ROOT / "public/demo/estate"
ESBUILD = ROOT / "node_modules/.bin/esbuild"


def esbuild(path, loader):
    args = [str(ESBUILD), "--minify", f"--loader={loader}"] + (["--target=es2019"] if loader == "js" else [])
    out = subprocess.run(args, input=path.read_text(), check=True, capture_output=True, text=True)
    return out.stdout.strip()


page = (SRC / "page.html").read_text()
page = page.replace("{{CRITICAL_CSS}}", esbuild(SRC / "critical.css", "css"))
page = page.replace("{{LQIP}}", (SRC / "lqip.txt").read_text().strip())
page = page.replace("{{LITE_POSTER}}", base64.b64encode((PUB / "media/estate-poster-1280-lite.avif").read_bytes()).decode())
page = page.replace("{{BOOT_JS}}", esbuild(SRC / "boot.js", "js"))
assert "{{" not in page, "unfilled placeholder"
(ROOT / "demo/estate/index.html").write_text(page)
(PUB / "ew.css").write_text(esbuild(SRC / "rest.css", "css") + "\n")
(PUB / "ew.js").write_text(esbuild(SRC / "ew.js", "js") + "\n")

for p in [ROOT / "demo/estate/index.html", PUB / "ew.css", PUB / "ew.js", PUB / "lenis.min.js"]:
    print(f"{p.relative_to(ROOT)}: {p.stat().st_size:,} B")
