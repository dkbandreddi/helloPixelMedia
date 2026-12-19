// Immersive Motion Gallery: the shared VIDEO ATLAS player + the word atlas. One <video> (never in the DOM) per atlas file, one VideoTexture each; every screen tile samples its own
// region of it through texture coordinates, so the number of decoders is the number of atlases (1 or 2), not the number of screens. This module never renders and never schedules
// frames: the scene's single scheduler does. Atlas files load lazily (nothing is fetched for static fallbacks).
import * as THREE from 'three';

export function createLivingGallery({ atlases, words, own, mipmaps = true }) {
  const blank = own(new THREE.DataTexture(new Uint8Array([8, 6, 14, 255]), 1, 1)); blank.colorSpace = THREE.SRGBColorSpace; blank.needsUpdate = true;
  const uV = [0, 1].map(() => ({ value: blank })), amt = [0, 0], has = [false, false], vids = [null, null], texs = [null, null];
  let disposed = false;
  // words: one canvas, drawn once (again once when the fonts arrive), never regenerated per frame: cells of 1024x256
  const wc = document.createElement('canvas'); wc.width = 1024; wc.height = 256 * words.length; const wx = wc.getContext('2d');
  const draw = () => { wx.clearRect(0, 0, wc.width, wc.height); wx.fillStyle = '#fff'; wx.textAlign = 'center'; wx.textBaseline = 'middle'; words.forEach((w, i) => { wx.font = '600 150px "Cinzel", "Times New Roman", serif'; const s = Math.min(1, 940 / wx.measureText(w).width); wx.save(); wx.translate(512, 256 * i + 134); wx.scale(s, s); wx.fillText(w, 0, 0); wx.restore(); }); wordTex.needsUpdate = true; };
  const wordTex = own(new THREE.CanvasTexture(wc)); wordTex.colorSpace = THREE.SRGBColorSpace; wordTex.anisotropy = 4;
  draw(); document.fonts?.load('600 150px "Cinzel"').then(() => !disposed && draw());

  function ensure(k) {
    if (vids[k] || disposed || !atlases[k]) return;
    const v = document.createElement('video'); v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true; v.preload = 'auto'; v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
    const t = new THREE.VideoTexture(v); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = mipmaps; t.minFilter = mipmaps ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.anisotropy = 4;
    const ready = () => { if (!has[k] && v.readyState >= 2 && v.videoWidth) { has[k] = true; uV[k].value = t; } };
    v.addEventListener('loadeddata', ready); v.addEventListener('playing', ready); v.addEventListener('timeupdate', ready);
    vids[k] = v; texs[k] = t; v.src = atlases[k].file; v.load();
  }
  // wantPlay: whether decorative playback is wanted now. The amount only ever eases UP once a first frame exists (poster -> video), and never back to the poster:
  // when motion is withdrawn (convergence, pause, offscreen) the decoder simply stops and the last frame stays on the screens. Returns true while still easing.
  function update(wantPlay, paused, dt) {
    let busy = false;
    atlases.forEach((_, k) => {
      if (wantPlay) ensure(k);
      const v = vids[k]; if (v) { const want = wantPlay && !paused; if (want && v.paused) v.play().catch(() => {}); else if (!want && !v.paused) v.pause(); }
      const target = has[k] ? 1 : 0, d = target - amt[k]; if (Math.abs(d) > 0.004) { amt[k] += d * Math.min(1, dt * 3.5); busy = true; } else amt[k] = target;
    });
    return busy;
  }
  function suspend() { vids.forEach((v) => v && !v.paused && v.pause()); }
  return { uV, amt, wordTex, update, suspend, get playing() { return vids.filter((v) => v && !v.paused).length; }, get loaded() { return vids.filter(Boolean).length; }, get framesReady() { return has.filter(Boolean).length; },
    get videos() { return vids; }, dispose() { disposed = true; vids.forEach((v, k) => { if (!v) return; v.pause(); v.removeAttribute('src'); v.load(); texs[k].dispose(); }); } };
}
