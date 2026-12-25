// /about: the complete About Us page inside the persistent RootLayout (Aero Shards, header and footer stay mounted). Approved for publication 2026-12-24.
// Reuses the service-page shell (.sv-page / .sv-wrap) and the shared glass section (ServiceSection); only the portrait arrival is bespoke.
import { useRef } from 'react';
import { ABOUT } from '../data/about-content.js';
import { usePage } from '../lib/usePage.js';
import { pageLd } from '../data/jsonld.js';
import { useHashScroll } from '../lib/useHashScroll.js';
import { AboutHero, AboutClosing, CreativeDna, OurStory } from '../components/about/AboutSections.jsx';
import Visionaries from '../components/about/Visionaries.jsx';
import '../styles/service-pages.css';
import '../styles/about-page.css';

const LD = pageLd('AboutPage', ABOUT.meta.title, ABOUT.meta.description, '/about', 'About');

export default function About() {
  const main = useRef(null);
  usePage({ title: ABOUT.meta.title, description: ABOUT.meta.description, path: '/about', jsonLd: LD });
  useHashScroll(main, location.hash.slice(1));
  return (
    <main className="sv-page ab-page" id="main" ref={main}>
      <div className="sv-wrap">
        <AboutHero />
        <Visionaries />
        <OurStory />
        <CreativeDna />
        <AboutClosing />
      </div>
    </main>
  );
}
