#!/usr/bin/env python3
"""Media atlas for the Three.js corridor prototype -> public/images/social-tunnel/ (atlas.webp 4096x2048, atlas-blur.webp 1024x512, atlas.json, static.webp, CREDITS.md).
TEMPORARY ILLUSTRATIVE CONTENT, NOT Hello Pixel Media client work: Unsplash-licensed photos fetched through picsum.photos (ids below; Unsplash License: free for commercial
use, no attribution required, authors still listed in CREDITS.md), plus a few reel-cover and editorial-poster tiles composed here from those photos / brand colours.
Every image keeps a deliberate aspect (a portrait 4:5 or reel 9:16 crop is an intentional object-fit:cover crop, never a stretch) and is packed at its own proportions
by a shelf packer; atlas.json lists each rect, so the scene picks images by aspect and the corridor never has to stretch or heavily zoom one.
Genuine assets: pass a folder as argv[1]; every image in it (name order, first 60) becomes a MEDIUM item at its native aspect, replacing the stock set. Needs Pillow + cwebp."""
import io, json, subprocess, sys, urllib.request, glob, os
from PIL import Image, ImageFilter, ImageDraw, ImageFont, ImageEnhance, ImageOps
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'images', 'social-tunnel'); AW, AH, G = 4096, 2048, 4
# (picsum id, class H/M/S, target aspect w/h or None = native, category)
STOCK = [
 (64,'H',0.8,'portrait'), (65,'H',0.8,'lifestyle'), (91,'H',0.8,'production'), (22,'H',0.8,'editorial'), (129,'H',1.5,'lifestyle'), (133,'H',1.5,'commercial'), (63,'H',1.0,'food'), (21,'H',0.8,'fashion'),
 (177,'M',0.8,'lifestyle'), (26,'M',1.5,'commercial'), (30,'M',1.0,'food'), (75,'M',0.67,'food'), (102,'M',1.0,'food'), (42,'M',1.5,'hospitality'), (163,'M',1.5,'hospitality'), (192,'M',1.0,'hospitality'),
 (43,'M',1.5,'architecture'), (57,'M',0.75,'architecture'), (78,'M',0.67,'architecture'), (134,'M',1.5,'architecture'), (142,'M',1.5,'architecture'), (164,'M',1.5,'architecture'), (195,'M',0.75,'architecture'),
 (111,'M',1.5,'brand'), (183,'M',1.5,'brand'), (20,'M',1.5,'editorial'), (36,'M',1.5,'commercial'), (60,'M',1.5,'creative'), (119,'M',1.5,'brand'), (160,'M',1.5,'brand'),
 (158,'M',1.5,'production'), (117,'M',1.5,'production'), (39,'M',1.5,'production'), (145,'M',1.5,'production'), (56,'M',1.0,'editorial'), (175,'S',1.0,'editorial'), (106,'S',1.0,'editorial'), (48,'S',1.5,'creative'), (193,'S',1.5,'architecture'), (84,'S',1.5,'architecture'),
 (0,'S',1.5,'creative'), (180,'S',1.5,'behind-the-scenes'), (237,'S',1.5,'lifestyle'), (3,'S',1.5,'creative'),
]
REELS = [(129,'reel'), (158,'reel'), (195,'reel'), (56,'reel'), (64,'reel')]   # reel covers: vertical 9:16 crops with a play / reels glyph
POSTERS = [('THE EDIT', 'ISSUE 04'), ('SEASON', 'LOOKBOOK'), ('STUDIO', 'NOTES'), ('BRAND', 'STORY')]   # editorial design tiles in brand colours, generic words
def fetch(i, w, h): return Image.open(io.BytesIO(urllib.request.urlopen(f'https://picsum.photos/id/{i}/{w}/{h}').read())).convert('RGB')
def cover(im, asp):
    w, h = im.size; a = w / h
    if a > asp: nw = int(h * asp); x = (w - nw) // 2; return im.crop((x, 0, x + nw, h))
    nh = int(w / asp); y = (h - nh) // 2; return im.crop((0, y, w, y + nh))
def font(sz):
    for p in ('/System/Library/Fonts/Supplemental/Didot.ttc', '/System/Library/Fonts/Supplemental/Bodoni 72.ttc'):
        if os.path.exists(p): return ImageFont.truetype(p, sz)
    return ImageFont.load_default()
def poster(a, b, k):
    W, H = 800, 1000; im = Image.new('RGB', (W, H), [(12, 8, 22), (232, 222, 205), (28, 18, 52), (18, 14, 20)][k]); d = ImageDraw.Draw(im)
    fg, ac = ((236, 226, 210), (201, 169, 106)) if k != 1 else ((18, 12, 30), (110, 70, 190))
    d.rectangle((48, 48, W - 48, H - 48), outline=ac, width=3); d.text((W // 2, 300), a, font=font(150 if len(a) < 8 else 118), fill=fg, anchor='mm'); d.line((W // 2 - 90, 430, W // 2 + 90, 430), fill=ac, width=3)
    d.text((W // 2, 520), b, font=font(56), fill=ac, anchor='mm'); d.text((W // 2, H - 110), 'ILLUSTRATIVE PLACEHOLDER', font=font(26), fill=fg, anchor='mm'); return im
def reel(im):
    im = im.copy(); d = ImageDraw.Draw(im, 'RGBA'); W, H = im.size; r = W // 9
    d.ellipse((W // 2 - r, H // 2 - r, W // 2 + r, H // 2 + r), fill=(0, 0, 0, 120), outline=(255, 255, 255, 220), width=3); d.polygon([(W // 2 - r // 3, H // 2 - r // 2), (W // 2 - r // 3, H // 2 + r // 2), (W // 2 + r // 2, H // 2)], fill=(255, 255, 255, 235))
    d.rounded_rectangle((W - 78, H - 150, W - 24, H - 96), 10, outline=(255, 255, 255, 220), width=3); return im
items = []   # dicts: img, cls, asp, cat, src
if len(sys.argv) > 1:
    for f in sorted(glob.glob(os.path.join(sys.argv[1], '*')))[:60]:
        im = Image.open(f).convert('RGB'); items.append(dict(img=im, cls='M', asp=min(1.8, max(0.55, im.width / im.height)), cat='supplied', src=os.path.basename(f)))
else:
    meta = {int(e['id']): e for p in (1, 2, 3) for e in json.load(urllib.request.urlopen(f'https://picsum.photos/v2/list?page={p}&limit=100'))}
    BH = {'H': 1100, 'M': 800, 'S': 600}
    for i, c, asp, cat in STOCK:
        h = BH[c]; w = int(h * asp); items.append(dict(img=cover(fetch(i, int(h * 1.8), h), asp).resize((w, h), Image.LANCZOS), cls=c, asp=asp, cat=cat, src=f"picsum-{i} - {meta[i]['author']} - {meta[i]['url']}"))
    for i, _ in REELS: items.append(dict(img=reel(cover(fetch(i, 1000, 1000), 0.5625).resize((500, 889), Image.LANCZOS)), cls='M', asp=0.5625, cat='reels', src=f'picsum-{i} + reel glyph (composed, illustrative)'))
    for k, (a, b) in enumerate(POSTERS): items.append(dict(img=poster(a, b, k), cls='M', asp=0.8, cat='editorial-design', src='composed in tools/build_tunnel_atlas.py (illustrative)'))
BASE = {'H': 640, 'M': 400, 'S': 280}
def pack(scale):
    shelves, out = [], []   # shelf: [y, height, x]
    for it in sorted(items, key=lambda t: -BASE[t['cls']]):
        h = int(BASE[it['cls']] * scale); w = int(h * it['asp']); pw, ph = w + 2 * G, h + 2 * G
        for s in shelves:
            if s[1] >= ph and s[2] + pw <= AW: out.append((it, s[2] + G, s[0] + G, w, h)); s[2] += pw; break
        else:
            y = sum(s[1] for s in shelves)
            if y + ph > AH: return None
            shelves.append([y, ph, pw]); out.append((it, G, y + G, w, h))
    return out
scale = 1.2
while (pk := pack(scale)) is None: scale -= 0.02
atlas = Image.new('RGB', (AW, AH), (7, 5, 14)); meta_out = []
for it, x, y, w, h in pk:
    t = it['img'].resize((w, h), Image.LANCZOS); atlas.paste(t, (x, y))
    atlas.paste(t.crop((0, 0, 1, h)).resize((G, h)), (x - G, y)); atlas.paste(t.crop((w - 1, 0, w, h)).resize((G, h)), (x + w, y))
    atlas.paste(atlas.crop((x - G, y, x + w + G, y + 1)).resize((w + 2 * G, G)), (x - G, y - G)); atlas.paste(atlas.crop((x - G, y + h - 1, x + w + G, y + h)).resize((w + 2 * G, G)), (x - G, y + h))
    meta_out.append(dict(x=x, y=y, w=w, h=h, cls=it['cls'], cat=it['cat']))
json.dump(dict(w=AW, h=AH, gut=G, items=meta_out), open(os.path.join(OUT, 'atlas.json'), 'w'), separators=(',', ':'))
atlas.save('/tmp/atlas.png'); atlas.filter(ImageFilter.GaussianBlur(9)).resize((1024, 512), Image.LANCZOS).save('/tmp/atlas-blur.png')
for src, dst, q in (('/tmp/atlas.png', 'atlas.webp', 86), ('/tmp/atlas-blur.png', 'atlas-blur.webp', 70)): subprocess.run(['cwebp', '-quiet', '-q', str(q), '-m', '6', src, '-o', os.path.join(OUT, dst)], check=True)
# static fallback: dark collage of cover-cropped items, 1600x800, vignetted toward Obsidian Violet
st = Image.new('RGB', (1600, 800)); k = 0
for gy in range(5):
    for gx in range(10):
        it = pk[(k * 3) % len(pk)]; k += 1; r = (it[1], it[2], it[1] + it[3], it[2] + it[4]); st.paste(ImageOps.fit(atlas.crop(r), (158, 158), Image.LANCZOS), (gx * 160 + 1, gy * 160 + 1))
st = ImageEnhance.Brightness(st).enhance(0.62); vg = Image.radial_gradient('L').resize((1600, 800))
st = Image.composite(st, Image.new('RGB', (1600, 800), (7, 4, 15)), vg.point(lambda v: 255 - min(255, int(v * 1.35)))); st.save('/tmp/static.png')
subprocess.run(['cwebp', '-quiet', '-q', '72', '/tmp/static.png', '-o', os.path.join(OUT, 'static.webp')], check=True)
open(os.path.join(OUT, 'CREDITS.md'), 'w').write('# Corridor imagery\n\nItems marked "supplied" are stills from client footage supplied to Hello Pixel Media (rights: docs/governance/media-rights.md). Any other item is an Unsplash photo via picsum.photos (Unsplash License).\n\n' + '\n'.join(f"- {i}: {m['cat']} ({m['w']}x{m['h']}) {it['src']}" for i, ((it, *_), m) in enumerate(zip(pk, meta_out))) + '\n')
print(len(pk), 'items, scale', round(scale, 2), '| sizes', sorted({(m['cls'], m['w'], m['h']) for m in meta_out})[:6], '...')
