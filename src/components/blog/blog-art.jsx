import { useId } from 'react';

// Original featured artwork for the blog (static SVG, no script, no canvas). Abstract on purpose: it must not be mistaken for client work, a dashboard or a real post.
// Colours are the site's Obsidian Violet palette, declared once as --bl-* in blog.css; fills here use classes, so the artwork follows those tokens.
function Backdrop({ id }) {
  return (
    <>
      <defs>
        <radialGradient id={`${id}-g`} cx="30%" cy="30%" r="90%"><stop offset="0" stopColor="var(--bl-ink3)" /><stop offset="1" stopColor="var(--bl-ink)" /></radialGradient>
        <linearGradient id={`${id}-v`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="var(--bl-lav)" stopOpacity=".95" /><stop offset="1" stopColor="var(--bl-violet)" stopOpacity=".85" /></linearGradient>
      </defs>
      <rect width="1600" height="900" fill={`url(#${id}-g)`} />
      <g className="bl-a-grid">{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M0 ${100 * i + 50}H1600`} />)}</g>
      <path className="bl-a-rule" d="M120 800H1480" />
    </>
  );
}

const ART = {
  // three portrait frames of different heights: short-form clinic content
  osj: (id) => (
    <>
      <rect className="bl-a-frame" x="360" y="190" width="250" height="444" rx="26" fill={`url(#${id}-v)`} opacity=".55" />
      <rect className="bl-a-frame" x="675" y="120" width="250" height="556" rx="26" fill={`url(#${id}-v)`} />
      <rect className="bl-a-frame" x="990" y="240" width="250" height="400" rx="26" fill={`url(#${id}-v)`} opacity=".4" />
      <path className="bl-a-gold" d="M770 350L840 398L770 446Z" />
      <circle className="bl-a-ring" cx="800" cy="398" r="92" />
      <path className="bl-a-line" d="M710 592H890M710 620H850" />
    </>
  ),
  // five channel lanes of different lengths flowing into one stack of parcels: several sales channels, one operation
  futurekart: (id) => (
    <>
      {[[200, 180, 520], [200, 300, 380], [200, 420, 600], [200, 540, 300], [200, 660, 460]].map(([x, y, w]) => (
        <g key={y}><rect className="bl-a-frame" x={x} y={y} width={w} height="56" rx="28" fill={`url(#${id}-v)`} opacity=".5" /><path className="bl-a-line" d={`M${x + w} ${y + 28}H1030`} /></g>
      ))}
      <rect className="bl-a-frame" x="1030" y="250" width="320" height="400" rx="24" fill={`url(#${id}-v)`} />
      <path className="bl-a-gold" d="M1030 450H1350M1190 250V650" />
      {[[1075, 300], [1175, 300], [1275, 300]].map(([x, y]) => <rect key={x} className="bl-a-parcel" x={x} y={y} width="64" height="64" rx="8" />)}
    </>
  ),
  // one frame at the centre, five platform nodes around it: one plan, several channels
  smm: (id) => (
    <>
      <g className="bl-a-line">{[0, 1, 2, 3, 4].map((i) => { const a = (-90 + i * 72) * Math.PI / 180; return <path key={i} d={`M800 450L${(800 + Math.cos(a) * 330).toFixed(0)} ${(450 + Math.sin(a) * 300).toFixed(0)}`} />; })}</g>
      {[0, 1, 2, 3, 4].map((i) => { const a = (-90 + i * 72) * Math.PI / 180; return <circle key={i} className="bl-a-node" cx={(800 + Math.cos(a) * 330).toFixed(0)} cy={(450 + Math.sin(a) * 300).toFixed(0)} r="52" />; })}
      <rect className="bl-a-frame" x="660" y="360" width="280" height="158" rx="20" fill={`url(#${id}-v)`} />
      <path className="bl-a-gold" d="M770 410L836 439L770 468Z" />
      <circle className="bl-a-ring" cx="800" cy="450" r="150" />
    </>
  ),
};

export function ArticleArt({ art, label }) {
  const id = `ba${useId().replace(/:/g, '')}`;
  return (
    <svg className="bl-art" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" role="img" aria-label={label} focusable="false">
      <Backdrop id={id} />
      {ART[art]?.(id)}
    </svg>
  );
}

// One image component for both kinds of featured media (and inline figures): reserved dimensions, native lazy loading, real src and srcset in the static HTML.
export function Media({ m, sizes, eager }) {
  if (m.type === 'art') return <ArticleArt art={m.art} label={m.alt} />;
  return <img src={m.sm} srcSet={`${m.sm} 640w, ${m.src} 1280w`} sizes={sizes} width={m.w} height={m.h} alt={m.alt} loading={eager ? 'eager' : 'lazy'} decoding="async" {...(eager ? { fetchPriority: 'high' } : {})} />;
}
