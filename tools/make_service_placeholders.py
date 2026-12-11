"""Temporary on-brand placeholders for the services without supplied images (NOT final imagery).
Replace public/images/services/<id>.webp with real renders from docs/services-image-prompts.md.
Run: python3 tools/make_service_placeholders.py  (needs Pillow + numpy)"""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
W, H, S = 1040, 800, 2
VIO, LAV, MID = (139, 92, 246), (196, 181, 253), (21, 13, 41)

def base(cx, cy, seed):
    y, x = np.mgrid[0:H, 0:W].astype(float)
    g = np.exp(-(((x - cx * W) / (.55 * W)) ** 2 + ((y - cy * H) / (.6 * H)) ** 2))
    v = np.exp(-(((x - (1 - cx) * W) / (.4 * W)) ** 2 + ((y - .95 * H) / (.35 * H)) ** 2))
    img = np.zeros((H, W, 3)) + MID
    img += g[..., None] * (np.array(VIO) * .55 - np.array(MID) * .2)
    img += v[..., None] * np.array((80, 40, 160)) * .5
    rng = np.random.default_rng(seed)
    img += rng.normal(0, 2.2, (H, W, 1))  # grain, hides banding
    return Image.fromarray(np.clip(img, 0, 255).astype('uint8')).convert('RGBA')

def layer(draw_fn, glow=14):
    L = Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0)); d = ImageDraw.Draw(L); draw_fn(d)
    L = L.resize((W, H), Image.LANCZOS)
    return L, L.filter(ImageFilter.GaussianBlur(glow))

def fill(a): return LAV + (a,)
def line(a): return VIO + (a,)
P = lambda *v: [c * S for c in v]
def rr(d, b, r, **k): d.rounded_rectangle(P(*b), radius=r * S, **k)

def seo(d):
    pts = [(120, 620), (260, 560), (380, 590), (520, 440), (650, 470), (800, 280)]
    d.line(P(*sum(pts, ())), fill=fill(255), width=6 * S, joint='curve')
    for x, y in pts: d.ellipse(P(x - 9, y - 9, x + 9, y + 9), fill=fill(255))
    for i in range(6): d.rectangle(P(130 + i * 120, 700 - 30 * i - 40, 170 + i * 120, 700), fill=line(120))
    d.ellipse(P(700, 130, 860, 290), outline=fill(255), width=7 * S); d.line(P(840, 270, 920, 350), fill=fill(255), width=9 * S)
def ads(d):
    for r in (60, 120, 180): d.ellipse(P(720 - r, 250 - r, 720 + r, 250 + r), outline=fill(200 - r), width=4 * S)
    d.ellipse(P(700, 230, 740, 270), fill=fill(255))
    for i, h in enumerate((120, 200, 160, 280, 350)): rr(d, (130 + i * 90, 700 - h, 190 + i * 90, 700), 8, fill=line(190))
    rr(d, (110, 110, 480, 190), 18, outline=fill(220), width=3 * S); d.rectangle(P(140, 145, 300, 155), fill=fill(200))
def web(d):
    rr(d, (110, 150, 700, 560), 22, outline=fill(255), width=4 * S); d.line(P(110, 205, 700, 205), fill=fill(180), width=3 * S)
    for i in range(3): d.ellipse(P(140 + i * 30, 170, 156 + i * 30, 186), fill=fill(200))
    rr(d, (150, 250, 420, 300), 10, fill=fill(230)); rr(d, (150, 330, 400, 350), 8, fill=line(200)); rr(d, (150, 370, 360, 390), 8, fill=line(160))
    rr(d, (460, 250, 660, 510), 16, fill=line(150))
    rr(d, (740, 260, 920, 640), 32, outline=fill(255), width=4 * S); rr(d, (765, 320, 895, 400), 12, fill=line(190)); rr(d, (765, 430, 895, 450), 8, fill=fill(200))
def smm(d):
    rr(d, (360, 90, 680, 720), 46, outline=fill(255), width=5 * S)
    rr(d, (390, 150, 650, 460), 22, fill=line(170)); d.ellipse(P(400, 480, 440, 520), fill=fill(230)); rr(d, (455, 485, 600, 500), 6, fill=fill(200)); rr(d, (455, 508, 560, 520), 6, fill=line(200))
    for i, (x, y) in enumerate(((220, 260), (800, 330), (260, 560), (790, 560))): d.ellipse(P(x - 36, y - 36, x + 36, y + 36), outline=fill(230), width=4 * S); d.ellipse(P(x - 8, y - 8, x + 8, y + 8), fill=fill(255))
def sads(d):
    rr(d, (330, 90, 650, 720), 46, outline=fill(255), width=5 * S)
    rr(d, (360, 140, 620, 400), 20, fill=line(190)); rr(d, (360, 430, 620, 470), 10, fill=fill(220)); rr(d, (400, 500, 580, 560), 28, fill=fill(255))
    rr(d, (690, 200, 940, 320), 20, outline=fill(230), width=3 * S); d.polygon(P(720, 290, 770, 240, 810, 270, 880, 220, 880, 290), fill=fill(160))
    rr(d, (110, 400, 300, 520), 20, outline=fill(200), width=3 * S); d.ellipse(P(140, 430, 180, 470), fill=fill(255))
def gfx(d):
    d.ellipse(P(150, 170, 450, 470), outline=fill(255), width=5 * S); d.rectangle(P(330, 280, 630, 580), fill=line(150), outline=fill(220), width=4 * S)
    d.polygon(P(620, 640, 760, 360, 900, 640), outline=fill(255), width=5 * S)
    rr(d, (140, 560, 420, 700), 14, fill=fill(220)); d.rectangle(P(170, 600, 330, 612), fill=line(255)); d.rectangle(P(170, 635, 270, 645), fill=line(200))
def prod(d):
    d.polygon(P(150, 60, 330, 60, 600, 640, 380, 640), fill=fill(40)); d.polygon(P(700, 60, 880, 60, 700, 640, 560, 640), fill=fill(30))
    d.ellipse(P(420, 360, 640, 580), fill=fill(255)); d.ellipse(P(380, 600, 680, 660), outline=fill(160), width=3 * S)
    rr(d, (140, 520, 330, 680), 16, outline=fill(230), width=4 * S); d.ellipse(P(190, 560, 280, 650), outline=fill(230), width=4 * S)
def tv(d):
    rr(d, (330, 300, 700, 520), 20, outline=fill(255), width=5 * S); d.ellipse(P(620, 340, 760, 480), outline=fill(255), width=5 * S); d.ellipse(P(655, 375, 725, 445), fill=line(220))
    rr(d, (360, 220, 520, 290), 14, outline=fill(220), width=4 * S); d.line(P(460, 520, 400, 700), fill=fill(220), width=5 * S); d.line(P(560, 520, 620, 700), fill=fill(220), width=5 * S)
    d.polygon(P(60, 80, 200, 80, 330, 340, 190, 340), fill=fill(55))

def gbp(d):
    d.ellipse(P(380, 150, 660, 430), outline=fill(255), width=6 * S); d.polygon(P(390, 360, 520, 600, 650, 360), outline=fill(255), width=6 * S)
    d.ellipse(P(465, 235, 575, 345), fill=fill(255)); d.ellipse(P(400, 620, 640, 670), outline=fill(160), width=3 * S)
    rr(d, (110, 160, 330, 300), 16, outline=fill(220), width=4 * S); d.rectangle(P(140, 200, 290, 212), fill=line(255)); d.rectangle(P(140, 235, 230, 245), fill=line(200))
    rr(d, (720, 440, 930, 580), 16, outline=fill(220), width=4 * S); d.polygon(P(750, 540, 790, 480, 830, 520, 890, 470, 890, 540), fill=fill(160))

# Only the two services still without supplied photos (the other seven use real images, see docs).
items = [('google-business-profile', gbp, .5, .3), ('tv-commercials', tv, .25, .6)]
for i, (name, fn, cx, cy) in enumerate(items):
    img = base(cx, cy, i)
    sharp, glow = layer(fn)
    img = Image.alpha_composite(img, glow); img = Image.alpha_composite(img, glow); img = Image.alpha_composite(img, sharp)
    img.convert('RGB').save(f'public/images/services/{name}.webp', quality=82, method=6)
    print(name)
