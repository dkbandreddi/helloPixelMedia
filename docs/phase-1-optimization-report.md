# Phase 1 audit: performance, design and code quality

Scope: header, Aero Shards background, Hero, About Us, Services, Liquid Glass. No redesign.
All numbers come from **Playwright + Chromium with SwiftShader (software GL) on a production preview build** (`vite preview`, 1440×900 unless noted). Software GL is CPU-bound, so absolute frame times for WebGL scenes are NOT representative of an Apple Silicon GPU. WebGPU is unavailable there, so **Aero Shards ran as its CSS fallback and was never profiled**. Labels: **[M]** measured, **[I]** code inspection, **[U]** unverified.

## Executive summary
The code already had sound lifecycles. Every scene stops drawing off-screen and in hidden tabs, there are no leaks over 30 gallery cycles, and the gallery opens at a steady 16.5 ms/frame. Two changes were kept: the Three.js scene is now a separate chunk (entry JS 1,009 → 419 KB), and the shards rest while the gallery covers them. Two small fixes: a 23 px tap target and two colour literals moved to tokens. Open decisions are listed at the end. The sections are ready for the next phase once the "Tune animation" button decision is made.

## Baseline [M]
| Item | Before | After |
|---|---|---|
| Entry JS (raw / gzip) | 1,009 KB / 298 KB | 419 KB / 143 KB |
| three.js | inside entry | own chunk 526 KB / 133 KB (+ hero scene chunk 65 KB / 23 KB), loaded after first paint |
| Other chunks | AeroShards 195 KB, LaserFlow 25, PixelCard 10, About scene 11 | unchanged |
| CSS | 40.7 KB / 9.3 KB gzip | same |
| Load (local) | DCL/load 108 ms; 9 service images 490 KB | same |
| CLS | 0 | 0 |
| Console/page errors | 0 | 0 |
LCP/FCP did not report in headless, so **LCP/INP are not measured [U]**. Gallery open: modal visible 50–90 ms after click on first and later clicks, with no network requests (the 439 ms seen in the first pass was Playwright's click-actionability wait, not the page). Frames while opening: mean 16.5 ms, max 16.8 ms, five consecutive opens.

## Lifecycle findings
- **Hero (Three.js)** [M][I]: loop gated by IntersectionObserver + `visibilitychange`; 0 draws when scrolled away or tab hidden. Software-GL cost ~100 ms/frame while visible (heaviest scene; 4 lights, physical/clearcoat materials, MSAA, DPR cap 1.75). **Not changed**: would alter the look; needs a real-GPU check (instructions below).
- **About particles** [M]: ~33 ms/frame in software GL while visible, 0 draws away. It keeps drawing for ~150 px of scroll past its bottom (IO `rootMargin` 150 px, intentional so entry has no pop). Left as is.
- **Aero Shards** [I]: loop runs while visible; draws every frame because the shards always move. The `paused` prop already stops motion and, after ~30 quiet frames, all GPU work. **Change:** `ServicePreview` dispatches `hpm:gallery`; `AeroBackground` sets `paused` while the gallery is open. No context recreation (settings flow through a ref, effect deps `[]`). Event dispatch verified [M]; the actual GPU saving and freeze-under-dim look are **[U]** (needs WebGPU).
- **Services** [M]: Pixel Card and Laser Flow draw 0 when closed; after 30 open/nav/close cycles: canvases 6→6, WebGL/2D contexts 24→24, DOM nodes 1269→1272, net listener growth only the image `load/error` pairs (not accumulating beyond the 9 images), idle rAF after cycles back to baseline.
- Background rAF ~64–184/s at idle is mostly the always-registered Aero tick, GSAP ticker and LogoLoop returning early; no draws (0/s on Process/Clients).
- Ledger: *Lower Hero DPR / material cost*: not tried (visual change, unmeasurable here). *Throttle About rootMargin*: not tried (saves <1 scroll screen).

## Liquid Glass [M]
Earlier this phase: blur over a moving background cost 60 → ~30 fps in software GL on the Services panel; it ships with `--lg-svc-bf: none`. Header 14 px and About 8 px blur remain; real-GPU cost over live shards is **[U]**. The modal is portaled to `body` (outside every glass stacking context), verified.

## Code review [I]
Effects clean up their observers/listeners; no state updates in animation loops found; `import.meta.env.DEV` keeps GlassTune/ServicesTune out of the bundle (strings checked: no "Services tuning", "Liquid Glass", `__svcSetCfg` in `dist`). **Found:** the hero's original `Tune animation` playground + lil-gui (~98 refs) ships in production and is visible. Unused-dependency scan: `shadcn` and `puppeteer-core` are dev-only tooling; nothing removed.

## Changes made
- `src/components/HeroScene.jsx`: dynamic import of the scene with a cancel flag.
- `src/components/AeroBackground.jsx`, `ServicePreview.jsx`: gallery-open rest signal.
- `src/styles/services.css`: `.svc-link` min-height 44 px (was 23 px, below WCAG 2.5.8's 24 px); perimeter strokes use `var(--violet)`.
- No dependencies added or changed. Source assets untouched.

## Responsive [M]
Viewports 320, 360, 375, 390, 430, 768, 820, 1024, 1280, 1440, 1920, 2560; landscape 844×390, 932×430, 1024×768, 1180×820; zoom emulated as viewport 1152/960/720 wide (125/150/200%). Header fits and sits clear of content, Services stage stays inside its panel, particle canvas never wider than its container, no element past the viewport edge, section headings clear the floating header after anchor jumps, 0 page errors. Screenshots (320 Services/About, 390 Hero, 768 Services, 2560 Services) were viewed. Real devices and real browser zoom were not used.

## Accessibility
axe-core 4.10.2 (installed in a scratch folder, not the project): 0 violations at desktop, 390 px and reduced motion; `color-contrast` came back "incomplete" (text sits on translucent glass over a moving background) → **manual check needed [U]**. Keyboard [M]: logical tab order, visible focus on every stop, dialog traps focus, arrows navigate, Esc closes and focus returns to the card. Screen readers (VoiceOver/NVDA) **not tested [U]**. Reduced motion: page renders; hero stops after a few frames (about 150 draw calls were still counted in the 2 s after load, likely the final still frames).
**Open issue:** the fixed `Tune animation` button overlaps Services text on a 320–390 px screen (visible in `r_320_services.png`).

## Unslop / Hallmark
Hallmark linter (genre atmospheric), 65 FAIL: all gate 67/54 (uppercase labels, eyebrows) are approved exceptions. Genuine or noteworthy: gate 10a (`.nav-pill` animates `width`; contained inside the header, left as is: scaling would distort the capsule), gate 62 (pill hidden until script measures it; link states remain visible without it, so accepted), gate 48 (colour literals in glass/about/nav: glass uses channel tokens by design; two SVG literals fixed), WARN 11 (image scales inside card on hover: approved lift). Unslop was not run as a separate pass this session beyond Hallmark's signals; no further changes proposed.

## Browsers
Only Chromium (SwiftShader) tested. Safari, Firefox, Edge, iOS Safari, Android Chrome **not tested [U]**. WebGPU absence falls back to the CSS background [M]; `backdrop-filter` and `prefers-reduced-transparency` fallbacks are written but untested.

## Not done / deferred
Real-GPU profiling; 30-cycle test at mobile sizes; resize-while-gallery-open; rapid-scroll on hardware; npm advisories (deferred as instructed); LCP/INP in the field.

## Test it on your MacBook Air
1. `npm run build && npm run preview`, open Chrome at the printed URL.
2. DevTools → ⋯ → More tools → Rendering: tick *Frame Rendering Stats*; scroll the page and open/close the gallery, watching for dips below 60.
3. Performance panel → record while opening the gallery 5 times, look for tasks >50 ms and GPU lane gaps. Compare with the build before this change (`git stash`).
4. `chrome://gpu` should list WebGPU "Hardware accelerated". Try Lighthouse (mobile) for LCP/INP/CLS.

## Decisions for you
1. Hide the hero `Tune animation` button (and lil-gui, ~tens of KB) from production, e.g. only with `?tune`? Currently it is visible and covers text on phones.
2. Confirm freezing the shards under the dimmed gallery is acceptable (cannot be previewed without WebGPU).
