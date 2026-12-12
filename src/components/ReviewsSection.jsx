import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import LogoLoop from './reactbits/LogoLoop.jsx';
import MaskedHeading from './reactbits/MaskedHeading.jsx';
import ReviewsGallery, { prefetchEffects } from './ReviewsGallery.jsx';
import { Stars, Who, Arrow } from './ReviewParts.jsx';
import useGlassSpot from './useGlassSpot.js';
import { getPaused, setPaused, subscribe } from '../lib/motionPref.js';
import { haze } from '../lib/haze.js';
import { googleProfile, reviews as verified } from '../data/reviews.js';
import { reviewsConfig } from '../scene/reviewsConfig.js';

gsap.registerPlugin(ScrollTrigger);

const list = verified;
const headline = 'Real Experiences.\nMeaningful Relationships.';
const useMedia = (q) => useSyncExternalStore((fn) => { const m = matchMedia(q); m.addEventListener('change', fn); return () => m.removeEventListener('change', fn); }, () => matchMedia(q).matches);
const items = list.map((review, index) => ({ review, index, alt: review.name }));

function Card({ review, index, onOpen, onHold }) {
  return (
    <div className="rv-hit" role="button" tabIndex={0} data-index={index} aria-haspopup="dialog" aria-label={`Read full review by ${review.name}`}
      onClick={(e) => onOpen(index, e.currentTarget.firstElementChild)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen(index, e.currentTarget.firstElementChild); } }}
      onPointerEnter={(e) => { if (e.pointerType === 'mouse') onHold(true); }} onPointerLeave={(e) => { if (e.pointerType === 'mouse') onHold(false); }}>
      <article className="rv-card">
        <Who review={review} />
        <Stars rating={review.rating} />
        <p className="rv-text">{review.text}{review.truncated ? '…' : ''}</p>
        <span className="rv-more">Read full review <Arrow /></span>
      </article>
    </div>
  );
}

export default function ReviewsSection() {
  const root = useRef(null), panel = useRef(null), spot = useRef(null), heading = useRef(null), gallery = useRef(null);
  const reduced = useMedia('(prefers-reduced-motion: reduce)');
  const small = useMedia('(max-width: 700px)');
  const paused = useSyncExternalStore(subscribe, getPaused);
  const cfg = reviewsConfig;
  const [hold, setHold] = useState(false), [galleryOpen, setGalleryOpen] = useState(false);
  const timer = useRef(0);
  useGlassSpot(panel, spot);
  useEffect(() => () => clearTimeout(timer.current), []);

  // Hover or an open gallery holds the loop (it eases to a stop); resume starts `resumeDelay` ms after the cursor leaves the cards.
  const onHold = useCallback((on) => {
    clearTimeout(timer.current);
    if (!cfg.anim.pauseOnHover) return;
    if (on) setHold(true); else timer.current = setTimeout(() => setHold(false), cfg.anim.resumeDelay);
  }, []);
  const onOpen = useCallback((i, el) => gallery.current?.open(i, el), []);
  const renderItem = useCallback((item, key) => <Card key={key} review={item.review} index={item.index} onOpen={onOpen} onHold={onHold} />, [onOpen, onHold]);

  // Entrance: panel, label, masked headline, lede, then the loop. Once only; never pins or touches scrolling.
  useLayoutEffect(() => {
    if (reduced) return undefined;
    const q = gsap.utils.selector(root.current);
    const ctx = gsap.context(() => {
      const hide = () => { gsap.set(q('.reviews-panel'), { opacity: 0, y: 22 }); gsap.set(q('.eyebrow, .reviews-lede, .reviews-cta'), { opacity: 0, y: 14 }); gsap.set(q('.reviews-stage'), { opacity: 0, y: 18 }); };
      const run = () => {
        const d = cfg.entrance;
        gsap.timeline({ defaults: { ease: 'power3.out' } })
          .to(q('.reviews-panel'), { opacity: 1, y: 0, duration: d.duration, clearProps: 'transform,opacity' }, 0)
          .to(q('.eyebrow'), { opacity: 1, y: 0, duration: d.duration * 0.8 }, 0.15)
          .call(() => heading.current?.play(), null, 0.25)
          .to(q('.reviews-lede'), { opacity: 1, y: 0, duration: d.duration * 0.8 }, 0.5)
          .to(q('.reviews-stage'), { opacity: 1, y: 0, duration: d.duration * 1.2, ease: 'power2.out', clearProps: 'transform,opacity' }, 0.7)
          .to(q('.reviews-cta'), { opacity: 1, y: 0, duration: d.duration * 0.8, clearProps: 'transform,opacity' }, 0.9);
      };
      hide();
      ScrollTrigger.create({ trigger: root.current, start: `top ${cfg.entrance.start}%`, once: true, onEnter: run });
    }, root);
    return () => ctx.revert();
  }, [reduced]);

  // warm the effect chunks (Laser Flow, Pixel Card) when the section nears the viewport; nothing is instantiated until a card is opened
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { prefetchEffects(); io.disconnect(); } }, { rootMargin: '900px 0px' });
    io.observe(root.current);
    return () => io.disconnect();
  }, []);
  // the engine renders extra copies of the cards for a seamless loop; only the first copy may take keyboard focus
  useEffect(() => {
    const fix = () => root.current?.querySelectorAll('ul[aria-hidden="true"] .rv-hit').forEach((n) => { n.tabIndex = -1; });
    fix(); const ro = new ResizeObserver(fix); ro.observe(root.current.querySelector('.reviews-stage') ?? root.current);
    return () => ro.disconnect();
  }, [reduced]);

  const c = cfg, k = c.card, W = small ? { ...k, ...c.small } : k, pad = small ? c.small.padding : c.section.padding, head = small ? c.small.headSpacing : c.section.headSpacing;
  const vars = useMemo(() => ({
    '--rv-pad': `${pad}px`, '--rv-head': `${head}px`, '--rv-w': `${W.w}px`, '--rv-h': `${W.h}px`, '--rv-r': `${k.radius}px`,
    '--rv-bg': k.bgOpacity, '--rv-bc': `color-mix(in srgb, ${k.border} ${Math.round(k.borderOpacity * 100)}%, transparent)`, '--rv-bc-hot': `color-mix(in srgb, ${k.border} 100%, transparent)`,
    '--rv-lift': `${c.anim.lift}px`, '--rv-scale': c.anim.scale, '--rv-in': `${c.anim.inMs}ms`, '--rv-out': `${c.anim.outMs}ms`,
    '--rv-shadow': haze(k, k.hazeIntensity, 1), '--rv-shadow-hot': haze(k, k.hazeIntensity * 2, 1.35), '--rv-row': `${c.section.rowSpacing}px`,
  }), [c, k, W.w, W.h, pad, head]);
  const speed = paused || hold || galleryOpen ? 0 : c.anim.speed;

  return (
    <section className="sec reviews" id="reviews" aria-labelledby="reviews-title" ref={root}>
      <div className="wrap">
        <div className="reviews-panel lg lg--reviews" ref={panel} style={vars}>
          <span className="lg-spot" ref={spot} aria-hidden="true" />
          {!reduced && list.length > 0 && (
            <button type="button" className="reviews-motion lg-control" aria-pressed={paused} onClick={() => setPaused(!paused)}
              aria-label={paused ? 'Resume review movement' : 'Pause review movement'}>
              <svg viewBox="0 0 24 24" aria-hidden="true">{paused ? <path d="m8 5 11 7-11 7z" /> : <path d="M9 5v14M15 5v14" />}</svg>
            </button>
          )}
          <header className="reviews-head">
            <p className="eyebrow">Client testimonials</p>
            <MaskedHeading ref={heading} tag="h2" id="reviews-title" text={headline} accent="Meaningful Relationships." trigger={reduced ? 'view' : 'manual'} />
            <p className="reviews-lede">Discover what our clients have to say about working with Hello Pixel Media.</p>
          </header>
          {list.length === 0 ? (
            <p className="reviews-empty">Selected Google reviews will appear here.</p>
          ) : reduced ? (
            <ul className="reviews-grid" aria-label="Selected Google reviews">{items.map((it) => <li key={it.index}><Card review={it.review} index={it.index} onOpen={onOpen} onHold={() => {}} /></li>)}</ul>
          ) : (
            <div className="reviews-stage">
              <LogoLoop logos={items} speed={speed} direction={c.anim.direction} logoHeight={W.h} gap={W.gap} pauseOnHover={false} fadeOut fadeOutWidth={c.section.edgeFade}
                draggable renderItem={renderItem} ariaLabel="Selected Google reviews" style={{ '--logoloop-pad': `${c.anim.lift + 28}px` }} />
            </div>
          )}
          <p className="reviews-note">{verified.length ? `Selected Google reviews, shown as written. Rated ${googleProfile.rating} from ${googleProfile.count} Google reviews.` : ''}</p>
          <div className="reviews-cta">
            <a className="lg-control reviews-all" href={googleProfile.url} target="_blank" rel="noreferrer noopener">View all Google reviews <Arrow /><span className="sr-only"> (opens in a new tab)</span></a>
          </div>
        </div>
      </div>
      <ReviewsGallery ref={gallery} reviews={list} cfg={cfg} reduced={reduced} small={small} onOpenChange={(v) => { setGalleryOpen(v); if (!v) onHold(false); }} />
    </section>
  );
}
