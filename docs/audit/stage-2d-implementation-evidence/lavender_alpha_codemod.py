# rgb(196 181 253/a) -> rgb(var(--lavender-rgb)/a) only in whitelisted interface declarations (file:line allow-list reviewed by hand).
# Exact same computed colour. Artwork mocks (aura, gbp, meta-hero, social phone, seo scene, contact phone), gradients, shadows, fill/stroke are left alone.
import re, sys
ALLOW = {'styles/nav.css': [45, 49, 70, 86, 94, 95], 'styles/footer.css': [49, 90, 111], 'styles/service-pages.css': [22, 26, 27, 100],
         'styles/contact.css': [41, 56, 58, 59, 62], 'components/service/social-hero.css': [9, 74]}
RX = re.compile(r'rgba?\(\s*196[\s,]+181[\s,]+253\s*[\s,/]+([\d.]+%?)\s*\)', re.I)
P = re.compile(r'^(color|background|background-color|border(-(top|right|bottom|left|inline|block)(-[a-z]+)?)?(-color)?|outline|outline-color|text-decoration-color)$')
write = '--write' in sys.argv; total = 0
for f, lines in ALLOW.items():
    path = 'src/' + f; t = open(path).read(); t2 = re.sub(r'/\*.*?\*/', lambda m: ' ' * len(m.group(0)), t, flags=re.S); out = t; edits = []
    for m in re.finditer(r'([\w-]+)\s*:\s*([^;{}]*)', t2):
        prop, val = m.group(1), m.group(2); line = t.count('\n', 0, m.start()) + 1
        if line not in lines or not P.match(prop) or 'gradient(' in val or not RX.search(val): continue
        new = RX.sub(lambda h: f'rgb(var(--lavender-rgb)/{h.group(1)})', val); edits.append((m.start(2), m.end(2), new)); total += len(RX.findall(val))
    for s, e, new in sorted(edits, reverse=True): out = out[:s] + new + out[e:]
    if write and out != t: open(path, 'w').write(out)
    print(f, len(edits), 'declarations')
print('WROTE' if write else 'DRY', total, 'literals')
