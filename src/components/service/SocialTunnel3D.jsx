// Social Media Marketing hero, the DEFAULT hero of /services/social-media-marketing (Stage 1G; ?hero=three exposes the scene on window for development). Same section chrome as the retired CSS3D hero (track, sticky stage,
// H1 panel, CTA, skip, editorial strip) so the two can be compared on one URL; the visual is a Three.js corridor (src/scene/createSocialTunnelScene.js).
// Ownership: the scene owns the camera. One ScrollTrigger-scrubbed proxy feeds scene.setProgress(); this component writes only the copy panel's opacity.
// Fallbacks (no 3D, no animation): phones, prefers-reduced-motion, no WebGL, context loss -> a static photographic composition + the same real content.
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SOCIAL_CONTENT as C } from '../../data/social-media-content.js';
import { useReducedMotion } from '../../lib/useReducedMotion.js';
import { whenRevealed } from '../../lib/preloader.js';
import { INSTAGRAM as IG } from '../../data/instagram-profile.js';
import { UNIVERSE } from '../../data/social-universe.js';
import { choreo, createSocialTunnelScene } from '../../scene/createSocialTunnelScene.js';
import './social-tunnel3d.css';
import './social-hero.css'; // after the tunnel sheet on purpose: the shared rules must win the same ties they won before the legacy hero was removed

gsap.registerPlugin(ScrollTrigger);
const DIR = '/images/social-tunnel/', STATIC_ALT = 'Illustrative collage of temporary stock photography standing in for Hello Pixel Media social content.';
const mqPhone = matchMedia('(max-width:767.98px)'), mqTab = matchMedia('(max-width:1023.98px)');
const subM = (fn) => { mqPhone.addEventListener('change', fn); mqTab.addEventListener('change', fn); return () => { mqPhone.removeEventListener('change', fn); mqTab.removeEventListener('change', fn); }; };
const tier = () => (mqPhone.matches ? 'phone' : mqTab.matches ? 'tablet' : 'desktop');
// Test hooks (?dpr ?living ?mips ?atlases ?hero=three) exist in development only: a production URL with these parameters shows the normal experience.
const q = new URLSearchParams(import.meta.env.DEV ? location.search : ''), DPR = Math.min(2, Math.max(0.75, parseFloat(q.get('dpr')) || 1));

export default function SocialTunnel3D() {
  const reduced = useReducedMotion(), size = useSyncExternalStore(subM, tier), [failed, setFailed] = useState(false);
  const flat = reduced || size === 'phone' || failed;
  const sceneRef = useRef(null), [paused, setPaused] = useState(false), root = useRef(null), track = useRef(null), stage = useRef(null), host = useRef(null), copy = useRef(null), caps = useRef(null), labs = useRef(null), fin = useRef(null);
  const hero = C.hero, pausedRef = useRef(false); pausedRef.current = paused;
  const hint = useRef(null);
  const togglePause = () => { const n = !paused; setPaused(n); sceneRef.current?.setPaused(n); };

  // "Scroll down" cue that follows a mouse pointer over the hero's opening (first ~12% of the track); direct style writes on pointer events only, no loop, no React state.
  useEffect(() => {
    const el = root.current, h = hint.current; if (flat || !el || !h || !matchMedia('(pointer: fine) and (hover: hover)').matches) return undefined;
    const early = () => { const r = track.current.getBoundingClientRect(); return -r.top < (r.height - innerHeight) * 0.12; };
    const move = (e) => { const on = early() && !e.target.closest('a,button'); h.style.opacity = on ? 1 : 0; if (on) h.style.transform = `translate(${e.clientX + 18}px,${e.clientY + 22}px)`; };
    const off = () => { h.style.opacity = 0; };
    el.addEventListener('pointermove', move, { passive: true }); el.addEventListener('pointerleave', off); addEventListener('scroll', off, { passive: true });
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', off); removeEventListener('scroll', off); };
  }, [flat, size]);

  useLayoutEffect(() => {
    if (flat) return undefined;
    const el = root.current, st = stage.current, hostEl = host.current; if (!el || !st || !hostEl) return undefined;
    // StrictMode runs this effect twice: the first scene is disposed (renderer, textures, context) before the second is created.
    const scene = createSocialTunnelScene(hostEl, { atlasUrl: `${DIR}atlas.webp`, blurUrl: `${DIR}atlas-blur.webp`, metaUrl: `${DIR}atlas.json`, whenRevealed: q.get('gate') === 'off' ? undefined : whenRevealed, // gate=off: test hook that reproduces the Stage 1D behaviour (no wait for the opening)
      length: size === 'tablet' ? 76 : 100, dpr: DPR, profile: IG, living: q.get('living') !== 'off', mips: q.get('mips') !== 'off', atlasCount: parseInt(q.get('atlases')) || undefined, // ?living=off | ?atlases=1 | ?mips=off: comparison hooks
      onReady: () => el.classList.add('is-3d'), onFail: () => setFailed(true) });
    if (!scene) return undefined;
    sceneRef.current = scene; scene.setPaused(pausedRef.current);
    if (q.get('hero') === 'three') window.__smh3 = scene;
    const proxy = { p: 0 }, top = () => parseFloat(getComputedStyle(st).top) || 0;
    const ctx = gsap.context(() => {
      gsap.to(proxy, { p: 1, ease: 'none',
        onUpdate: () => { const p = proxy.p; scene.setProgress(p); const k = copy.current.children, f = (a, b) => Math.max(0, Math.min(1, 1 - (p - a) / b));
          [[0.02, 0.06, 0], [0.04, 0.07, 6], [0.06, 0.07, 12]].forEach(([a, b, dy], i) => { const o = f(a, b); k[i].style.opacity = o; k[i].style.transform = `translateY(${(1 - o) * -dy}px)`; });
          copy.current.style.visibility = f(0.02, 0.15) ? '' : 'hidden';
          const c = choreo(p), cp = caps.current.children; c.cap1 *= 1 - (scene.gateAt?.(p).capOut || 0); /* the chapter title leaves before the gateway detailing comes into view */ [c.cap1, c.cap2].forEach((o, i) => { cp[i].style.opacity = o; cp[i].style.transform = `translateY(${(1 - o) * 10}px)`; cp[i].style.visibility = o > 0.002 ? 'visible' : 'hidden'; });
          fin.current.style.opacity = c.fin; fin.current.style.transform = `translateY(${(1 - c.fin) * 14}px)`; fin.current.style.visibility = c.fin > 0.01 ? 'visible' : 'hidden';
          labs.current.style.opacity = c.lab; [...labs.current.children].forEach((li, i) => { const x = Math.max(0, 1 - Math.abs(c.sweepT * 6 - (i + 0.5)) * 1.25); li.style.setProperty('--o', (x * x * (3 - 2 * x)).toFixed(3)); }); },
        scrollTrigger: { trigger: track.current, start: () => `top top+=${top()}`, end: () => `bottom top+=${top() + st.clientHeight}`, scrub: 0.6, invalidateOnRefresh: true,
          onRefresh: (s) => scene.setProgress(s.progress) } });
    }, el);
    return () => { ctx.revert(); scene.dispose(); sceneRef.current = null; el.classList.remove('is-3d'); if (window.__smh3 === scene) delete window.__smh3; };
  }, [flat, size]);

  return (
    <>
      <section ref={root} className={`smh smh3 is-live${flat ? ' smh--static smh3--flat' : ''}`} data-mode={size === 'desktop' ? 'desktop' : size === 'tablet' ? 'tablet' : 'mobile'} aria-labelledby="sv-h1">
        {/* discreet accessibility control, outside the composition: hidden until keyboard focus (first tab stop of the hero) */}
        {!flat && <span ref={hint} className="smh3-hint" aria-hidden="true">Scroll down <i>↓</i></span>}
        {!flat && <button type="button" className="smh3-a11y" aria-pressed={paused} onClick={togglePause}>{paused ? 'Play gallery motion' : 'Pause gallery motion'}</button>}
        <div ref={track} className="smh-track">
          <div ref={stage} className="smh-stage">
            {flat
              ? <div className="smh-world"><img className="smh3-still" src={`${DIR}static.webp`} width="1600" height="800" alt={STATIC_ALT} decoding="async" />
                  <div className="ig-phone" role="img" aria-label={`Instagram profile of ${IG.displayName}, @${IG.username}${IG.placeholder ? ' (temporary placeholder preview)' : ''}`}>
                    <div className="ig-top"><span className="ig-av" aria-hidden="true">P</span><b>{IG.displayName}</b><i>@{IG.username}</i></div>
                    <div className="ig-grid">{IG.grid.map((g) => <img key={g.src} src={g.src} alt="" loading="lazy" decoding="async" />)}</div>
                  </div></div>
              : <div ref={host} className="smh3-host" aria-hidden="true" />}
            <div ref={copy} className="smh-copy smh3-copy">
              <p className="sv-eyebrow">{hero.eyebrow}</p>
              <h1 id="sv-h1">{hero.h1}</h1>
              <p className="smh-lede">{hero.paragraphs[0]}</p>
            </div>
            <div ref={caps} className="smh3-caps" aria-hidden={flat ? undefined : 'false'}>
              {UNIVERSE.chapters.map((c) => <div key={c.id} className="smh3-cap" data-ch={c.id}><h2>{c.title}</h2><p>{c.line}</p></div>)}
            </div>
            <div ref={fin} className="smh3-fin" style={flat ? undefined : { opacity: 0, visibility: 'hidden' }}>
              <p className="sv-eyebrow">{IG.final.eyebrow}</p>
              <h2>{IG.final.headline}</h2>
              <p className="smh3-fin-copy">{IG.final.copy}</p>
              <a className="smh3-ig" href={IG.url} target="_blank" rel="noopener noreferrer">{IG.final.secondary}<span className="sr-only"> (@{IG.username} on Instagram, opens in a new tab)</span></a>
            </div>
            <ol ref={labs} className="smh3-labs" aria-label="Six creative capabilities">
              {UNIVERSE.capabilities.map((c) => <li key={c.n}><span className="smh3-n">{c.n}</span><b>{c.title}</b><i>{c.line}</i></li>)}
            </ol>
            <p className="smh-actions">
              <Link className="btn pri sv-cta smh3-cta" to="/#contact">{hero.ctas.primary}</Link>
            </p>
          </div>
        </div>
        <div className="smh-after lg lg--smh" style={{ scrollMarginTop: 'calc(var(--header-bottom,84px) + 16px)' }}>
          {hero.paragraphs.slice(1).map((t) => <p key={t}>{t}</p>)}
        </div>
      </section>
      <span id="smm-services-start" className="smh-end" aria-hidden="true" />
    </>
  );
}
