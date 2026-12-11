import { lazy, Suspense, useRef } from 'react';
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
import TunePanel from './components/TunePanel.jsx';
import AboutPlaceholder from './components/AboutPlaceholder.jsx';

const GlassTune = import.meta.env.DEV ? lazy(() => import('./components/GlassTune.jsx')) : null;
const TypographyTune = import.meta.env.DEV ? lazy(() => import('./components/TypographyTune.jsx')) : null;

export default function App() {
  const refs = {
    heroRef: useRef(null), hostRef: useRef(null), copyRef: useRef(null),
    navRef: useRef(null), panelRef: useRef(null), tuneRef: useRef(null),
  };
  // smallest possible stand-in for the /about route until a real router is approved
  if (window.location.pathname.replace(/\/$/, '') === '/about') {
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
      {GlassTune && <Suspense fallback={null}><GlassTune /></Suspense>}
      {TypographyTune && <Suspense fallback={null}><TypographyTune /></Suspense>}
      {import.meta.env.DEV && <TunePanel panelRef={refs.panelRef} tuneRef={refs.tuneRef} />}
      <HeroScene {...refs} />
    </AppLayout>
  );
}
