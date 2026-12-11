// Shared, persisted "pause decorative animation" preference (currently used by the animated header logo).
// Sits next to the OS-level prefers-reduced-motion check; components read it with useSyncExternalStore.
const KEY = 'hpm-motion';
const subs = new Set();
let paused = false, failed = false;
try { paused = localStorage.getItem(KEY) === 'paused'; } catch (e) { /* storage blocked: keep it in memory */ }
const apply = () => { document.documentElement.dataset.motion = paused ? 'paused' : 'on'; };
apply();
export const getPaused = () => paused;
export const subscribe = fn => { subs.add(fn); return () => subs.delete(fn); };
export function setPaused(v) {
  paused = Boolean(v);
  try { localStorage.setItem(KEY, paused ? 'paused' : 'on'); } catch (e) { /* ignore */ }
  apply(); subs.forEach(fn => fn());
}
export const getFailed = () => failed;
export function setFailed() { failed = true; subs.forEach(fn => fn()); } // video could not load: nothing left to pause
