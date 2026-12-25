// Which encoding of the approved animated logo this browser can play with real transparency. Shared by the preloader and the header logo,
// so both request the same file (one download). '' means neither plays: callers show the static logo.
// WebM (VP9 + alpha) for Chromium and Firefox; HEVC with alpha in a .mov for Safari and every iOS browser (all WebKit), which decode WebM
// video but drop its alpha channel (that painted a black box).
const ua = navigator.userAgent;
const WEBKIT = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ||
  (/Safari/.test(ua) && !/Chrome|Chromium|CriOS|Edg|Android|FxiOS/.test(ua));
const probe = document.createElement('video');
// the official still logo: the header's resting picture, and the opening's stand-in when its clip cannot play
export const POSTER = '/brand/hpm-animated-logo-poster.png';
export const LOGO_SRC = WEBKIT
  ? (probe.canPlayType('video/mp4; codecs="hvc1"') ? '/brand/hpm-animated-logo.mov' : '')
  : (probe.canPlayType('video/webm; codecs="vp9"') ? '/brand/hpm-animated-logo-240.webm' : '');
// The full-screen opening uses its own larger clip (the spotlight reveal cut from the approved animation, 960 px wide); the header keeps the 240 px file.
export const INTRO_SRC = WEBKIT
  ? (probe.canPlayType('video/mp4; codecs="hvc1"') ? '/brand/hpm-intro.mov?v=3' : '')
  : (probe.canPlayType('video/webm; codecs="vp9"') ? '/brand/hpm-intro.webm' : '');
