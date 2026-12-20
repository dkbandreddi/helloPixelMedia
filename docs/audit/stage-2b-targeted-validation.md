# Stage 2B.2A — Targeted performance validation

Date: 2026-12-20. Investigation only: no production source file changed, nothing committed. Scripts and raw results: `docs/audit/stage-2b-evidence/` (new this phase: `mem_plateau.py`, `service_pages.py`, `media_tracker.py`, `marquee_a11y.py`, `aero_reduced.py`, `noop_raf.py`, and the `hw-*`, `mem-*`, `service-pages-*`, `marquee-a11y.json` results). This does not repeat the 2B.1 audit (`stage-2b-runtime-investigation.md`).

## 1. Decision summary

| # | Finding | Classification |
|---|---|---|
| F1 | This machine has a real GPU (Apple M1, Metal) and WebGPU; Stage 2B.1 simply used Playwright's software-GL "headless shell" | EXPECTED BEHAVIOUR (correction to 2B.1, section 2) |
| F2 | AeroShards (WebGPU) is the largest single main-thread item: about 100–118 ms of script per second (about 1.7–2.0 ms per frame at 60 fps) on every page, and it pauses while the services modal is open | EXPECTED BEHAVIOUR (global background by design); real-device cost DEFERRED — HARDWARE REQUIRED |
| F3 | Heap after forced GC rises about 3 MB over the first 8 round-trips, then plateaus; DOM nodes and listeners are flat | EXPECTED BEHAVIOUR (not a leak) |
| F4 | The 2B.1 node growth (3,899 to 4,905 over 10 round-trips) did not reproduce | UNCONFIRMED |
| F5 | Service pages: scenes, videos and GL contexts are released on navigation; reduced motion removes page videos and scene loops | EXPECTED BEHAVIOUR |
| F6 | Canvas 2D fallback schedules about 30 callbacks per second that return early; cost is negligible | CONFIRMED — OPTIONAL IMPROVEMENT (recommend not doing it) |
| F7 | Services carousel has a labelled pause button, hover/focus pause and reduced-motion handling | EXPECTED BEHAVIOUR (meets the intent of WCAG 2.2.2) |
| F8 | Clients and Reviews marquees move automatically with no pause control; pause is hover only (clients) or hover/focus on cards (reviews) | CONFIRMED — CHANGE REQUIRED (accessibility, not performance), subject to your reading of WCAG 2.2.2 |
| F9 | Header logo (looping 29.75 s video) has no pause control; `lib/motionPref.js` stores a "paused" preference that the logo and footer read, but nothing in `src/` ever sets it | CONFIRMED — CHANGE REQUIRED (accessibility), same caveat |
| F10 | React: 0 to 0.75 commits per second in every measured state | EXPECTED BEHAVIOUR (no change) |
| F11 | Real mobile GPU, thermal, battery and Safari/iOS behaviour | DEFERRED — HARDWARE REQUIRED |

**Recommendation:** close Stage 2B with **zero performance changes**. The only changes the evidence supports are accessibility ones (F8, F9), which are one small feature, not an optimisation, and which I will implement only if you approve them separately.

## 2. Hardware availability and limitations

Checked with a WebGL/WebGPU probe on the preview build (`scripts/gpu.py`, results in this report):

| Browser | WebGL2 renderer | WebGPU adapter |
|---|---|---|
| Playwright headless shell (what 2B.1 used) | SwiftShader (software) | none |
| Playwright Chromium 160, headed or new headless | ANGLE Metal, Apple M1 | apple / metal-3 |
| System Google Chrome 159 (headless or headed) | ANGLE Metal, Apple M1 | apple / metal-3 |

So hardware acceleration is genuinely available here and AeroShards uses its intended WebGPU renderer in system Chrome (one `webgpu` canvas; the Canvas 2D fallback is used only when `navigator.gpu` is missing, which I forced with a flag for section 5). This is one **desktop Apple M1**. It is not a phone, not a mid-range or low-end GPU, and not Safari/WebKit or Firefox. GPU time per frame is not exposed by these tools; I report process CPU time of the GPU process as a proxy only. Mobile figures from 2B.1 remain emulation.

Hardware desktop baseline (system Chrome, 1440x900, 4 s windows, `scripts/measure.py --hw`):

| State | callbacks/s | renderer proc CPU % | GPU proc CPU % | long frames (4 s) | AeroShards JS ms/s |
|---|---|---|---|---|---|
| hero | 184.6 | 25.7 | 29.0 | 1 | 117.45 |
| about | 313.6 | 30.8 | 34.4 | 0 | 98.27 |
| services | 205.1 | 29.4 | 32.1 | 0 | 115.45 |
| modal_open | 305.0 | 23.0 | 38.4 | 0 | 5.35 |
| modal_closed | 205.1 | 30.2 | 32.8 | 0 | 118.4 |
| bottom | 184.6 | 36.7 | 29.4 | 1 | 72.2 |
| about_route_spa | 151.4 | 29.2 | 38.9 | 0 | 100.3 |

Reading: the GPU process sits near 30 % of one core and the renderer near 25–37 %; there are 0–1 long animation frames (under 70 ms) per 4 s window. The AeroShards callback (`Te`, `AeroShards-*.js:726`) costs 100–118 ms/s at 60 callbacks/s, falling to 5 ms/s while the services modal is open (its `paused` prop works). Fallback path for comparison (`--nogpu`, same Chrome): renderer 15.7 %, GPU 23.4 % at the hero, so the WebGPU path costs roughly 10 more points of renderer CPU than the 2D fallback on this machine.

### Manual real-device test procedure (for you to run)

Needed: one mid-range Android phone (Chrome), optionally an iPhone (Safari) and a Windows laptop with integrated graphics. Use the production build served over HTTPS (WebGPU needs a secure context) or `npm run preview -- --host` on the same Wi-Fi and open `http://<computer-ip>:4173` (note: plain http will use the 2D fallback, which is itself a useful second reading).
1. Android Chrome: enable USB debugging; on the desktop open `chrome://inspect`, inspect the page, Performance panel, tick "Screenshots", record 15 s at each point: hero (top), About mid-scroll, Services section, Services modal open, bottom. Save each trace.
2. For each trace record: average FPS and dropped frames (Frames lane), longest long-task/long-animation-frame, and the "GPU" lane busy %.
3. Also record: `chrome://gpu` (renderer string, "WebGPU: Hardware accelerated" or not), battery percentage change over 5 minutes idle on the homepage hero, and whether the phone becomes warm.
4. iPhone: no remote traces needed; note visible stutter at the hero, About and modal, the Safari version, and whether the page uses the 2D fallback (it will on iOS before 26).
5. Send me the trace files (or screenshots of the FPS meter) and the `chrome://gpu` text; then I can decide whether items in section 8 are worth doing.

## 3. Targeted memory investigation

Method (`scripts/mem_plateau.py`): 24 SPA navigations home to about to home with 2.2 s/3.5 s waits; heap and node counts read after 3 forced GCs every 2 cycles; two controls: 24 cycles of idle time on home (no navigation), and 24 about to blog round-trips (no WebGL). System Chrome (real GPU) and, for comparison, software GL.

| Cycle | Home↔About, heap MB (hardware) | Idle on home, heap MB | About↔Blog, heap MB | Home↔About, heap MB (software GL) |
|---|---|---|---|---|
| 0 | 11.59 | 11.56 | 7.39 | 8.53 |
| 4 | 13.47 | 11.73 | 8.65 | 10.27 |
| 8 | 14.17 | 11.58 | 8.84 | 10.91 |
| 12 | 14.35 | 11.75 | 8.99 | 11.13 |
| 16 | 14.42 | 11.73 | 8.81 | 11.17 |
| 20 | 14.54 | 11.84 | 9.12 | 11.26 |
| 24 | 14.60 | 11.76 | 9.09 | 11.35 |

- **Plateau, not linear growth:** the increments per 4 cycles are +1.9, +0.7, +0.2, +0.07, +0.12, +0.06 MB, a decaying curve with a late slope of about 0.02 MB per cycle (software GL: same shape, +2.8 MB total).
- **DOM and listeners are exactly flat** after the first cycle (nodes 3,899 to 3,905; JS listeners 858 and constant; about↔blog 1,059 to 1,062 and 293 to 292).
- **Idle control** does not grow (11.56 to 11.76 MB), so growth is tied to navigation, not time.
- **Attribution:** most of the rise happens in the first four cycles (+1.9 of +3.0 MB; I did not sample cycles 1–3 separately, so I cannot isolate the first load of the About chunk); the no-WebGL about↔blog loop shows the same shape (+1.7 MB), so WebGL scenes are not responsible. A heap snapshot in 2B.1 found only 17–19 detached DOM nodes, none growing. No retaining path pointed at application objects beyond library caches (GSAP `cachingFunc` closures, canvases held by the card frame loop, 2 detached divs).
- **Verdict:** EXPECTED BEHAVIOUR; no leak diagnosed and no cleanup changes proposed. The earlier 2B.1 figure (nodes 3,899 to 4,905, +1 MB per round-trip at the start) **did not reproduce** (F4, UNCONFIRMED); the likely reason is that the 2B.1 run navigated with shorter waits while lazy sections were still mounting, but I cannot prove that.

## 4. Service-page runtime

Representative pages, all nine routes, system Chrome with real GPU (`scripts/service_pages.py`, `media_tracker.py`): top, middle and bottom of each page, then SPA navigation to `/about`.

| Page | Own WebGL contexts (top/mid/bottom) | Callbacks/s top / mid / bottom | After navigating away |
|---|---|---|---|
| social-media-marketing | 1 / 1 / 1 (the tunnel scene) | 148 / 157 / 184 | 0 contexts, 0 orphans; page videos stopped |
| seo | 0 / 1 / 1 | 185 / 184 / 184 | 0 contexts |
| web-development | 0 / 0 / 0 | 116 / 164 / 184 | 0 |
| meta-ads | 0 / 0 / 0 | 124 / 151 / 185 | 0 |
| video-production | 0 / 0 / 0 | 184 / 184 / 184 | 0 |
| tv-commercials-digital-ads | 0 / 0 / 0 | 124 / 143 / 184 | 0 |
| google-ads, mobile-app-development, google-business-profile-management | 0 | 124 / 160–184 / 184 | 0 |

- **Callback totals** are the same shape as the homepage: the AeroShards background (60/s), GSAP keep-alive (60/s), footer/contact tweens near the bottom (60/s), plus the page's own scene. There is no page where an unexplained loop runs.
- **Hidden media:** a tracker on `HTMLMediaElement.play()` and `createElement('video')` (to catch videos used as WebGL textures that are never attached to the DOM) found: social-media-marketing 3 tracked videos, 2 playing at the top of the page (header logo plus the hero clip) and 1 (the logo) once the hero is out of view; video-production and TV commercials 2 tracked, 1 playing (logo) at all positions; after navigating away only the logo plays. So page videos pause when out of view and stop on unmount.
- **Contexts:** the social tunnel and the SEO reactor release their WebGL contexts on route change (0 connected, 0 disconnected-but-not-lost).
- **Reduced motion** (4 pages sampled): no page `<video>` elements, 0 page scene contexts, callbacks drop to the AeroShards and GSAP idle loops only (60+60/s at 3–4 ms/s, versus 100+ ms/s unreduced).
- **Not covered:** the Living Gallery clip decode cost, visual correctness of reduced-motion layouts, and any page at 390 px.
- **Verdict:** EXPECTED BEHAVIOUR. No obvious performance problem.

## 5. Canvas 2D fallback assessment

Forced the fallback in system Chrome by removing `navigator.gpu` before page scripts (`--nogpu`), plus a control measuring an empty rAF callback through the same wrapper.
- **Scheduling:** the component calls `requestAnimationFrame` every display frame and returns early for 1 of every 2 frames (a 33 ms gate), plus when the tab is hidden or a gallery covers the page. So at 60 Hz about 30 of the 60 callbacks per second draw nothing. (On a 120 Hz display it is 90 empty callbacks of 120, still all at about the same per-callback cost.)
- **Cost:** an empty wrapped callback costs about 0.05 ms, and that figure includes the diagnostic wrapper's own stack-capture, so real cost is lower still: at most about 1.5 ms/s for the skipped frames (0.15 % of a core). The draw itself is about 0.2–0.3 ms per executed frame (8.3 ms/s total for the component at 30 draws/s, hero state).
- **Would event-driven scheduling preserve the exact visual behaviour?** Only if it keeps the same time step. The current code integrates with `dt = min(0.1, (t - last)/1000)` after a 33 ms gate, so a `setTimeout`/`requestAnimationFrame`-chaining change would alter pacing slightly, and timer-based loops do not sync to vsync. A rewrite that still uses rAF but skips scheduling is not possible without a timer.
- **Verdict:** CONFIRMED — OPTIONAL IMPROVEMENT with a benefit under 0.2 % of a core and a small visual-pacing risk. **Recommend: do not implement.**

## 6. Carousel and marquee accessibility

WCAG 2.2.2 Pause, Stop, Hide (Level A): moving content that starts automatically, lasts more than five seconds and is presented alongside other content needs a way to pause, stop or hide it, unless essential. (This is my engineering reading of the criterion, not legal advice or a compliance audit; no assistive technology was used.)

| Component | Moves automatically | Mechanism found (verified at runtime in Chrome) | Reduced motion | Keyboard | 2.2.2 |
|---|---|---|---|---|---|
| Services carousel (`CardShowcase`/`CardSwap`) | autoplay every 4 s | Visible button "Pause automatic swapping" with `aria-pressed`; pauses on hover and while focus is inside; arrow keys change card | starts paused; button reads "Resume automatic swapping" | arrows, button reachable | Met |
| Clients marquee (`ClientsSection`, 2 `LogoLoop` rows) | yes, about 35 px/s | Pauses on hover only (0 px movement while hovered); no button; no focusable item inside (logos are not links), so keyboard users cannot reach a pause | replaced by a static grid (no marquee element) | nothing to focus | **Not met** by a pause control: hover is a pointer-only mechanism |
| Reviews marquee (`ReviewsSection`) | yes, about 33 px/s | Pauses on hover and when a card is focused (9 focusable cards); no button | static grid | cards focusable | Partly met (keyboard focus pauses), touch users have no pause |
| Header logo video | looping 29.75 s alpha video | none; `motionPref.js` stores a pause preference that `HeaderLogo` and `Footer` read, but no UI or code calls `setPaused` | static PNG | n/a | Not met |
| Hero Earth, Aero background, About particles, footer fibre | slow decorative motion | none individually | static / no loop | n/a | Same question applies to continuous decorative scenes; most practical fix is one global control |

Distinction: F7 is fine. F8 and F9 are **accessibility** matters, independent of performance. A single "Pause animations" button (Footer or header) wired to the existing `motionPref` store, honoured by LogoLoop, the header logo, the footer fibre and optionally the scenes, would cover all rows with one control. I have not designed or built it.

## 7. React rendering

Counted React commits using a `__REACT_DEVTOOLS_GLOBAL_HOOK__` shim (`instrument.js`, works only against the production bundle's host hook): hero 0/s, about 0/s, services 0.5/s, modal open 0/s, 5 modal cycles 0.75/s, bottom 0/s. DOM mutation activity (150–830/s on services and the footer) comes from GSAP and rAF style writes, not from renders. No evidence of unnecessary rendering; no memoisation or restructuring proposed.

## 8. Prioritised recommendations

| Priority | Item | Benefit | Evidence | Complexity | Visual risk | Decision |
|---|---|---|---|---|---|---|
| 1 | Close Stage 2B with no performance changes | Avoids regressions | Sections 3–5, 7 | none | none | Recommended |
| 2 | Real-device run (procedure in section 2) | Settles F2 and F11 | Section 2 | Your time, 30 min | none | Your call; only needed if you suspect device slowness |
| 3 | One global "Pause animations" control, wired to `motionPref`, honoured by LogoLoop, header logo and footer (scenes optional) | Accessibility (WCAG 2.2.2) for F8, F9 | Section 6 | Medium, new UI element and about 5 files | Low (new button needs design approval; animations unchanged when on) | Needs your approval and a design decision |
| 4 | Event-driven 2D fallback scheduling | under 0.2 % of one core | Section 5 | Low-medium | Small pacing risk | Not recommended |
| 5 | Anything touching AeroShards, hero, About, modal prewarm, loops, resolution | unknown | none against | high | high | Rejected (also barred by your constraints) |

## 9. Limitations

One desktop Apple M1; Chrome 159/160 only; no mobile device, Safari, Firefox or Windows GPU; GPU time is a process-CPU proxy; 4 s windows and single runs for the CPU tables (differences under about 5 points should not be trusted); memory loop covers home/about/blog only; service-page visual correctness not reviewed; WCAG reading is not a conformance audit; no screen-reader testing.

## 10. Skills actually applied

Performance Optimization (baseline, attribution, "no evidence, no change", keep/revert gate), Accessibility Engineering (the 2.2.2 review, keyboard and reduced-motion checks), Ponytail (smallest outcome: zero code changes, one optional feature isolated). Code Review, Frontend UI Engineering and Unslop were loaded earlier in the session; I used them only to read the lifecycle and control code, not as formal passes. Graphify and Claude-Mem were not used in this phase.

## 11. Final closure decision (2026-12-20)

Stage 2B.1 and Stage 2B.2A are approved and formally closed.

- No performance-related production changes.
- No global "Pause animations" control, no new pause buttons or motion toggles, no accessibility toolbar. Recommendation 3 in section 8 is declined.
- No changes to existing animation behaviour or visual design. Existing reduced-motion support and component controls stay as they are.
- **F8 and F9 are acknowledged, unresolved accessibility findings.** The clients and reviews marquees and the header logo video have no pause control. This report does not claim WCAG conformance (it is an engineering reading of WCAG 2.2.2, not a conformance audit).
- Deferred and unmeasured, unchanged: phones, Safari, Firefox, Windows graphics, battery and thermal behaviour, screen readers.
- Next stage, awaiting approval: SEO and static prerendering.
