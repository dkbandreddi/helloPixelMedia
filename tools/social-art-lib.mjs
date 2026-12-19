// (library) renderers for the ORIGINAL CONCEPTUAL placeholder artwork for the Social Media Marketing hero (public/images/social/*.webp).
// These are drawn procedurally (SVG, rendered in the installed Chrome via puppeteer-core, encoded with cwebp). They are NOT client work and NOT photographs:
// replace each file (same name, same aspect ratio) with genuine Hello Pixel Media content when it is supplied. Run: node tools/gen-social-art.mjs

const rng = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const grad = (id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
const rad = (id, stops) => `<radialGradient id="${id}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;
const ridge = (r, w, y0, amp, n, fill) => { let d = `M0 ${w * 9}L0 ${y0}`; for (let i = 1; i <= n; i++) d += `L${(w * i) / n} ${y0 + (r() - 0.5) * amp * (1 + Math.sin(i))}`; return `<path d="${d}L${w} ${w * 9}Z" fill="${fill}"/>`; };

const R = {
  landscape(w, h, p, r) {
    const [a, b, c, sun] = p.c; let g = '';
    g += `<rect width="${w}" height="${h}" fill="url(#sky)"/><circle cx="${w * p.sx}" cy="${h * p.sy}" r="${w * .09}" fill="${sun}"/><circle cx="${w * p.sx}" cy="${h * p.sy}" r="${w * .32}" fill="url(#halo)"/>`;
    p.layers.forEach((col, i) => { g += ridge(r, w, h * (0.48 + i * 0.11), h * 0.09, 9, col); });
    g += `<rect y="${h * .8}" width="${w}" height="${h * .2}" fill="${p.layers.at(-1)}"/>`;
    return { defs: grad('sky', [[0, a], [.55, b], [1, c]]) + rad('halo', [[0, sun, .55], [1, sun, 0]]), body: g };
  },
  skyline(w, h, p, r) {
    let g = `<rect width="${w}" height="${h}" fill="url(#sky)"/><circle cx="${w * .72}" cy="${h * .22}" r="${w * .05}" fill="${p.moon}"/>`;
    for (let L = 0; L < 3; L++) { let x = -20; const base = h * (0.62 + L * .12), col = p.layers[L];
      while (x < w) { const bw = 36 + r() * 70, bh = h * (0.12 + r() * (0.3 - L * .06)); g += `<rect x="${x}" y="${base - bh}" width="${bw}" height="${bh + h}" fill="${col}"/>`;
        if (L > 0) for (let yy = base - bh + 8; yy < base - 4; yy += 11) for (let xx = x + 6; xx < x + bw - 6; xx += 10) if (r() > .55) g += `<rect x="${xx}" y="${yy}" width="4" height="5" fill="${p.win}" opacity="${.45 + r() * .5}"/>`;
        x += bw + 3 + r() * 6; } }
    return { defs: grad('sky', p.sky), body: g };
  },
  facade(w, h, p, r) {
    let g = `<rect width="${w}" height="${h}" fill="url(#sky)"/>`; const vx = w * p.vx, vy = h * .06;
    const polys = []; for (let i = 0; i < 16; i++) { const x0 = (w * 1.5 * i) / 15 - w * .25, x1 = (w * 1.5 * (i + 1)) / 15 - w * .25;
      polys.push(`<polygon points="${x0},${h} ${x1},${h} ${vx + (x1 - vx) * .08},${vy} ${vx + (x0 - vx) * .08},${vy}" fill="${i % 2 ? p.a : p.b}"/>`); }
    g += polys.join('');
    for (let j = 1; j < 22; j++) { const t = Math.pow(j / 22, 1.8), y = vy + (h - vy) * t; g += `<line x1="0" x2="${w}" y1="${y}" y2="${y}" stroke="${p.line}" stroke-width="${1 + t * 3}" opacity=".55"/>`; }
    return { defs: grad('sky', p.sky) + grad('sheen', [[0, '#fff', .28], [.5, '#fff', 0], [1, '#fff', .1]], 1, 1), body: g + `<rect width="${w}" height="${h}" fill="url(#sheen)"/>` };
  },
  food(w, h, p, r) {
    let g = `<rect width="${w}" height="${h}" fill="url(#tb)"/>`; const cx = w / 2, cy = h * .5, pr = w * .36;
    g += `<circle cx="${cx + 14}" cy="${cy + 20}" r="${pr}" fill="#000" opacity=".4"/><circle cx="${cx}" cy="${cy}" r="${pr}" fill="${p.plate}"/><circle cx="${cx}" cy="${cy}" r="${pr * .8}" fill="none" stroke="#000" stroke-opacity=".08" stroke-width="3"/>`;
    for (let i = 0; i < p.n; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * pr * .62, rr = 14 + r() * 30, col = p.food[i % p.food.length];
      g += `<circle cx="${cx + Math.cos(a) * d + 5}" cy="${cy + Math.sin(a) * d + 7}" r="${rr}" fill="#000" opacity=".25"/><circle cx="${cx + Math.cos(a) * d}" cy="${cy + Math.sin(a) * d}" r="${rr}" fill="${col}"/><circle cx="${cx + Math.cos(a) * d - rr * .3}" cy="${cy + Math.sin(a) * d - rr * .3}" r="${rr * .35}" fill="#fff" opacity=".25"/>`; }
    g += `<rect x="${w * .06}" y="${h * .3}" width="14" height="${h * .42}" rx="7" fill="#d9d4cc"/><rect x="${w * .88}" y="${h * .28}" width="16" height="${h * .46}" rx="8" fill="#cfc9c0"/>`;
    return { defs: grad('tb', p.table, 1, 1), body: g };
  },
  cup(w, h, p, r) {
    const cx = w / 2, cy = h * .5; let g = `<rect width="${w}" height="${h}" fill="url(#tb)"/>`;
    g += `<circle cx="${cx + 12}" cy="${cy + 18}" r="${w * .38}" fill="#000" opacity=".4"/><circle cx="${cx}" cy="${cy}" r="${w * .38}" fill="${p.saucer}"/><circle cx="${cx}" cy="${cy}" r="${w * .27}" fill="${p.cup}"/><circle cx="${cx}" cy="${cy}" r="${w * .23}" fill="url(#cof)"/>`;
    for (let i = 0; i < 6; i++) g += `<circle cx="${cx}" cy="${cy + 6}" r="${w * (.04 + i * .028)}" fill="none" stroke="${p.foam}" stroke-width="${6 - i * .6}" opacity="${.9 - i * .1}"/>`;
    g += `<rect x="${cx + w * .24}" y="${cy - 16}" width="${w * .15}" height="32" rx="16" fill="${p.cup}"/>`;
    return { defs: grad('tb', p.table, 1, 1) + rad('cof', [[0, p.coffee[0]], [1, p.coffee[1]]]), body: g };
  },
  fabric(w, h, p, r) {
    let g = `<rect width="${w}" height="${h}" fill="url(#bg)"/><circle cx="${w * p.sx}" cy="${h * .32}" r="${w * .28}" fill="${p.disc}"/>`;
    for (let i = 0; i < 9; i++) { const y = h * (.35 + i * .075), a = h * (.05 + r() * .09); g += `<path d="M-20 ${y + h * .2} C ${w * .2} ${y - a}, ${w * .45} ${y + a * 2}, ${w * .7} ${y - a} S ${w + 20} ${y + a}, ${w + 20} ${y + h * .15} L${w + 20} ${h + 20} L-20 ${h + 20}Z" fill="${p.f[i % p.f.length]}" opacity="${.9}"/>`; }
    return { defs: grad('bg', p.bg), body: g + `<rect width="${w}" height="${h}" fill="url(#shd)"/>`, extra: grad('shd', [[0, '#000', .0], [1, '#000', .35]]) };
  },
  typo(w, h, p) {
    const words = p.words; const fs = Math.min(w / (Math.max(...words.map((x) => x.length)) * .76), h / (words.length * 1.25));
    let g = `<rect width="${w}" height="${h}" fill="${p.bg}"/><circle cx="${w * .86}" cy="${h * .12}" r="${w * .16}" fill="${p.acc}"/>`;
    words.forEach((t, i) => { g += `<text x="${w * .07}" y="${h * .18 + fs * .95 * (i + 1)}" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="${fs}" fill="${i === words.length - 1 ? p.acc : p.ink}" letter-spacing="-2">${t}</text>`; });
    g += `<rect x="${w * .07}" y="${h * .9}" width="${w * .18}" height="4" fill="${p.ink}"/><text x="${w * .07}" y="${h * .955}" font-family="Helvetica, Arial, sans-serif" font-size="${w * .034}" letter-spacing="6" fill="${p.ink}" opacity=".8">${p.cap}</text>`;
    return { defs: '', body: g };
  },
  bts(w, h, p) {
    let g = `<rect width="${w}" height="${h}" fill="url(#bg)"/><polygon points="${w * .12},${h * .18} ${w * .5},${h * .18} ${w * .86},${h * .86} ${w * .06},${h * .86}" fill="url(#cone)"/>`;
    g += `<rect x="${w * .08}" y="${h * .1}" width="${w * .34}" height="${h * .12}" rx="6" fill="${p.soft}"/><rect x="${w * .11}" y="${h * .12}" width="${w * .28}" height="${h * .08}" fill="#fff8e6"/>`;
    g += `<line x1="${w * .25}" y1="${h * .22}" x2="${w * .25}" y2="${h}" stroke="#0b0716" stroke-width="7"/><line x1="${w * .25}" y1="${h * .85}" x2="${w * .12}" y2="${h}" stroke="#0b0716" stroke-width="6"/><line x1="${w * .25}" y1="${h * .85}" x2="${w * .38}" y2="${h}" stroke="#0b0716" stroke-width="6"/>`;
    g += `<rect x="${w * .56}" y="${h * .5}" width="${w * .3}" height="${h * .18}" rx="10" fill="#0b0716"/><circle cx="${w * .56}" cy="${h * .59}" r="${h * .07}" fill="#141024" stroke="${p.rim}" stroke-width="3"/><circle cx="${w * .56}" cy="${h * .59}" r="${h * .035}" fill="${p.rim}" opacity=".6"/><line x1="${w * .7}" y1="${h * .68}" x2="${w * .7}" y2="${h}" stroke="#0b0716" stroke-width="9"/>`;
    return { defs: grad('bg', p.bg) + grad('cone', [[0, p.beam, .55], [1, p.beam, 0]]), body: g };
  },
  reel(w, h, p, r) {
    let g = `<rect width="${w}" height="${h}" fill="url(#bg)"/>`;
    for (let i = 0; i < 5; i++) g += `<circle cx="${w * (.15 + r() * .7)}" cy="${h * (.15 + r() * .6)}" r="${w * (.15 + r() * .25)}" fill="${p.blobs[i % p.blobs.length]}" opacity=".55"/>`;
    g += `<rect width="${w}" height="${h}" fill="url(#fade)"/>`;
    p.lines.forEach((t, i) => { g += `<text x="${w * .08}" y="${h * (.74 + i * .09)}" font-family="Georgia, serif" font-weight="700" font-size="${w * .13}" fill="#fff" letter-spacing="-1">${t}</text>`; });
    return { defs: grad('bg', p.bg, .4, 1) + grad('fade', [[.4, '#000', 0], [1, '#000', .55]]), body: g };
  },
  carousel(w, h, p) {
    let g = `<rect width="${w}" height="${h}" fill="${p.bg}"/>`;
    for (let i = 0; i < 3; i++) g += `<rect x="${w * (.1 + i * .06)}" y="${h * (.14 + i * .05)}" width="${w * .62}" height="${h * .56}" rx="${w * .03}" fill="${p.c[i]}" opacity="${1 - i * .0}" transform="rotate(${-6 + i * 6} ${w / 2} ${h / 2})"/>`;
    g += `<text x="${w * .1}" y="${h * .87}" font-family="Georgia, serif" font-weight="700" font-size="${w * .1}" fill="${p.ink}">${p.title}</text><text x="${w * .1}" y="${h * .94}" font-family="Helvetica, Arial, sans-serif" font-size="${w * .035}" letter-spacing="5" fill="${p.ink}" opacity=".75">${p.cap}</text>`;
    return { defs: '', body: g };
  },
  product(w, h, p) {
    const cx = w / 2; let g = `<rect width="${w}" height="${h}" fill="url(#bg)"/><ellipse cx="${cx}" cy="${h * .8}" rx="${w * .36}" ry="${h * .05}" fill="#000" opacity=".28"/><rect x="${w * .1}" y="${h * .74}" width="${w * .8}" height="${h * .26}" fill="${p.floor}"/><ellipse cx="${cx}" cy="${h * .74}" rx="${w * .4}" ry="${h * .04}" fill="${p.floor}"/>`;
    p.items.forEach(([x, wd, ht, col]) => { g += `<rect x="${w * x}" y="${h * .76 - ht * h}" width="${w * wd}" height="${ht * h}" rx="${w * wd * .18}" fill="${col}"/><rect x="${w * x + w * wd * .14}" y="${h * .76 - ht * h + 8}" width="${w * wd * .12}" height="${ht * h - 16}" rx="6" fill="#fff" opacity=".3"/><rect x="${w * x + w * wd * .25}" y="${h * .76 - ht * h - h * .035}" width="${w * wd * .5}" height="${h * .04}" rx="4" fill="${p.cap}"/>`; });
    return { defs: grad('bg', p.bg), body: g };
  },
  interior(w, h, p) {
    let g = `<rect width="${w}" height="${h}" fill="${p.wall}"/>`;
    [.12, .4, .68].forEach((x) => { g += `<path d="M${w * x} ${h * .72}V${h * .3}A${w * .1} ${w * .1} 0 0 1 ${w * (x + .2)} ${h * .3}V${h * .72}Z" fill="url(#lt)"/><path d="M${w * (x + .02)} ${h * .98}L${w * (x + .18)} ${h * .98}L${w * (x + .28)} ${h}L${w * (x - .08)} ${h}Z" fill="${p.glow}" opacity=".3"/>`; });
    g += `<rect y="${h * .72}" width="${w}" height="${h * .28}" fill="${p.floor}"/><rect x="${w * .3}" y="${h * .66}" width="${w * .4}" height="${h * .09}" rx="10" fill="${p.sofa}"/>`;
    return { defs: grad('lt', [[0, p.glow], [1, p.glow2]]), body: g };
  },
  fluid(w, h, p, r) {
    let g = `<rect width="${w}" height="${h}" fill="${p.bg}"/>`; p.c.forEach((c, i) => { g += `<circle cx="${w * (.2 + r() * .6)}" cy="${h * (.15 + r() * .7)}" r="${w * (.28 + r() * .22)}" fill="${c}" filter="url(#bl)" opacity=".92"/>`; });
    return { defs: '<filter id="bl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="48"/></filter>', body: g };
  },
};

export const svgFor = (t) => {
  const r = rng(t.seed), { w, h } = t, out = R[t.kind](w, h, t.p, r);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${out.defs}${out.extra || ''}<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="${t.seed}"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope=".16"/></feComponentTransfer></filter>${rad('vig', [[.55, '#000', 0], [1, '#000', .5]])}</defs>${out.body}<rect width="${w}" height="${h}" filter="url(#grain)"/><rect width="${w}" height="${h}" fill="url(#vig)"/></svg>`;
};

