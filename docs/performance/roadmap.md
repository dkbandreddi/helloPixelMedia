# Performance roadmap

## Status
| Phase | Item | Status |
|---|---|---|
| 1 | Aero Shards render density 1.5 → 1.0 | **Done**, owner-approved subject to manual visual check |
| 2–6 | Everything below | **Deferred** until the website is feature-complete |

Decision (13 Dec): no further optimisation now. Once all pages and features exist, run a **fresh, comprehensive performance audit** (new baseline, production build, real GPU), then pick from the list below. Do not start Phase 2 before that. Do not add Lenis, adaptive quality systems or unrelated optimisations in the meantime.

## Remaining recommendations (ranked by measured benefit; none implemented)
1. **Re-encode the header logo video** (`public/brand/hpm-animated-logo.webm`, 1.1 MB, the largest first-load asset, about 34% of 3.2 MB; plays continuously for about 10 points of renderer CPU). Lower bitrate/frame rate or pause when the header is idle. Changes the animated logo, so needs visual approval.
2. **Convert Earth textures and the About word PNGs to WebP/AVIF** (4 Earth JPEGs about 660 KB; `hpm-word-pixel.png` 162 KB; `hpm-logo.png` 185 KB) and defer the About PNG until About is near. Visually lossless.
3. **Stop off-screen loops:** the About particle loop runs at the hero and Services edges (150 px margin) and the Earth loop kept running at About. Tighten the IntersectionObserver margins.
4. **Lazy-mount LaserFlow only when a gallery opens** (2 hidden WebGL contexts always exist; hidden gallery PixelCard canvases cost memory, not frames).
5. **Move the Logo Loop / marquees to CSS animation** (about 93 rAF calls per second at Clients).
6. **Aero Shards, further:** if Retina still drops frames on a 120 Hz display, try count or DPR between 1.0 and 1.5 or a frame-rate cap. Pausing shards while scrolling was only a partial fix (4/9/15 janky frames vs 0/1/1 for DPR 1.0) and freezes the background, so not recommended.
7. **Network:** the preloader waits for the AeroShards chunk (191 KB / 63 KB gzip). Check compression, caching headers and HTTP/2 on the real host (Hostinger) in the deployment phase; localhost numbers say nothing about them.
8. **Dev server vs production:** dev loads 122 requests / 14 MB against 48 / 3.2 MB and runs StrictMode double-mounting. Judge performance on `npm run preview`.

## Testing limitations (carry into the final audit)
- Measured on one Apple M1, headless Chromium, 60 Hz, hardware GPU (ANGLE/Metal). A 120 Hz ProMotion display may still drop frames the 60 Hz test cannot see.
- Wheel events are synthetic; real trackpad inertia was not tested.
- "GPU-process CPU" is a proxy from process CPU time, not true GPU utilisation. No GPU trace was taken; the attribution to Aero Shards comes from hide/block experiments.
- The 4× throttle slows the CPU only, not the GPU.
- Safari and Firefox untested. Playwright's WebKit is not real Safari; it loaded the WebGPU shards canvas without errors.
- Phones and iPads: emulation only, no physical devices. Real touch swipe over buttons untested.
- Reduced motion, keyboard tab order and Laser Flow, Process DNA, Clients and Reviews were not re-run after Phase 1 (they were not touched by it).
- LCP/INP are not captured in headless runs; CLS was 0.

## Standing requirements for all further development
Per `CLAUDE.md`: load and apply the relevant skills (frontend-ui-engineering while building, accessibility-engineering before calling a section done, performance-optimization after heavy effects, code-review-and-quality at milestones, unslop and hallmark passes for sections), keep responsive checks at 320–1920 px, honour `prefers-reduced-motion`, add no dependencies without approval, and report only the skills actually invoked.
