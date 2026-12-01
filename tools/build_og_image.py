"""Regenerate webdeveloper/images/og-image.png (the link preview), with the hero figure from the page data.

Usage (from the repo root): python tools/build_og_image.py
Requires Pillow (python -m pip install pillow). Uses Segoe UI from C:/Windows/Fonts when available.
"""
import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "webdeveloper" / "images"
_pages = json.loads((ROOT / "webdeveloper" / "data" / "pba-pages.json").read_text(encoding="utf-8"))["pages"]
HERO = f"{len(_pages) // 50 * 50}+"
def gradient(w, h):
    stops = [(0.0, (30, 58, 138)), (0.45, (37, 99, 235)), (1.0, (124, 58, 237))]
    base = Image.new("RGB", (w, h)); px = base.load()
    for x in range(w):
        for y in range(h):
            t = (x / w) * 0.75 + (y / h) * 0.25
            for (p0, c0), (p1, c1) in zip(stops, stops[1:]):
                if p0 <= t <= p1:
                    k = (t - p0) / (p1 - p0)
                    px[x, y] = tuple(int(a + (b - a) * k) for a, b in zip(c0, c1)); break
    return base

def font(names, size):
    for n in names:
        try: return ImageFont.truetype(str(Path("C:/Windows/Fonts") / n), size)
        except OSError: continue
    return ImageFont.load_default()

def monogram(size, radius):
    g = gradient(size, size).convert("RGBA")
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, size - 1, size - 1), radius, fill=255)
    g.putalpha(mask)
    d = ImageDraw.Draw(g)
    f = font(["segoeuib.ttf", "arialbd.ttf"], int(size * 0.46))
    d.text((size / 2, size / 2 + size * 0.02), "VB", font=f, fill="white", anchor="mm")
    return g

# Open Graph card 1200x630
og = Image.new("RGB", (1200, 630), (11, 18, 32))
band = gradient(1200, 8); og.paste(band, (0, 622))
d = ImageDraw.Draw(og)
title = font(["segoeuib.ttf", "arialbd.ttf"], 76)
sub = font(["segoeui.ttf", "arial.ttf"], 34)
small = font(["segoeuisb.ttf", "segoeui.ttf"], 26)
mg = monogram(120, 26); og.paste(mg, (80, 80), mg)
d.text((80, 250), "Virginia Borja", font=title, fill=(229, 231, 235))
d.text((80, 345), "Web Designer & Developer", font=sub, fill=(147, 197, 253))
d.text((80, 395), "Software Engineering / AI", font=sub, fill=(156, 163, 175))
stats = [(HERO, "university webpages"), ("6", "published articles"), ("6", "external websites")]
x = 80
for big, label in stats:
    d.text((x, 470), big, font=font(["segoeuib.ttf"], 44), fill="white")
    d.text((x, 525), label, font=small, fill=(156, 163, 175))
    x += 330
og.save(OUT / "og-image.png", optimize=True)
print(f"wrote {OUT / 'og-image.png'} ({HERO})")
