// Horizontal swipe for touch and pen on one element (the mouse is left alone). Calls onSwipe(1) for a swipe left (next) and onSwipe(-1) for a
// swipe right (previous). One listener set per element, no timers, no state outside this closure. Returns the unbind function.
// A gesture counts only when it travels at least `distance` px (or flicks quickly past `flick` px) and is clearly more horizontal than vertical,
// so a vertical scroll or a small finger wobble never navigates. The click that can follow a swipe is swallowed so it cannot press a button,
// pick a side card or dismiss the backdrop. Pair it with `touch-action: pan-y` so the browser keeps vertical scrolling and leaves horizontal moves to us.
export function bindSwipe(el, onSwipe, { distance = 48, flick = 24, ratio = 1.5 } = {}) {
  let g = null, swallowUntil = 0;
  const down = (e) => { g = e.pointerType !== 'mouse' && e.isPrimary ? { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp } : null; };
  const up = (e) => {
    if (!g || e.pointerId !== g.id) return;
    const dx = e.clientX - g.x, dy = e.clientY - g.y, ax = Math.abs(dx), ms = Math.max(1, e.timeStamp - g.t);
    g = null;
    if (ax < flick || ax < Math.abs(dy) * ratio) return;
    if (ax < distance && ax / ms < 0.5) return; // short and slow: a wobble, not a swipe
    swallowUntil = performance.now() + 400;
    onSwipe(dx < 0 ? 1 : -1);
  };
  const cancel = () => { g = null; };
  const click = (e) => { if (performance.now() < swallowUntil) { e.stopPropagation(); e.preventDefault(); } };
  el.addEventListener('pointerdown', down, { passive: true });
  el.addEventListener('pointerup', up, { passive: true });
  el.addEventListener('pointercancel', cancel, { passive: true });
  el.addEventListener('click', click, true);
  return () => {
    el.removeEventListener('pointerdown', down); el.removeEventListener('pointerup', up);
    el.removeEventListener('pointercancel', cancel); el.removeEventListener('click', click, true);
  };
}
