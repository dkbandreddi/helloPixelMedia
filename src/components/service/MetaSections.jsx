import { useId, useRef, useState } from 'react';
import { Link } from 'react-router';
import { gsap } from 'gsap';
import ServiceSection, { Sentences } from './ServiceSection.jsx';
import BenefitCard from './BenefitCard.jsx';
import FaqAccordion from './FaqAccordion.jsx';
import { useReducedMotion } from '../../lib/useReducedMotion.js';
import { REVEAL, useReveal } from '../../lib/reveal.js';
import { useHashScroll } from '../../lib/useHashScroll.js';
import useGlassSpot from '../useGlassSpot.js';
import { site } from '../../data/site.js';
import { META_ADS_CONTENT as C } from '../../data/meta-ads-content.js';
import './support.css';
import './solutions.css';
import './benefits.css';
import './activation.css';
import './meta-sections.css';

// Meta Ads page, sections 2-7 in one lazy chunk (the hero is MetaHero). Section 1 is the hero.
//   2 Precision Advantage   intro + targeting illustration, then eight benefit cards (the shared BenefitCard / Pixel Card hover)
//   3 Advertising Ecosystem eight service cards, two columns, a distinct SVG composition each, expandable deliverable panels (all 74 in the markup)
//   4 Campaign Architecture nine stages in a 3x3 blueprint on desktop, a vertical timeline on phones
//   5 Performance Advantage Meta vs Google, nine industries, eight differentiators, the Mumbai/Bangalore directory
//   6 FAQ                   the shared FaqAccordion (12 answers, all in the markup)
//   7 Conversion Gateway    the closing call to action
// All copy is static markup from meta-ads-content.js. Motion: the shared entrance, plus one finite draw of the connector lines. No loops, no canvas.
const Svg = ({ k, art, vb = '0 0 260 130', cls }) => <svg className={cls} viewBox={vb} focusable="false" aria-hidden="true">{art[k]}</svg>;
const Ico = ({ children }) => <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">{children}</svg>;

/* ---------------- 2: targeting illustration + eight benefit visuals ---------------- */
const TARGET = (
  <svg className="ma-target" viewBox="0 0 520 300" focusable="false" aria-hidden="true">
    <g className="f"><rect x="14" y="70" width="150" height="150" rx="14" /><rect x="14" y="70" width="150" height="82" rx="14" className="s2" /></g>
    <path className="a" d="M34 176h96M34 192h70" /><path className="a g" d="M120 28l8 18 20 2-15 13 5 19-18-10-18 10 5-19-15-13 20-2z" />
    <path className="a dash" d="M170 146h60" /><path className="a" d="M222 138l10 8-10 8" />
    <g transform="translate(260 150)"><circle className="a" r="120" opacity=".4" /><circle className="a" r="84" opacity=".6" /><circle className="a g" r="48" /><circle className="s" r="7" />
      <path className="a" d="M-130 0H-52M52 0H130M0 -130V-52M0 52V130" opacity=".6" /></g>
    {[[196, 104], [214, 196], [328, 82], [346, 200], [292, 224], [236, 76]].map(([x, y]) => <circle key={x} className="d" cx={x} cy={y} r="5" />)}
    <path className="a g" d="M236 76L260 150M346 200L260 150M328 82L260 150" />
  </svg>
);
const BEN = [
  <><circle className="a" cx="60" cy="36" r="22" /><path className="a g" d="M60 14v44M38 36h44" /><rect className="f" x="22" y="64" width="76" height="14" rx="5" /></>,
  <><circle className="a" cx="60" cy="42" r="30" /><circle className="a g" cx="60" cy="42" r="16" /><circle className="s" cx="60" cy="42" r="4" /><path className="a" d="M60 4v10M60 70v10M22 42h10M88 42h10" /></>,
  <><path className="a g" d="M30 54V30l56-14v38z" /><path className="a" d="M30 54l-4 18h8M86 22v12" /><path className="a" d="M92 24c8 4 8 24 0 28" /></>,
  <><rect className="f" x="22" y="14" width="76" height="56" rx="8" /><path className="a" d="M22 28h76" /><path className="a g" d="M44 54l14-14 10 10 14-16" /><circle className="s" cx="30" cy="21" r="2.4" /></>,
  <><path className="a g" d="M28 28h12l8 28h40l6-22H44" /><circle className="a" cx="54" cy="66" r="5" /><circle className="a" cx="82" cy="66" r="5" /></>,
  <><path className="a g" d="M84 28a30 30 0 1 0 6 24" /><path className="a" d="M86 14v16H70" /><circle className="s" cx="50" cy="42" r="5" /></>,
  <><path className="a" d="M20 70h86M20 70V14" /><rect className="f" x="30" y="46" width="14" height="24" rx="2" /><rect className="f" x="52" y="32" width="14" height="38" rx="2" /><rect className="f" x="74" y="22" width="14" height="48" rx="2" /><path className="a g" d="M30 40l24-12 22-8" /></>,
  <><path className="a" d="M22 70h20V52h20V34h20V16" /><path className="a g" d="M82 16h14v14M96 16L70 42" /><rect className="f" x="24" y="56" width="14" height="14" rx="2" /></>,
];

function Precision({ d }) {
  const reduced = useReducedMotion(), root = useRef(null), ben = useRef(null);
  useReveal(root, { delay: REVEAL.lead, reduced, steps: [{ sel: '.sp-head > *', at: 0 }, { sel: '.ma-intro > *', at: 0.2 }, { sel: '.ma-target-wrap', v: 'fade', at: 0.3 }] });
  useReveal(ben, { delay: REVEAL.lead, reduced, steps: [{ sel: '.bf-head > *', at: 0 }, { sel: '.bf-card', v: 'depth', at: 0.25, dur: 0.9 }] });
  useHashScroll(root, d.id);
  return (
    <>
      <ServiceSection className="sp ma ma-prec" ref={root} id={d.id} aria-labelledby="ma-p-h">
        <header className="sp-head">
          <p className="sv-eyebrow">{d.eyebrow}</p>
          <h2 id="ma-p-h"><Sentences text={d.heading} /></h2>
        </header>
        <div className="ma-split">
          <div className="ma-intro">{d.intro.map((t) => <p key={t} className="as-intro">{t}</p>)}</div>
          <div className="ma-target-wrap" role="img" aria-label={C.meta.alts.precision}>
            {TARGET}
            <div className="ma-tcap" aria-hidden="true"><span>Boosting a post</span><span>Structured campaign management</span></div>
          </div>
        </div>
      </ServiceSection>
      <ServiceSection className="bf ma ma-ben" ref={ben} aria-labelledby="ma-b-h">
        <header className="bf-head">
          <h2 id="ma-b-h"><Sentences text={d.benefitsHeading} /></h2>
          {d.benefitsIntro.map((t) => <p key={t} className="bf-lead">{t}</p>)}
        </header>
        <div className="bf-grid ma-bgrid">
          {d.benefits.map((b, i) => <BenefitCard key={b.no} title={b.title} text={b.text} visual={<svg className="ma-bsvg" viewBox="0 0 120 84" focusable="false" aria-hidden="true">{BEN[i]}</svg>} />)}
        </div>
      </ServiceSection>
    </>
  );
}

/* ---------------- 3: eight service compositions ---------------- */
const ART = {
  facebook: <><rect className="f" x="30" y="30" width="96" height="70" rx="8" transform="rotate(-6 78 65)" /><rect className="f" x="52" y="22" width="96" height="70" rx="8" /><path className="a" d="M66 36h30M66 46h60" /><rect className="f g2" x="66" y="56" width="68" height="26" rx="4" /><circle className="a g" cx="196" cy="42" r="8" /><circle className="a" cx="226" cy="78" r="6" /><circle className="a" cx="190" cy="100" r="6" /><path className="a" d="M150 56l38-12M196 50l26 24M220 82l-26 14" /></>,
  instagram: <><rect className="f" x="20" y="14" width="46" height="96" rx="9" transform="rotate(-6 43 62)" /><path className="a g" d="M34 52l16 10-16 10z" /><circle className="a g" cx="104" cy="32" r="16" /><circle className="a" cx="104" cy="32" r="10" /><rect className="f" x="84" y="56" width="50" height="50" rx="8" /><path className="a" d="M92 94l14-16 10 10 8-8" /><rect className="f" x="150" y="40" width="42" height="62" rx="8" transform="rotate(5 171 71)" /><rect className="f" x="176" y="30" width="42" height="62" rx="8" /><circle className="s" cx="184" cy="112" r="2.4" /><circle className="a" cx="194" cy="112" r="2.4" /><circle className="a" cx="204" cy="112" r="2.4" /></>,
  leads: <><rect className="f" x="20" y="22" width="64" height="86" rx="8" /><path className="a" d="M32 44h40M32 60h40M32 76h24" /><rect className="f g2" x="32" y="88" width="40" height="12" rx="6" /><path className="a g" d="M92 65h38" /><circle className="s" cx="146" cy="65" r="8" /><path className="a g" d="M154 60l34-24M154 65h38M154 70l34 24" /><rect className="f" x="196" y="22" width="44" height="30" rx="5" /><path className="a" d="M196 32h44" /><path className="a" d="M200 80h32l-6 10 10 4-34 0z" /><rect className="f" x="196" y="100" width="44" height="14" rx="5" /></>,
  commerce: <><rect className="f" x="22" y="22" width="52" height="52" rx="8" /><rect className="f" x="82" y="22" width="52" height="52" rx="8" /><rect className="f" x="22" y="82" width="52" height="30" rx="8" /><rect className="f" x="82" y="82" width="52" height="30" rx="8" /><path className="a g" d="M40 58l10-18 10 18z" /><circle className="a" cx="108" cy="46" r="12" /><path className="a" d="M150 62h40" /><path className="a g" d="M190 52l12 10-12 10" /><path className="a g" d="M212 40h30l-4 30h-22z" /><path className="a" d="M220 40v-6a7 7 0 0 1 14 0v6" /></>,
  whatsapp: <><rect className="f" x="20" y="18" width="70" height="94" rx="9" /><rect className="f g2" x="28" y="26" width="54" height="40" rx="5" /><path className="a" d="M28 78h40M28 90h26" /><path className="a g" d="M100 66h40" /><path className="a g" d="M132 58l10 8-10 8" /><path className="f" d="M156 30h74a8 8 0 0 1 8 8v26a8 8 0 0 1-8 8h-52l-14 12V72h-8a8 8 0 0 1-8-8V38a8 8 0 0 1 8-8z" /><path className="a" d="M170 46h50M170 58h30" /><circle className="s" cx="228" cy="104" r="5" /></>,
  retarget: <><circle className="a" cx="100" cy="65" r="44" /><circle className="a g" cx="100" cy="65" r="28" opacity=".8" /><path className="a g" d="M62 42l-2 14 14-2" /><path className="a" d="M138 88l2-14-14 2" /><circle className="s" cx="100" cy="21" r="6" /><circle className="a" cx="144" cy="65" r="6" /><circle className="a" cx="100" cy="109" r="6" /><circle className="a" cx="56" cy="65" r="6" /><rect className="f" x="170" y="34" width="62" height="62" rx="9" /><path className="a" d="M182 52h38M182 66h26" /><path className="a g" d="M150 65h14" /></>,
  signal: <><rect className="f" x="18" y="22" width="86" height="66" rx="8" /><path className="a" d="M18 38h86" /><circle className="s" cx="28" cy="30" r="2.4" /><circle className="a g" cx="44" cy="62" r="6" /><circle className="a" cx="70" cy="56" r="5" /><circle className="a" cx="88" cy="70" r="5" /><path className="a g" d="M110 62h36" /><circle className="a g" cx="162" cy="62" r="16" /><circle className="s" cx="162" cy="62" r="5" /><path className="a g" d="M178 62h30" /><rect className="f" x="208" y="38" width="34" height="48" rx="6" /><path className="a" d="M216 52h18M216 62h18M216 72h10" /><path className="a" d="M162 78v26h56" opacity=".6" /></>,
  atelier: <><rect className="f" x="22" y="34" width="62" height="46" rx="8" /><circle className="a g" cx="53" cy="57" r="13" /><path className="a" d="M34 34l6-10h26l6 10" /><path className="f g2" d="M100 36l40 22-40 22z" /><text className="t" x="158" y="76">Aa</text><rect className="f" x="198" y="20" width="44" height="30" rx="5" /><rect className="f" x="198" y="58" width="44" height="30" rx="5" /><path className="a g" d="M204 28l12 12 8-8 12 14" /><path className="a" d="M22 98h100M22 110h66" /></>,
};

function Service({ c, uid }) {
  const panel = useRef(null), spot = useRef(null), [open, setOpen] = useState(false);
  useGlassSpot(panel, spot);
  const b = `${uid}b${c.no}`, h = `${uid}h${c.no}`, p = `${uid}p${c.no}`;
  return (
    <article ref={panel} className={`as-card ma-svc ma-s-${c.art}${open ? ' is-open' : ''} ft-panel lg-rim`}>
      <i className="lg-spot" ref={spot} aria-hidden="true" />
      <div className="ma-art" aria-hidden="true"><Svg k={c.art} art={ART} cls="ma-svg" /></div>
      <div className="as-top" aria-hidden="true"><span className="as-no">{c.no}</span><span className="ma-concept">{c.concept}</span></div>
      <h3 className="as-h3" id={h}>{c.title}</h3>
      <p className="as-t">{c.lead}</p>
      {c.extra && <p className="as-t">{c.extra}</p>}
      <p className="ma-count">{c.deliverables.length} deliverables</p>
      <p className="as-ideal"><span>Ideal for:</span> {c.ideal}</p>
      <button type="button" className="as-btn" id={b} aria-expanded={open} aria-controls={p} onClick={() => setOpen(!open)}>
        <span>{open ? 'Hide' : 'Explore'} Deliverables</span><i className="as-pm" aria-hidden="true" />
      </button>
      <div className="as-panel" id={p} role="region" aria-labelledby={`${h} ${b}`}>
        <div className="as-pin"><p className="as-lead">{c.listLead}</p><ul className="as-list">{c.deliverables.map((t) => <li key={t}>{t}</li>)}</ul>{c.note && <p className="ma-qual">{c.note}</p>}</div>
      </div>
    </article>
  );
}

function Ecosystem({ d }) {
  const reduced = useReducedMotion(), root = useRef(null), uid = useId(), total = d.items.reduce((n, c) => n + c.deliverables.length, 0);
  useReveal(root, { delay: REVEAL.lead, reduced, steps: [{ sel: '.sp-head > *', at: 0 }, { sel: '.ma-eintro > *', at: 0.15 }, { sel: '.ma-svc', v: 'depth', at: 0.3, dur: 0.8 }] });
  useHashScroll(root, d.id);
  return (
    <ServiceSection className="sp as ma ma-eco" ref={root} id={d.id} aria-labelledby="ma-e-h">
      <header className="sp-head">
        <p className="sv-eyebrow">{d.eyebrow}</p>
        <h2 id="ma-e-h"><Sentences text={d.heading} /></h2>
        <p className="ma-tally"><strong>{d.items.length}</strong> services · <strong>{total}</strong> deliverables</p>
      </header>
      <div className="ma-eintro">{d.intro.map((t) => <p key={t} className="as-intro">{t}</p>)}</div>
      <div className="as-grid ma-sgrid">{d.items.map((c) => <Service key={c.no} c={c} uid={uid} />)}</div>
    </ServiceSection>
  );
}

/* ---------------- 4: nine-stage blueprint ---------------- */
const ST = [
  <><circle cx="11" cy="11" r="6" /><path d="M16 16l5 5" /></>, <><path d="M4 5h16M4 12h10M4 19h6" /><path d="M17 15l3 3-3 3" /></>, <><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3" /></>,
  <><rect x="4" y="4" width="16" height="6" rx="1.5" /><rect x="4" y="14" width="7" height="6" rx="1.5" /><rect x="13" y="14" width="7" height="6" rx="1.5" /></>, <><path d="M4 20l4-1 11-11-3-3L5 16z" /><path d="M14 6l3 3" /></>, <><circle cx="12" cy="12" r="3" /><path d="M12 3v4M12 17v4M3 12h4M17 12h4" /></>,
  <><path d="M21 3L3 11l7 3 3 7z" /><path d="M10 14l11-11" /></>, <><path d="M4 7h7M4 17h7" /><path d="M14 4v6M17 4v6M14 14v6M17 14v6" /></>, <><path d="M4 20V4M4 20h16" /><path d="M8 15l4-4 3 3 5-6" /></>,
];
function Campaign({ d }) {
  const reduced = useReducedMotion(), root = useRef(null);
  useReveal(root, {
    delay: REVEAL.lead, reduced, steps: [{ sel: '.sp-head > *', at: 0 }, { sel: '.ma-st', v: 'depth', at: 0.3, dur: 0.7 }],
    hide: (q) => gsap.set(q('.ma-rail'), { scaleY: 0, transformOrigin: 'top' }),
    play: (tl, q) => tl.to(q('.ma-rail'), { scaleY: 1, duration: 1.6, ease: 'power2.inOut' }, 0.3),
  });
  useHashScroll(root, d.id);
  return (
    <ServiceSection className="sp ma ma-cam" ref={root} id={d.id} aria-labelledby="ma-c-h">
      <header className="sp-head">
        <p className="sv-eyebrow">{d.eyebrow}</p>
        <h2 id="ma-c-h"><Sentences text={d.heading} /></h2>
        <p className="sp-lead">{d.text}</p>
      </header>
      <ol className="ma-steps">
        <span className="ma-rail" aria-hidden="true" />
        {d.stages.map((s, i) => (
          <li key={s.no} className="ma-st">
            <span className="ma-sico" aria-hidden="true"><Ico>{ST[i]}</Ico></span>
            <span className="ma-sno" aria-hidden="true">{s.no}</span>
            <h3 className="ma-h4">{s.title}</h3><p>{s.text}</p>
          </li>
        ))}
      </ol>
    </ServiceSection>
  );
}

/* ---------------- 5: performance advantage ---------------- */
const TILE = [
  <><circle className="a" cx="80" cy="35" r="24" /><path className="a g" d="M80 20v30M65 35h30" /></>,
  <><path className="a" d="M30 58V28h26v30M56 58V16h30v42M86 58V30h24v28M20 58h120" /><path className="a g" d="M64 26h14M64 36h14M64 46h14" /></>,
  <><path className="a g" d="M56 22h48l18 16-42 26-42-26z" /><path className="a" d="M38 38h84M80 64L64 22M80 64l16-42" /></>,
  <><ellipse className="a" cx="80" cy="35" rx="40" ry="22" /><ellipse className="a g" cx="80" cy="35" rx="22" ry="22" /><path className="a" d="M120 35h20" /></>,
  <><circle className="a" cx="80" cy="35" r="26" /><circle className="a g" cx="80" cy="35" r="15" /><path className="a" d="M34 18v34M126 18v34" /></>,
  <><path className="a g" d="M80 22a6 6 0 1 1 6 6l-6 4" /><path className="a" d="M80 32L38 54h84z" /></>,
  <><path className="a g" d="M80 22C68 14 48 14 34 20v34c14-6 34-6 46 0 12-6 32-6 46 0V20c-14-6-34-6-46 2zM80 22v32" /></>,
  <><circle className="a g" cx="50" cy="35" r="7" /><circle className="a" cx="110" cy="20" r="7" /><circle className="a" cx="110" cy="50" r="7" /><path className="a" d="M57 35l46-13M57 35l46 13" /></>,
  <><path className="a g" d="M80 12l14 30H66z" /><path className="a" d="M70 50l-6 12M80 50v14M90 50l6 12" /></>,
];
function Advantage({ d }) {
  const reduced = useReducedMotion(), root = useRef(null), ind = useRef(null), why = useRef(null), loc = useRef(null), a = d, I = d.industries;
  useReveal(root, { delay: REVEAL.lead, reduced, steps: [{ sel: '.sp-head > *', at: 0 }, { sel: '.ma-pan', v: 'depth', at: 0.25 }, { sel: '.ma-appr > *', at: 0.5 }] });
  useReveal(ind, { delay: REVEAL.lead, reduced, steps: [{ sel: '.sp-head > *', at: 0 }, { sel: '.ma-tile', v: 'depth', at: 0.25, dur: 0.7 }] });
  useReveal(why, { delay: REVEAL.lead, reduced, steps: [{ sel: '.ma-whead > *', at: 0 }, { sel: '.ma-adv', v: 'depth', at: 0.25, dur: 0.7 }] });
  useReveal(loc, { delay: REVEAL.lead, reduced, steps: [{ sel: '.ma-lhead > *', at: 0 }, { sel: '.ma-dir li', at: 0.3, dur: 0.5 }] });
  useHashScroll(root, a.id);
  const W = a.why, L = a.local;
  return (
    <>
      <ServiceSection className="sp ma ma-adv" ref={root} id={a.id} aria-labelledby="ma-a-h">
        <header className="sp-head">
          <p className="sv-eyebrow">{a.eyebrow}</p>
          <h2 id="ma-a-h"><Sentences text={a.heading} /></h2>
          <p className="sp-lead">{a.text}</p>
        </header>
        <div className="ma-vs">
          {[a.meta, a.google].map((p, k) => (
            <section key={p.title} className={`ma-pan ft-panel lg-rim${k ? ' ma-pan--g' : ''}`} aria-labelledby={`ma-vs${k}`}>
              <h3 className="ma-h3" id={`ma-vs${k}`}>{p.title}</h3>
              <ul className="as-list">{p.points.map((t) => <li key={t}>{t}</li>)}</ul>
            </section>
          ))}
          <svg className="ma-join" viewBox="0 0 80 60" aria-hidden="true" focusable="false"><circle className="a" cx="30" cy="30" r="20" /><circle className="a g" cx="50" cy="30" r="20" /><path className="a" d="M0 30h10M70 30h10" /></svg>
        </div>
        <div className="ma-appr">
          <h3 className="ma-h3">{a.approach.title}</h3>
          {a.approach.paragraphs.map((t) => <p key={t} className="as-intro">{t}</p>)}
          <p className="ma-cap"><Link to="/services/google-ads">{a.approach.googleLink}</Link></p>
        </div>
      </ServiceSection>

      <ServiceSection className="sp ma ma-ind" ref={ind} aria-labelledby="ma-i-h">
        <header className="sp-head">
          <p className="sv-eyebrow">{I.eyebrow}</p>
          <h2 id="ma-i-h"><Sentences text={I.title} /></h2>
          <p className="sp-lead">{I.text}</p>
        </header>
        <ul className="ma-tiles">
          {I.items.map((it, i) => (
            <li key={it.title} className="ma-tile">
              <svg className="ma-tart" viewBox="0 0 160 70" aria-hidden="true" focusable="false">{TILE[i]}</svg>
              <h3 className="ma-h4">{it.title}</h3><p>{it.text}</p>
            </li>
          ))}
        </ul>
        <p className="ma-cap ma-note">{I.note}</p>
      </ServiceSection>

      <ServiceSection className="sp ma ma-why" ref={why} aria-labelledby="ma-w-h">
        <div className="ma-whead">
          <p className="sv-eyebrow">{W.eyebrow}</p>
          <h2 id="ma-w-h"><Sentences text={W.title} /></h2>
          {W.paragraphs.map((t) => <p key={t} className="sp-lead">{t}</p>)}
        </div>
        <ol className="ma-advs">
          {W.items.map((it, i) => (
            <li key={it.title} className="ma-adv">
              <span className="ma-ano" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="ma-h4">{it.title}</h3><p>{it.text}</p>
              {W.links[i] && <p className="ma-cap">{W.links[i].map(([t, to], k) => <span key={to}>{k ? ' · ' : ''}<Link to={to}>{t}</Link></span>)}</p>}
            </li>
          ))}
        </ol>
      </ServiceSection>

      <ServiceSection className="sp ma ma-loc" ref={loc} id="meta-ads-mumbai-bangalore" aria-labelledby="ma-l-h">
        <div className="ma-lhead">
          <p className="sv-eyebrow">{L.eyebrow}</p>
          <h2 id="ma-l-h"><Sentences text={L.title} /></h2>
          {L.paragraphs.map((t) => <p key={t} className="as-intro">{t}</p>)}
          <p className="ca-lead">{L.listLead}</p>
        </div>
        <ul className="ma-dir">{L.list.map((t) => <li key={t}>{t}</li>)}</ul>
        <p className="as-intro ma-close">{L.closing}</p>
      </ServiceSection>
    </>
  );
}

/* ---------------- 7: conversion gateway ---------------- */
function Gateway({ d }) {
  const reduced = useReducedMotion(), root = useRef(null), phone = site.phones[0];
  useReveal(root, {
    delay: REVEAL.lead, reduced, steps: [{ sel: '.ca-copy > *', at: 0.1 }, { sel: '.ca-art', v: 'fade', at: 0.2 }],
    hide: (q) => gsap.set(q('.ma-beam'), { strokeDashoffset: 1 }),
    play: (tl, q) => tl.to(q('.ma-beam'), { strokeDashoffset: 0, duration: 1, stagger: 0.12, ease: 'power2.inOut' }, 0.3),
  });
  useHashScroll(root, d.id);
  return (
    <ServiceSection className="sp ca ma ma-gate" ref={root} id={d.id} aria-labelledby="ma-g-h">
      <div className="ca-main">
        <div className="ca-copy">
          <p className="sv-eyebrow">{d.eyebrow}</p>
          <h2 id="ma-g-h"><Sentences text={d.title} /></h2>
          {d.paragraphs.map((t) => <p key={t} className="sp-lead">{t}</p>)}
          <p className="ca-sign">{d.signoff}</p>
          <p className="cx-btns">
            <Link className="btn pri ca-btn" to="/#contact">{d.ctas.primary}</Link>
            <a className="btn ghost ca-btn" href="#ft-touch">{d.ctas.secondary}</a>
          </p>
          <ul className="ma-contact">
            <li><a href={`mailto:${site.email}`}>{site.email}</a></li>
            <li><a href={phone.href}>{phone.label}</a></li>
          </ul>
        </div>
        {/* the opening core, finished: an architectural gateway whose arch holds the same infinity ribbon */}
        <div className="ca-art ma-gateart" aria-hidden="true">
          <svg viewBox="-100 -110 200 220" focusable="false">
            <path className="ma-arch" d="M-70 100V-10a70 70 0 0 1 140 0V100" /><path className="ma-arch ma-arch2" d="M-52 100V-6a52 52 0 0 1 104 0V100" />
            <path className="ma-beam" pathLength="1" d="M-70 100V-10a70 70 0 0 1 140 0V100" /><path className="ma-beam" pathLength="1" d="M-52 100V-6a52 52 0 0 1 104 0V100" />
            <path className="ma-floor" d="M-80 100h160M-60 112h120" />
            <path className="ma-inf" d="M0 -4C-8 -18 -20 -22 -27 -16-35 -8-35 4-27 10c7 6 19 3 27 -14 8 17 20 20 27 14 8-6 8-18 0-26-7-6-19-2-27 12z" />
          </svg>
        </div>
      </div>
    </ServiceSection>
  );
}

export default function MetaSections({ ma }) {
  return (
    <>
      <Precision d={ma.precision} />
      <Ecosystem d={ma.ecosystem} />
      <Campaign d={ma.campaign} />
      <Advantage d={ma.advantage} />
      <FaqAccordion data={ma.faq} />
      <Gateway d={ma.gateway} />
    </>
  );
}
