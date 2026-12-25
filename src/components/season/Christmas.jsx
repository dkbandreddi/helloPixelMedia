// The Christmas edition: a satin ribbon and bow dressed onto the existing header (portalled into it, absolutely positioned, so nothing moves),
// a small gift that opens a greeting, and light snow under the header. All art is inline SVG and CSS; the snow is one 2D canvas.
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router';
import { useReducedMotion } from '../../lib/useReducedMotion.js';
import Snow from './Snow.jsx';
import './christmas.css';

const OPEN_MS = 700; // lid, light and stars before the greeting arrives
const KEY = 'hpm-snow';
// the burst: where each star or pixel flies (px from the box mouth), fixed so every opening looks composed
const BURST = [[-34, -26], [-22, -40], [-8, -48], [9, -44], [24, -38], [36, -22], [-40, -8], [40, -4], [-16, -30], [17, -28], [0, -34], [-28, -44], [30, -46], [2, -58]];

const Bow = () => (
  <svg className="xm-bow" viewBox="0 0 120 56" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="xm-satin" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#e2465c" /><stop offset=".45" stopColor="#a5102c" /><stop offset="1" stopColor="#4a0714" />
      </linearGradient>
      <linearGradient id="xm-deep" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#8c0e27" /><stop offset="1" stopColor="#35040e" />
      </linearGradient>
    </defs>
    <g stroke="#d4b77a" strokeWidth=".9" strokeLinejoin="round">
      {/* tails */}
      <path fill="url(#xm-deep)" d="M55 26 33 51l9-1 3 6 17-27zM65 26l22 25-9-1-3 6-17-27z" />
      {/* loops */}
      <path fill="url(#xm-satin)" d="M58 22C42 4 14-2 7 11c-6 12 3 27 15 25 13-2 27-9 36-14z" />
      <path fill="url(#xm-satin)" d="M62 22C78 4 106-2 113 11c6 12-3 27-15 25-13-2-27-9-36-14z" />
    </g>
    {/* inner folds and highlights */}
    <path fill="#35040e" opacity=".75" d="M55 22C43 13 26 9 21 15c-4 6 3 13 11 12 8-1 16-3 23-5zM65 22c12-9 29-13 34-7 4 6-3 13-11 12-8-1-16-3-23-5z" />
    <path fill="none" stroke="#ff9aa8" strokeOpacity=".55" strokeWidth="1.6" strokeLinecap="round" d="M13 11c7-8 24-6 37 5M107 11c-7-8-24-6-37 5" />
    <rect x="51" y="14" width="18" height="17" rx="6" fill="url(#xm-satin)" stroke="#d4b77a" strokeWidth=".9" />
    <path d="M55 18c3-2 7-2 10 0" fill="none" stroke="#ff9aa8" strokeOpacity=".7" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

const Gift = () => (
  <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="xm-box" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a2370" /><stop offset="1" stopColor="#150d29" /></linearGradient>
      <radialGradient id="xm-light"><stop offset="0" stopColor="#fff6da" /><stop offset=".45" stopColor="#f0d79a" stopOpacity=".7" /><stop offset="1" stopColor="#f0d79a" stopOpacity="0" /></radialGradient>
    </defs>
    <ellipse className="xm-light" cx="32" cy="26" rx="30" ry="20" fill="url(#xm-light)" />
    {/* body: front face and a shaded side for depth */}
    <path d="M10 29h38v27a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3z" fill="url(#xm-box)" stroke="#c4b5fd" strokeOpacity=".45" />
    <path d="M48 29l7-4v25a3 3 0 0 1-1.5 2.6L48 56z" fill="#120a24" stroke="#c4b5fd" strokeOpacity=".3" />
    <path d="M25 29h8v30h-8z" fill="#a5102c" /><path d="M26.5 29h2v30h-2z" fill="#e2465c" opacity=".7" />
    <path d="M10 53h38" stroke="#d4b77a" strokeWidth="1" />
    <g className="xm-lid">
      <path d="M7 22h44v9H7z" fill="url(#xm-box)" stroke="#d4b77a" />
      <path d="M51 22l7-4v9l-7 4z" fill="#1d1036" stroke="#d4b77a" strokeOpacity=".7" />
      <path d="M7 22l7-4h44l-7 4z" fill="#4a2f8a" stroke="#d4b77a" strokeOpacity=".7" />
      <path d="M25 22h8v9h-8z" fill="#c2183a" />
      <path d="M29 20c-4-10-17-11-15-3 1 5 9 4 15 3zm0 0c4-10 17-11 15-3-1 5-9 4-15 3z" fill="#c2183a" stroke="#d4b77a" strokeWidth=".8" />
      <circle cx="29" cy="20" r="3.4" fill="#e2465c" stroke="#d4b77a" strokeWidth=".8" />
    </g>
  </svg>
);

const reducedSnow = () => { try { return localStorage.getItem(KEY) === 'off'; } catch (e) { return false; } };
const noSub = () => () => {};

export default function Christmas({ navRef }) {
  const reduced = useReducedMotion(), { pathname } = useLocation();
  const [opening, setOpening] = useState(false);
  const stored = useSyncExternalStore(noSub, reducedSnow);
  const [choice, setChoice] = useState(null);
  const snowOff = choice ?? stored;
  const dialog = useRef(null), timer = useRef(0);
  const nav = navRef.current;

  const close = () => { clearTimeout(timer.current); dialog.current?.close(); setOpening(false); };
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => { close(); }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  const open = () => {
    if (opening) return;
    setOpening(true);
    timer.current = setTimeout(() => dialog.current?.showModal(), reduced ? 0 : OPEN_MS);
  };
  const toggleSnow = () => { const off = !snowOff; setChoice(off); try { localStorage.setItem(KEY, off ? 'off' : 'on'); } catch (e) { /* storage blocked: this visit only */ } };

  if (!nav) return null;
  return (
    <>
      {createPortal(
        <div className="xm">
          <span className="xm-rib" aria-hidden="true" />
          <Bow />
          <button type="button" className={`xm-gift${opening ? ' is-open' : ''}`} onClick={open} aria-haspopup="dialog" aria-label="Open our Christmas greeting">
            <Gift />
            {opening && !reduced && (
              <span className="xm-burst" aria-hidden="true">
                {BURST.map(([x, y], i) => <i key={i} className={i % 3 ? 'px' : 'star'} style={{ '--x': `${x}px`, '--y': `${y}px`, '--d': `${(i % 5) * 40}ms` }} />)}
              </span>
            )}
          </button>
        </div>, nav)}

      {createPortal(
        <dialog ref={dialog} className="xm-card lg lg--nav" aria-labelledby="xm-h" onClose={() => setOpening(false)} onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
          <div className="xm-card-in">
            <button type="button" className="xm-x" onClick={close} aria-label="Close greeting">×</button>
            <p className="xm-star" aria-hidden="true">✦</p>
            <h2 id="xm-h">Merry Christmas</h2>
            <p>May your ideas shine brighter, your dreams grow bigger, and your brand reach new heights.</p>
            <p className="xm-from">Warm wishes from Hello Pixel Media.</p>
          </div>
        </dialog>, document.body)}

      {!reduced && (
        <>
          {!snowOff && <Snow />}
          <button type="button" className="xm-snowbtn" onClick={toggleSnow} aria-label={snowOff ? 'Start snowfall' : 'Stop snowfall'} title={snowOff ? 'Start snowfall' : 'Stop snowfall'}>
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5" />{snowOff && <path className="xm-slash" d="M4 4l16 16" />}</svg>
          </button>
        </>
      )}
    </>
  );
}
