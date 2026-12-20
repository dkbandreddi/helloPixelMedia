// Stage 2B.1 diagnostic: injected before page scripts. Read-only wrappers; no production source is touched.
(() => {
  const W = (window.__d = { raf: {}, rafTime: {}, ctx: [], longtasks: [], io: 0, ioLive: 0, ro: 0, roLive: 0, listeners: {}, t0: performance.now() });
  const owner = () => {
    const lines = (new Error().stack || '').split('\n').slice(1);
    for (const l of lines) {
      if (l.includes('instrument') || l.includes('<anonymous>:')) continue;
      const m = l.match(/at (?:(.*?) \()?(.*?):(\d+):\d+\)?$/); if (!m) continue;
      return (m[1] ? m[1] + ' ' : '') + m[2].replace(/^https?:\/\/[^/]+/, '').replace(/^\/assets\//, '').replace(/\?.*$/, '') + ':' + m[3];
    }
    return 'unknown';
  };
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb) => { const o = owner(); return raf((t) => { const s = performance.now(); try { cb(t); } finally { W.raf[o] = (W.raf[o] || 0) + 1; W.rafTime[o] = (W.rafTime[o] || 0) + performance.now() - s; } }); };
  const gc = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, ...a) { const c = gc.call(this, type, ...a); if (c) W.ctx.push({ type, canvas: this, o: owner(), gl: /webgl/.test(type) ? c : null }); return c; };
  const IO = window.IntersectionObserver; window.IntersectionObserver = class extends IO { constructor(...a) { super(...a); W.io++; W.ioLive++; const d = this.disconnect.bind(this); let done = false; this.disconnect = () => { if (!done) { done = true; W.ioLive--; } d(); }; } };
  const RO = window.ResizeObserver; window.ResizeObserver = class extends RO { constructor(...a) { super(...a); W.ro++; W.roLive++; const d = this.disconnect.bind(this); let done = false; this.disconnect = () => { if (!done) { done = true; W.roLive--; } d(); }; } };
  const add = EventTarget.prototype.addEventListener, rem = EventTarget.prototype.removeEventListener;
  const key = (t, type) => (t === window ? 'window' : t === document ? 'document' : 'other') + ':' + type;
  EventTarget.prototype.addEventListener = function (type, ...r) { if (this === window || this === document) { const k = key(this, type); W.listeners[k] = (W.listeners[k] || 0) + 1; } return add.call(this, type, ...r); };
  EventTarget.prototype.removeEventListener = function (type, ...r) { if (this === window || this === document) { const k = key(this, type); W.listeners[k] = (W.listeners[k] || 0) - 1; } return rem.call(this, type, ...r); };
  W.mut = 0; document.addEventListener('DOMContentLoaded', () => new MutationObserver((m) => { W.mut += m.length; }).observe(document.documentElement, { subtree: true, childList: true, attributes: true }));
  try { new PerformanceObserver((l) => l.getEntries().forEach((e) => W.longtasks.push(Math.round(e.duration)))).observe({ entryTypes: ['longtask'] }); } catch (e) {}
  W.links = 0; W.linkMs = 0;
  for (const C of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) { if (!C) continue; const l = C.prototype.linkProgram; C.prototype.linkProgram = function (p) { const t = performance.now(); l.call(this, p); W.links++; W.linkMs += performance.now() - t; }; }
  W.commits = 0; if (!window.__REACT_DEVTOOLS_GLOBAL_HOOK__) window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = { supportsFiber: true, renderers: new Map(), inject(r) { this.renderers.set(1, r); return 1; }, onCommitFiberRoot() { W.commits++; }, onCommitFiberUnmount() {}, onPostCommitFiberRoot() {}, checkDCE() {} };
  if (window.__d_nogpu) {}
  W.loaf = []; try { new PerformanceObserver((l) => l.getEntries().forEach((e) => W.loaf.push(Math.round(e.duration)))).observe({ type: 'long-animation-frame', buffered: true }); } catch (e) {}
  W.snap = () => ({ commits: W.commits, loafN: W.loaf.length, loafMax: Math.max(0, ...W.loaf), loafSum: W.loaf.reduce((a, b) => a + b, 0), links: W.links, linkMs: Math.round(W.linkMs), mut: W.mut || 0, raf: { ...W.raf }, rafTime: { ...W.rafTime }, lt: W.longtasks.length, ltSum: W.longtasks.reduce((a, b) => a + b, 0), io: W.ioLive, ro: W.roLive, listeners: { ...W.listeners },
    ctx: [...new Map(W.ctx.map((c) => [c.canvas, c])).values()].map((c) => ({ type: c.type, o: c.o, w: c.canvas.width, h: c.canvas.height, conn: c.canvas.isConnected, lost: c.gl ? c.gl.isContextLost() : null })) });
})();
