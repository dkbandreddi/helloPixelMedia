import useGlassSpot from '../useGlassSpot.js';
import { useRef } from 'react';

// Reusable benefit card for any service page: a Liquid Glass panel (shared .ft-panel material, Pixel Card hover and cursor light) with a decorative
// visual slot above a heading and a short description. The visual is supplied by the caller (for SEO: src/service-animations/seo-sculptures.jsx) and is
// aria-hidden; the heading and description are the real content. Nothing here re-renders during animation.
export default function BenefitCard({ title, text, visual }) {
  const panel = useRef(null), spot = useRef(null);
  useGlassSpot(panel, spot);
  return (
    <article ref={panel} className="bf-card ft-panel lg-rim">
      <i className="lg-spot" ref={spot} aria-hidden="true" />
      <div className="bf-vis" aria-hidden="true">{visual}</div>
      <h3 className="bf-h">{title}</h3>
      <p className="bf-t">{text}</p>
    </article>
  );
}
