"""Procedural stand-in for the hero drone push-in and the three Trail Walk stills.

Layered-depth renderer: each ridge is a painted RGBA plate at a fixed depth.
The camera moves forward along z toward the gate; each plate is scaled by
f / (depth - z) about the vanishing point, so near ridges slide past faster
than far ones (real parallax, not a flat zoom).

Usage: python3 render.py <outdir> [frames]
"""
import sys, os, math
import numpy as np
from PIL import Image, ImageFilter

OUT = sys.argv[1]
FRAMES = int(sys.argv[2]) if len(sys.argv) > 2 else 144  # 6s @ 24fps
os.makedirs(OUT, exist_ok=True)

W, H = 1920, 1080
PW, PH = 3200, 1800          # plate resolution (oversampled)
rng = np.random.default_rng(7)

def vnoise(w, h, cell, seed):
    r = np.random.default_rng(seed)
    gw, gh = w // cell + 2, h // cell + 2
    g = r.random((gh, gw)).astype(np.float32)
    ys = np.linspace(0, h / cell, h, endpoint=False)
    xs = np.linspace(0, w / cell, w, endpoint=False)
    yi, xi = ys.astype(int), xs.astype(int)
    yf, xf = ys - yi, xs - xi
    yf = yf * yf * (3 - 2 * yf); xf = xf * xf * (3 - 2 * xf)
    a = g[yi][:, xi]; b = g[yi][:, xi + 1]; c = g[yi + 1][:, xi]; d = g[yi + 1][:, xi + 1]
    top = a + (b - a) * xf[None, :]; bot = c + (d - c) * xf[None, :]
    return top + (bot - top) * yf[:, None]

def fbm(w, h, cell, oct, seed):
    s = np.zeros((h, w), np.float32); amp = 1; tot = 0
    for o in range(oct):
        s += amp * vnoise(w, h, max(2, cell >> o), seed + o); tot += amp; amp *= 0.5
    return s / tot

def ridge_line(w, base, amp, seed, rough=6):
    x = np.arange(w)
    r = np.random.default_rng(seed)
    y = np.full(w, base, np.float32)
    for k in range(1, rough + 1):
        y += amp / k * np.sin(x / w * math.pi * (k * 1.3 + r.random()) + r.random() * 6.28)
    return y

def lerp(a, b, t): return a + (b - a) * t

SKY_TOP = np.array([0.62, 0.66, 0.66]); SKY_BOT = np.array([0.90, 0.86, 0.78])
HAZE = np.array([0.80, 0.80, 0.76])

def plate(depth_haze, base, amp, seed, col_hi, col_lo, canopy=True, track=False, gate=False, mist=0.0):
    yy = np.arange(PH)[:, None].astype(np.float32)
    line = ridge_line(PW, base, amp, seed)
    alpha = np.clip((yy - line[None, :]) / 2.0, 0, 1)
    # light from upper right: slope of ridge + falloff down the face
    face = np.clip((yy - line[None, :]) / (PH * 0.35), 0, 1)
    xs = np.linspace(0, 1, PW)[None, :]
    light = np.clip(0.55 + 0.45 * xs - 0.5 * face, 0, 1)
    tex = fbm(PW, PH, 64, 5, seed + 100) if canopy else np.full((PH, PW), 0.5, np.float32)
    crowns = fbm(PW, PH, 9, 2, seed + 200) if canopy else tex
    if canopy: crowns = np.clip((crowns - 0.5) * 1.3 + 0.5, 0, 1)
    t = np.clip(light * 0.7 + (tex - 0.5) * 0.6 + (crowns - 0.5) * 0.5, 0, 1)
    rgb = lerp(np.array(col_lo)[None, None, :], np.array(col_hi)[None, None, :], t[..., None])
    if track:
        # red-dirt track snaking up the face toward the gate at plate centre
        cx = PW / 2
        ty = np.arange(PH)
        top = int(line[int(cx)]) + 6
        path_x = cx + np.where(ty > top, (ty - top) * 0.9 * np.sin((ty - top) / 140.0), 0) + (ty - top).clip(0) * 0.6
        width = np.clip((ty - top) / 60.0, 0, 1) * (3 + (ty - top).clip(0) * 0.03)
        xx = np.arange(PW)[None, :]
        d = np.abs(xx - path_x[:, None])
        m = np.clip(1 - d / np.maximum(width[:, None], 0.5), 0, 1) * (ty[:, None] > top)
        dirt = np.array([0.55, 0.29, 0.18]) * (0.75 + 0.35 * light[..., None])
        rgb = lerp(rgb, dirt, m[..., None] * 0.9)
    if gate:
        # two limestone posts and a dark iron gate, at the crest where the track meets it
        cx = int(PW / 2); gy = int(line[cx]) + 8
        rgb[gy - 26:gy + 4, cx - 30:cx - 22] = [0.72, 0.69, 0.62]
        rgb[gy - 26:gy + 4, cx + 22:cx + 30] = [0.62, 0.59, 0.53]
        for i in range(-21, 22, 4):
            rgb[gy - 18:gy + 2, cx + i:cx + i + 1] = [0.10, 0.10, 0.09]
        rgb[gy - 18:gy - 16, cx - 22:cx + 22] = [0.10, 0.10, 0.09]
        alpha[gy - 26:gy + 4, cx - 30:cx + 30] = 1
    # atmospheric perspective
    rgb = lerp(rgb, HAZE[None, None, :], depth_haze)
    if mist > 0:
        band = np.exp(-((yy - (line.mean() + 60)) / 90.0) ** 2) * mist
        rgb = lerp(rgb, HAZE[None, None, :], np.clip(band * (0.6 + 0.4 * fbm(PW, PH, 200, 3, seed + 9)), 0, 1)[..., None])
    a = (alpha * 255).astype(np.uint8)
    img = np.dstack([(np.clip(rgb, 0, 1) * 255).astype(np.uint8), a])
    return Image.fromarray(img, "RGBA")

def sky():
    yy = np.linspace(0, 1, PH)[:, None, None]
    rgb = lerp(SKY_TOP[None, None, :], SKY_BOT[None, None, :], yy ** 0.8) * np.ones((1, PW, 1))
    xs = np.linspace(0, 1, PW)[None, :]; ys = np.linspace(0, 1, PH)[:, None]
    glow = np.exp(-(((xs - 0.78) / 0.25) ** 2 + ((ys - 0.38) / 0.22) ** 2))
    rgb = rgb + glow[..., None] * np.array([0.10, 0.07, 0.02])
    return Image.fromarray((np.clip(rgb, 0, 1) * 255).astype(np.uint8)).convert("RGBA")

print("painting plates")
# (depth, plate) far -> near. Vanishing point = gate.
FOREST_HI = [0.34, 0.42, 0.24]; FOREST_LO = [0.05, 0.10, 0.07]
layers = [
    (40.0, plate(0.78, 760, 60, 1, [0.5, 0.56, 0.5], [0.3, 0.36, 0.34], canopy=False)),
    (24.0, plate(0.55, 830, 70, 2, FOREST_HI, FOREST_LO, mist=0.7)),
    (14.0, plate(0.30, 880, 50, 3, FOREST_HI, FOREST_LO, mist=0.5)),
    (9.0,  plate(0.10, 900, 18, 4, FOREST_HI, FOREST_LO, track=True, gate=True)),
    (5.5,  plate(0.04, 1050, 90, 5, [0.26, 0.33, 0.18], [0.03, 0.06, 0.04], mist=0.25)),
    (3.2,  plate(0.0, 1200, 140, 6, [0.16, 0.2, 0.12], [0.01, 0.025, 0.02])),
]
# shift the near ridge so its shadow mass sits lower-left
SKY = sky()

GATE_DEPTH = 9.0
def frame(z, cam_y=0.0, out_w=W, out_h=H):
    f = 1.0
    canvas = SKY.resize((out_w, out_h), Image.LANCZOS)
    # vanishing point on screen: gate position, slightly right of centre
    vx, vy = out_w * 0.56, out_h * 0.36
    gx, gy = PW / 2, None
    for depth, pl in layers:
        d = depth - z
        if d <= 0.35:
            continue
        k = max(out_w * 1.2 / PW, (out_h - vy) / (PH - 905) * 1.08)
        s = k * depth / d
        # anchor: plate centre-x and the gate crest row (approx 905) map to vanishing point,
        # vertical camera offset shifts nearer plates more (looking down as we descend)
        ax, ay = PW / 2, 905 - cam_y * 600 / d
        nw, nh = int(PW * s), int(PH * s)
        if nw < 4 or nh < 4:
            continue
        ox, oy = vx - ax * s, vy - ay * s
        # crop to visible region before resize (speed)
        x0 = max(0, int(-ox / s)); y0 = max(0, int(-oy / s))
        x1 = min(PW, int((out_w - ox) / s) + 2); y1 = min(PH, int((out_h - oy) / s) + 2)
        if x1 <= x0 or y1 <= y0:
            continue
        crop = pl.crop((x0, y0, x1, y1))
        cw, ch = max(1, int((x1 - x0) * s)), max(1, int((y1 - y0) * s))
        crop = crop.resize((cw, ch), Image.BICUBIC)
        if d < 1.2:  # fade layers out as camera passes through
            a = crop.getchannel("A").point(lambda v: int(v * max(0, (d - 0.35) / 0.85)))
            crop.putalpha(a)
        canvas.alpha_composite(crop, (int(ox + x0 * s), int(oy + y0 * s)))
    img = canvas.convert("RGB")
    # vignette, darker bottom-left third for hero copy
    arr = np.asarray(img).astype(np.float32) / 255
    xs = np.linspace(0, 1, out_w)[None, :]; ys = np.linspace(0, 1, out_h)[:, None]
    shade = 1 - 0.55 * np.clip((ys - 0.45) / 0.55, 0, 1) * np.clip((0.75 - xs) / 0.75, 0, 1)
    vig = 1 - 0.25 * (((xs - 0.5) * 1.6) ** 2 + ((ys - 0.5) * 1.6) ** 2)
    arr = arr * (shade * vig)[..., None]
    # film grain
    arr += (rng.random(arr.shape[:2])[..., None] - 0.5) * 0.006
    return Image.fromarray((np.clip(arr, 0, 1) * 255).astype(np.uint8))

mode = os.environ.get("MODE", "video")
if mode == "stills":
    # Trail Walk: three stills descending the route (ridge, mid-slope, gate)
    for i, (z, cy) in enumerate([(0.3, 0.0), (4.2, 0.3), (7.7, 0.5)]):
        frame(z, cy, 1600, 2000).save(f"{OUT}/trail-{i+1}.png")
        print("still", i + 1)
else:
    Z_END = 1.4
    for i in range(FRAMES):
        t = i / FRAMES
        e = t  # constant-speed push (drone cruise), no easing
        frame(e * Z_END).save(f"{OUT}/f{i:04d}.png")
        if i % 24 == 0:
            print("frame", i)
