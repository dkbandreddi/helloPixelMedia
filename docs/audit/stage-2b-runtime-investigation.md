# Stage 2B.1 — Runtime performance investigation

Date: 2026-12-19. Investigation only: no production source file was changed. Diagnostic scripts and raw results live in `docs/audit/stage-2b-evidence/` (`scripts/`, `*.json`, `hidden-sim.txt`).

## 0. Stage 2A closure (what actually happened)

I was asked to commit only the Stage 2A / 2A.1 changes. When I looked, the working tree was already clean: commit `dae1404` ("added services and blogs", author dkbandreddi, 2026-12-19 22:45, 402 files) already contains the whole working tree, including Stage 2A and 2A.1, the audit evidence (`docs/audit/`), the asset masters (`assets/brand-src/`, `assets/retired-public-assets/`), and `main` reports "up to date with origin/main". Because everything was committed together by the user, Stage 2A cannot be separated from the unrelated work after the fact, and I made no commit. Remaining working tree before this phase: clean; after this phase: only the new `docs/audit/stage-2b-*` files (untracked) plus a one-line addendum in this folder's 2A report.

Deferred and accepted (carried forward): physical Safari/iOS testing; WebKit keyboard focus; screen-reader testing; real-GPU measurements; Apache `.htaccess` verification; the unreproducible historical `dist` baseline.
Outstanding for a later SEO/prerender stage: `/services` is client-rendered only (no prerendered HTML; `.htaccess` serves the SPA shell) while 15 pages link to it.

## 1. Executive summary

- **The 78 and 150–300 callbacks per second from Stage 2A are not a frame rate and not a sign of runaway loops.** They are the sum of *several small loops each firing once per displayed frame*. At the hero the software-GL browser displays only about 26–28 frames/s, so 3 loops give about 80 callbacks/s; further down it displays 60 frames/s and 3–4 loops give 180–200.
- **About a third of the raw callbacks are GSAP's own keep-alive** (`_rafBugFix`, about 60/s whenever GSAP is loaded, near-zero cost) plus ScrollTrigger's internal 250 ms poll (4/s). Neither is ours.
- **Lifecycle management is largely sound.** Every WebGL scene pauses when offscreen and disposes on unmount; the idle LaserFlow context in the services modal draws zero frames while the modal is closed; no GL context, GSAP tween, ScrollTrigger, listener, IntersectionObserver or ResizeObserver accumulates over 10 route round-trips or 15 modal cycles; reduced motion removes every scene loop.
- **No confirmed defect worth fixing urgently.** Findings are small: boundary over-run of the About particle scene (150 px margin, by design), an always-scheduled but cheap 2D fallback background callback, an unexplained slow heap growth (about 0.2–0.35 MB per home↔about round-trip after forced GC, decelerating, no retained DOM in a heap snapshot), and continuous style writes while the services carousel is on screen.
- **The biggest limitation:** this machine has no GPU and no WebGPU adapter. The real desktop Chrome background (AeroShards, WebGPU) was never exercised; only its 2D fallback was. "Main-thread busy %" near 100% at the hero is software-GL rasterisation, not a real-device number.
- **Recommendation:** do not start broad optimisation. Measure on a real device first (section 9), then implement only the small items in section 7 that the device data supports.

## 2. Rendering and animation inventory

Method: ripgrep over `src/` for `requestAnimationFrame`, `getContext`, `three`, `IntersectionObserver`/`ResizeObserver`, `setInterval`, `<video>`, GSAP ticker/ScrollTrigger, then reading the lifecycle lines of each loop owner, then runtime confirmation (section 3). `setInterval`: none in `src/` (the only interval is ScrollTrigger's, inside the library). `requestVideoFrameCallback`: none. React Three Fiber: not used. Graphify was consulted for the logo/preloader map only; the code lines above were read directly.

| Component (file) | Technology | Loop owner / trigger | Visibility handling | Hidden tab | Reduced motion | Cleanup | Continuous rendering needed? |
|---|---|---|---|---|---|---|---|
| Hero Earth (`scene/createHeroScene.js`, `HeroScene.jsx`) | Three.js WebGL2 | own rAF, started/stopped by `setRunning` | IntersectionObserver on hero + `visibilitychange` | stops (verified, simulated) | `REDUCED` static (no loop at runtime, verified) | dispose geometry, textures, renderer, `forceContextLoss`, disconnect observers | Yes while visible (slow rotation); adaptive quality exists |
| About particles (`scene/createAboutParticleScene.js`) | Three.js WebGL2 | own rAF | IO with 150 px root margin + `visibilitychange` | stops | static | dispose + observers | Yes while visible |
| Process DNA (`scene/createProcessDnaScene.js`) | Three.js WebGL2 | own rAF, `canRun()` | IO 100 px + `visibilitychange`; `setPaused` | stops | `staticMode` | dispose + `forceContextLoss` | Yes while visible |
| Aero background (`AeroBackground.jsx`, `reactbits/AeroShards.jsx`) | vgpu WebGPU; falls back to 2D | own rAF | IO + `document.hidden` check inside tick | skips frames | `reduced` → no motion | `gpu.dispose()`, cancel | **Not measured (no WebGPU adapter here)** |
| Aero 2D fallback (`ShardsFallback.jsx`) | Canvas 2D | rAF every frame; draws only every 33 ms | early-return when `document.hidden` or a gallery covers the page | callback still scheduled, returns early | no loop | cancel + resize listener removed | Draws at 30 fps; the per-frame callback is cheap but constant |
| LaserFlow (`reactbits/LaserFlow.jsx`) in services modal and reviews gallery | WebGL2 | own rAF; `paused` prop | IO + `document.hidden`; idle = zero frames after one warm-up frame | stops | `reduce` shortens intro | dispose; releases context with `WEBGL_lose_context` on unmount | Only while the modal is open |
| PixelCard (`reactbits/PixelCard.jsx`) | Canvas 2D | own rAF while settling/active | IO (`state.visible`) | n/a | `reduce` | cancel + observers | No; wakes on interaction |
| CardSwap (`reactbits/CardSwap.jsx`, services carousel) | DOM style writes | rAF while `busy` | IO | not audited | not audited | cancel | While visible (about 17 callbacks/s, 150 DOM mutations/s) |
| LogoLoop (clients) | DOM transform | rAF while busy and visible | IO | not audited | not audited | cancel | Marquee, while visible |
| PIXEL TRACE (`lib/pixelTrace.js`) | Canvas 2D overlay | on demand: runs only while pixels are alive or the pointer moves | stops on blur/hidden | clears and stops | hidden by CSS | listeners removed | No |
| Pixel buttons (`lib/pixelButtons.js`) | Canvas 2D per button | shared loop while any is live | IO per button; stops on hidden | releases | `reduced()` | `live` map cleared per button | No |
| Footer fibre + Contact Hub (`Footer.jsx`, `lib/contactFx.js`) | GSAP tweens on SVG/DOM | GSAP shared ticker | IO + `visibilitychange`; tweens paused offscreen (verified) | paused | static final state | `gsap.context().revert()` | Only while on screen (about 830 DOM mutations/s at the bottom) |
| Reveal / ScrollTrigger (`lib/reveal.js`, `AboutSection`, `ServiceSection`) | GSAP + ScrollTrigger | `once: true` | n/a | n/a | respected | `gsap.context` | No (8 triggers, constant over round-trips) |
| Header logo (`HeaderLogo.jsx`) | `<video>` WebM/MOV | none (no frame callbacks) | `preload="none"`, starts after load + idle, pauses when hidden | paused | static PNG | n/a | Looping 29.75 s alpha video, 185 KB |
| Service-page heroes (`SocialHero`, `SocialTunnel3D`, `createLivingGallery`, SEO reactor, Google Ads, Web development scenes) | Three.js / canvas / video | own rAFs | have IO/visibility code in source | **not run in this phase** | — | — | Out of scope: homepage and route round-trip only |
| GSAP keep-alive (`gsap-core` `_rafBugFix`) | library | rAF every frame while GSAP is loaded | none | none | none | n/a | Library internal, about 0.04 ms/callback |
| ScrollTrigger poll | library `setInterval(250 ms)` → one rAF | — | — | — | — | — | Library internal |

## 3. Component-level callback attribution

Method: an init script (`scripts/instrument.js`) wraps `requestAnimationFrame` and records the calling function and line for each callback and its time. Attribution used an **unminified scratch build** (`vite build --minify false --outDir <scratch>`; one scratch line patched to expose `window.__gsap`; production source and `dist/` untouched), because minified stacks only give a chunk name. Counts below are desktop 1440x900, software GL, 4 s windows.

| State | Owner (callbacks/s, ms/s of script) |
|---|---|
| Hero top | GSAP keep-alive 28 (1.1); hero scene 28 (5.6); Aero 2D fallback 28 (3.0); ScrollTrigger poll 4. **Total about 88 = 3 loops x 28 fps + 4.** |
| About (top) | + GSAP ticker 17; About particles 17; hero still running (its section edge is touching the viewport) |
| About (mid) | hero stopped; About particles 44; CardSwap 17 |
| Services top / mid | About particles 59 at the section boundary, then **stopped** at mid; CardSwap 12–23; GSAP ticker 46 (reveal tweens) |
| Process | Process DNA 34 |
| Contact / bottom | GSAP ticker 60 (footer fibre + contact tweens, 5 ms/s); no scene loops |
| Modal open | LaserFlow 35 (6.7 ms/s) in addition to the above |
| Modal closed | **no LaserFlow callbacks** |
| Reduced motion | only GSAP keep-alive 60 + ScrollTrigger 4 = 64 |
| Mobile (390, DPR 2, emulated) | same owners; hero 47 fps-equivalent; the 2D fallback is the largest script owner at 60 Hz (4.8–5.8 ms/s) |

Answers to the questions in the brief:
- **Multiple independent loops?** Yes, by design: at most 3 to 5 at a time (GSAP keep-alive, the background, one scene, plus carousel/GSAP while those sections are visible). None runs for an offscreen scene except at section boundaries (below).
- **Previously visible sections still rendering?** Hero and About stop when their section is away. At a section edge a scene keeps running inside its margin: About particles run until the About section is more than 150 px above the viewport (observed at `#services` aligned to the top; stopped at mid-section). Hero ran while its bottom edge touched the viewport (IntersectionObserver treats an edge-touching box as intersecting).
- **Hidden modal content rendering?** No: after closing, LaserFlow produced zero callbacks, PixelCard only its idle `wake` (1.5/s), no extra DOM mutations beyond the visible carousel.
- **Duplicate listeners/tickers?** No (section 5).
- **Route navigation creating persistent loops?** No: on `/about` the hero/About/Process loops and their GL contexts are gone (live GL contexts 0); returning to `/` gives the same owners and counts as a cold load.
- **GSAP's contribution?** About one third of raw callbacks are GSAP's keep-alive plus ScrollTrigger poll; the GSAP *ticker* is awake only while tweens run (reveal tweens, footer/contact loops).
- **Does the instrumentation distort results?** Not measurably: main-thread busy at services 45.1 % without the wrapper versus 45.0–48.8 % with it, and at bottom 21.0 % versus 19.1–22.7 %. The wrapper adds no extra callbacks.
- **Callbacks versus FPS:** not equivalent. At the hero the same 3 loops produce 28/s each because software GL displays about 28 frames/s; at 60 fps the same 3 loops produce 180.

## 4. Reproducible baseline

Commands: `python3 scripts/measure.py <base-url> <out.json> --cfg desktop,mobile,reduced` (preview build on 127.0.0.1:4173); 4 s windows; heap read after two forced GCs; `main-thread busy %` is CDP `TaskDuration` (includes software-GL raster work). **Software GL (SwiftShader), headless Chromium 160, no GPU: not representative of real devices. Mobile is viewport/DPR/touch emulation, not a phone.**

### Desktop
| State | callbacks/s | main-thread busy % | script % | heap MB (post-GC) | live GL ctx | DOM mutations/s | long tasks (4 s) |
|---|---|---|---|---|---|---|---|
| hero | 85.0 | 102.3 | 1.0 | 9.4 | 3 | 1.2 | 0 |
| about | 91.5 | 75.8 | 0.9 | 10.6 | 3 | 208.0 | 4 |
| services | 200.6 | 48.8 | 1.5 | 10.2 | 3 | 149.0 | 0 |
| modal_open | 179.0 | 88.7 | 1.1 | 11.0 | 3 | 280.0 | 0 |
| modal_closed | 199.6 | 45.2 | 1.3 | 11.0 | 3 | 149.0 | 0 |
| after_5_modal_cycles | 200.2 | 45.4 | 1.3 | 11.3 | 3 | 149.2 | 0 |
| bottom | 184.6 | 19.1 | 1.2 | 12.8 | 5 | 836.8 | 0 |
| home_after_3_roundtrips_fullloads | 80.5 | 102.2 | 1.0 | 9.6 | 3 | 0.0 | 0 |
| about_route_spa | 169.2 | 8.7 | 0.9 | 9.2 | 0 | 144.0 | 0 |
| home_after_spa_return | 79.2 | 101.6 | 1.0 | 10.2 | 3 | 1.0 | 1 |
| home_after_3_spa_roundtrips | 74.5 | 101.3 | 0.9 | 10.8 | 3 | 1.0 | 4 |

### Mobile
| State | callbacks/s | main-thread busy % | script % | heap MB (post-GC) | live GL ctx | DOM mutations/s | long tasks (4 s) |
|---|---|---|---|---|---|---|---|
| hero | 138.4 | 101.6 | 1.3 | 10.2 | 2 | 0.2 | 0 |
| about | 190.8 | 100.5 | 1.5 | 10.1 | 2 | 0.0 | 0 |
| services | 172.5 | 10.4 | 1.4 | 9.7 | 2 | 107.5 | 0 |
| modal_open | 124.4 | 6.3 | 0.6 | 11.2 | 2 | 0.0 | 0 |
| modal_closed | 142.9 | 10.6 | 1.2 | 11.0 | 2 | 108.2 | 0 |
| after_5_modal_cycles | 142.5 | 11.3 | 1.2 | 11.7 | 2 | 107.5 | 0 |
| bottom | 184.0 | 17.1 | 1.5 | 12.5 | 3 | 818.8 | 0 |
| home_after_3_roundtrips_fullloads | 139.0 | 101.5 | 1.4 | 11.0 | 2 | 0.0 | 0 |
| about_route_spa | 124.0 | 3.5 | 0.7 | 7.8 | 0 | 0.0 | 0 |
| home_after_spa_return | 139.2 | 101.1 | 1.3 | 11.5 | 2 | 0.0 | 0 |
| home_after_3_spa_roundtrips | 140.7 | 100.8 | 1.3 | 12.2 | 2 | 0.0 | 0 |

### Reduced motion (desktop)
| State | callbacks/s | main-thread busy % | script % | heap MB (post-GC) | live GL ctx | DOM mutations/s | long tasks (4 s) |
|---|---|---|---|---|---|---|---|
| hero | 64.0 | 4.3 | 0.6 | 7.5 | 2 | 0.2 | 0 |
| about | 64.2 | 4.5 | 0.6 | 8.2 | 2 | 0.0 | 0 |
| services | 64.2 | 4.4 | 0.6 | 8.2 | 2 | 0.0 | 0 |
| modal_open | 64.0 | 5.6 | 0.5 | 9.4 | 2 | 0.0 | 0 |
| modal_closed | 64.0 | 4.6 | 0.6 | 9.4 | 2 | 0.0 | 0 |
| after_5_modal_cycles | 64.0 | 4.5 | 0.6 | 9.8 | 2 | 0.0 | 0 |
| bottom | 64.2 | 4.4 | 0.5 | 9.8 | 2 | 0.0 | 0 |
| home_after_3_roundtrips_fullloads | 64.2 | 4.3 | 0.5 | 7.7 | 2 | 0.0 | 0 |
| about_route_spa | 64.4 | 4.9 | 0.5 | 7.0 | 0 | 0.0 | 0 |
| home_after_spa_return | 64.4 | 5.3 | 0.6 | 8.3 | 2 | 0.0 | 0 |
| home_after_3_spa_roundtrips | 64.2 | 5.2 | 0.7 | 8.9 | 2 | 0.0 | 0 |

Other measurements:
- Instrumentation overhead and background tab: see section 3. **Background-tab throttling is not measurable here** (headless keeps `document.hidden` false). The simulation (`hidden-sim.txt`) overrides `document.hidden` and dispatches `visibilitychange`: hero, About and GSAP ticker loops stop; the 2D fallback keeps scheduling an early-return callback (a real hidden tab stops rAF altogether). This tests the app's handlers only.
- Long tasks: 0 in nearly all windows; the four at "about" and "home after round-trips" occur during section entry.
- Not measured: GPU time, frame pacing on hardware, power, thermal behaviour, real mobile CPU.

## 5. Confirmed findings

| # | Finding | Evidence | Severity |
|---|---|---|---|
| C1 | Callback counts overstate load: GSAP keep-alive plus ScrollTrigger poll are about 64/s of the total, and each scene loop adds one callback per displayed frame | section 3 | Informational |
| C2 | Visibility gating works: hero, About and Process loops stop when their sections leave the viewport; they overrun only inside their margins (About 150 px, Process 100 px) | `probe-desktop-unminified.json` | Low |
| C3 | The services-modal LaserFlow is a deliberate prewarm: chunks prefetched and a hidden 1x1 WebGL2 context mounted when the services section is within 900 px of the viewport (at 1440x900 this is already true at page load), `paused` = zero frames after one warm-up frame; it grows to 668x375 after the first open and stays allocated | `CardShowcase.jsx:170`, `ServicePreview.jsx:343`, `LaserFlow.jsx:822`, runtime | Low (about 1 context) |
| C4 | No leak of GL contexts: 3 homepage contexts per mount, 3 alive after 10 round-trips, 0 orphaned (disconnected but not lost); shader links 6 per mount (scenes are rebuilt on each mount) | `leak-slope-desktop-preview.json` | None |
| C5 | No accumulation of window/document listeners (resize 6, blur 4, pointermove 5, visibilitychange 12→13 after the modal is first used), observers (IO 34, RO 20→21), GSAP tweens (14), ScrollTriggers (8), GSAP ticker listeners (1) over 10 round-trips and 15 modal cycles | same, `gsap_retention.py` | None |
| C6 | Modal cycles: nodes flat after the first cycle (5169), listeners flat (953), heap +0.03 MB per cycle (13.05→13.33 MB over 10) | same | None / noise |
| C7 | Reduced motion removes all scene loops (2 static GL contexts remain); main thread about 4–5 % busy | baseline | None |
| C8 | While the services carousel is visible, CardSwap writes styles continuously (about 17 callbacks/s, about 110–150 mutations/s, 60 style recalcs/s); the footer/contact tweens produce about 830 mutations/s while on screen. Both stop offscreen | `measure.py` | Low; by design, only worth a look on a real device |

## 6. Suspected, not confirmed

- **S1: slow heap growth over route round-trips.** After forced GC the heap rose 8.7→11.7 MB over 10 round-trips (+1.0 MB at the first because the About chunk loads, then +0.35, +0.27, +0.16 MB per round-trip), CDP `Nodes` rose about 100 per round-trip and `JSEventListeners` about 6. `queryObjects` listed about 2,480 disconnected elements after 5 round-trips. **A full heap snapshot contradicts a DOM leak**: detached DOM nodes 17 vs 19, and the marker nodes (`logoloop__item` 134, `rv-stars` 38, `masked-heading__word` 43, `logo-tile` 98) were identical at 0 and 4 round-trips. The counters likely reflect garbage not yet swept or caches. Unresolved; needs a longer run and a physical-device check before anyone treats it as a leak.
- **S2: cost of mounting LaserFlow on demand.** Shader link time was not measurable (software GL links lazily, linkMs 0). Whether a cold mount would delay the modal opening cannot be answered here.
- **S3: AeroShards (WebGPU) cost.** Never run; it is probably the dominant continuous GPU consumer on real desktop Chrome.
- **S4: React re-render cost.** Not profiled (no React profiling build); DOM mutation rates suggest the activity is GSAP/rAF style writes, not React renders.
- **S5: service-page heroes** (social tunnel, living gallery videos, SEO reactor) were outside this phase.

## 7. Prioritised proposals (not implemented)

Scale: impact / evidence / complexity / visual risk / a11y / compat / maintainability.

| Rank | Proposal | Impact | Evidence | Complexity | Visual risk | A11y | Compat | Maintainability | Verdict |
|---|---|---|---|---|---|---|---|---|---|
| 1 | **Measure first on a real device** (Android Chrome remote debugging, a mid-range phone, plus a desktop with GPU): frame time, long tasks, GPU memory, WebGPU AeroShards | Decides everything below | S3, limits section | Low | None | None | n/a | n/a | Do first |
| 2 | Make the 2D Aero fallback schedule its rAF only when it will draw (30 fps), or pause it while an opaque scene covers it | Low (about 2–3 ms/s) | Section 3 (largest script owner on mobile) | Low | None if the cadence stays 30 fps | None | Good | Good | Only if real-device data shows it matters |
| 3 | Check CardSwap and LogoLoop have a pause for users (WCAG 2.2.2 for motion over 5 s) and that style writes use transform/opacity only | Low perf, real a11y value | C8 | Low | None | Positive | Good | Good | Audit, then decide |
| 4 | Tighten IntersectionObserver margins (About 150 px → 0 on small viewports; treat edge-touching as hidden) | Low | C2 | Low | Slight chance of a visible first-frame delay at the boundary | None | Good | Good | Defer unless device data shows a benefit |
| 5 | Keep LaserFlow's prewarm; optionally release its context a few screens past the services section | Very low (1 context) | C3 | Medium | Risk of a first-open delay | None | Good | Adds a lifecycle | Do not do now |
| 6 | Shared animation scheduler / on-demand rendering / global frame cap / resolution reduction | Unknown | None | High | Medium to high | Neutral | Mixed | Worse | **Rejected** (no evidence; against the brief) |
| 7 | Investigate S1 with a longer run on a real browser build | Unknown | S1 | Medium | None | None | n/a | n/a | Optional |

## 8. Expected benefits and regression risks

Everything the evidence supports is a small saving (a few milliseconds of script per second); the visible-quality risk of items 4 and 5 outweighs the benefit until real-device data shows a problem. Items 2 and 3 are low-risk and can be done together. There is no evidence for restructuring the animation loops.

## 9. Proposed Stage 2B.2 sequence (after your approval)

1. Real-device baseline (item 1) with the existing scripts adapted to remote debugging; record AeroShards and hero frame times, GPU memory and long tasks.
2. Decide from that data whether items 2–4 are worth doing; implement only those, one change at a time, with a before/after on the same states.
3. Re-run `measure.py` and `leak.py` on the preview build; compare against the tables in section 4.
4. Skip item 5–6 unless step 1 shows a real problem.

## 10. Testing limitations

Software GL only; no GPU, no WebGPU adapter (AeroShards untested); headless Chromium only (no Safari, Firefox or mobile browser in this phase); mobile is emulated; background-tab behaviour simulated; 4 s windows with single runs (variance not characterised, so differences under about 5 points of CPU should not be trusted); `main-thread busy %` includes software raster work; heap figures are JS heap only (no GPU memory); service-page scenes and videos not covered; React render counts not measured.

## 11. Skills and tools actually used

Loaded in this conversation and applied: Performance Optimization (measure, identify, no change without evidence), Graphify (loaded; I used direct ripgrep because the question was line-level), Ponytail (smallest change: none made). Code Review, Frontend UI Engineering, Accessibility Engineering and Unslop were loaded earlier in the session; I applied them only in the sense of reading lifecycle code, reduced-motion paths and the a11y note in proposal 3, not as formal reviews. Claude-Mem: not queried in this phase (relevant decisions were taken from the code comments). Playwright, CDP (Performance, HeapProfiler, DOMDebugger, Runtime) and a scratch unminified build were the measurement tools.

## 12. Closure (2026-12-20)

Stage 2B.1 was approved and closed together with Stage 2B.2A. The Stage 2B.2 sequence in section 9 is withdrawn: no performance changes will be made. Real-GPU findings that supersede this report's software-GL numbers are in `stage-2b-targeted-validation.md` (sections 2 and 11). F8 and F9 (motion controls) remain acknowledged, unresolved accessibility findings.
