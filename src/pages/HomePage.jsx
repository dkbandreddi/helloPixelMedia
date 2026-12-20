import { useEffect } from 'react';
import { useLocation, useOutletContext } from 'react-router';
import Hero from '../components/Hero.jsx';
import AboutSection from '../components/AboutSection.jsx';
import ServicesSection from '../components/ServicesSection.jsx';
import ProcessSection from '../components/ProcessSection.jsx';
import ClientsSection from '../components/ClientsSection.jsx';
import ReviewsSection from '../components/ReviewsSection.jsx';
import BlogSection from '../components/BlogSection.jsx';
import ContactHub from '../components/ContactHub.jsx';
import HeroScene from '../components/HeroScene.jsx';
import { useRef } from 'react';
import { usePage } from '../lib/usePage.js';
import { homeLd } from '../data/jsonld.js';

// Everything that belongs only to the homepage. It unmounts on every other route, so its scenes, timelines and observers are released there.
export default function HomePage() {
  const { navRef } = useOutletContext();
  const refs = { heroRef: useRef(null), hostRef: useRef(null), copyRef: useRef(null), navRef };
  const { hash } = useLocation();
  usePage({ jsonLd: homeLd });

  // Arriving at a #section (a direct link, or a link from another route): the page is client-rendered and the pinned About block changes the
  // document height as it settles, so the first jump can land short. Jump again as the layout settles, but only until the visitor scrolls.
  useEffect(() => {
    if (!hash || hash === '#hero') return undefined;
    let touched = false; const stop = () => { touched = true; };
    const evs = ['wheel', 'touchstart', 'keydown'];
    evs.forEach((e) => addEventListener(e, stop, { once: true, passive: true }));
    const go = () => { if (!touched) { try { document.querySelector(hash)?.scrollIntoView({ behavior: 'instant' }); } catch { /* not a valid selector */ } } };
    const ids = [0, 300, 900, 1800].map((t) => setTimeout(go, t));
    return () => { ids.forEach(clearTimeout); evs.forEach((e) => removeEventListener(e, stop)); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <main className="page">
        <Hero heroRef={refs.heroRef} hostRef={refs.hostRef} copyRef={refs.copyRef} />
        <AboutSection />
        <ServicesSection />
        <ProcessSection />
        <ClientsSection />
        <ReviewsSection />
        <BlogSection />
        <ContactHub />
      </main>
      <HeroScene {...refs} />
    </>
  );
}
