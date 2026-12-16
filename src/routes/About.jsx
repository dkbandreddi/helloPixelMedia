// /about: the complete About Us page inside the persistent RootLayout (Aero Shards, header and footer stay mounted). Draft policy: noindex, no canonical,
// not in the sitemap until the page is approved (flip `noindex` below together with the sitemap list in scripts/prerender.mjs).
// Reuses the service-page shell (.sv-page / .sv-wrap) and the shared glass section (ServiceSection); only the portrait arrival is bespoke.
import { useRef } from 'react';
import { ABOUT } from '../data/about-content.js';
import { usePage } from '../lib/usePage.js';
import { useHashScroll } from '../lib/useHashScroll.js';
import { AboutHero, AboutClosing, CreativeDna, OurStory } from '../components/about/AboutSections.jsx';
import Visionaries from '../components/about/Visionaries.jsx';
import '../styles/service-pages.css';
import '../styles/about-page.css';

export default function About() {
  const main = useRef(null);
  usePage({ title: ABOUT.meta.title, description: ABOUT.meta.description, path: '/about', noindex: true });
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
