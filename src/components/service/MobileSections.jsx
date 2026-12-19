import { useRef } from 'react';
import { Link } from 'react-router';
import ServiceSection, { Sentences } from './ServiceSection.jsx';
import FaqAccordion from './FaqAccordion.jsx';
import Ecosystem from './EcoGallery.jsx';
import { PLATES } from './aura-ui.jsx';
import { useReducedMotion } from '../../lib/useReducedMotion.js';
import { REVEAL, useReveal } from '../../lib/reveal.js';
import { useHashScroll } from '../../lib/useHashScroll.js';
import { site } from '../../data/site.js';
import { MOBILE_APP_CONTENT as C } from '../../data/mobile-app-content.js';
import './support.css';
import './solutions.css';
import './activation.css';
import './aura.css';
import './mobile-hero.css';
import './mobile-sections.css';

// Mobile App Development, sections 2-5 in one lazy chunk (the hero is MobileHero):
//   2 The Mobile Ecosystem  eight services, an asymmetric 6-column gallery with an SVG composition each and expandable deliverables (all in the markup)
//   3 The Engineering Lab   ONE section, six subsections: benefits, technology architecture, process, industries, why HPM, local positioning
//   4 The Knowledge Hub     the shared FaqAccordion (15 answers, all in the markup)
//   5 The Launch Gateway    the closing call to action with a static AURA phone
// Copy: mobile-app-content.js. Motion: the shared entrance only (plus hover and the accordions). No loops, no canvas.
const Ico = ({ children }) => <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">{children}</svg>;

/* ---------------- 2: service compositions ---------------- */
const ART = {
  ios: <><rect className="f" x="36" y="14" width="56" height="102" rx="10" /><rect className="a g" x="42" y="24" width="44" height="76" rx="5" /><path className="a" d="M54 108h20" /><rect className="f" x="112" y="38" width="112" height="76" rx="8" /><path className="a" d="M122 52h50M122 64h34" /><rect className="f g2" x="122" y="78" width="40" height="26" rx="4" /></>,
  android: <><rect className="f" x="22" y="30" width="46" height="84" rx="8" /><rect className="f" x="82" y="18" width="40" height="96" rx="8" /><path className="a g" d="M94 30h16M94 40h10" /><rect className="f" x="136" y="40" width="96" height="70" rx="8" /><path className="a" d="M184 40v70" /><circle className="s" cx="46" cy="42" r="2.6" /></>,
  cross: <><rect className="f g2" x="20" y="44" width="70" height="42" rx="8" /><path className="a" d="M34 58h30M34 70h20" /><path className="a g" d="M92 65h24M116 65l28-28M116 65l28 28" /><rect className="f" x="150" y="12" width="36" height="52" rx="7" /><rect className="f" x="196" y="66" width="36" height="52" rx="7" /></>,
  uiux: <><rect className="f" x="20" y="22" width="44" height="76" rx="6" /><rect className="f" x="82" y="22" width="44" height="76" rx="6" /><rect className="f g2" x="144" y="22" width="44" height="76" rx="6" /><path className="a g" d="M64 60h18M126 60h18" /><path className="a" d="M30 38h24M30 50h24M92 38h24M92 70h24" /><path className="a g" d="M204 96l22-30 8 8-22 30-12 4z" /></>,
  shop: <><rect className="f" x="20" y="22" width="48" height="48" rx="8" /><rect className="f" x="76" y="22" width="48" height="48" rx="8" /><rect className="f" x="20" y="78" width="48" height="36" rx="8" /><rect className="f g2" x="76" y="78" width="48" height="36" rx="8" /><path className="a g" d="M156 52h58l-6 44h-46z" /><path className="a" d="M170 52v-8a14 14 0 0 1 28 0v8" /><circle className="s" cx="186" cy="74" r="4" /></>,
  business: <><rect className="f" x="20" y="16" width="120" height="98" rx="8" /><path className="a" d="M20 38h120M52 16v22" /><rect className="f g2" x="62" y="50" width="30" height="16" rx="3" /><path className="a" d="M32 80h96M32 94h64" /><rect className="f" x="158" y="30" width="72" height="84" rx="8" /><path className="a g" d="M170 96V78M186 96V64M202 96V50M218 96V70" /></>,
  api: <><rect className="f" x="20" y="38" width="36" height="58" rx="7" /><circle className="a g" cx="116" cy="67" r="18" /><circle className="s" cx="116" cy="67" r="5" /><path className="a g" d="M56 67h42M134 67h26" /><path className="f" d="M168 30h60v18h-60zM168 58h60v18h-60zM168 86h60v18h-60z" /><path className="a" d="M160 67V39M160 67V95M160 39h8M160 67h8M160 95h8" /></>,
  evolve: <><rect className="f" x="22" y="82" width="44" height="32" rx="6" /><rect className="f" x="82" y="58" width="44" height="56" rx="6" /><rect className="f g2" x="142" y="32" width="44" height="82" rx="6" /><path className="a g" d="M30 74l36-18M90 50l36-18M150 24l30-12" /><path className="a" d="M200 40v52M200 40l-6 8M200 40l6 8" /></>,
};

/* ---------------- 3: the engineering lab ---------------- */
const IND = [
  <><path d="M5 8h14l-1.5 11h-11z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></>, <><path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" /></>, <><path d="M4 20V9l8-5 8 5v11M9 20v-6h6v6" /></>, <><path d="M3 9l9-5 9 5-9 5z" /><path d="M7 11.5V16c3 2 7 2 10 0v-4.5" /></>,
  <><path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M17 3c-2 2-2 6 0 8v10" /></>, <><path d="M12 3l2.4 5 5.6.8-4 4 1 5.6-5-2.7-5 2.7 1-5.6-4-4 5.6-.8z" /></>, <><rect x="4" y="8" width="16" height="11" rx="2" /><path d="M9 8V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M4 13h16" /></>, <><path d="M12 3c4 3 5 8 3 13h-6c-2-5-1-10 3-13z" /><path d="M9 16l-2 4M15 16l2 4M12 11v.01" /></>,
];
const STEP = [
  <><circle cx="11" cy="11" r="6" /><path d="M16 16l5 5" /></>, <><path d="M4 5h16M4 12h10M4 19h6" /></>, <><rect x="7" y="3" width="10" height="18" rx="2" /><path d="M10 18h4" /></>, <><path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13 6l-2 12" /></>,
  <><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="6" r="2.5" /><circle cx="18" cy="18" r="2.5" /><path d="M8.5 11l7-4M8.5 13l7 4" /></>, <><path d="M5 12l4 4 10-10" /><rect x="3" y="3" width="18" height="18" rx="3" /></>, <><path d="M21 3L3 11l7 3 3 7z" /><path d="M10 14l11-11" /></>, <><path d="M4 20V4M4 20h16M8 15l4-4 3 3 5-6" /></>,
];

function Lab({ d }) {
  const reduced = useReducedMotion(), root = useRef(null);
  useReveal(root, {
    delay: REVEAL.lead, reduced,
    steps: [{ sel: '.sp-head > *', at: 0 }, { sel: '.mb-sub', v: 'depth', at: 0.2, dur: 0.8 }],
  });
  useHashScroll(root, d.id);
  const B = d.benefits, T = d.tech, P = d.process, I = d.industries, W = d.why, L = d.local;
  const grp = (i) => T.groups[i];
  const Panel = ({ g }) => <div className="mb-tp ft-panel lg-rim"><h4>{g.label}</h4><ul>{g.items.map((t) => <li key={t}>{t}</li>)}</ul></div>;
  return (
    <ServiceSection className="sp mb mb-lab" ref={root} id={d.id} aria-labelledby="mb-l-h">
      <header className="sp-head">
        <p className="sv-eyebrow">{d.eyebrow}</p>
        <h2 id="mb-l-h"><Sentences text={d.heading} /></h2>
        <p className="sp-lead">{d.intro}</p>
      </header>

      <section className="mb-sub" aria-labelledby="mb-ben-h">
        <h3 id="mb-ben-h" className="mb-h3">{B.title}</h3><p className="as-intro">{B.text}</p>
        <ul className="mb-ben">{B.items.map((b, i) => <li key={b.title}><span className="mb-no" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span><h4 className="mb-h4">{b.title}</h4><p>{b.text}</p></li>)}</ul>
      </section>

      <section className="mb-sub" aria-labelledby="mb-tech-h">
        <h3 id="mb-tech-h" className="mb-h3">{T.title}</h3><p className="as-intro">{T.text}</p>
        <div className="mb-arch">
          <div className="mb-col mb-col--l"><p className="mb-cl">Build the app</p><Panel g={grp(0)} /><Panel g={grp(1)} /><Panel g={grp(2)} /></div>
          <div className="mb-hub" aria-hidden="true">
            <svg viewBox="0 0 120 200" preserveAspectRatio="none" focusable="false"><path d="M0 34C46 34 46 100 70 100M0 100H70M0 166C46 166 46 100 70 100M120 34C74 34 74 100 50 100M120 100H50M120 166C74 166 74 100 50 100" /></svg>
            <div className="mb-core"><svg viewBox="0 0 40 64"><rect x="6" y="2" width="28" height="60" rx="7" /><path d="M16 8h8" /></svg><span>Your app</span></div>
          </div>
          <div className="mb-col mb-col--r"><p className="mb-cl">Power the app</p><Panel g={grp(3)} /><Panel g={grp(4)} /><Panel g={grp(5)} /></div>
          <div className="mb-row"><Panel g={grp(6)} /><Panel g={grp(7)} /></div>
        </div>
        <dl className="mb-choose">{T.choose.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </section>

      <section className="mb-sub" aria-labelledby="mb-pro-h">
        <h3 id="mb-pro-h" className="mb-h3">{P.title}</h3><p className="as-intro">{P.text}</p>
        <ol className="mb-steps">
          {P.stages.map((s, i) => (
            <li key={s.no} className="mb-st">
              <span className="mb-sico" aria-hidden="true"><Ico>{STEP[i]}</Ico></span><span className="mb-sno" aria-hidden="true">{s.no}</span>
              <h4 className="mb-h4">{s.title}</h4><p>{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mb-sub" aria-labelledby="mb-ind-h">
        <h3 id="mb-ind-h" className="mb-h3">{I.title}</h3><p className="as-intro">{I.text}</p>
        <ul className="mb-ind">{I.items.map((it, i) => <li key={it.title}><span className="mb-iico" aria-hidden="true"><Ico>{IND[i]}</Ico></span><div><h4 className="mb-h4">{it.title}</h4><p>{it.text}</p></div></li>)}</ul>
      </section>

      <section className="mb-sub" aria-labelledby="mb-why-h">
        <h3 id="mb-why-h" className="mb-h3">{W.title}</h3><p className="as-intro">{W.text}</p>
        <ol className="mb-why">
          {W.items.map((it, i) => (
            <li key={it.title}><span className="mb-no" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <div><h4 className="mb-h4">{it.title}</h4><p>{it.text}</p>
                {W.links[i] && <p className="mb-cap">Related: {W.links[i].map(([t, to], k) => <span key={to}>{k ? ' · ' : ''}<Link to={to}>{t}</Link></span>)}</p>}</div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mb-sub mb-loc" aria-labelledby="mb-loc-h" id="app-development-mumbai-bangalore">
        <p className="sv-eyebrow">{L.eyebrow}</p>
        <h3 id="mb-loc-h" className="mb-h3">{L.title}</h3>
        {L.paragraphs.map((t) => <p key={t} className="as-intro">{t}</p>)}
        <p className="mb-cap">An app works best alongside the rest of your digital presence. See our <Link to="/services/web-development">website design and development</Link>, <Link to="/services/seo">SEO</Link>, <Link to="/services/google-ads">Google Ads</Link>, <Link to="/services/meta-ads">Meta Ads</Link> and <Link to="/services/social-media-marketing">social media marketing</Link> services.</p>
      </section>
    </ServiceSection>
  );
}

/* ---------------- 5: the launch gateway ---------------- */
function Gateway({ d }) {
  const reduced = useReducedMotion(), root = useRef(null), phone = site.phones[0], L = C.hero.layers;
  useReveal(root, { delay: REVEAL.lead, reduced, steps: [{ sel: '.ca-copy > *', at: 0.1 }, { sel: '.ca-art', v: 'fade', at: 0.2 }] });
  useHashScroll(root, d.id);
  return (
    <ServiceSection className="sp ca mb mb-gate" ref={root} id={d.id} aria-labelledby="mb-g-h">
      <div className="ca-main">
        <div className="ca-copy">
          <p className="sv-eyebrow">{d.eyebrow}</p>
          <h2 id="mb-g-h"><Sentences text={d.title} /></h2>
          <p className="ca-sign">{d.signoff}</p>
          {d.paragraphs.map((t) => <p key={t} className="sp-lead">{t}</p>)}
          <p className="cx-btns">
            <Link className="btn pri ca-btn" to="/#contact">{d.ctas.primary}</Link>
            <a className="btn ghost ca-btn" href="#ft-touch">{d.ctas.secondary}</a>
          </p>
          <ul className="mb-contact">
            <li><a href={`mailto:${site.email}`}>{site.email}</a></li>
            <li><a href={phone.href}>{phone.label}</a></li>
          </ul>
        </div>
        {/* the opening phone, finished: the same AURA design, slightly fanned, static */}
        <div className="ca-art mb-gphone" role="img" aria-label={C.meta.alts.gateway}>
          <div className="ap-stage ap-stage--static" aria-hidden="true">
            <div className="ap-scene" style={{ '--ex': 0.3, '--rx': 8, '--ry': -30 }}>
              <div className="ap-phone">
                <div className="ap-body"><i className="ap-edge e1" /><i className="ap-edge e2" /><i className="ap-edge e3" /><i className="ap-btn" /><i className="ap-isl" /></div>
                {PLATES.map(({ k, C: Plate }, i) => <div key={k} className={`ap-plate ap-p-${k}`} style={{ '--i': i }}><Plate /><span className="ap-tag"><b>{L[i].no}</b>{L[i].name}</span></div>)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </ServiceSection>
  );
}

export default function MobileSections({ app }) {
  return (
    <>
      <Ecosystem d={app.ecosystem} art={ART} />
      <Lab d={app.lab} />
      <FaqAccordion data={app.faq} />
      <Gateway d={app.gateway} />
    </>
  );
}
