// "Cinematic Layer Assembly": the Website Design & Development hero scene. A miniature cinematic website for a fictional studio (AETHER) built from five
// independent planes (landscape, crystal, editorial, interface, optical glass) plus a mobile version. HTML + CSS 3D + SVG + GSAP: no canvas, no WebGL, no media.
// Geometry and easing are the approved prototype's (cinematic-assembly-refined.html). The markup IS the finished, assembled website: with reduced motion, or if
// the entrance never runs, that is what shows.
// ONE controller (the effect below) owns every state change. Entrance: one paused GSAP timeline, plays once (planes appear exploded, one by one, converge, then the
// phone and a glass sweep). After it, fine-pointer devices run a repeating cycle: rest 3 s, disassemble 1.2 s, hold 0.6 s, reassemble 1.4 s, sweep 0.6 s (~6.8 s).
// Each phase is a class toggle (CSS transitions do the motion, staggered per plane) followed by ONE managed setTimeout; a new phase or an interruption always clears the
// pending one first, so timers never stack. Hover wins: entering clears the timer and opens (CSS retargets from wherever the planes are, no jump); leaving reassembles
// and starts a fresh 3 s rest. The cycle only runs while revealed + on screen + tab visible; otherwise it settles assembled and waits.
// Touch / coarse pointers keep the one-time entrance only. Reduced motion: static assembled (the effect re-runs if the preference changes).
// Cleanup: timeline, timer, observer, listeners and classes are all released on unmount. No requestAnimationFrame of our own; nothing runs during rest or hold.
import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { whenRevealed } from '../lib/preloader.js';
import { REVEAL } from '../lib/reveal.js';
import './web-development.css';

const IMG = '/images/web-development/cinematic-landscape.webp';
const T = { rest: 3, out: 1.2, hold: 0.6, back: 1.4, shine: 0.6, hoverBack: 0.95 }; // seconds; out/back must match the stagger + duration in web-development.css
const RM = '(prefers-reduced-motion: reduce)', FINE = '(hover:hover) and (pointer:fine)';
const Crystal = ({ x, y, w, h }) => <use href="#wd-crystal" x={x} y={y} width={w} height={h} />;

export default function CinematicAssembly() {
  const root = useRef(null);
  const [reduce, setReduce] = useState(() => matchMedia(RM).matches);
  const fine = matchMedia(FINE).matches;

  useLayoutEffect(() => { // follow a change of the reduced-motion preference during the session
    const mq = matchMedia(RM), on = () => setReduce(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el || reduce) return undefined; // the markup is already the assembled website
    const planes = [...el.querySelectorAll('.wd-plane')], phone = el.querySelector('.wd-phone');
    const ac = new AbortController();
    let dead = false, inView = false, shown = false, entering = true, inside = false, state = 'entrance', timer = 0, tl = null, io = null;
    const open = (v) => el.classList.toggle('is-open', v);
    const auto = (v) => el.classList.toggle('is-auto', v);
    const at = (sec, fn) => { clearTimeout(timer); timer = setTimeout(() => { if (!dead) fn(); }, sec * 1000); }; // the only timer; every phase replaces it
    const visible = () => shown && inView && !document.hidden;

    // the repeating cycle: each phase toggles a class, then schedules the next
    const phase = {
      rest() { state = 'rest'; at(T.rest, phase.out); },
      out() { state = 'out'; el.classList.remove('is-polish'); auto(true); el.classList.add('is-cyc'); open(true); at(T.out, phase.hold); },
      hold() { state = 'hold'; at(T.hold, phase.back); },
      back() { state = 'back'; open(false); at(T.back, phase.shine); },
      shine() { state = 'shine'; el.classList.add('is-polish'); at(T.shine, phase.rest); },
    };
    // settle assembled and wait (offscreen or hidden tab); a fresh rest starts when it can run again
    const suspend = () => { clearTimeout(timer); auto(false); open(false); state = 'suspended'; };
    const sync = () => {
      if (entering) { if (visible()) tl.play(); else tl.pause(); return; }
      if (!fine || inside) return;
      if (visible()) { if (state === 'suspended') phase.rest(); }
      else if (state !== 'suspended') suspend();
    };
    const hoverOn = () => { clearTimeout(timer); auto(false); open(true); state = 'hover'; }; // already open: just hold; mid-reassembly: reverse from where it is
    const hoverOff = () => { auto(false); open(false); state = 'hoverBack'; at(T.hoverBack, () => { state = 'suspended'; sync(); }); }; // finish, then a fresh rest

    const end = () => {
      gsap.set([...planes, phone], { clearProps: 'opacity' });
      el.classList.remove('is-run', 'is-conv'); entering = false;
      if (!fine) { state = 'static'; return; } // touch: the one-time entrance only
      if (inside) hoverOn(); else { state = 'suspended'; sync(); }
    };

    const ctx = gsap.context(() => {
      el.classList.add('is-run');
      gsap.set([...planes, phone], { opacity: 0 });
      tl = gsap.timeline({ paused: true, delay: REVEAL.lead, defaults: { ease: 'power2.out' } });
      if (fine) {
        open(true); // start exploded: the layers are visibly separated in depth before they converge
        planes.forEach((p, i) => tl.to(p, { opacity: 1, duration: 0.6 }, i * 0.6));                      // 0-3.0 s: landscape, crystal, editorial, interface, glass
        tl.call(() => { el.classList.add('is-conv'); open(inside); }, null, 3.0)                          // 3.0-4.2 s: converge (CSS transition, 1.2 s)
          .to(phone, { opacity: 1, duration: 0.8 }, 4.2)                                                  // 4.2-5.0 s: mobile version
          .call(() => el.classList.add('is-polish'), null, 4.2)                                           //            one glass sweep
          .call(end, null, 5.0);
      } else { // touch / tablet without a fine pointer: a short one-time assembly, no separated state
        planes.forEach((p, i) => tl.to(p, { opacity: 1, duration: 0.45 }, i * 0.3));
        tl.to(phone, { opacity: 1, duration: 0.5 }, 1.6).call(() => el.classList.add('is-polish'), null, 1.7).call(end, null, 2.6);
      }
    }, el);

    if (fine) {
      el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'touch') return; inside = true; if (!entering) hoverOn(); }, { signal: ac.signal });
      el.addEventListener('pointerleave', () => { if (!inside) return; inside = false; if (!entering) hoverOff(); }, { signal: ac.signal });
    }

    whenRevealed(() => { shown = !dead; sync(); });
    io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; sync(); }, { threshold: 0.25 });
    io.observe(el);
    document.addEventListener('visibilitychange', sync, { signal: ac.signal });
    return () => {
      dead = true; clearTimeout(timer); tl?.kill(); ac.abort(); io.disconnect(); ctx.revert();
      el.classList.remove('is-run', 'is-conv', 'is-open', 'is-polish', 'is-auto', 'is-cyc');
    };
  }, [reduce, fine]);

  return (
    <div className="wd" ref={root} aria-hidden="true">
      <svg className="wd-defs" width="0" height="0" focusable="false">
        <defs>
          <linearGradient id="wd-gem" x2="1" y2="1"><stop stopColor="#e3f4ff" /><stop offset=".35" stopColor="#4874ba" /><stop offset=".65" stopColor="#142763" /><stop offset="1" stopColor="#5ed9ef" /></linearGradient>
          <symbol id="wd-crystal" viewBox="0 0 120 210"><g stroke="#c8e4ff" strokeWidth=".8">
            <path d="M62 3L105 42L115 110L90 162L52 206L18 148L8 87L28 34Z" fill="url(#wd-gem)" /><path d="M62 3L57 76L28 34Z" fill="#b6d5ed" /><path d="M62 3L105 42L57 76Z" fill="#29447e" />
            <path d="M28 34L57 76L8 87Z" fill="#87b7d8" /><path d="M105 42L115 110L57 76Z" fill="#3067ac" /><path d="M8 87L57 76L38 132Z" fill="#163575" /><path d="M57 76L115 110L38 132Z" fill="#1d2a73" />
            <path d="M57 76L83 105L38 132Z" fill="#5bd5f2" /><path d="M38 132L115 110L90 162Z" fill="#439ad4" /><path d="M18 148L38 132L52 206Z" fill="#b1dbf1" /><path d="M38 132L90 162L52 206Z" fill="#203c85" />
          </g></symbol>
        </defs>
      </svg>

      {/* 01 landscape */}
      <div className="wd-plane wd-p1 wd-land"><img src={IMG} width="1552" height="944" alt="" decoding="async" /></div>
      {/* 02 crystal and its reflection (the lake's own reflection is part of the photograph) */}
      <div className="wd-plane wd-p2">
        <svg viewBox="0 0 640 350" focusable="false">
          <Crystal x="283.125" y="113.75" w="78.75" h="146.25" />
          <ellipse cx="322" cy="270" rx="63.75" ry="3.75" fill="none" stroke="#b2dcff" opacity=".5" />
          <path transform="translate(80.5 67.5) scale(.75)" d="M322 277L343 292L330 307L347 321L318 350L295 320L312 305L301 290Z" fill="#6bc8ff" opacity=".25" />
        </svg>
      </div>
      {/* 03 editorial content */}
      <div className="wd-plane wd-p3">
        <div className="wd-head">
          <div className="wd-sm">INDEPENDENT CREATIVE STUDIO</div>
          <div className="wd-h">We turn imagination into extraordinary experiences.</div>
          <div className="wd-p">Strategy, design and technology for brands that refuse to blend in.</div>
        </div>
        <div className="wd-journal">
          <div className="wd-sm">DESIGN JOURNAL 01 / 03</div>
          <div className="wd-h3">Beyond the visible.<br />Into the experience.</div>
          <div className="wd-p">Where atmosphere, identity and interaction become one.</div>
          <div className="wd-grid">
            <div><small>DISCIPLINE</small>Digital worlds</div><div><small>MEDIUM</small>Interactive</div>
            <div><small>CHARACTER</small>Elemental</div><div><small>EXPERIENCE</small>Immersive</div>
          </div>
        </div>
      </div>
      {/* 04 interface details */}
      <div className="wd-plane wd-p4">
        <div className="wd-nav"><span className="wd-brand">◇ AETHER.</span><span className="wd-links"><span>STUDIO</span><span>WORK</span><span>ABOUT</span></span><span>START A PROJECT ↗</span></div>
        <div className="wd-caps"><div className="wd-thumb" /><div><div className="wd-sm">OUR DISCIPLINES</div><div>01 Creative strategy</div><div>02 Digital experiences</div><div>03 Motion &amp; technology</div></div></div>
      </div>
      {/* 05 optical glass */}
      <div className="wd-plane wd-p5 wd-glass"><div className="wd-shine" /></div>

      {/* the mobile version */}
      <div className="wd-phone">
        <div className="wd-pnav">◇ AETHER. ≡</div>
        <div className="wd-ptitle">Imagination.<br />Extraordinary.</div>
        <svg viewBox="0 0 120 210" focusable="false"><use href="#wd-crystal" /></svg>
        <div className="wd-pfoot"><div className="wd-sm">OUR DISCIPLINES</div><div>01 Creative strategy</div><div>02 Digital experiences</div><div>03 Motion &amp; technology</div></div>
      </div>
    </div>
  );
}
