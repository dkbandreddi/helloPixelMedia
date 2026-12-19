#!/usr/bin/env python3
"""Photographic concept stills for the Cinematic Video Production page (public/images/cinema/*.webp).

Source photographs: Unsplash, via picsum.photos (Unsplash License: free for commercial use, no permission or attribution required; credit is given anyway in
public/images/cinema/CREDITS.md). They are STOCK PHOTOGRAPHS, not Hello Pixel Media client work and not footage. Each is cropped to 16:9 and given one shared grade
(violet shadows, champagne highlights, mild vignette) so the set reads as one palette. Replace with approved HPM stills by editing src/data/cinema-media.js only.
Rebuild: python3 tools/build_cinema_photos.py   (needs network, numpy, Pillow and cwebp)
"""
import io, subprocess, urllib.request
from pathlib import Path
import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parent.parent / 'public' / 'images' / 'cinema'
PICS = {'product': 21, 'architecture': 134, 'human': 65, 'corporate': 192, 'documentary': 91, 'event': 158, 'aerial': 177}   # name -> picsum/Unsplash id
rng = np.random.default_rng(3)


def grade(im):
    a = np.asarray(im.convert('RGB'), np.float32) / 255
    l = (a @ np.array([0.299, 0.587, 0.114], np.float32))[:, :, None]
    a = l + (a - l) * 0.82                                                       # gentle desaturation
    a = a + (1 - l) ** 2 * np.array([0.05, 0.03, 0.13], np.float32) * 0.9       # violet shadows
    a = a + l ** 2 * np.array([0.09, 0.055, -0.02], np.float32)                  # champagne highlights
    a = np.clip((a - 0.5) * 1.08 + 0.5, 0, 1)
    h, w = a.shape[:2]; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    v = 1 - 0.38 * np.clip(((xx - w / 2) / (w * 0.7)) ** 2 + ((yy - h / 2) / (h * 0.75)) ** 2, 0, 1)
    a = a * v[:, :, None] + rng.normal(0, 0.006, a.shape).astype(np.float32)
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))


for name, pid in PICS.items():
    raw = urllib.request.urlopen(urllib.request.Request(f'https://picsum.photos/id/{pid}/1600/900', headers={'User-Agent': 'Mozilla/5.0'}), timeout=40).read()
    img = grade(Image.open(io.BytesIO(raw)).convert('RGB'))
    for suffix, size, q in (('', (1280, 720), 64), ('-sm', (640, 360), 56)):
        png = OUT / f'{name}{suffix}.png'
        img.resize(size, Image.LANCZOS).save(png)
        subprocess.run(['cwebp', '-quiet', '-q', str(q), str(png), '-o', str(OUT / f'{name}{suffix}.webp')], check=True)
        png.unlink()
    print('built', name, pid)
