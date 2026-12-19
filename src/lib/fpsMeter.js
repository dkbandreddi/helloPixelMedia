// Dev aid for comparing the CSS and the Three.js hero on a real machine: add ?fps to the URL. Shows the mean and 95th-percentile frame interval and the count
// of frames over 33 ms, measured by a rAF sampler that runs only while the page is scrolling (it stops 400 ms after the last scroll event).
export function startFpsMeter() {
  const box = Object.assign(document.createElement('div'), { className: 'fps-meter' });
  Object.assign(box.style, { position: 'fixed', right: '12px', bottom: '12px', zIndex: 99999, font: '12px/1.4 ui-monospace,monospace', color: '#fff', background: 'rgba(0,0,0,.72)', padding: '8px 10px', borderRadius: '8px', pointerEvents: 'none', whiteSpace: 'pre' });
  box.textContent = 'scroll to measure'; document.body.append(box);
  let raf = 0, last = 0, d = [], idle;
  const tick = (t) => { if (last) d.push(t - last); last = t; raf = requestAnimationFrame(tick); };
  const show = () => { if (d.length < 5) return; const s = [...d].sort((a, b) => a - b), m = d.reduce((a, b) => a + b, 0) / d.length; box.textContent = `${document.location.search.includes('hero=three') ? 'THREE.JS' : 'CSS 3D'}\nmean ${m.toFixed(1)} ms (${(1000 / m).toFixed(0)} fps)\np95 ${s[Math.floor(s.length * 0.95)].toFixed(1)} ms\n>33ms ${d.filter((x) => x > 33).length}/${d.length}`; };
  const onScroll = () => { if (!raf) { d = []; last = 0; raf = requestAnimationFrame(tick); } clearTimeout(idle); idle = setTimeout(() => { cancelAnimationFrame(raf); raf = 0; show(); }, 400); };
  addEventListener('scroll', onScroll, { passive: true });
  return () => { removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); clearTimeout(idle); box.remove(); };
}
