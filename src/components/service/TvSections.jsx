import { useId, useRef, useState } from 'react';
import { Link } from 'react-router';
import ServiceSection, { Sentences } from './ServiceSection.jsx';
import FaqAccordion from './FaqAccordion.jsx';
import { Aura, Scene } from './tv-art.jsx';
import { useReducedMotion } from '../../lib/useReducedMotion.js';
import { REVEAL, useReveal } from '../../lib/reveal.js';
import { useHashScroll } from '../../lib/useHashScroll.js';
import useGlassSpot from '../useGlassSpot.js';
import { site } from '../../data/site.js';
import { TV_ADS_CONTENT as C } from '../../data/tv-ads-content.js';
import './support.css';
import './solutions.css';
import './activation.css';
import './mobile-sections.css';
import './cinema.css';
import './tv.css';

// TV Commercials & Digital Ads sections 2-5 in one lazy chunk (the hero is TvHero). Copy: tv-ads-content.js; artwork: tv-art.jsx (inline SVG, no image requests).
// The gallery and section 3 reuse the cinema page's editorial classes (cv-*) from cinema.css, which loads with this chunk only. Motion: the shared one-shot entrance;
// the FAQ and the service panels are CSS-only disclosures with every answer in the markup.
const ALT = {
  tvc: 'Concept scene: the AURA fragrance commercial as a widescreen film frame with a timecode.',
  digital: 'Concept scene: the AURA ad playing in an online video player, with a skip button and a progress bar.',
  strategy: 'Concept scene: a creative brief beside four storyboard frames of the AURA campaign in different shapes.',
  cinema: 'Concept scene: the AURA film on a wide cinema screen above rows of theatre seats.',
  ctv: 'Concept scene: the AURA commercial on a connected television with a row of programme tiles.',
  social: 'Concept scene: a smartphone showing the vertical AURA ad, with portrait and square variations either side.',
  outdoor: 'Concept scene: the AURA billboard creative on a roadside digital billboard in a city at dusk.',
  adapt: 'Concept scene: one 16:9 master AURA film and the vertical, portrait, square, panoramic and billboard versions made from it.',
};

function Service({ c, uid }) {
  const panel = useRef(null), spot = useRef(null), [open, setOpen] = useState(false);
  useGlassSpot(panel, spot);
  const b = `${uid}b${c.no}`, h = `${uid}h${c.no}`, p = `${uid}p${c.no}`;
  return (
    <article ref={panel} className={`as-card cv-svc cv-svc--${c.ratio} cv-s${c.no}${open ? ' is-open' : ''} ft-panel lg-rim`}>
      <i className="lg-spot" ref={spot} aria-hidden="true" />
      <figure className="cv-media"><Scene k={c.media} label={ALT[c.media]} /><figcaption>Concept illustration</figcaption></figure>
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
    <ServiceSection className="sp as mb mb-eco cv-house" ref={root} id={d.id} aria-labelledby="tv-e-h">
      <header className="sp-head">
        <p className="sv-eyebrow">{d.eyebrow}</p>
        <h2 id="tv-e-h"><Sentences text={d.heading} /></h2>
        <p className="mb-tally"><strong>{d.items.length}</strong> advertising categories · <strong>{total}</strong> deliverables</p>
      </header>
      <div className="mb-intro">{d.intro.map((t) => <p key={t} className="as-intro">{t}</p>)}</div>
      <div className="cv-gallery">{d.items.map((c) => <Service key={c.no} c={c} uid={uid} />)}</div>
    </ServiceSection>
  );
}

const List = ({ links }) => links.map(([t, to], k) => <span key={to}>{k ? ', ' : ''}<Link to={to}>{t}</Link></span>);

function Craft({ d }) {
  const reduced = useReducedMotion(), root = useRef(null);
  useReveal(root, { delay: REVEAL.lead, reduced, steps: [{ sel: '.sp-head > *', at: 0 }, { sel: '.mb-sub', v: 'depth', at: 0.2, dur: 0.8 }] });
  useHashScroll(root, d.id);
  const F = d.formats, B = d.benefits, R = d.process, G = d.rights, I = d.industries, W = d.why, L = d.local;
  const no = (i) => String(i + 1).padStart(2, '0');
  return (
    <ServiceSection className="sp mb mb-lab cv-craft" ref={root} id={d.id} aria-labelledby="tv-c-h">
      <header className="sp-head">
        <p className="sv-eyebrow">{d.eyebrow}</p>
        <h2 id="tv-c-h"><Sentences text={d.heading} /></h2>
        <p className="sp-lead">{d.intro}</p>
      </header>

      <section className="mb-sub tv-fmt" aria-labelledby="tv-fmt-h">
        <h3 id="tv-fmt-h" className="mb-h3">{F.title}</h3><p className="as-intro">{F.text}</p>
        <ul className="tv-fmt-row">{F.items.map((it) => (
          <li key={it.k}><div className={`tv-f tv-f--${it.k}`} role="img" aria-label={`AURA composed for ${it.ratio} ${it.name.toLowerCase()}`}><Aura f={it.k} /></div>
            <b><i>{it.ratio}</i>{it.name}</b><span>{it.use}</span></li>))}</ul>
        <p className="mb-qual">{F.note}</p>
      </section>

      <section className="mb-sub" aria-labelledby="tv-ben-h">
        <h3 id="tv-ben-h" className="mb-h3">{B.title}</h3><p className="as-intro">{B.text}</p>
        <ol className="cv-ben">{B.items.map((b, i) => <li key={b.title} className={i === 0 ? 'cv-ben--lead' : undefined}><span className="mb-no" aria-hidden="true">{no(i)}</span><h4 className="mb-h4">{b.title}</h4><p>{b.text}</p></li>)}</ol>
        <p className="mb-qual">{B.note}</p>
      </section>

      <section className="mb-sub" aria-labelledby="tv-pro-h">
        <h3 id="tv-pro-h" className="mb-h3">{R.title}</h3><p className="as-intro">{R.text}</p>
        <ol className="cv-reel">{R.stages.map((s) => <li key={s.no} className="cv-fm"><span className="cv-fno" aria-hidden="true">{s.no}</span><h4 className="mb-h4">{s.title}</h4><p>{s.text}</p></li>)}</ol>
        <p className="mb-qual">{R.note}</p>
      </section>

      <section className="mb-sub tv-rights" aria-labelledby="tv-rig-h">
        <h3 id="tv-rig-h" className="mb-h3">{G.title}</h3><p className="as-intro">{G.text}</p>
        <ol>{G.items.map((it) => <li key={it.title}><h4 className="mb-h4">{it.title}</h4><p>{it.text}</p></li>)}</ol>
        <p className="mb-qual">{G.note}</p>
      </section>

      <section className="mb-sub" aria-labelledby="tv-ind-h">
        <h3 id="tv-ind-h" className="mb-h3">{I.title}</h3><p className="as-intro">{I.text}</p>
        <ul className="cv-sheet">{I.items.map((it, i) => <li key={it.title}><span className="cv-edge" aria-hidden="true">{'ABC'[Math.floor(i / 3)]}{(i % 3) + 1}</span><h4 className="mb-h4">{it.title}</h4><p>{it.text}</p></li>)}</ul>
      </section>

      <section className="mb-sub" aria-labelledby="tv-why-h">
        <h3 id="tv-why-h" className="mb-h3">{W.title}</h3><p className="as-intro">{W.text}</p>
        <ol className="cv-why">{W.items.map((it, i) => (
          <li key={it.title}><span className="mb-no" aria-hidden="true">{no(i)}</span>
            <div><h4 className="mb-h4">{it.title}</h4><p>{it.text}</p>
              {W.links[i] && <p className="mb-cap">Related: <List links={W.links[i]} /></p>}</div>
          </li>))}</ol>
      </section>

      <section className="mb-sub mb-loc" aria-labelledby="tv-loc-h" id="tv-commercial-production-mumbai-bangalore">
        <p className="sv-eyebrow">{L.eyebrow}</p>
        <h3 id="tv-loc-h" className="mb-h3">{L.title}</h3>
        {L.paragraphs.map((t) => <p key={t} className="as-intro">{t}</p>)}
        <p className="mb-cap">Related services: <List links={L.links} />.</p>
      </section>
    </ServiceSection>
  );
}

function Gateway({ d }) {
  const reduced = useReducedMotion(), root = useRef(null), phone = site.phones[0];
  useReveal(root, { delay: REVEAL.lead, reduced, steps: [{ sel: '.ca-copy > *', at: 0.1 }, { sel: '.ca-art', v: 'fade', at: 0.2 }] });
  useHashScroll(root, d.id);
  return (
    <ServiceSection className="sp ca mb mb-gate cv-gate" ref={root} id={d.id} aria-labelledby="tv-g-h">
      <div className="ca-main">
        <div className="ca-copy">
          <p className="sv-eyebrow">{d.eyebrow}</p>
          <h2 id="tv-g-h"><Sentences text={d.title} /></h2>
          <p className="ca-sign">{d.signoff}</p>
          {d.paragraphs.map((t) => <p key={t} className="sp-lead">{t}</p>)}
          <p className="cx-btns">
            <Link className="btn pri ca-btn" to="/#contact">{d.ctas.primary}</Link>
            <Link className="btn ghost ca-btn" to="/#contact">{d.ctas.secondary}</Link>
          </p>
          <ul className="mb-contact"><li><a href={`mailto:${site.email}`}>{site.email}</a></li><li><a href={phone.href}>{phone.label}</a></li></ul>
        </div>
        <div className="ca-art" role="img" aria-label={C.meta.alts.gateway}>
          <div className="tv-final" aria-hidden="true"><div className="tv-s"><div className="tv-glass"><Aura f="wide" /></div></div><div className="tv-plinth" /></div>
        </div>
      </div>
    </ServiceSection>
  );
}

export default function TvSections({ tv }) {
  return (
    <>
      <House d={tv.house} />
      <Craft d={tv.craft} />
      <FaqAccordion data={tv.faq} />
      <Gateway d={tv.gateway} />
    </>
  );
}
