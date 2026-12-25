// Loads the seasonal header only while it is in season: after the page is revealed and the browser is idle, as its own chunk (script and styles),
// and takes it away again the moment the season ends. Out of season nothing is fetched. A chunk that fails leaves the ordinary header.
import { useEffect, useState } from 'react';
import { seasonLeft } from '../../data/season.js';
import { whenRevealed } from '../../lib/preloader.js';

export default function SeasonGate({ navRef }) {
  const [Season, setSeason] = useState(null);
  useEffect(() => {
    if (window.__HPM_PRERENDER || !seasonLeft()) return undefined; // never in the static HTML: it would outlive the date there
    let gone = false, timer = 0, idle = 0;
    const load = () => import('./Christmas.jsx').then((m) => { if (!gone && seasonLeft()) setSeason(() => m.default); }).catch(() => {});
    const arm = () => { if (gone) return; idle = window.requestIdleCallback ? requestIdleCallback(load, { timeout: 3000 }) : setTimeout(load, 600); };
    const check = () => {
      clearTimeout(timer);
      const left = seasonLeft();
      if (!left) { gone = true; setSeason(null); } else if (left !== Infinity) timer = setTimeout(check, Math.min(left, 2e9) + 50);
    };
    check(); whenRevealed(arm);
    document.addEventListener('visibilitychange', check); // timers are throttled in background tabs
    return () => { gone = true; clearTimeout(timer); window.cancelIdleCallback ? cancelIdleCallback(idle) : clearTimeout(idle); document.removeEventListener('visibilitychange', check); };
  }, []);
  return Season ? <Season navRef={navRef} /> : null;
}
