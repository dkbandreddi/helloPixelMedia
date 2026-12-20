# Performance work log

Durable record of the performance audit and optimisation work. The full-site performance pass is **deferred until the site is feature-complete** (see [roadmap.md](roadmap.md)).

Not to be confused with `../phase-1-optimization-report.md`, an earlier, separate audit (software-GL, 12 Dec). This folder is the real-GPU audit of 13 Dec.

## Layout
- `roadmap.md`: what shipped, what is deferred, remaining recommendations, testing limits.
- `scripts/`: the Playwright measurement and regression scripts (see "Running the scripts").
- `results/`: raw JSON from the before/after runs (`before.json`, `after.json`).
- `screenshots/`: before/after crops and hero (`visual-*`, `hero-*`). Moved to the external archive in Stage 3A.2 (`~/Documents/Hello-Pixel-Media-Archive/06-historical-screenshots/`, manifest in `docs/audit/stage-3a2-evidence/`).

## Phase 1 (shipped): Aero Shards render density 1.5 → 1.0
- **Change:** `src/components/AeroBackground.jsx`, `dpr={LOW ? 1 : 1.5}` → `dpr={1}`. Only the shards renderer; count (1000 / 500 low-power), geometry, colour, speed, lighting and fallback are untouched.
- **Why:** the audit showed the Aero Shards WebGPU layer was the dominant scroll bottleneck on Retina. Hiding it, or forcing its 2D fallback, gave 0 slow frames; the frosted-glass blur, the Earth and About canvases and the main thread were not the cause.
- **Effect on resolution** (DPR 2, 1440×900): shards buffer 2160×1350 → 1440×900. Unchanged at DPR 1 and on phones/iPads (they already used 1.0).
- **Where it applies:** fine-pointer desktops wider than 820 px with DPR > 1.

### Measured result (production build, Apple M1 via ANGLE/Metal, hardware GPU, DPR 2, 1440×900, headless 60 Hz, 5 fresh-page runs each)
| Median of 5 | Before | After |
|---|---|---|
| FPS during wheel scroll | 43.0 | 58.6 |
| p95 / p99 frame time | 33.4 / 50 ms | 16.8 / 33.3 ms |
| Frames over 16.7 ms | 112 | 10 |
| Frames over 33 ms | 13 (10–23) | 1 (0–3) |
| Frames over 50 ms | 2 | 0 |
| Worst frame | 100 ms | 33 ms |
| Renderer CPU / GPU-process CPU (proxy, not GPU utilisation) | 37% / 28% | 45% / 33% (rises because fewer frames are dropped) |
| JS heap | 20.4 MB | 17.5 MB |

Janky frames (>33 ms) per scenario, 3 runs each, before → after: slow scroll 25/22/16 → 3/0/2; fast 21/25/26 → 1/1/2; upward 28/28/25 → 0/0/0; rapid direction changes 21/12/22 → 2/3/1; scroll while hovering nav 16/24/31 → 3/1/4; header nav Home→Contact 4/8/7 → 1/1/1; interrupted header nav 5/11/9 → 1/3/1.

Visual cost: at DPR 2 shard edges are softer (Laplacian-variance sharpness 32% of before; mean pixel difference 1.14/255; colour, density and glow unchanged). Identical at DPR 1, phones and iPads. Approved by the owner, subject to their manual check.

Lifecycle checks (after): buffer follows resize/orientation; WebGPU-off fallback still works; hidden-tab pause still works (GPU-process CPU 27% → 1% → 26%); canvas count 12 before and after, no new loops or contexts; shards still animate while scrolling.

## Running the scripts
Scratch environment, not part of the app (nothing here is a project dependency):
```
python3 -m venv /tmp/hpm-venv && /tmp/hpm-venv/bin/pip install playwright pillow numpy scipy && /tmp/hpm-venv/bin/playwright install chromium
npm run build && npx vite preview --port 4173
/tmp/hpm-venv/bin/python docs/performance/scripts/btn.py        # pixel buttons
/tmp/hpm-venv/bin/python docs/performance/scripts/nav.py        # header highlights (19 scenarios)
/tmp/hpm-venv/bin/python docs/performance/scripts/reg.py        # mode matrix, galleries, axe
/tmp/hpm-venv/bin/python docs/performance/scripts/phase1.py http://127.0.0.1:4173/ mytag 5   # scroll benchmark -> phase1/mytag.json
```
- Scripts assume the preview on `http://127.0.0.1:4173/`. `phase1.py` writes to a `phase1/` folder relative to where you run it, so create it first.
- `reg.py` loads axe-core from `/tmp/hpm-zKp9/axe/package/axe.min.js` (`npm pack axe-core` and unpack it, then edit the path).
- Use `--use-angle=metal --enable-unsafe-webgpu` (already in the scripts) on a Mac; software rendering gives unrepresentative numbers.
- `btn.py` and `touch.py` were updated on 13 Dec to use the remaining hero button (`.hero .btn.ghost`) after "Let's Build Something" was removed. Note: in `btn.py` the touch tap on the hero button scrolls the page, so the canvas is released at once; that is expected (use `.nav-toggle` to test the tap effect).
