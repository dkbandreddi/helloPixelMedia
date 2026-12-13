import { useEffect, useRef } from 'react';
import { markReady } from './lib/preloader.js';
import AppLayout from './layout/AppLayout.jsx';
import AeroBackground from './components/AeroBackground.jsx';
import Nav from './components/Nav.jsx';
import Hero from './components/Hero.jsx';
import AboutSection from './components/AboutSection.jsx';
import ServicesSection from './components/ServicesSection.jsx';
import ProcessSection from './components/ProcessSection.jsx';
import ClientsSection from './components/ClientsSection.jsx';
import ReviewsSection from './components/ReviewsSection.jsx';
import BlogSection from './components/BlogSection.jsx';
import ClosingCta from './components/ClosingCta.jsx';
import Footer from './components/Footer.jsx';
import HeroScene from './components/HeroScene.jsx';
import AboutPlaceholder from './components/AboutPlaceholder.jsx';


export default function App() {
  const refs = {
    heroRef: useRef(null), hostRef: useRef(null), copyRef: useRef(null),
    navRef: useRef(null),
  };
  const isAbout = window.location.pathname.replace(/\/$/, '') === '/about';
  // the header and the hero copy are rendered in this commit; the /about stand-in has no Earth to wait for
  // direct link to a #section: the page is client-rendered and the pinned About block changes the document height as it settles, so the
  // browser's own jump can land short. Jump again as the layout settles, but only until the visitor scrolls themselves.
  useEffect(() => {
    const h = window.location.hash; if (!h || h === '#hero') return undefined;
    let touched = false; const stop = () => { touched = true; };
    ['wheel', 'touchstart', 'keydown'].forEach((e) => addEventListener(e, stop, { once: true, passive: true }));
    const go = () => { if (!touched) document.querySelector(h)?.scrollIntoView({ behavior: 'instant' }); };
    const ids = [300, 900, 1800].map((t) => setTimeout(go, t));
    return () => { ids.forEach(clearTimeout); ['wheel', 'touchstart', 'keydown'].forEach((e) => removeEventListener(e, stop)); };
  }, []);
  useEffect(() => { markReady('react'); if (isAbout) markReady('earth'); }, [isAbout]);
  // smallest possible stand-in for the /about route until a real router is approved
  if (isAbout) {
    return <AppLayout background={<AeroBackground />}><AboutPlaceholder /></AppLayout>;
  }
  return (
    <AppLayout background={<AeroBackground />}>
      <Nav navRef={refs.navRef} />
      <main className="page">
        <Hero heroRef={refs.heroRef} hostRef={refs.hostRef} copyRef={refs.copyRef} />
        <AboutSection />
        <ServicesSection />
        <ProcessSection />
        <ClientsSection />
        <ReviewsSection />
        <BlogSection />
        <ClosingCta />
      </main>
      <Footer />
      <HeroScene {...refs} />
    </AppLayout>
  );
}
