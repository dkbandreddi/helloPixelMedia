import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';
import { createPixelTrace } from '../lib/pixelTrace.js';
import { whenRevealed } from '../lib/preloader.js';

// Mounted once in RootLayout (never per route). Enabled only for a fine, hovering pointer without reduced motion, and only after the opening preloader has revealed the page.
const FINE = '(pointer: fine) and (hover: hover)', REDUCED = '(prefers-reduced-motion: reduce)';

export default function PixelTrace() {
  const ctl = useRef(null);
  const { pathname } = useLocation();
  useEffect(() => {
    const fine = matchMedia(FINE), reduced = matchMedia(REDUCED);
    const t = createPixelTrace(); ctl.current = t; let revealed = false, alive = true;
    const sync = () => t.setEnabled(alive && revealed && fine.matches && !reduced.matches);
    whenRevealed(() => { revealed = true; sync(); });
    fine.addEventListener('change', sync); reduced.addEventListener('change', sync);
    return () => { alive = false; fine.removeEventListener('change', sync); reduced.removeEventListener('change', sync); t.destroy(); ctl.current = null; };
  }, []);
  // long-form article pages (/blog/<slug>) get the calmer configuration
  useEffect(() => { ctl.current?.setCalm(/^\/blog\/.+/.test(pathname)); }, [pathname]);
  return null;
}
