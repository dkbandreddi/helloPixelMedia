// The persistent shell: Aero Shards, the header and the footer stay mounted across route changes; only the page between them is swapped.
import { Suspense, useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router';
import { markReady } from '../lib/preloader.js';
import { scrollKey } from '../lib/usePage.js';
import AeroBackground from '../components/AeroBackground.jsx';
import Nav from '../components/Nav.jsx';
import Footer from '../components/Footer.jsx';
import PixelTrace from '../components/PixelTrace.jsx';

// Rendered inside the Suspense boundary, so its effect only runs once the route's own content (and any lazy chunk) is committed, not just the shell.
function RouteReady() { useEffect(() => { markReady('react'); document.getElementById('root')?.removeAttribute('data-prerender'); }, []); return null; } // data-prerender: the prerendered homepage markup stays hidden until the live page has mounted

export default function RootLayout() {
  const navRef = useRef(null);
  const { pathname, key } = useLocation();
  scrollKey.v = key; // position writes after a route change belong to the new entry, never the one just left
  // the preloader waits for the hero Earth; on any other route there is none
  useEffect(() => { if (pathname !== '/') markReady('earth'); }, [pathname]);
  return (
    <>
      <AeroBackground />
      <PixelTrace />
      <Nav navRef={navRef} />
      {/* the fallback holds the page's height so the footer never jumps up while a route chunk loads; no spinner, no loading screen */}
      <Suspense fallback={<div className="route-hold" aria-hidden="true" />}>
        <Outlet context={{ navRef }} />
        <RouteReady />
      </Suspense>
      <Footer />
    </>
  );
}
