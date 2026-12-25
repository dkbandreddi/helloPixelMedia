// The persistent shell: Aero Shards, the header and the footer stay mounted across route changes; only the page between them is swapped.
import { Component, Suspense, useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router';
import { markReady } from '../lib/preloader.js';
import { scrollKey } from '../lib/usePage.js';
import AeroBackground from '../components/AeroBackground.jsx';
import Nav from '../components/Nav.jsx';
import Footer from '../components/Footer.jsx';
import PixelTrace from '../components/PixelTrace.jsx';
import RouteTransition from '../components/RouteTransition.jsx';
import SeasonGate from '../components/season/SeasonGate.jsx';

// Rendered inside the Suspense boundary, so its effect only runs once the route's own content (and any lazy chunk) is committed, not just the shell.
function RouteReady() { useEffect(() => { markReady('react'); document.getElementById('root')?.removeAttribute('data-prerender'); }, []); return null; } // data-prerender: the prerendered homepage markup stays hidden until the live page has mounted

// a page chunk that fails to download (offline, or files replaced mid-visit) must not leave a blank site
class PageBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidUpdate(prev) { if (this.state.failed && prev.at !== this.props.at) this.setState({ failed: false }); } // try again on the next page (no key: that would remount every page)
  render() {
    if (!this.state.failed) return this.props.children;
    return <main className="route-hold route-fail" id="main"><p>This page did not load.</p><button type="button" className="btn pri" onClick={() => location.reload()}>Try again</button></main>;
  }
}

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
      {/* the fallback holds the page's height so the footer never jumps up while a route chunk loads; RouteTransition covers it */}
      <SeasonGate navRef={navRef} />
      <RouteTransition />
      <PageBoundary at={pathname}>
        <Suspense fallback={<div className="route-hold" data-route-hold aria-hidden="true" />}>
          <Outlet context={{ navRef }} />
          <RouteReady />
        </Suspense>
      </PageBoundary>
      <Footer />
    </>
  );
}
