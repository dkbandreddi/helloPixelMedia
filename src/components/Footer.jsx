import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { Link, useLocation } from 'react-router';
import { useReveal } from '../lib/reveal.js';
import { useReducedMotion } from '../lib/useReducedMotion.js';
import { footerExplore, footerExpertise, footerLegal, footerSocial, site } from '../data/footer.js';
import { IconArrow, IconFacebook, IconInstagram, IconLinkedIn, IconMail, IconPhone, IconWhatsApp } from './ContactIcons.jsx';
import useGlassSpot from './useGlassSpot.js';
import { getPaused, subscribe } from '../lib/motionPref.js';
import { scrollToSection } from '../lib/navScroll.js';

const SOCIAL_ICON = { instagram: IconInstagram, facebook: IconFacebook, linkedin: IconLinkedIn, whatsapp: IconWhatsApp, email: IconMail };
// Optical fibre flow: a fixed set of reusable pulses (POOL per direction, one new pulse every GAP s, the two directions offset by half a gap).
// Same technique as Contact Hub V3: pathLength=1000 normalises every path, a dash of length L at offset o has its head at L - o, so giving each
// layer o = L - head keeps the five layers (halo, three trail layers, core) together while the head runs 0 -> 1000 + L.
const TRAVEL = 1.5, GAP = 1.2, POOL = 2, CYCLE = GAP * POOL, ARRIVE = 0.26;
const LAYERS = [['halo', 70], ['t3', 360], ['t2', 240], ['t1', 130], ['core', 60]];
const D = { ab: 'M18 28 Q200 -8 382 28', ba: 'M382 28 Q200 -8 18 28' }; // the same curve, drawn from either end
const PULSES = ['ab', 'ba'].flatMap((d) => Array.from({ length: POOL }, (_, i) => ({ d, id: `${d}${i}`, at: i * GAP + (d === 'ba' ? GAP / 2 : 0) })));

function buildFiber(root) {
  const q = gsap.utils.selector(root), tweens = [];
  q('.ft-pulse').forEach((g) => {
    const at = +g.dataset.at, halo = q(g.dataset.d === 'ab' ? '.ft-nd--b .ft-nd-halo' : '.ft-nd--a .ft-nd-halo');
    const loop = { repeat: -1, paused: true };
    tweens.push(
      gsap.fromTo(g.querySelectorAll('path'), { strokeDashoffset: (_, el) => +el.dataset.l }, { strokeDashoffset: -1000, duration: TRAVEL, ease: 'power1.inOut', delay: at, repeatDelay: CYCLE - TRAVEL, ...loop }),
      gsap.to(g, { keyframes: { '0%': { opacity: 0 }, '12%': { opacity: 1 }, '88%': { opacity: 1 }, '100%': { opacity: 0 }, easeEach: 'none' }, duration: TRAVEL, delay: at, repeatDelay: CYCLE - TRAVEL, ...loop }),
      // a soft lift of the destination node as the head arrives (resting halo opacity is .55)
      gsap.to(halo, { keyframes: { opacity: [0.55, 0.85, 0.55], easeEach: 'sine.inOut' }, duration: ARRIVE, delay: at + TRAVEL - ARRIVE / 2, repeatDelay: CYCLE - ARRIVE, ...loop }),
    );
  });
  return tweens;
}

const REVEALED = '.ft-shell,.ft-ambient,.ft-logo,.ft-rest,.ft-p,.ft-loc,.ft-bar';

// Homepage-section links reuse the header's own click handler (smooth scroll and active link on the homepage, navigation to the homepage section
// from any other route) instead of a second scroller.
function go(e, href) {
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const header = document.querySelector(`#nav-links a[data-nav="${href}"]`);
  if (!header) return; // plain anchor jump still works
  e.preventDefault();
  header.click();
}

// A glass information panel with the shared cursor light (useGlassSpot: one passive listener, rAF-throttled, off for touch / reduced motion).
function Panel({ n, title, id, className = '', children }) {
  const panel = useRef(null), spot = useRef(null);
  useGlassSpot(panel, spot);
  return (
    <div ref={panel} className={`ft-panel lg-rim ft-p ft-p${n} ${className}`}>
      <i className="lg-spot" ref={spot} aria-hidden="true" />
      <h2 className="ft-h" id={id}>{title}</h2>
      {children}
    </div>
  );
}

const LinkList = ({ id, items, home }) => (
  <nav aria-labelledby={id}>
    <ul className="ft-links">
      {items.map((l) => (
        <li key={l.label}>
          {l.href.startsWith('/')
            ? <Link to={l.href}><span>{l.label}</span><IconArrow className="ft-arr" /></Link>
            : <a href={home ? l.href : `/${l.href}`} onClick={(e) => go(e, l.href)}><span>{l.label}</span><IconArrow className="ft-arr" /></a>}
        </li>
      ))}
    </ul>
  </nav>
);

export default function Footer() {
  const root = useRef(null);
  const home = useLocation().pathname === '/';
  const reduced = useReducedMotion();
  const year = new Date().getFullYear();

  useReveal(root, {
    reduced,
    steps: [
      { sel: '.ft-ambient', v: 'fade', at: 0, dur: 0.9 }, { sel: '.ft-shell', at: 0.1 },
      { sel: '.ft-logo', v: 'fade', at: 0.4, dur: 0.6 }, { sel: '.ft-rest', at: 0.5, dur: 0.6 },
      { sel: '.ft-p1', at: 0.5, dur: 0.7 }, { sel: '.ft-p2', at: 0.57, dur: 0.7 }, { sel: '.ft-p3', at: 0.64, dur: 0.7 },
      { sel: '.ft-loc', at: 0.65, dur: 0.6 }, { sel: '.ft-bar', at: 0.75, dur: 0.6 },
    ],
    hide: (q) => {
      try {
        gsap.set(q('.ft-sweep'), { xPercent: -100, opacity: 0 });
        gsap.set(q('.ft-nd-core'), { opacity: 0.3 });
        gsap.set(q('.ft-nd-halo'), { opacity: 0, scale: 0.5 });
        q('.ft-logo')[0]?.classList.remove('is-shine');
      } catch { /* decorative only: the footer stays readable without it */ }
    },
    play: (tl, q) => {
      try {
        const logo = q('.ft-logo')[0], [a, b] = [q('.ft-nd--a'), q('.ft-nd--b')];
        const core = (n) => n[0].querySelector('.ft-nd-core'), halo = (n) => n[0].querySelector('.ft-nd-halo');
        // Stage C: one highlight along the upper glass edge
        tl.to(q('.ft-sweep'), { xPercent: 100, duration: 1.1, ease: 'power2.inOut', keyframes: { opacity: [0, 1, 1, 0] } }, 0.45);
        // Stage D: metallic reflection over the logo silhouette (CSS mask animation, runs once)
        tl.call(() => logo?.classList.add('is-shine'), null, 0.55);
        // Stage F: both nodes light, then the continuous fibre flow takes over
        const lit = (n, at) => {
          tl.to(core(n), { opacity: 1, duration: 0.25, ease: 'power1.out' }, at);
          tl.fromTo(halo(n), { opacity: 0, scale: 0.5 }, { opacity: 0.55, scale: 1, duration: 0.4, ease: 'power2.out' }, at);
        };
        lit(a, 0.8);
        lit(b, 1.1);
        tl.call(() => fiber.current?.start(), null, 1.6); // continuous flow begins once the entrance has settled
      } catch { /* decorative only: the footer stays readable without it */ }
    },
  });

  // Continuous flow: runs only while the strip is on screen, the tab is visible and motion is not paused; one set of tweens, reverted on unmount.
  const fiber = useRef(null);
  useEffect(() => {
    if (reduced) return undefined; // reduced motion: the static lit connection only
    const el = root.current;
    let tweens = null, inView = false, ctx = null;
    const sync = () => { const go = inView && !document.hidden && !getPaused(); tweens?.forEach((t) => (go ? t.resume() : t.pause())); };
    fiber.current = { start() { if (tweens) return; ctx = gsap.context(() => { tweens = buildFiber(el); }, el); sync(); } };
    const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; sync(); });
    io.observe(el.querySelector('.ft-loc'));
    document.addEventListener('visibilitychange', sync);
    const off = subscribe(sync);
    return () => { fiber.current = null; io.disconnect(); document.removeEventListener('visibilitychange', sync); off(); ctx?.revert(); };
  }, [reduced]);

  // Keyboard focus inside a footer that is still entering shows it at once.
  const show = () => {
    const t = root.current.querySelectorAll(REVEALED);
    gsap.killTweensOf(t);
    gsap.set(t, { clearProps: 'opacity,transform,visibility' });
    root.current.querySelector('.ft-logo')?.classList.add('is-shine');
  };

  return (
    <footer className="footer" ref={root} onFocus={show}>
      <div className="wrap ft-wrap">
        <div className="ft-ambient" aria-hidden="true" />
        <div className="ft-shell lg lg--footer">
          <span className="ft-sweep" aria-hidden="true" />
          <div className="ft-grid">
            <div className="ft-brand">
              <span className="ft-logo"><img src="/brand/hpm-logo-robot.webp" alt="Hello Pixel Media" width="411" height="183" loading="lazy" decoding="async" /></span>
              <div className="ft-rest">
                <p className="ft-where">{site.locations.join(' · ')}</p>
                <ul className="ft-social" aria-label="Social and contact links">
                  {footerSocial.map((s) => {
                    const Icon = SOCIAL_ICON[s.id], ext = s.id !== 'email';
                    return (
                      <li key={s.id}>
                        <a className={`ft-ico lg-control ft-ico--${s.id}`} href={s.href} aria-label={s.label} {...(ext ? { target: '_blank', rel: 'noreferrer noopener' } : {})}><Icon /></a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            <Panel n={1} id="ft-explore" title="Explore"><LinkList id="ft-explore" items={footerExplore} home={home} /></Panel>
            <Panel n={2} id="ft-expertise" title="Our Expertise"><LinkList id="ft-expertise" items={footerExpertise} home={home} /></Panel>
            <Panel n={3} id="ft-touch" title="Get in Touch" className="ft-contact">
              <div className="ft-cgrid">
                <div>
                  <p className="ft-sub"><IconPhone aria-hidden="true" />Call Us</p>
                  <ul className="ft-nums">{site.phones.map((p) => <li key={p.href}><a href={p.href}>{p.label}</a></li>)}</ul>
                </div>
                <div>
                  <p className="ft-sub"><IconMail aria-hidden="true" />Email Us</p>
                  <a className="ft-mail" href={`mailto:${site.email}`}>{site.email.split('@')[0]}<wbr />@{site.email.split('@')[1]}</a>
                </div>
              </div>
            </Panel>
          </div>

          <div className="ft-loc lg-rim" role="group" aria-label="Our locations">
            <p className="ft-loc-t">Our Locations</p>
            <div className="ft-net">
              <span className="ft-city">{site.locations[0]}</span>
              <svg className="ft-fiber" viewBox="0 0 400 40" aria-hidden="true" focusable="false">
                <defs><radialGradient id="ft-halo"><stop offset="0" stopColor="#c4b5fd" stopOpacity=".7" /><stop offset="1" stopColor="#8b5cf6" stopOpacity="0" /></radialGradient></defs>
                <path className="ft-fib-glow" d="M18 28 Q200 -8 382 28" />
                <path className="ft-fib" d="M18 28 Q200 -8 382 28" />
                {PULSES.map((p) => (
                  <g key={p.id} className="ft-pulse" data-d={p.d} data-at={p.at}>
                    {LAYERS.map(([k, l]) => <path key={k} className={`ft-pl-${k}`} data-l={l} d={D[p.d]} pathLength="1000" />)}
                  </g>
                ))}
                {[['a', 18], ['b', 382]].map(([k, x]) => (
                  <g key={k} className={`ft-nd ft-nd--${k}`}>
                    <circle className="ft-nd-halo" cx={x} cy="28" r="13" fill="url(#ft-halo)" />
                    <circle className="ft-nd-core" cx={x} cy="28" r="5" />
                  </g>
                ))}
              </svg>
              <span className="ft-city">{site.locations[1]}</span>
            </div>
          </div>

          <div className="ft-bar">
            <p>&copy; {year} Hello Pixel Media. All rights reserved.</p>
            {footerLegal.length > 0 && (
              <ul className="ft-legal" aria-label="Legal">{footerLegal.map((l) => <li key={l.href}><a href={l.href}>{l.label}</a></li>)}</ul>
            )}
            <a className="ft-top" href={home ? '#hero' : '#'} onClick={(e) => { if (home) go(e, '#hero'); else if (!e.defaultPrevented && !e.button) { e.preventDefault(); scrollToSection(document.documentElement); } }}>
              <span>Back to Top</span>
              <span className="ft-top-btn lg-control" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M5 12l7-7 7 7" /></svg></span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
