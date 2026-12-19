import { useId, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { Link } from 'react-router';
import ServiceSection, { Sentences } from './ServiceSection.jsx';
import FaqAccordion from './FaqAccordion.jsx';
import { ApertureArt } from './cine-art.jsx';
import { useReducedMotion } from '../../lib/useReducedMotion.js';
import { REVEAL, useReveal } from '../../lib/reveal.js';
import { useHashScroll } from '../../lib/useHashScroll.js';
import useGlassSpot from '../useGlassSpot.js';
import { site } from '../../data/site.js';
import { CINEMA_CONTENT as C } from '../../data/cinema-content.js';
import { CINEMA_MEDIA as M } from '../../data/cinema-media.js';
import './support.css';
import './solutions.css';
import './activation.css';
import './mobile-sections.css';
import './cinema.css';

// Cinematic Video Production sections 2-5 in one lazy chunk (the hero is CinemaHero). Copy: cinema-content.js; images: cinema-media.js.
// Motion: the shared one-shot entrance only; the FAQ and the service panels are CSS-only disclosures with every answer in the markup.

/* ---------------- 2: the production house (editorial gallery, varied frames) ---------------- */
// Gallery images are plain <img> with real src/srcset, width/height and native loading="lazy": they are in the static HTML (discoverable, work without JS) and the browser defers them.
function Service({ c, uid }) {
  const panel = useRef(null), spot = useRef(null), [open, setOpen] = useState(false), m = M.service[c.media];
  const src = { src: m.sm, srcSet: `${m.sm} 640w, ${m.src} 1280w` };
  useGlassSpot(panel, spot);
  const b = `${uid}b${c.no}`, h = `${uid}h${c.no}`, p = `${uid}p${c.no}`;
  return (
    <article ref={panel} className={`as-card cv-svc cv-svc--${c.ratio} cv-s${c.no}${open ? ' is-open' : ''} ft-panel lg-rim`}>
      <i className="lg-spot" ref={spot} aria-hidden="true" />
      <figure className={`cv-media${m.grade ? ' cv-media--grade' : ''}`}>
        <img {...src} sizes="(min-width: 1024px) 40vw, 100vw" width={m.w} height={m.h} alt={m.alt} loading="lazy" decoding="async" />
        {m.grade && <><img className="cv-graded" {...src} sizes="(min-width: 1024px) 40vw, 100vw" width={m.w} height={m.h} alt="" loading="lazy" decoding="async" aria-hidden="true" /><span className="cv-gl cv-gl--a" aria-hidden="true">Flat</span><span className="cv-gl cv-gl--b" aria-hidden="true">Graded</span></>}
        <figcaption>{m.caption || 'Concept image'}</figcaption>
      </figure>
      <div className="cv-body">
        <div className="as-top" aria-hidden="true"><span className="as-no">{c.no}</span><span className="mb-concept">{c.concept}</span></div>
        <h3 className="as-h3" id={h}>{c.title}</h3>
        <p className="as-t">{c.lead}</p>
        <p className="as-ideal"><span>Typical uses:</span> {c.uses}</p>
        <p className="mb-count">{c.deliverables.length} deliverables</p>
        <button type="button" className="as-btn" id={b} aria-expanded={open} aria-controls={p} onClick={() => setOpen(!open)}>
          <span>{open ? 'Hide' : 'Explore'} Deliverables<span className="cv-bn"> ({c.deliverables.length})</span></span><i className="as-pm" aria-hidden="true" />
        </button>
        <div className="as-panel" id={p} role="region" aria-labelledby={`${h} ${b}`}>
          <div className="as-pin"><ul className="as-list">{c.deliverables.map((t) => <li key={t}>{t}</li>)}</ul>{c.note && <p className="mb-qual">{c.note}</p>}</div>
        </div>
      </div>
    </article>
  );
}

function House({ d }) {
  const reduced = useReducedMotion(), root = useRef(null), uid = useId(), total = d.items.reduce((n, c) => n + c.deliverables.length, 0);
  useReveal(root, { delay: REVEAL.lead, reduced, steps: [{ sel: '.sp-head > *', at: 0 }, { sel: '.mb-intro > *', at: 0.15 }, { sel: '.cv-svc', v: 'depth', at: 0.3, dur: 0.8 }] });
  useHashScroll(root, d.id);
  return (
    <ServiceSection className="sp as mb mb-eco cv-house" ref={root} id={d.id} aria-labelledby="cv-e-h">
      <header className="sp-head">
        <p className="sv-eyebrow">{d.eyebrow}</p>
        <h2 id="cv-e-h"><Sentences text={d.heading} /></h2>
        <p className="mb-tally"><strong>{d.items.length}</strong> production categories · <strong>{total}</strong> deliverables</p>
      </header>
      <div className="mb-intro">{d.intro.map((t) => <p key={t} className="as-intro">{t}</p>)}</div>
      <div className="cv-gallery">{d.items.map((c) => <Service key={c.no} c={c} uid={uid} />)}</div>
    </ServiceSection>
  );
}

/* ---------------- 3: the art of filmmaking ---------------- */
// the capability map: seven disciplines in three phases, static SVG connectors (the same words are in the list below it)
const PHASES = [['Before the camera', 0, 1], ['On set', 2, 3], ['After the camera', 4, 6]];
function Architecture() {
  const x = (i) => 70 + i * 143.3;
  return (
    <svg className="cv-arch" viewBox="0 0 1000 140" focusable="false" aria-hidden="true">
      <defs><linearGradient id="cv-spine" x1="0" x2="1"><stop offset="0" stopColor="#d4b77a" stopOpacity=".2" /><stop offset=".5" stopColor="#d4b77a" /><stop offset="1" stopColor="#c4b5fd" stopOpacity=".5" /></linearGradient></defs>
      <path className="cv-spine" d={`M${x(0)} 44H${x(6)}`} />
      {Array.from({ length: 7 }, (_, i) => <g key={i}><circle className="cv-node" cx={x(i)} cy="44" r="16" /><text className="cv-node-t" x={x(i)} y="49" textAnchor="middle">{i + 1}</text></g>)}
      {PHASES.map(([t, a, b]) => <g key={t}><path className="cv-brk" d={`M${x(a) - 30} 94v10H${x(b) + 30}V94`} /><text className="cv-brk-t" x={(x(a) + x(b)) / 2} y="128" textAnchor="middle">{t}</text></g>)}
    </svg>
  );
}

function Craft({ d }) {
  const reduced = useReducedMotion(), root = useRef(null);
  useReveal(root, { delay: REVEAL.lead, reduced, steps: [{ sel: '.sp-head > *', at: 0 }, { sel: '.mb-sub', v: 'depth', at: 0.2, dur: 0.8 }] });
  useHashScroll(root, d.id);
  const B = d.benefits, K = d.capabilities, R = d.process, I = d.industries, W = d.why, L = d.local;
  const no = (i) => String(i + 1).padStart(2, '0');
  return (
    <ServiceSection className="sp mb mb-lab cv-craft" ref={root} id={d.id} aria-labelledby="cv-c-h">
      <header className="sp-head">
        <p className="sv-eyebrow">{d.eyebrow}</p>
        <h2 id="cv-c-h"><Sentences text={d.heading} /></h2>
        <p className="sp-lead">{d.intro}</p>
      </header>

      <section className="mb-sub" aria-labelledby="cv-ben-h">
        <h3 id="cv-ben-h" className="mb-h3">{B.title}</h3><p className="as-intro">{B.text}</p>
        <ol className="cv-ben">{B.items.map((b, i) => <li key={b.title} className={i === 0 ? 'cv-ben--lead' : undefined}><span className="mb-no" aria-hidden="true">{no(i)}</span><h4 className="mb-h4">{b.title}</h4><p>{b.text}</p></li>)}</ol>
      </section>

      <section className="mb-sub" aria-labelledby="cv-cap-h">
        <h3 id="cv-cap-h" className="mb-h3">{K.title}</h3><p className="as-intro">{K.text}</p>
        <Architecture />
        <ol className="cv-caps">{K.groups.map((g, i) => <li key={g.k}><span className="mb-no" aria-hidden="true">{no(i)}</span><h4 className="mb-h4">{g.k}</h4><ul>{g.items.map((t) => <li key={t}>{t}</li>)}</ul></li>)}</ol>
        <p className="mb-qual">{K.note}</p>
      </section>

      <section className="mb-sub" aria-labelledby="cv-pro-h">
        <h3 id="cv-pro-h" className="mb-h3">{R.title}</h3><p className="as-intro">{R.text}</p>
        <ol className="cv-reel">{R.stages.map((s) => <li key={s.no} className="cv-fm"><span className="cv-fno" aria-hidden="true">{s.no}</span><h4 className="mb-h4">{s.title}</h4><p>{s.text}</p></li>)}</ol>
        <p className="mb-qual">{R.note}</p>
      </section>

      <section className="mb-sub" aria-labelledby="cv-ind-h">
        <h3 id="cv-ind-h" className="mb-h3">{I.title}</h3><p className="as-intro">{I.text}</p>
        <ul className="cv-sheet">{I.items.map((it, i) => <li key={it.title}><span className="cv-edge" aria-hidden="true">{'ABC'[Math.floor(i / 3)]}{(i % 3) + 1}</span><h4 className="mb-h4">{it.title}</h4><p>{it.text}</p></li>)}</ul>
      </section>

      <section className="mb-sub" aria-labelledby="cv-why-h">
        <h3 id="cv-why-h" className="mb-h3">{W.title}</h3><p className="as-intro">{W.text}</p>
        <ol className="cv-why">{W.items.map((it, i) => (
          <li key={it.title}><span className="mb-no" aria-hidden="true">{no(i)}</span>
            <div><h4 className="mb-h4">{it.title}</h4><p>{it.text}</p>
              {W.links[i] && <p className="mb-cap">Related: {W.links[i].map(([t, to], k) => <span key={to}>{k ? ', ' : ''}<Link to={to}>{t}</Link></span>)}</p>}</div>
          </li>))}</ol>
      </section>

      <section className="mb-sub mb-loc" aria-labelledby="cv-loc-h" id="cinematic-video-production-mumbai-bangalore">
        <p className="sv-eyebrow">{L.eyebrow}</p>
        <h3 id="cv-loc-h" className="mb-h3">{L.title}</h3>
        {L.paragraphs.map((t) => <p key={t} className="as-intro">{t}</p>)}
        <p className="mb-cap">Related services: {L.links.map(([t, to], k) => <span key={to}>{k ? ', ' : ''}<Link to={to}>{t}</Link></span>)}.</p>
      </section>
    </ServiceSection>
  );
}

/* ---------------- 5: the final frame ---------------- */
function FinalFrame({ d }) {
  const reduced = useReducedMotion(), root = useRef(null), phone = site.phones[0], f = M.service.brand;
  useReveal(root, {
    delay: REVEAL.lead, reduced, steps: [{ sel: '.ca-copy > *', at: 0.1 }, { sel: '.ca-art', v: 'fade', at: 0.2 }],
    hide: (q) => gsap.set(q('.cv-blades2'), { rotation: -30, scale: 0.84, transformOrigin: '0 0' }), play: (tl, q) => tl.to(q('.cv-blades2'), { rotation: 0, scale: 1, duration: 1.1, ease: 'expo.out' }, 0.3),
  });
  useHashScroll(root, d.id);
  return (
    <ServiceSection className="sp ca mb mb-gate cv-gate" ref={root} id={d.id} aria-labelledby="cv-g-h">
      <div className="ca-main">
        <div className="ca-copy">
          <p className="sv-eyebrow">{d.eyebrow}</p>
          <h2 id="cv-g-h"><Sentences text={d.title} /></h2>
          <p className="ca-sign">{d.signoff}</p>
          {d.paragraphs.map((t) => <p key={t} className="sp-lead">{t}</p>)}
          <p className="cx-btns">
            <Link className="btn pri ca-btn" to="/#contact">{d.ctas.primary}</Link>
            <Link className="btn ghost ca-btn" to="/#contact">{d.ctas.secondary}</Link>
          </p>
          <ul className="mb-contact"><li><a href={`mailto:${site.email}`}>{site.email}</a></li><li><a href={phone.href}>{phone.label}</a></li></ul>
        </div>
        <div className="ca-art cv-ap-wrap" role="img" aria-label={C.meta.alts.gateway}>
          <ApertureArt src={f.sm} />
        </div>
      </div>
    </ServiceSection>
  );
}

export default function CinemaSections({ cinema }) {
  return (
    <>
      <House d={cinema.house} />
      <Craft d={cinema.craft} />
      <FaqAccordion data={cinema.faq} />
      <FinalFrame d={cinema.gateway} />
    </>
  );
}
