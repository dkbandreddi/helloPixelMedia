// Link targets in article text are first-party content, but only two kinds are ever rendered as links: a site route ("/path") and an https URL.
// Anything else (javascript:, data:, //host, \host, mailto:, relative paths, whitespace or control characters that browsers strip or reinterpret) is shown as plain text.
export function linkKind(target) {
  if (typeof target !== 'string' || /[\s\u0000-\u001f\u007f-\u009f\\]/.test(target)) return null;
  if (target[0] === '/') return target[1] === '/' ? null : 'internal';
  try { const u = new URL(target); return u.protocol === 'https:' && u.hostname && !u.username && !u.password ? 'external' : null; } catch { return null; }
}
