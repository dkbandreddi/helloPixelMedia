// Social Media Marketing hero, "THE INFINITE SCROLL" (Stage 1). One sticky stage inside a tall track; ONE ScrollTrigger-scrubbed GSAP tween drives a proxy
// value p (0..1) and src/service-animations/infiniteScroll.js turns p into every transform (CSS 3D, no canvas, no extra renderer, no loop of its own).
// Content is real markup from the first paint: the H1, the first paragraph and the CTA are in the DOM and visible at p=0; the other two source paragraphs sit
// in the editorial strip after the stage. Reduced motion (and no JS) get a static composition: the final state of the same scene, nothing scrubs.
// Geometry is measured once per resize (ResizeObserver), never inside the scroll path. Cleanup: tween + ScrollTrigger killed, observers disconnected.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SOCIAL_CONTENT as C } from '../../data/social-media-content.js';
import { tiles } from '../../data/social-tiles.js';
import { useReducedMotion } from '../../lib/useReducedMotion.js';
import { PH, activeTiles, cellCenter, makeLayout, render } from '../../service-animations/infiniteScroll.js';
import './social-hero.css';

gsap.registerPlugin(ScrollTrigger);
const IMG = (id) => `/images/social/${id}.webp`;
const modeNow = () => (matchMedia('(max-width:767.98px)').matches ? 'mobile' : matchMedia('(max-width:1023.98px)').matches ? 'tablet' : 'desktop');

const Marker = ({ fmt }) => fmt === 'reel'
  ? <svg className="smh-fmt" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor" /></svg>
  : fmt === 'carousel' ? <svg className="smh-fmt" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="7" width="12" height="12" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M9 4h9a3 3 0 0 1 3 3v9" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg> : null;

function Phone({ ig }) {
  return (
    <div className="smh-phone">
      <div className="smh-ph-rig">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <i key={i} className="smh-ph-slab" style={{ transform: `translateZ(${-9 + i * 2.2}px)`, '--k': i }} />)}
        <i className="smh-ph-key smh-ph-key--l" /><i className="smh-ph-key smh-ph-key--l2" /><i className="smh-ph-key smh-ph-key--r" />
        <div className="smh-ph-front" style={{ transform: `translateZ(${PH.zf - 1}px)` }}>
          <div className="smh-ig" style={{ '--grid-top': `${PH.gridTop}px`, '--cell': `${PH.cell}px`, '--gap': `${PH.gap}px` }}>
            <div className="smh-ig-status"><span>9:41</span><i /></div>
            <div className="smh-ig-top"><b>{ig.username}</b><span aria-hidden="true">+ &nbsp;≡</span></div>
            <div className="smh-ig-id">
              <span className="smh-ig-av"><img src="/brand/hpm-logo.png" alt="" width="80" height="80" decoding="async" /></span>
              <div><b>{ig.name}</b><small>@{ig.username}</small></div>
            </div>
            <p className="smh-ig-bio">{ig.bioPlaceholder}</p>
            <div className="smh-ig-btns"><span>Follow</span><span>Message</span></div>
            <div className="smh-ig-tabs"><svg viewBox="0 0 24 24"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" fill="currentColor" /></svg><svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="4" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M10 9v6l5-3z" fill="currentColor" /></svg><svg viewBox="0 0 24 24"><circle cx="12" cy="9" r="3.5" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M5 20c1-4 4-5 7-5s6 1 7 5" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg></div>
            <div className="smh-ig-grid">
              {Array.from({ length: 9 }, (_, k) => { const t = tiles.find((x) => x.grid === k), c = cellCenter(k); return (
                <div key={k} className="smh-cell" data-k={k} style={{ left: c.x + PH.sw / 2 - PH.cell / 2, top: c.y + PH.sh / 2 - PH.gridTop - PH.cell / 2 }}>
                  <img src={IMG(t.id)} alt="" width={PH.cell} height={PH.cell} decoding="async" /><Marker fmt={t.fmt} />
                </div>); })}
            </div>
            <div className="smh-ig-nav" aria-hidden="true"><i /><i /><i /><i /><i className="smh-ig-me" /></div>
          </div>
          <i className="smh-ph-island" /><i className="smh-ph-sheen" />
          <a className="smh-ph-link" href={ig.url} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-label={ig.linkAria} />
        </div>
      </div>
      <i className="smh-ph-shadow" />
    </div>
  );
}

export default function SocialHero() {
  const reduced = useReducedMotion();
  const [mode, setMode] = useState(modeNow);
  useEffect(() => { // breakpoint changes rebuild the DOM (fewer panels on small screens)
    const qs = [matchMedia('(max-width:767.98px)'), matchMedia('(max-width:1023.98px)')], on = () => setMode(modeNow());
    qs.forEach((q) => q.addEventListener('change', on)); return () => qs.forEach((q) => q.removeEventListener('change', on));
  }, []);
  const list = useMemo(() => activeTiles(tiles, mode), [mode]);
  const root = useRef(null), track = useRef(null), stage = useRef(null), refs = useRef({});
  const hero = C.hero, ig = C.instagram;

  useLayoutEffect(() => {
    const el = root.current, st = stage.current; if (!el || !st) return undefined;
    const wd = st.querySelector('.smh-world');
    const q = (sel) => [...st.querySelectorAll(sel)];
    const caps = [...q('.smh-cap'), st.querySelector('.smh-fin')], surf = {};
    q('.smh-surf').forEach((n) => { surf[n.dataset.s] = n; });
    const R = { planes: q('.smh-p'), cells: q('.smh-cell'), phone: st.querySelector('.smh-phone'), copy: st.querySelector('.smh-copy'), finLinks: st.querySelector('.smh-fin-links'), lines: st.querySelector('.smh-lines'), decor: st.querySelector('.smh-decor'),
      surf, rails: st.querySelector('.smh-rails'), endcap: st.querySelector('.smh-endcap'), void: st.querySelector('.smh-void'), fogc: st.querySelector('.smh-fogc'),
      capsH: caps.map((c) => c.querySelector('h2')), capsP: caps.map((c) => c.querySelector('p:not(.smh-fin-links)')), capsBox: caps.map((c, i) => (i === 4 ? c : null)) };
    const state = { land: [], a: [], c: [], sep: [], pa: null };
    let L = null, p = 0, raf = 0;
    const apply = () => { if (L) render(p, L, R, state); };
    const measure = () => { // outside the scroll path: sizes, perspective, decor geometry, connection lines
      const W = wd.clientWidth, H = wd.clientHeight; if (!W || !H) return;
      L = makeLayout(W, H, tiles, mode);
      st.style.setProperty('--d', `${L.d}px`);
      R.planes.forEach((n, i) => { const it = L.items[i]; n.style.width = `${it.wd}px`; n.style.height = `${it.ht}px`; n.style.margin = `${-it.ht / 2}px 0 0 ${-it.wd / 2}px`; });
      const { hw, hh, Lw, zc } = L;
      const box = (n, w, h, t) => { n.style.width = `${w}px`; n.style.height = `${h}px`; n.style.margin = `${-h / 2}px 0 0 ${-w / 2}px`; if (t) n.style.transform = t; };
      Object.entries(R.surf).forEach(([sid, n]) => box(n, Lw, sid === 'L' || sid === 'R' ? 2 * hh : 2 * hw));
      [[-hw, hh], [hw, hh], [-hw, -hh], [hw, -hh]].forEach(([x, y], i) => box(R.rails.children[i], Lw, 2, `translate3d(${x}px,${y}px,${zc}px) rotateY(90deg)`));
      box(R.endcap, 2 * hw + 6, 2 * hh + 6, `translate3d(0,0,${zc - Lw / 2 - 6}px)`);
      R.phone.style.margin = `${-PH.h / 2}px 0 0 ${-PH.w / 2}px`;
      const ln = [...R.lines.querySelectorAll('line')];
      L.items.filter((it) => it.fin).forEach((it, i) => { const k = L.d / (L.d - it.fin.z), l = ln[i]; if (!l) return; l.setAttribute('x1', L.px1); l.setAttribute('y1', L.py1); l.setAttribute('x2', it.fin.x * k); l.setAttribute('y2', it.fin.y * k); });
      R.lines.setAttribute('viewBox', `${-W / 2} ${-H / 2} ${W} ${H}`);
      apply();
    };
    el.classList.add('is-live');
    measure();
    const ro = new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(measure); });
    ro.observe(wd);
    let tween = null;
    if (reduced) { p = 1; apply(); R.copy.style.opacity = ''; R.copy.style.transform = ''; R.capsBox[4].style.opacity = ''; R.finLinks.style.visibility = ''; }
    else {
      const proxy = { p: 0 }, top = () => parseFloat(getComputedStyle(st).top) || 0;
      const ctx = gsap.context(() => {
        tween = gsap.to(proxy, { p: 1, ease: 'none', onUpdate: () => { p = proxy.p; apply(); },
          scrollTrigger: { trigger: track.current, start: () => `top top+=${top()}`, end: () => `bottom top+=${top() + st.clientHeight}`, scrub: 1, invalidateOnRefresh: true } });
      }, el);
      refs.current.ctx = ctx;
    }
    return () => { cancelAnimationFrame(raf); ro.disconnect(); refs.current.ctx?.revert(); refs.current.ctx = null; tween = null; el.classList.remove('is-live'); };
  }, [mode, reduced]);

  const skip = () => root.current?.querySelector('.smh-after')?.scrollIntoView({ block: 'start', behavior: 'auto' });
  const chapters = C.chapters;
  return (
    <>
      <section ref={root} className={`smh${reduced ? ' smh--static' : ''}`} data-mode={mode} aria-labelledby="sv-h1">
        <div ref={track} className="smh-track">
          <div ref={stage} className="smh-stage">
            <i className="smh-void" aria-hidden="true" />
            <div className="smh-world" aria-hidden="true">
              <div className="smh-rig">
                <div className="smh-decor"><i className="smh-surf" data-s="L" /><i className="smh-surf" data-s="R" /><i className="smh-surf" data-s="C" /><i className="smh-surf" data-s="F" /><span className="smh-rails"><i /><i /><i /><i /></span><i className="smh-endcap" /></div>
                {list.map((t, i) => (
                  <div key={t.id} className="smh-p" data-fmt={t.fmt || undefined}>
                    <img src={IMG(t.id)} alt="" width={t.w} height={t.h} decoding="async" fetchPriority={i < 8 ? 'high' : 'low'} /><Marker fmt={t.fmt} />
                  </div>
                ))}
                <Phone ig={ig} />
              </div>
              <svg className="smh-lines" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="smhln" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#F4B740" stopOpacity=".8" /><stop offset="1" stopColor="#C4B5FD" stopOpacity=".5" /></linearGradient></defs>{[0, 1, 2, 3].map((i) => <line key={i} stroke="url(#smhln)" strokeWidth="1" />)}</svg>
            </div>
            <i className="smh-fogc" aria-hidden="true" />
            <div className="smh-copy lg lg--smh">
              <p className="sv-eyebrow">{hero.eyebrow}</p>
              <h1 id="sv-h1">{hero.h1}</h1>
              <p className="smh-lede">{hero.paragraphs[0]}</p>
            </div>
            {chapters.slice(0, 4).map((c) => (
              <div key={c.id} className="smh-cap" data-ch={c.id}><h2>{c.title}</h2><p>{c.line}</p></div>
            ))}
            <div className="smh-fin lg lg--smh" data-ch={chapters[4].id}>
              <h2>{chapters[4].title}</h2><p>{chapters[4].line}</p>
              <p className="smh-fin-links"><a className="smh-ig-link" href={ig.url} target="_blank" rel="noopener noreferrer" aria-label={ig.linkAria}>{ig.linkLabel} <span aria-hidden="true">↗</span></a></p>
            </div>
            <p className="smh-actions">
              <Link className="btn pri sv-cta" to="/#contact">{hero.ctas.primary}</Link>
              <button type="button" className="smh-skip" onClick={skip}>{hero.ctas.skip} <span aria-hidden="true">↓</span></button>
            </p>
          </div>
        </div>
        <div className="smh-after lg lg--smh" style={{ scrollMarginTop: "calc(var(--header-bottom,84px) + 16px)" }}>
          {hero.paragraphs.slice(1).map((t) => <p key={t}>{t}</p>)}
        </div>
      </section>
      {/* anchor for the next service section (Stage 2); the skip button lands here so nothing points at a dead target */}
      <span id="smm-services-start" className="smh-end" aria-hidden="true" />
    </>
  );
}
