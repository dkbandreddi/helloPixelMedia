import { useId, useRef, useState } from 'react';
import { Link } from 'react-router';
import ServiceSection, { Sentences } from './ServiceSection.jsx';
import FaqAccordion from './FaqAccordion.jsx';
import { useReducedMotion } from '../../lib/useReducedMotion.js';
import { REVEAL, useReveal } from '../../lib/reveal.js';
import { useHashScroll } from '../../lib/useHashScroll.js';
import useGlassSpot from '../useGlassSpot.js';
import { CARD_ART, ICON, INDUSTRY_ICONS, PERF_ICONS, InfinitePixel } from './web-art.jsx';
import './support.css';
import './solutions.css';
import './activation.css';
import './web.css';

// Website Design & Development, sections 2 to 5 in one lazy chunk (the hero is part of the route itself):
//   2 Digital Experience Gallery  seven service cards (the Google Ads card pattern: .as-card glass + disclosure, static SVG miniature) + creative approach + industries
//   3 Engineering Blueprint       technology groups, the four-phase journey, performance philosophy, agency differences
//   4 Knowledge Hub               the shared FaqAccordion
//   5 Creation Gateway            the closing call to action, same destinations as the other service pages
// Reuses ServiceSection (glass panel + entrance), useReveal (one trigger), useGlassSpot, the shared disclosure styles (solutions.css) and the FAQ.
// Everything is static markup (deliverables and answers are in the document from first paint, so they are in the prerendered HTML); nothing here loops or listens.
const Icon = ({ k }) => <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">{ICON[k]}</svg>;

function Card({ c, uid, wide }) {
  const panel = useRef(null), spot = useRef(null), [open, setOpen] = useState(false);
  useGlassSpot(panel, spot);
  const Art = CARD_ART[c.art], b = `${uid}b${c.no}`, h = `${uid}h${c.no}`, p = `${uid}p${c.no}`;
  const [first, ...rest] = c.lines, kicker = c.lines.length > 1;
  return (
    <article ref={panel} className={`as-card wx-card ft-panel lg-rim${open ? ' is-open' : ''}${wide ? ' wx-wide' : ''}`}>
      <i className="lg-spot" ref={spot} aria-hidden="true" />
      <div className="as-top" aria-hidden="true"><span className="as-no">{c.no}</span></div>
      <div className="as-scwrap wx-art" aria-hidden="true"><Art /></div>
      <h3 className="as-h3" id={h}>{c.title}</h3>
      {kicker && <p className="wx-kick">{first}</p>}
      {(kicker ? rest : c.lines).map((t) => <p key={t} className="as-t">{t}</p>)}
      <p className="as-ideal"><span>Ideal for</span> {c.ideal}</p>
      {c.art === 'redesign' && <p className="wx-cap">Illustrative concept, not a client project.</p>}
      {c.art === 'landing' && <p className="wx-cap">Running paid campaigns? See our <Link to="/services/google-ads">Google Ads service</Link>.</p>}
      <button type="button" className="as-btn" id={b} aria-expanded={open} aria-controls={p} onClick={() => setOpen(!open)}>
        <span>{open ? 'Hide' : 'Explore'} Deliverables</span><i className="as-pm" aria-hidden="true" />
      </button>
      <div className="as-panel" id={p} role="region" aria-labelledby={`${h} ${b}`}>
        <div className="as-pin">
          <p className="as-lead">{c.lead}</p>
          <ul className="as-list">{c.deliverables.map((d) => <li key={d}>{d}</li>)}</ul>
        </div>
      </div>
    </article>
  );
}

function Gallery({ data, extra }) {
  const reduced = useReducedMotion(), root = useRef(null), uid = useId();
  useReveal(root, { delay: REVEAL.lead, reduced, steps: [{ sel: '.sp-head > *', at: 0 }, { sel: '.as-card', v: 'depth', at: 0.2, dur: 0.8 }, { sel: '.wx-sub', at: 0.4 }] });
  useHashScroll(root, data.id);
  const { philosophy: ph, approach: ap, industries: ind } = data;
  return (
    <ServiceSection className="sp as wx" ref={root} id={data.id} aria-labelledby="wx-g-h">
      <header className="sp-head">
        <p className="sv-eyebrow">{data.eyebrow}</p>
        <h2 id="wx-g-h"><Sentences text={data.heading} /></h2>
        <p className="sp-lead as-kicker">{data.intro.title}</p>
        <p className="sp-lead">{data.intro.text}</p>
      </header>
      <div className="wx-phil">
        <h3 className="wx-h3">{ph.title}</h3>
        {ph.paragraphs.map((t) => <p key={t} className="as-intro">{t}</p>)}
        {extra.map((t) => <p key={t} className="as-intro">{t}</p>)}
      </div>
      <div className="as-grid wx-grid">{data.items.map((c, i) => <Card key={c.no} c={c} uid={uid} wide={i === 2} />)}</div>
      <p className="wx-note">{data.illustrativeNote}</p>
      <div className="wx-sub wx-appr">
        <h3 className="wx-h3">{ap.title}</h3>
        <p className="as-intro">{ap.text}</p>
        <ul className="wx-six">{ap.items.map((it) => <li key={it.title}><h4 className="wx-h4">{it.title}</h4><p>{it.text}</p></li>)}</ul>
      </div>
      <div className="wx-sub wx-ind">
        <h3 className="wx-h3">{ind.title}</h3>
        <p className="as-intro">{ind.text}</p>
        <ul className="wx-seven">{ind.items.map((it, i) => <li key={it.title}><span className="wx-ico"><Icon k={INDUSTRY_ICONS[i]} /></span><h4 className="wx-h4">{it.title}</h4><p>{it.text}</p></li>)}</ul>
      </div>
    </ServiceSection>
  );
}

function Blueprint({ data }) {
  const reduced = useReducedMotion(), root = useRef(null);
  useReveal(root, { delay: REVEAL.lead, reduced, steps: [{ sel: '.sp-head > *', at: 0 }, { sel: '.wx-blk', v: 'depth', at: 0.2, dur: 0.8 }] });
  useHashScroll(root, data.id);
  const { tech, process: pr, performance: pf, vitals, why } = data;
  return (
    <ServiceSection className="sp wx wx-bp" ref={root} id={data.id} aria-labelledby="wx-b-h">
      <header className="sp-head">
        <p className="sv-eyebrow">{data.eyebrow}</p>
        <h2 id="wx-b-h"><Sentences text={data.heading} /></h2>
      </header>

      <div className="wx-blk wx-tech">
        <h3 className="wx-h3">{tech.title}</h3>
        {tech.paragraphs.map((t) => <p key={t} className="as-intro">{t}</p>)}
        <ul className="wx-techgrid">
          {tech.items.map((t) => (
            <li key={t.title} className="wx-tcard ft-panel lg-rim">
              <span className="wx-ico"><Icon k={t.icon} /></span>
              <h4 className="wx-h4">{t.title}</h4>
              <p>{t.text}</p>
              <ul className="wx-chips">{t.chips.map((c) => <li key={c}>{c}</li>)}</ul>
            </li>
          ))}
        </ul>
        <p className="wx-note">{tech.note}</p>
      </div>

      <div className="wx-blk wx-proc">
        <h3 className="wx-h3">{pr.title}</h3>
        <p className="as-intro">{pr.text}</p>
        <ol className="wx-phases">
          {pr.phases.map((ph, i) => (
            <li key={ph.name} className="wx-phase ft-panel lg-rim">
              <span className="wx-pno" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <h4 className="wx-h4 wx-pname">{ph.name}</h4>
              <ol className="wx-stages">{ph.stages.map((si) => { const s = pr.stages[si]; return <li key={s.no}><span className="wx-sno">{s.no}</span><h5 className="wx-h5">{s.title}</h5><p>{s.text}</p></li>; })}</ol>
            </li>
          ))}
        </ol>
      </div>

      <div className="wx-blk wx-perf">
        <h3 className="wx-h3">{pf.title}</h3>
        {pf.paragraphs.map((t) => <p key={t} className="as-intro">{t}</p>)}
        <ul className="wx-sevenp">{pf.items.map((it, i) => <li key={it.title}><span className="wx-ico"><Icon k={PERF_ICONS[i]} /></span><h4 className="wx-h4">{it.title}</h4><p>{it.text}</p></li>)}</ul>
        <div className="wx-vitals">
          <p className="wx-vl">{vitals.label}</p>
          <ul>{vitals.items.map((v) => <li key={v.k}><strong>{v.k}</strong> {v.v}</li>)}</ul>
        </div>
        <p className="wx-phil2">{pf.philosophy} <Link to="/services/seo">Explore our SEO service</Link></p>
      </div>

      <div className="wx-blk wx-why">
        <h3 className="wx-h3">{why.title}</h3>
        {why.paragraphs.map((t) => <p key={t} className="as-intro">{t}</p>)}
        <ul className="wx-diff">{why.items.map((it) => <li key={it.title}><h4 className="wx-h4">{it.title}</h4><p>{it.text}</p></li>)}</ul>
      </div>
    </ServiceSection>
  );
}

function Creation({ data }) {
  const reduced = useReducedMotion(), root = useRef(null), l = data.local;
  useReveal(root, { delay: REVEAL.lead, reduced, steps: [{ sel: '.ca-copy > *', at: 0.1 }, { sel: '.ca-art', v: 'fade', at: 0.2 }, { sel: '.ca-local > *', at: 0.5 }] });
  useHashScroll(root, data.id);
  return (
    <ServiceSection className="sp ca" ref={root} id={data.id} aria-labelledby="wx-c-h">
      <div className="ca-main">
        <div className="ca-copy">
          <p className="sv-eyebrow">{data.eyebrow}</p>
          <h2 id="wx-c-h"><Sentences text={data.title} /></h2>
          {data.paragraphs.map((t) => <p key={t} className="sp-lead">{t}</p>)}
          <p className="ca-sign">{data.signoff}</p>
          <p className="wx-brand">{data.brand}</p>
          {/* same destinations as the other service pages: the homepage Contact section, and the footer's Get in Touch panel */}
          <p className="cx-btns">
            <Link className="btn pri ca-btn" to="/#contact">{data.ctas.primary}</Link>
            <a className="btn ghost ca-btn" href="#ft-touch">{data.ctas.secondary}</a>
          </p>
        </div>
        <div className="ca-art wx-ipart" aria-hidden="true"><InfinitePixel /></div>
      </div>
      <div className="ca-local">
        <h3 className="ca-h3">{l.title}</h3>
        {l.paragraphs.map((t) => <p key={t} className="as-intro">{t}</p>)}
        <p className="ca-lead">{l.listLead}</p>
        <ul className="ca-list">{l.list.map((t) => <li key={t}>{t}</li>)}</ul>
        <p className="as-intro">{l.closing}</p>
      </div>
    </ServiceSection>
  );
}

export default function WebSections({ hero }) {
  return (
    <>
      <Gallery data={hero.gallery} extra={hero.extra} />
      <Blueprint data={hero.blueprint} />
      <FaqAccordion data={hero.faq} />
      <Creation data={hero.creation} />
    </>
  );
}
