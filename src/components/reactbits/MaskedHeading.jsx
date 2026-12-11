import { Fragment, forwardRef, useId, useImperativeHandle, useLayoutEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { gsap } from 'gsap';
import { headingMotion } from '../../scene/typographyConfig.js';
import './MaskedHeading.css';

/* React Bits "Masked Heading" (MaskedHeading-JS-CSS, gsap ^3.13), adapted for this site. What is kept from the official source:
   the transparent measuring text (the real, accessible heading), per-glyph SVG <clipPath> built from measured Range boxes, and the
   word-by-word GSAP reveal through those glyph shapes. What changed, and why:
   - the width-driven font size, parallax, hover zoom, spotlight, video and outline options are gone: sizes come from tokens.css
   - the permanent requestAnimationFrame drift loop is replaced by a CSS transform animation on a tiled texture that only runs while
     the heading is on screen (class is-live toggled by one IntersectionObserver, no React state, no per-frame JS)
   - two clip layers instead of one: ordinary words are solid off-white, `accent` words get the low-poly texture
   - the reveal is the official 'scale' variant staggered by word (the 'rise' variant overlaps neighbouring lines on multi-line heads)
   - the heading text is visible until the glyph masks are measured, and again after 2.5s if that never happens (see the CSS) */

const words = line => line.split(/\s+/).filter(Boolean);

// indexes (into the flat word list) of the last occurrence of the accent phrase
function accentSet(all, accent) {
  const set = new Set(); const a = words(accent || '');
  if (!a.length) return set;
  for (let i = all.length - a.length; i >= 0; i--) if (a.every((w, k) => all[i + k] === w)) { a.forEach((_, k) => set.add(i + k)); break; }
  return set;
}

const MaskedHeading = forwardRef(function MaskedHeading({ text, tag: Tag = 'h2', accent = '', trigger = 'view', delay, still = false, className = '', ...rest }, ref) {
  const rootRef = useRef(null), measureRef = useRef(null);
  const wordRefs = useRef([]), baseRefs = useRef([]), glyphRefs = useRef([]);
  const boxesRef = useRef([]), statesRef = useRef([]), tweenRef = useRef(null), playedRef = useRef(false), readyRef = useRef(false);
  const api = useRef({ play() {}, replay() {} });
  const id = `mh-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

  const { lines, glyphs, hasAccent } = useMemo(() => {
    const ls = String(text).split('\n').map(words), flat = ls.flat(), acc = accentSet(flat, accent);
    let n = 0; const gs = [];
    ls.forEach(l => l.forEach(word => { const a = acc.has(n); Array.from(word).forEach((char, k) => gs.push({ char, w: n, k, a })); n++; }));
    return { lines: ls, glyphs: gs, hasAccent: acc.size > 0 };
  }, [text, accent]);

  useImperativeHandle(ref, () => ({ play: () => api.current.play(), replay: () => api.current.replay() }), []);

  useLayoutEffect(() => {
    const root = rootRef.current, measure = measureRef.current;
    if (!root || !measure) return undefined;
    let alive = true, io, fontTimer = 0, loadTimer = 0;
    const states = glyphs.map(() => ({ y: 0, s: 0.0001 }));
    statesRef.current = states;

    const renderGlyphs = () => {
      const boxes = boxesRef.current;
      glyphRefs.current.forEach((g, i) => {
        const b = boxes[i], st = states[i];
        if (!g) return;
        if (!b || (st.y === 0 && st.s === 1)) { g.removeAttribute('transform'); return; }
        const s = Math.max(st.s, 0.0001);
        g.setAttribute('transform', `translate(${(b.cx * (1 - s)).toFixed(2)} ${(b.cy * (1 - s) + st.y).toFixed(2)}) scale(${s.toFixed(4)})`);
      });
    };

    // measure every character box once (and again on resize / font load): this is the only layout read
    const sync = () => {
      if (!alive) return;
      const cs = getComputedStyle(measure), fontPx = parseFloat(cs.fontSize) || 48;
      const rootRect = root.getBoundingClientRect(), ratio = root.offsetWidth ? rootRect.width / root.offsetWidth || 1 : 1;
      const range = document.createRange(), boxes = []; let index = 0;
      wordRefs.current.forEach((box, w) => {
        const base = baseRefs.current[w], node = box?.firstChild;
        if (!box || !base || !node || node.nodeType !== 3) { index += Array.from(box?.textContent ?? '').length; return; }
        const boxRect = box.getBoundingClientRect(), baseline = base.offsetTop; let off = 0;
        for (const ch of Array.from(node.data)) {
          range.setStart(node, off); range.setEnd(node, off + ch.length); off += ch.length;
          const r = range.getBoundingClientRect(), x = box.offsetLeft + (r.left - boxRect.left) / ratio, width = r.width / ratio;
          boxes[index++] = { x, y: baseline, cx: x + width / 2, cy: baseline - fontPx * 0.36 };
        }
      });
      boxesRef.current = boxes;
      glyphRefs.current.forEach((g, i) => {
        const b = boxes[i]; if (!g || !b) return;
        g.setAttribute('x', b.x.toFixed(2)); g.setAttribute('y', `${b.y}`);
        Object.assign(g.style, { fontFamily: cs.fontFamily, fontSize: cs.fontSize, fontWeight: cs.fontWeight, letterSpacing: cs.letterSpacing, textTransform: cs.textTransform });
      });
      renderGlyphs();
    };

    const settle = () => { states.forEach(s => { s.y = 0; s.s = 1; }); renderGlyphs(); };
    const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
    const play = () => {
      if (playedRef.current || !readyRef.current) return;
      playedRef.current = true;
      if (reduced()) { settle(); return; }
      const m = headingMotion, size = parseFloat(getComputedStyle(measure).fontSize) || 48;
      tweenRef.current?.kill();
      tweenRef.current = gsap.fromTo(states, { y: size * 0.12, s: 0.0001 },
        { y: 0, s: 1, duration: m.duration, ease: 'expo.out', delay: i => glyphs[i].w * m.stagger + glyphs[i].k * m.stagger * 0.12, onUpdate: renderGlyphs, onComplete: renderGlyphs });
    };
    let want = false; // a play request that arrived before fonts/masks were ready
    api.current.play = () => { want = true; play(); };
    api.current.replay = () => { tweenRef.current?.kill(); states.forEach(s => { s.y = 0; s.s = 0.0001; }); renderGlyphs(); playedRef.current = false; want = true; play(); };

    // heading becomes the glyph mask only after the display font is in and the boxes are measured
    const fontSpec = () => { const c = getComputedStyle(measure); return `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`; };
    const ready = () => {
      if (!alive || readyRef.current) return;
      sync(); readyRef.current = true;
      if (reduced()) settle();
      root.dataset.ready = '1';
      if (trigger === 'load') loadTimer = setTimeout(() => { want = true; play(); }, (delay ?? headingMotion.loadDelay) * 1000);
      else if (want) play();
    };
    Promise.race([document.fonts?.load(fontSpec()).catch(() => {}), new Promise(r => { fontTimer = setTimeout(r, 2000); })]).then(ready);

    const ro = new ResizeObserver(() => readyRef.current && sync());
    ro.observe(root);
    // one observer: on screen -> texture drifts (CSS) and, for trigger="view", the reveal plays once
    io = new IntersectionObserver(([e]) => {
      root.classList.toggle('is-live', e.isIntersecting);
      if (trigger === 'view' && e.isIntersecting && e.intersectionRatio >= headingMotion.threshold) { want = true; play(); }
    }, { threshold: [0, 0.1, 0.25, 0.4, 0.5, 0.75, 1] });
    io.observe(root);

    let dev = () => {};
    if (import.meta.env.DEV) { // tuning panel hooks, stripped from production
      const re = () => sync(), rp = () => api.current.replay();
      addEventListener('hpm:typo', re); addEventListener('hpm:heading-replay', rp);
      dev = () => { removeEventListener('hpm:typo', re); removeEventListener('hpm:heading-replay', rp); };
    }
    return () => {
      alive = false; readyRef.current = false; playedRef.current = false; delete root.dataset.ready;
      clearTimeout(fontTimer); clearTimeout(loadTimer); ro.disconnect(); io.disconnect(); tweenRef.current?.kill(); dev();
    };
  }, [glyphs, trigger, delay]);

  const mainGlyphs = glyphs.map((g, i) => [g, i]).filter(([g]) => !g.a), accGlyphs = glyphs.map((g, i) => [g, i]).filter(([g]) => g.a);
  const clipText = ([g, i]) => <text key={i} ref={el => { glyphRefs.current[i] = el; }}>{g.char}</text>;
  let wi = 0;
  return (
    <>
    <Tag ref={rootRef} className={`masked-heading${still ? ' is-still' : ''} ${className}`.trim()} {...rest}>
      <span ref={measureRef} className="masked-heading__measure">
        {lines.map((l, n) => (
          <span key={n} className="masked-heading__line">
            {l.map((w, k) => {
              const i = wi++, isAcc = glyphs.find(g => g.w === i)?.a;
              return (
                <Fragment key={i}>
                  <span ref={el => { wordRefs.current[i] = el; }} className={`masked-heading__word${isAcc ? ' is-accent' : ''}`}>
                    {w}<i ref={el => { baseRefs.current[i] = el; }} className="masked-heading__baseline" />
                  </span>
                  {k < l.length - 1 || n < lines.length - 1 ? ' ' : null /* real spaces: the DOM text reads "Where dreams become brands." */}
                </Fragment>
              );
            })}
          </span>
        ))}
      </span>
      <span className="masked-heading__reveal" aria-hidden="true">
        <span className="masked-heading__clip masked-heading__clip--main" style={{ clipPath: `url(#${id}-m)` }} />
        {hasAccent && (
          <span className="masked-heading__clip masked-heading__clip--accent" style={{ clipPath: `url(#${id}-a)` }}>
            <span className="masked-heading__media" />
          </span>
        )}
      </span>
    </Tag>
    {/* the glyph shapes live in a portal outside the heading, so the heading's own text (and innerText) is just the real words */}
    {createPortal(
      <svg className="masked-heading__defs" aria-hidden="true" focusable="false">
        <defs>
          <clipPath id={`${id}-m`} clipPathUnits="userSpaceOnUse">{mainGlyphs.map(clipText)}</clipPath>
          {hasAccent && <clipPath id={`${id}-a`} clipPathUnits="userSpaceOnUse">{accGlyphs.map(clipText)}</clipPath>}
        </defs>
      </svg>
    , document.body)}
    </>
  );
});

export default MaskedHeading;
