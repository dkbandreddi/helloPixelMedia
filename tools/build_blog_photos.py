#!/usr/bin/env python3
"""Ingest approved blog photographs into responsive WebP variants.

Put one original per slot in assets/blog-photos/<slot>.(jpg|jpeg|png|webp) (slot names: src/data/articles/photos.js, SLOTS),
then run: python3 tools/build_blog_photos.py          (needs Pillow only)
Writes public/images/blog/<slot>-{640,1280,1920}.webp (no colour grading: natural colour is kept) and src/data/articles/photos.manifest.json
(real width/height per slot). Slots without a file keep their temporary image. Record photographer, source, licence and approval in photos.js.
"""
import json
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / 'assets' / 'blog-photos', ROOT / 'public' / 'images' / 'blog'
MAN = ROOT / 'src' / 'data' / 'articles' / 'photos.manifest.json'
WIDTHS = (640, 1280, 1920)
OUT.mkdir(parents=True, exist_ok=True)
manifest = json.loads(MAN.read_text()) if MAN.exists() else {}
for f in sorted(SRC.iterdir()):
    if f.suffix.lower() not in ('.jpg', '.jpeg', '.png', '.webp'): continue
    im = ImageOps.exif_transpose(Image.open(f)).convert('RGB')
    W, H = im.size
    ws = sorted({w for w in WIDTHS if w <= W or w == WIDTHS[0]} | ({W} if WIDTHS[0] < W < WIDTHS[1] else set()))   # a source between 640 and 1280 also gets its native width
    for old in OUT.glob(f'{f.stem}-*.webp'): old.unlink()                        # no stale variants from an earlier source
    for w in ws:
        r = im.resize((w, round(H * w / W)), Image.LANCZOS) if w < W else im
        r.save(OUT / f'{f.stem}-{w}.webp', 'WEBP', quality=78 if w < 1920 else 74, method=6)
    manifest[f.stem] = {'w': min(W, 1920), 'h': round(H * min(W, 1920) / W), 'widths': ws}
    print('built', f.stem, W, 'x', H)
MAN.write_text(json.dumps(manifest, indent=1))
