import { useRef } from 'react';
import { Link } from 'react-router';
import ServiceSection, { Sentences } from './ServiceSection.jsx';
import FaqAccordion from './FaqAccordion.jsx';
import Ecosystem from './EcoGallery.jsx';
import { Defs, Platform, Prism, Ring, Pin, iso } from './gbp-art.jsx';
import { useReducedMotion } from '../../lib/useReducedMotion.js';
import { REVEAL, useReveal } from '../../lib/reveal.js';
import { useHashScroll } from '../../lib/useHashScroll.js';
import { site } from '../../data/site.js';
import { GBP_CONTENT as C } from '../../data/gbp-content.js';
import './support.css';
import './solutions.css';
import './activation.css';
import './mobile-sections.css';
import './gbp.css';

// Google Business Profile sections 2-5 in one lazy chunk (the hero is GbpHero). Section 2 reuses the Mobile ecosystem gallery with its own art;
// the card, disclosure, FAQ and CTA layouts are the shared ones. Copy: gbp-content.js. Motion: the shared one-shot entrance only.
/* ---------------- 2: service compositions (viewBox 250 x 130; classes .a .f .g .g2 .s are the shared line styles) ---------------- */
const ART = {
  foundation: <><path className="f" d="M18 112h96l-10-12H28z" /><path className="f g2" d="M28 100h76V58H28z" /><path className="a" d="M38 70h18M38 80h18M72 70h20M72 80h20" /><path className="f" d="M58 100V88h14v12" /><path className="a g" d="M66 58V30" /><circle className="s" cx="66" cy="24" r="6" /><rect className="f" x="128" y="22" width="62" height="64" rx="8" /><path className="a" d="M138 38h30M138 50h42M138 62h34" /><path className="a g" d="M138 74l5 5 9-10" /><circle className="f" cx="212" cy="40" r="11" /><path className="a g" d="M221 40h18M231 40v7M237 40v5" /><rect className="f g2" x="146" y="98" width="56" height="22" rx="4" /><path className="a" d="M146 100l28 12 28-12" /><path className="a g" d="M112 70h14M190 56h10" strokeDasharray="3 4" /><path className="a" d="M210 98a10 10 0 1 1 8 12" strokeDasharray="2 4" /></>,
  profile: <><rect className="f" x="60" y="10" width="130" height="110" rx="10" /><rect className="f g2" x="68" y="18" width="114" height="34" rx="6" /><path className="a g" d="M72 66h60M72 78h90M72 90h44" /><rect className="f" x="72" y="100" width="30" height="12" rx="6" /><rect className="f" x="108" y="100" width="30" height="12" rx="6" /><rect className="f" x="144" y="100" width="30" height="12" rx="6" /></>,
  network: <><circle className="a" cx="125" cy="65" r="22" /><circle className="a" cx="125" cy="65" r="44" strokeDasharray="3 5" /><circle className="s" cx="125" cy="65" r="6" /><path className="a g" d="M103 65H40M147 65h63M125 43V12M125 87v32" /><circle className="f g2" cx="34" cy="65" r="8" /><circle className="f" cx="216" cy="65" r="8" /><circle className="f" cx="125" cy="8" r="6" /><circle className="f" cx="125" cy="122" r="6" /></>,
  trust: <><path className="f g2" d="M125 12l50 18v34c0 30-20 48-50 58-30-10-50-28-50-58V30z" /><path className="a g" d="M104 66l15 15 28-30" /><rect className="f" x="14" y="38" width="46" height="30" rx="8" /><path className="a" d="M24 50h26M24 58h16" /><rect className="f" x="190" y="68" width="46" height="30" rx="8" /><path className="a" d="M200 80h26M200 88h16" /></>,
  showcase: <><rect className="f" x="22" y="22" width="86" height="60" rx="6" /><path className="a g" d="M30 70l22-24 18 16 14-12 16 20" /><circle className="s" cx="88" cy="38" r="4" /><rect className="f g2" x="118" y="22" width="48" height="60" rx="6" /><rect className="f" x="176" y="22" width="52" height="28" rx="6" /><rect className="f" x="176" y="56" width="52" height="26" rx="6" /><path className="a" d="M22 98h206M22 110h120" /></>,
  studio: <><rect className="f" x="26" y="16" width="100" height="100" rx="8" /><path className="a" d="M26 40h100M52 16v-6M100 16v-6" /><path className="a g" d="M40 58h44M40 72h60M40 86h32" /><rect className="f g2" x="144" y="30" width="80" height="54" rx="8" /><path className="a" d="M156 46h40M156 58h56M156 70h30" /><path className="a g" d="M190 96l14 14 20-26" /></>,
  multi: <><path className="a g" d="M125 40V90M125 90L50 100M125 90l75 10M125 40L50 28M125 40l75-12" /><circle className="f g2" cx="125" cy="64" r="12" /><circle className="s" cx="125" cy="64" r="4" /><rect className="f" x="30" y="18" width="40" height="20" rx="4" /><rect className="f" x="180" y="18" width="40" height="20" rx="4" /><rect className="f" x="30" y="94" width="40" height="20" rx="4" /><rect className="f" x="180" y="94" width="40" height="20" rx="4" /></>,
  insight: <><rect className="f" x="20" y="12" width="210" height="106" rx="10" /><path className="a" d="M36 100h178M36 76h178M36 52h178" opacity=".4" /><path className="a g" d="M36 92l32-14 30 8 36-30 32 10 44-34" /><circle className="s" cx="210" cy="30" r="4" /><rect className="f g2" x="36" y="22" width="42" height="14" rx="4" /></>,
};

/* ---------------- 3: the lab ---------------- */
const IND = [
  <><path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" /></>, <><path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M17 3c-2 2-2 6 0 8v10" /></>, <><path d="M6 4l12 16M18 4L6 20" /><circle cx="6" cy="6" r="2" /><circle cx="18" cy="6" r="2" /></>, <><path d="M5 8h14l-1.5 11h-11z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></>,
  <><path d="M4 20V9l8-5 8 5v11M9 20v-6h6v6" /></>, <><path d="M3 20h18M5 20V8l7-4 7 4v12M9 12h2M13 12h2M9 16h2M13 16h2" /></>, <><path d="M3 9l9-5 9 5-9 5z" /><path d="M7 11.5V16c3 2 7 2 10 0v-4.5" /></>, <><rect x="4" y="8" width="16" height="11" rx="2" /><path d="M9 8V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M4 13h16" /></>,
  <><path d="M14 4l6 6-9 9H5v-6z" /><path d="M12 6l6 6" /></>,
];
const Ico = ({ children }) => <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">{children}</svg>;

// the three pillars as a static architectural triangle: smoked-glass nodes, champagne connectors (no weightings are implied)
const SUB = ['what you offer', 'searcher to business', 'how well known'];
function Triangle() {
  const n = [[230, 70], [74, 310], [386, 310]], t = C.lab.pillars.items;
  return (
    <svg className="gb-tri" viewBox="0 0 460 400" focusable="false" aria-hidden="true">
      <defs><radialGradient id="gb-node-g" cx=".35" cy=".3" r=".9"><stop offset="0" stopColor="#3a2b5c" /><stop offset="1" stopColor="#15101f" /></radialGradient></defs>
      <path className="gb-tri-line" d="M230 70L74 310H386z" />
      <path className="gb-tri-line gb-tri-in" d="M230 70V212M74 310L230 212M386 310L230 212" />
      <circle className="gb-tri-core" cx="230" cy="212" r="52" /><circle className="gb-tri-core2" cx="230" cy="212" r="62" />
      <text className="gb-tri-ct" x="230" y="208" textAnchor="middle">Local</text><text className="gb-tri-ct" x="230" y="226" textAnchor="middle">visibility</text>
      {n.map(([x, y], i) => <g key={i}><circle className="gb-tri-node" cx={x} cy={y} r="62" /><text className="gb-tri-nt" x={x} y={y - 2} textAnchor="middle">{t[i].k}</text><text className="gb-tri-ns" x={x} y={y + 18} textAnchor="middle">{SUB[i]}</text></g>)}
    </svg>
  );
}

function Lab({ d }) {
  const reduced = useReducedMotion(), root = useRef(null);
  useReveal(root, { delay: REVEAL.lead, reduced, steps: [{ sel: '.sp-head > *', at: 0 }, { sel: '.mb-sub', v: 'depth', at: 0.2, dur: 0.8 }] });
  useHashScroll(root, d.id);
  const P = d.pillars, B = d.benefits, R = d.process, I = d.industries, W = d.why, L = d.local;
  return (
    <ServiceSection className="sp mb mb-lab" ref={root} id={d.id} aria-labelledby="gb-l-h">
      <header className="sp-head">
        <p className="sv-eyebrow">{d.eyebrow}</p>
        <h2 id="gb-l-h"><Sentences text={d.heading} /></h2>
        <p className="sp-lead">{d.intro}</p>
      </header>

      <section className="mb-sub" aria-labelledby="gb-pil-h">
        <h3 id="gb-pil-h" className="mb-h3">{P.title}</h3><p className="as-intro">{P.text}</p>
        <div className="gb-pillars">
          <Triangle />
          <ol className="gb-plist">{P.items.map((it, i) => <li key={it.k}><span className="mb-no" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span><div><h4 className="mb-h4">{it.k}</h4><p>{it.text}</p><p className="mb-cap">{it.lever}</p></div></li>)}</ol>
        </div>
        <p className="mb-qual">{P.note}</p>
      </section>

      <section className="mb-sub" aria-labelledby="gb-ben-h">
        <h3 id="gb-ben-h" className="mb-h3">{B.title}</h3><p className="as-intro">{B.text}</p>
        <ul className="mb-ben">{B.items.map((b, i) => <li key={b.title}><span className="mb-no" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span><h4 className="mb-h4">{b.title}</h4><p>{b.text}</p></li>)}</ul>
      </section>

      <section className="mb-sub" aria-labelledby="gb-pro-h">
        <h3 id="gb-pro-h" className="mb-h3">{R.title}</h3><p className="as-intro">{R.text}</p>
        <ol className="mb-steps">{R.stages.map((s) => <li key={s.no} className="mb-st"><span className="mb-sno" aria-hidden="true">{s.no}</span><h4 className="mb-h4">{s.title}</h4><p>{s.text}</p><p className="gb-kind">{s.kind}</p></li>)}</ol>
      </section>

      <section className="mb-sub" aria-labelledby="gb-ind-h">
        <h3 id="gb-ind-h" className="mb-h3">{I.title}</h3><p className="as-intro">{I.text}</p>
        <ul className="mb-ind">{I.items.map((it, i) => <li key={it.title}><span className="mb-iico" aria-hidden="true"><Ico>{IND[i]}</Ico></span><div><h4 className="mb-h4">{it.title}</h4><p>{it.text}</p></div></li>)}</ul>
      </section>

      <section className="mb-sub" aria-labelledby="gb-why-h">
        <h3 id="gb-why-h" className="mb-h3">{W.title}</h3><p className="as-intro">{W.text}</p>
        <ol className="mb-why">{W.items.map((it, i) => (
          <li key={it.title}><span className="mb-no" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
            <div><h4 className="mb-h4">{it.title}</h4><p>{it.text}</p>
              {W.links[i] && <p className="mb-cap">Related: {W.links[i].map(([t, to], k) => <span key={to}>{k ? ' · ' : ''}<Link to={to}>{t}</Link></span>)}</p>}</div>
          </li>))}</ol>
      </section>

      <section className="mb-sub mb-loc" aria-labelledby="gb-loc-h" id="google-business-profile-mumbai-bangalore">
        <p className="sv-eyebrow">{L.eyebrow}</p>
        <h3 id="gb-loc-h" className="mb-h3">{L.title}</h3>
        {L.paragraphs.map((t) => <p key={t} className="as-intro">{t}</p>)}
        <p className="mb-cap">Related services: {L.links.map(([t, to], k) => <span key={to}>{k ? ' · ' : ''}<Link to={to}>{t}</Link></span>)}.</p>
      </section>
    </ServiceSection>
  );
}

/* ---------------- 5: the discovery gateway ---------------- */
// the closing sculpture: the city's platform reduced to a stepped dais with the champagne marker above it (static)
function Sculpture() {
  const [mx, my] = iso(1.5, 1.5, 36);
  return (
    <div className="gb-closing ca-art" role="img" aria-label={C.meta.alts.gateway}>
      <svg viewBox="150 80 220 200" focusable="false" aria-hidden="true">
        <Defs />
        <g className="gb-scene">
          <Prism id="s0" x={0} y={0} w={3} d={3} h={12} tone="b" p={0} />
          <Prism id="s1" x={0.35} y={0.35} w={2.3} d={2.3} h={12} z0={12} tone="a" p={0} />
          <Ring r={1.1} cx={1.5} cy={1.5} />
          <g transform={`translate(${mx} ${my - 6})`}><Pin /></g>
        </g>
      </svg>
    </div>
  );
}

function Gateway({ d }) {
  const reduced = useReducedMotion(), root = useRef(null), phone = site.phones[0];
  useReveal(root, { delay: REVEAL.lead, reduced, steps: [{ sel: '.ca-copy > *', at: 0.1 }, { sel: '.ca-art', v: 'fade', at: 0.2 }] });
  useHashScroll(root, d.id);
  return (
    <ServiceSection className="sp ca mb mb-gate" ref={root} id={d.id} aria-labelledby="gb-g-h">
      <div className="ca-main">
        <div className="ca-copy">
          <p className="sv-eyebrow">{d.eyebrow}</p>
          <h2 id="gb-g-h"><Sentences text={d.title} /></h2>
          <p className="ca-sign">{d.signoff}</p>
          {d.paragraphs.map((t) => <p key={t} className="sp-lead">{t}</p>)}
          <p className="cx-btns">
            <Link className="btn pri ca-btn" to="/#contact">{d.ctas.primary}</Link>
            <a className="btn ghost ca-btn" href="#ft-touch">{d.ctas.secondary}</a>
          </p>
          <ul className="mb-contact"><li><a href={`mailto:${site.email}`}>{site.email}</a></li><li><a href={phone.href}>{phone.label}</a></li></ul>
        </div>
        <Sculpture />
      </div>
    </ServiceSection>
  );
}

export default function GbpSections({ gbp }) {
  return (
    <>
      <Ecosystem d={gbp.ecosystem} art={ART} />
      <Lab d={gbp.lab} />
      <FaqAccordion data={gbp.faq} />
      <Gateway d={gbp.gateway} />
    </>
  );
}
