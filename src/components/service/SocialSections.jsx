import { useId, useRef, useState } from 'react';
import { Link } from 'react-router';
import { gsap } from 'gsap';
import ServiceSection, { Sentences } from './ServiceSection.jsx';
import FaqAccordion from './FaqAccordion.jsx';
import { useReducedMotion } from '../../lib/useReducedMotion.js';
import { REVEAL, useReveal } from '../../lib/reveal.js';
import { useHashScroll } from '../../lib/useHashScroll.js';
import useGlassSpot from '../useGlassSpot.js';
import { site } from '../../data/site.js';
import { SOCIAL_SECTIONS as S } from '../../data/social-media-sections.js';
import './support.css';
import './solutions.css';
import './activation.css';
import './social-sections.css';

// Social Media Marketing, sections 2 to 6 in one lazy chunk (the cinematic hero is the route's own component):
//   2 Content Factory        seven service cards (the shared .as-card glass + disclosure, an SVG miniature each), asymmetric bento on wide panels
//   3 Brand Growth Ecosystem hub-and-spoke benefits, organic vs paid, nine industries
//   4 Campaign Blueprint     seven-stage staggered timeline, then the seven differentiators
//   5 FAQ                    the shared FaqAccordion
//   6 Attention Gateway      the closing call to action + Mumbai/Bangalore copy
// All copy is static markup from social-media-sections.js (all 63 deliverables and all 10 answers are in the prerendered HTML). Motion: the shared entrance, plus one
// finite draw of the connector lines per section. No loops, no listeners beyond the shared ones, no canvas.
const Icon = ({ d }) => <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">{d}</svg>;

/* ---- section 2: seven miniatures (decorative; the text carries the meaning) ---- */
const ART = {
  strategy: <><rect className="f" x="28" y="26" width="64" height="78" rx="6" transform="rotate(-8 60 65)" /><rect className="f" x="62" y="16" width="64" height="78" rx="6" transform="rotate(5 94 55)" /><path className="a" d="M76 36h36M76 46h30M76 56h34" /><rect className="a g" x="140" y="22" width="76" height="76" rx="8" /><path className="a" d="M140 44h76M166 22v76M192 22v76" /><circle className="s" cx="153" cy="33" r="3" /><circle className="s" cx="205" cy="71" r="3" /></>,
  content: <><rect className="f" x="40" y="20" width="52" height="88" rx="8" transform="rotate(-9 66 64)" /><rect className="f" x="96" y="14" width="52" height="88" rx="8" transform="rotate(6 122 58)" /><path className="a g" d="M114 48l16 10-16 10z" /><rect className="a" x="156" y="30" width="62" height="62" rx="6" /><rect className="a" x="166" y="40" width="62" height="62" rx="6" opacity=".5" /><circle className="s" cx="176" cy="108" r="2.6" /><circle className="s" cx="188" cy="108" r="2.6" opacity=".4" /><circle className="s" cx="200" cy="108" r="2.6" opacity=".4" /></>,
  studio: <><circle className="a" cx="86" cy="64" r="40" /><circle className="a g" cx="86" cy="64" r="26" /><circle className="f" cx="86" cy="64" r="13" /><circle className="s" cx="78" cy="56" r="3.4" /><rect className="a" x="146" y="30" width="78" height="22" rx="3" /><rect className="a" x="146" y="60" width="78" height="22" rx="3" /><path className="a" d="M158 30v22M172 30v22M186 30v22M200 30v22M214 30v22M158 60v22M172 60v22M186 60v22M200 60v22M214 60v22" opacity=".5" /></>,
  command: <><rect className="f" x="30" y="16" width="104" height="96" rx="8" /><path className="a" d="M30 36h104" /><circle className="a g" cx="48" cy="56" r="8" /><path className="a" d="M64 52h54M64 62h36" /><circle className="a" cx="48" cy="88" r="8" /><path className="a" d="M64 84h54M64 94h30" /><rect className="a" x="150" y="28" width="72" height="30" rx="8" /><rect className="a g" x="164" y="68" width="58" height="30" rx="8" /><path className="a" d="M162 42h40M176 82h30" /></>,
  amplify: <><circle className="s" cx="64" cy="64" r="6" /><path className="a g" d="M64 36a28 28 0 0 1 0 56M64 22a42 42 0 0 1 0 84" /><path className="a" d="M64 8a56 56 0 0 1 0 112" opacity=".5" /><rect className="f" x="150" y="22" width="68" height="22" rx="5" /><rect className="f" x="150" y="52" width="68" height="22" rx="5" /><rect className="f" x="150" y="82" width="68" height="22" rx="5" /><path className="a g" d="M150 63h-40M150 33h-30M150 93h-30" /></>,
  atelier: <><circle className="f" cx="52" cy="48" r="22" /><circle className="a g" cx="82" cy="48" r="22" /><circle className="a" cx="112" cy="48" r="22" /><text x="30" y="108" className="t">Aa</text><path className="a" d="M120 90h30" /><rect className="a" x="162" y="24" width="60" height="80" rx="6" /><path className="a g" d="M174 40h36M174 52h24" /><rect className="f" x="174" y="66" width="36" height="26" rx="4" /></>,
  insight: <><path className="a" d="M30 104h196M30 104V20" /><rect className="f" x="46" y="68" width="22" height="36" rx="3" /><rect className="f" x="80" y="50" width="22" height="54" rx="3" /><rect className="f" x="114" y="62" width="22" height="42" rx="3" /><rect className="f" x="148" y="38" width="22" height="66" rx="3" /><path className="a g" d="M46 60l34-18 34 8 34-26 34-8" /><circle className="s" cx="182" cy="16" r="3.4" /></>,
};
const Mini = ({ k }) => <svg className="sx-svg" viewBox="0 0 250 124" focusable="false" aria-hidden="true">{ART[k]}</svg>;

function Card({ c, uid, i }) {
  const panel = useRef(null), spot = useRef(null), [open, setOpen] = useState(false);
  useGlassSpot(panel, spot);
  const b = `${uid}b${c.no}`, h = `${uid}h${c.no}`, p = `${uid}p${c.no}`;
  return (
    <article ref={panel} className={`as-card sx-card sx-c${i}${open ? ' is-open' : ''} ft-panel lg-rim`}>
      <i className="lg-spot" ref={spot} aria-hidden="true" />
      <div className="as-top" aria-hidden="true"><span className="as-no">{c.no}</span></div>
      <div className="sx-art" aria-hidden="true"><Mini k={c.art} /></div>
      <h3 className="as-h3" id={h}>{c.title}</h3>
      {c.lines.map((t) => <p key={t} className="as-t">{t}</p>)}
      <p className="sx-count">{c.deliverables.length} deliverables</p>
      <p className="as-ideal"><span>Ideal for</span> {c.ideal}</p>
      {c.art === 'amplify' && <p className="sx-cap">Looking for dedicated ad management? See our <Link to="/services/meta-ads">Meta Advertising service</Link>.</p>}
      <button type="button" className="as-btn" id={b} aria-expanded={open} aria-controls={p} onClick={() => setOpen(!open)}>
        <span>{open ? 'Hide' : 'Explore'} Deliverables</span><i className="as-pm" aria-hidden="true" />
      </button>
      <div className="as-panel" id={p} role="region" aria-labelledby={`${h} ${b}`}>
        <div className="as-pin"><p className="as-lead">{c.lead}</p><ul className="as-list">{c.deliverables.map((d) => <li key={d}>{d}</li>)}</ul></div>
      </div>
    </article>
  );
}

function Factory({ data }) {
  const reduced = useReducedMotion(), root = useRef(null), uid = useId(), total = data.items.reduce((n, c) => n + c.deliverables.length, 0);
  useReveal(root, { delay: REVEAL.lead, reduced, steps: [{ sel: '.sp-head > *', at: 0 }, { sel: '.sx-intro > *', at: 0.15 }, { sel: '.sx-card', v: 'depth', at: 0.3, dur: 0.8 }] });
  useHashScroll(root, data.id);
  return (
    <ServiceSection className="sp as sx sx-fac" ref={root} id={data.id} aria-labelledby="sx-f-h">
      <header className="sp-head">
        <p className="sv-eyebrow">{data.eyebrow}</p>
        <h2 id="sx-f-h"><Sentences text={data.heading} /></h2>
        <p className="sp-lead as-kicker">{data.intro.title}</p>
        <p className="sx-tally"><strong>{data.items.length}</strong> disciplines · <strong>{total}</strong> deliverables</p>
      </header>
      <div className="sx-intro">{data.intro.paragraphs.map((t) => <p key={t} className="as-intro">{t}</p>)}</div>
      <h3 className="sx-h3">{data.solutions.title}</h3>
      <p className="as-intro sx-solt">{data.solutions.text}</p>
      <div className="as-grid sx-bento">{data.items.map((c, i) => <Card key={c.no} c={c} uid={uid} i={i} />)}</div>
    </ServiceSection>
  );
}

/* ---- section 3 ---- */
const TILE = [
  <><circle className="a" cx="80" cy="35" r="24" /><path className="a g" d="M80 20v30M65 35h30" /></>,
  <><path className="a" d="M30 58V28h26v30M56 58V16h30v42M86 58V30h24v28M20 58h120" /><path className="a g" d="M64 26h14M64 36h14M64 46h14" /></>,
  <><path className="a g" d="M56 22h48l18 16-42 26-42-26z" /><path className="a" d="M38 38h84M80 64L64 22M80 64l16-42" /></>,
  <><ellipse className="a" cx="80" cy="35" rx="40" ry="22" /><ellipse className="a g" cx="80" cy="35" rx="22" ry="22" /><path className="a" d="M120 35h20" /></>,
  <><circle className="a" cx="80" cy="35" r="26" /><circle className="a g" cx="80" cy="35" r="15" /><path className="a" d="M34 18v34M126 18v34" /></>,
  <><path className="a g" d="M80 22a6 6 0 1 1 6 6l-6 4" /><path className="a" d="M80 32L38 54h84z" /></>,
  <><path className="a g" d="M80 54V22M80 22C68 14 48 14 34 20v34c14-6 34-6 46 0 12-6 32-6 46 0V20c-14-6-34-6-46 2z" /></>,
  <><circle className="a g" cx="50" cy="35" r="7" /><circle className="a" cx="110" cy="20" r="7" /><circle className="a" cx="110" cy="50" r="7" /><path className="a" d="M57 35l46-13M57 35l46 13" /></>,
  <><path className="a g" d="M80 12l14 30H66z" /><path className="a" d="M70 50l-6 12M80 50v14M90 50l6 12" /></>,
];

function Growth({ data }) {
  const reduced = useReducedMotion(), root = useRef(null), cmp = data.compare, ind = data.industries;
  useReveal(root, {
    delay: REVEAL.lead, reduced,
    steps: [{ sel: '.sp-head > *', at: 0 }, { sel: '.sx-node', at: 0.3 }, { sel: '.sx-hubcore', v: 'fade', at: 0.2 }, { sel: '.sx-cmp > *', v: 'depth', at: 0.2 }, { sel: '.sx-tile', v: 'depth', at: 0.2 }],
    hide: (q) => gsap.set(q('.sx-spoke'), { scaleX: 0 }),
    play: (tl, q) => tl.to(q('.sx-spoke'), { scaleX: 1, duration: 0.9, stagger: 0.1, ease: 'power2.inOut' }, 0.3),
  });
  useHashScroll(root, data.id);
  return (
    <ServiceSection className="sp sx sx-gro" ref={root} id={data.id} aria-labelledby="sx-g-h">
      <header className="sp-head">
        <p className="sv-eyebrow">{data.eyebrow}</p>
        <h2 id="sx-g-h"><Sentences text={data.heading} /></h2>
        <p className="sp-lead">{data.text}</p>
      </header>
      <div className="sx-hub">
        <div className="sx-hubcol" aria-hidden="true">
          <svg className="sx-spokes" viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false">
            {data.benefits.map((b, i) => { const y = ((i + 0.5) / 7) * 100; return <path key={b.no} className="sx-spoke" d={`M38 50C70 50 62 ${y} 100 ${y}`} />; })}
          </svg>
          <div className="sx-hubcore"><strong>{data.nucleus}</strong><span>{data.nucleusNote}</span></div>
        </div>
        <ol className="sx-nodes">
          {data.benefits.map((b) => (
            <li key={b.no} className="sx-node"><span className="sx-dot" aria-hidden="true" /><span className="sx-no" aria-hidden="true">{b.no}</span><div><h3 className="sx-h4">{b.title}</h3><p>{b.text}</p></div></li>
          ))}
        </ol>
      </div>

      <div className="sx-sub">
        <h3 className="sx-h3">{cmp.title}</h3>
        <p className="as-intro">{cmp.text}</p>
        <div className="sx-cmp">
          {[cmp.organic, cmp.paid].map((p, k) => (
            <section key={p.title} className={`sx-panel ft-panel lg-rim${k ? ' sx-paid' : ''}`} aria-labelledby={`sx-cp${k}`}>
              <h4 className="sx-h4" id={`sx-cp${k}`}>{p.title}</h4>
              <ul className="as-list">{p.points.map((t) => <li key={t}>{t}</li>)}</ul>
            </section>
          ))}
          <svg className="sx-bridge" viewBox="0 0 80 60" aria-hidden="true" focusable="false"><circle className="a" cx="30" cy="30" r="20" /><circle className="a g" cx="50" cy="30" r="20" /><path className="a" d="M0 30h10M70 30h10" /></svg>
          <div className="sx-appr">
            <h4 className="sx-h4">{cmp.approach.title}</h4>
            {cmp.approach.paragraphs.map((t) => <p key={t} className="as-intro">{t}</p>)}
            <p className="sx-cap"><Link to="/services/meta-ads">{cmp.metaLink}</Link></p>
          </div>
        </div>
      </div>

      <div className="sx-sub">
        <h3 className="sx-h3">{ind.title}</h3>
        <p className="as-intro">{ind.text}</p>
        <ul className="sx-tiles">
          {ind.items.map((it, i) => (
            <li key={it.title} className={`sx-tile sx-t${i}`}>
              <svg className="sx-tart" viewBox="0 0 160 70" aria-hidden="true" focusable="false">{TILE[i]}</svg>
              <h4 className="sx-h4">{it.title}</h4><p>{it.text}</p>
            </li>
          ))}
        </ul>
        <p className="sx-cap sx-note">{ind.note}</p>
      </div>
    </ServiceSection>
  );
}

/* ---- section 4 ---- */
const STEP = [
  <><circle cx="11" cy="11" r="6" /><path d="M16 16l5 5" /></>, <><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4h6v3H9zM8 12h8M8 16h5" /></>,
  <><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M9 3v4M15 3v4" /></>, <><rect x="3" y="7" width="18" height="13" rx="2" /><circle cx="12" cy="13.5" r="3.5" /><path d="M8 7l1.5-3h5L16 7" /></>,
  <><path d="M21 3L3 11l7 3 3 7z" /><path d="M10 14l11-11" /></>, <path d="M4 5h16v11H9l-5 4z" />, <><path d="M4 20V4M4 20h16" /><path d="M8 15l4-4 3 3 5-6" /></>,
];

function Campaign({ data }) {
  const reduced = useReducedMotion(), root = useRef(null), w = data.why;
  useReveal(root, {
    delay: REVEAL.lead, reduced,
    steps: [{ sel: '.sp-head > *', at: 0 }, { sel: '.sx-step', at: 0.3 }],
    hide: (q) => gsap.set(q('.sx-rail'), { scaleY: 0, transformOrigin: 'top' }),
    play: (tl, q) => tl.to(q('.sx-rail'), { scaleY: 1, duration: 1.6, ease: 'power2.inOut' }, 0.3),
  });
  useHashScroll(root, data.id);
  return (
    <>
      <ServiceSection className="sp sx sx-cam" ref={root} id={data.id} aria-labelledby="sx-c-h">
        <header className="sp-head">
          <p className="sv-eyebrow">{data.eyebrow}</p>
          <h2 id="sx-c-h"><Sentences text={data.heading} /></h2>
          <p className="sp-lead">{data.text}</p>
        </header>
        <ol className="sx-steps">
          <span className="sx-rail" aria-hidden="true" />
          {data.stages.map((s, i) => (
            <li key={s.no} className="sx-step">
              <span className="sx-sico" aria-hidden="true"><Icon d={STEP[i]} /></span>
              <span className="sx-sno" aria-hidden="true">{s.no}</span>
              <h3 className="sx-h4">{s.title}</h3><p>{s.text}</p>
            </li>
          ))}
        </ol>
      </ServiceSection>
      <Why w={w} />
    </>
  );
}

function Why({ w }) {
  const reduced = useReducedMotion(), root = useRef(null);
  useReveal(root, { delay: REVEAL.lead, reduced, steps: [{ sel: '.sx-whyhead > *', at: 0 }, { sel: '.sx-adv', v: 'depth', at: 0.25 }] });
  return (
    <ServiceSection className="sp sx sx-why" ref={root} aria-labelledby="sx-w-h">
      <div className="sx-whyhead">
        <h2 id="sx-w-h"><Sentences text={w.title} /></h2>
        {w.paragraphs.map((t) => <p key={t} className="sp-lead">{t}</p>)}
      </div>
      <ul className="sx-advs">
        {w.items.map((it, i) => <li key={it.title} className="sx-adv ft-panel lg-rim"><span className="sx-ano" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span><h3 className="sx-h4">{it.title}</h3><p>{it.text}</p></li>)}
      </ul>
    </ServiceSection>
  );
}

/* ---- section 6 ---- */
const BLADES = Array.from({ length: 6 }, (_, i) => i * 60);
function Activation({ data }) {
  const reduced = useReducedMotion(), root = useRef(null), l = data.local, phone = site.phones[0];
  useReveal(root, {
    delay: REVEAL.lead, reduced, steps: [{ sel: '.ca-copy > *', at: 0.1 }, { sel: '.ca-art', v: 'fade', at: 0.2 }, { sel: '.ca-local > *', at: 0.5 }],
    hide: (q) => gsap.set(q('.sx-blade'), { strokeDashoffset: 1 }),
    play: (tl, q) => tl.to(q('.sx-blade'), { strokeDashoffset: 0, duration: 0.9, stagger: 0.08, ease: 'power2.inOut' }, 0.2),
  });
  useHashScroll(root, data.id);
  return (
    <ServiceSection className="sp ca sx sx-act" ref={root} id={data.id} aria-labelledby="sx-a-h">
      <div className="ca-main">
        <div className="ca-copy">
          <p className="sv-eyebrow">{data.eyebrow}</p>
          <h2 id="sx-a-h"><Sentences text={data.title} /></h2>
          {data.paragraphs.map((t) => <p key={t} className="sp-lead">{t}</p>)}
          <p className="ca-sign">{data.signoff}</p>
          {/* same destinations as the other service pages: the homepage Contact section, and the footer's Get in Touch panel */}
          <p className="cx-btns">
            <Link className="btn pri ca-btn" to="/#contact">{data.ctas.primary}</Link>
            <a className="btn ghost ca-btn" href="#ft-touch">{data.ctas.secondary}</a>
          </p>
          <ul className="sx-contact">
            <li><a href={`mailto:${site.email}`}>{site.email}</a></li>
            <li><a href={phone.href}>{phone.label}</a></li>
            <li><a href={site.instagram} target="_blank" rel="noopener noreferrer" aria-label="@hellopixelmedia on Instagram (opens in a new tab)">@hellopixelmedia on Instagram</a></li>
          </ul>
        </div>
        <div className="ca-art sx-aperture" aria-hidden="true">
          <svg viewBox="-100 -100 200 200" focusable="false">
            <circle className="sx-ring" r="92" /><circle className="sx-ring" r="56" opacity=".5" />
            {BLADES.map((a) => <path key={a} className="sx-blade" pathLength="1" d="M0 -56L48.5 -28L48.5 28" transform={`rotate(${a})`} />)}
            <circle className="sx-eye" r="14" />
          </svg>
        </div>
      </div>
      <div className="ca-local">
        <h3 className="ca-h3">{l.title}</h3>
        {l.paragraphs.map((t) => <p key={t} className="as-intro">{t}</p>)}
        <p className="ca-lead">{l.listLead}</p>
        <ul className="ca-list">{l.list.map((t) => <li key={t}>{t}</li>)}</ul>
        <p className="as-intro">{l.closing}</p>
        <p className="sx-rel">Related services: <Link to="/services/meta-ads">Meta Advertising</Link> · <Link to="/services/google-ads">Google Ads</Link> · <Link to="/services/seo">SEO</Link> · <Link to="/services/web-development">Web Development</Link></p>
      </div>
    </ServiceSection>
  );
}

export default function SocialSections({ sections }) {
  return (
    <>
      <Factory data={sections.factory} />
      <Growth data={sections.growth} />
      <Campaign data={sections.campaign} />
      <FaqAccordion data={sections.faq} />
      <Activation data={sections.activation} />
    </>
  );
}
