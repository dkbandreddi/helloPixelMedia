#!/usr/bin/env python3
"""Favicons and 1200x630 social share images, derived from the official logo and the approved artwork. Needs Pillow. Run from the project root."""
import json, subprocess
from pathlib import Path
from PIL import Image, ImageOps

BG = (21, 13, 41)  # theme colour #150D29
logo = Image.open('public/brand/hpm-logo.png').convert('RGBA')

p = logo.crop((0, 98, 362, 452))
p = p.crop(p.getbbox())
def icon(size):
    im = Image.new('RGB', (size, size), BG)
    q = p.copy(); q.thumbnail((round(size * .76),) * 2, Image.LANCZOS)
    im.paste(q, ((size - q.width) // 2, (size - q.height) // 2), q)
    return im
icon(180).save('public/apple-touch-icon.png', optimize=True)
icon(96).save('public/favicon-96.png', optimize=True)
icon(48).save('public/favicon.ico', sizes=[(16, 16), (32, 32), (48, 48)])

out = Path('public/images/og'); out.mkdir(parents=True, exist_ok=True)
card = Image.new('RGB', (1200, 630), BG)
w = logo.copy(); w.thumbnail((960, 400), Image.LANCZOS)
card.paste(w, ((1200 - w.width) // 2, (630 - w.height) // 2), w)
card.save(out / 'default.jpg', quality=86, optimize=True)

# one image per service (its approved illustration) and per article (its own lead photo), named after the public slug
js = """import {services} from './src/data/services.js'; import {articles} from './src/data/articles.js';
console.log(JSON.stringify([...services.map(s => [s.slug, 'public' + s.image.replace('-768.', '-1280.')]),
  ...articles.map(a => [a.slug, 'blog:' + a.listing.slots[0]])]))"""
for slug, src in json.loads(subprocess.check_output(['node', '--input-type=module', '-e', js])):
    if src.startswith('blog:'):
        src = max(Path('public/images/blog').glob(src[5:] + '-*.webp'), key=lambda f: int(f.stem.rsplit('-', 1)[1]))
    ImageOps.fit(Image.open(src).convert('RGB'), (1200, 630), Image.LANCZOS).save(out / f'{slug}.jpg', quality=84, optimize=True)
assert all(Image.open(f).size == (1200, 630) for f in out.glob('*.jpg'))
print(len(list(out.glob('*.jpg'))), 'share images')
