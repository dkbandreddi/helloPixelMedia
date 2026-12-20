# Stage 3A.1: Final Cleanup, Dead-Code Elimination and Production Performance Investigation

> **Review round (Part II, at the end of this file) supersedes the plan in sections 18 to 20.** Corrections made in that round: byte columns relabelled as encoded bytes (section 12), `reference.png` investigated, legacy hero and FPS tool costed by simulation, perceptual image analysis completed.

Investigation only. Baseline: commit `3bb872c` on `main`, 12 commits ahead of `origin/main`, working tree ` D reference.png` (not made by this stage). Nothing was deleted, changed, committed, pushed or deployed. Evidence: `docs/audit/stage-3a-final-cleanup-evidence/`. Manifest: `deletion-manifest.json` in that folder.

Step 2 of the brief (the accessibility correction and 3A closure) was already finished in `cb8f876` and `3bb872c`, so the baseline starts there.

## 1. Executive summary

- **The production site is already lean.** Every file in `public/` is referenced by code, a template or the runtime (27 images are reachable only through the legacy hero or a `srcset`). A six-mode crawl (Chromium desktop, mobile, reduced motion, no WebGL; WebKit; Firefox) over all 18 routes requested 202 of 252 `dist/` files and had zero failed requests and zero external hosts. Only 29 non-HTML dist files were never requested, and all 29 belong to a rollback path, a dev tool or a responsive `srcset` width (section 20).
- **CONFIRMED SAFE deletions are tiny:** one 32 KB duplicate evidence JSON and one empty untracked directory. Nothing in `src/` or `public/` is CONFIRMED SAFE to delete.
- **The real weight is in the repository, not in `dist/`:** `video references/` 206 MB, `assets/video-src/` 154 MB, `resources/` 36 MB, historical screenshots about 40 MB. They are originals or regenerable sources, so they are owner decisions. `.git` is 465 MB of loose objects, and deleting files does not shrink it.
- **Runtime:** no leaks found across a home → SEO → social → blog → home tour (observers, canvases and listeners return to baseline). Work drops when leaving a route and with reduced motion.
- **Performance lab numbers are healthy** (CLS 0, FCP under 120 ms; LCP is about 3 s on the first visit because the opening runs, about 0.5 s otherwise). The heaviest route is the social service page (4.0 MB desktop, TBT about 1.1 s in software GL).
- **Recommendation:** run Stage 3A.2 as a very small housekeeping pass (Priority 1), plus optional owner decisions about repository storage. Do not expect measurable runtime gains from deletion.

## 2. Repository inventory (baseline)

| Item | Value |
|---|---|
| Tracked files | 831 |
| `src/` | 233 files (226 js/jsx/css), 2.3 MB |
| `public/` | 149 files, 8,665,779 B, no exact binary duplicates |
| Working tree excl. `.git`, `node_modules`, `dist`, `graphify-out` | about 529 MB |
| `.git` | 465 MB (1,394 loose objects, no packfile) |
| `node_modules` / `dist` / `graphify-out` | 47 MB / 12 MB / 6.7 MB |
| Production deps | gsap 3.15.1, react, react-dom, react-router 8.5.4, three 0.170.0, vgpu 0.3.1 |
| Dev deps | @vitejs/plugin-react, puppeteer-core, shadcn ^4.24.1, vite 8.4.2 (+ override `@modelcontextprotocol/server` 2.5.0) |
| Routes / HTML | 17 routes + 404 = 18 HTML files |
| `dist/` | 12,225,031 B in 252 files |

Tracked size by area: `video references` 206.5 MB (11 files), `assets/video-src` 153.8 MB (60), `docs/audit` 51.7 MB (220), `resources` 36.4 MB (20), `docs/contact-hub` 22.1 MB, `assets/blog-photos-replaced` 16 MB, `docs/phase-1-screenshots` 11.7 MB, `assets/blog-photos` 9.6 MB, `docs/performance` 8.8 MB, `public` 8.7 MB. Largest 30 files are in `largest-30.txt`. Only one exact duplicate group exists in tracked files over 20 KB (`inter-after.json` and `inter-base.json`).

Classification of areas: `src/`, `public/`, `index.html`, `package*.json`, `vite.config.js` ACTIVE PRODUCTION or REQUIRED BUILD-TIME; `scripts/` REQUIRED BUILD-TIME; `tools/` REQUIRED DEVELOPMENT (asset generators); `docs/` REQUIRED DOCUMENTATION and HISTORICAL EVIDENCE; `assets/` and `resources/` ORIGINAL MASTER; `video references/` ORIGINAL MASTER (permission unconfirmed); `graphify-out/` regenerable, git-ignored.

## 3. Production asset inventory (`dist/`)

JS 2,125,425 B (gzip 653,536), CSS 290,903 B (gzip 76,502), images 6,677,194 B (webp 4.86 MB in 100 files, jpg 1.12 MB in 27, png 0.67 MB in 7, svg 27.8 KB), video 1,886,392 B (atlas-a.mp4 1.35 MB, logo `.mov` 351 KB, logo `.webm` 185 KB), fonts 94,416 B (5 woff2), 3D models 0. Largest dist files: atlas-a.mp4, social-tunnel/atlas.webp 895 KB, index JS 772 KB, three.module 533 KB, hpm-animated-logo.mov 351 KB, earth-day-2048.jpg 321 KB.

Reference graph used: static imports, CSS `url()`, JSON, template strings, `import.meta.glob` (three globs in service components), srcset, video/poster, the Three.js scene loaders, prerender output, and runtime crawl evidence (`crawl-requests.json`) covering scroll, nav toggles, service cards, review cards, contact cards, share buttons, reduced motion and no-WebGL. The static scan alone flagged 85 files without an exact path reference. The crawl showed they are almost all built from templates or manifests and are requested at runtime. Example: `public/images/services/seo.webp` and `public/images/cinema/*-sm.webp` looked unreferenced statically and are requested at runtime. They are not unused.

## 4. Unused images

No image is CONFIRMED unused. Never requested in any mode (all UNCERTAIN, keep): `images/social/*.webp` (22 tiles, about 140 KB) and `mosaic-{left,right,ceiling}.webp` (432 KB), used only by the `?hero=legacy` CSS3D hero and by the atlas builder; `blog/steel-c-725.webp` and `steel-lead-1920.webp` (63 KB), srcset widths not chosen at the tested densities. Exact byte duplicates: none. Perceptual similarity was not run (no imagehash available), so none is claimed.

Optimisation notes (not deletions): 7 PNG files total 670 KB and would be about 252 KB as lossless WebP (all have alpha). Client logos must stay original per CLAUDE.md, so only the brand files qualify (about 160 KB). Largest rasters are within display needs (atlas 4096×2048 is a texture atlas). Not changed.

## 5. Unused videos

Nothing unused. `atlas-a.mp4` (h264, 1920×1080, 24 fps, 3.0 s, 3.6 Mbps) is requested on desktop Chromium, WebKit and Firefox; mobile/reduced/no-WebGL use `static.webp`. `hpm-animated-logo-240.webm` (vp9, 240×128, 20 fps, 29.75 s) is requested by Chromium and Firefox. `hpm-animated-logo.mov` (hevc, 384×204) is requested by WebKit only: **it is the Safari fallback and is PRESERVED**. No quality or frame-rate reduction is proposed.

## 6. Unused fonts

Five woff2 files: Instrument Sans 400/500/600/700 and Cinzel variable. All five were requested in all six modes. Weight usage in CSS: 600 (119 uses), 500 (21), 700 (5), 400 (4). No italic face is declared (one `font-style: italic` falls back to synthetic). Total 94 KB. No duplicates, nothing to remove.

## 7. Unused SVG, 3D and textures

`public/brand/hpm-lowpoly.svg` and two SVG files are referenced. No GLB/model files exist (the laptop is procedural). Earth textures: day/lights at 2048 are used on desktop, the 1024 variants on mobile, clouds/relief per tier. All requested.

## 8. Dead components, modules and exports

Module graph (`module-graph.json`): 230 source files, 220 reachable from `main.jsx`. The 10 "unreachable" files are false positives: seven are loaded through `import.meta.glob` (`service-animations/{seo,seo-journey,seo-sculptures,google-ads,web-development}.*`), `video-assets.json` is the single source of truth for `tools/video-atlas/build_video_atlas.py`, and `data/articles/governance.js` has no importer (documented as the blog approvals register, UNCERTAIN, keep). Unused named exports: `FIN_SLOTS`, `gridTiles`, `excludedClients` (PROBABLY UNUSED, each a single line) and the three `governance.js` exports. `useDisclosure.js` has consumers. `motionPref.setPaused` is exported and never called but must stay (see section 24). No debug `console.*`, commented-out code blocks, TODO or FIXME markers exist in `src/` or `scripts/`.

## 9. Dead CSS

86 class names in 15 stylesheets have no literal match in JS/JSX/JSON/HTML (`css-scan.json`). Spot checks show most are generated (`sx-c${i}`, `ct-app--${id}`, `bl-sec--${layout}`, `tv-f--${shape}`), so a naive deletion would break layouts. Truly dead candidates (`cv-s01-08`, `tv-billboard`, `f-b`..`f-t`, `.chip`) need per-selector confirmation. 16 custom properties are defined and never used (`--paper-*`, `--tv-ink*`, `--tx-1`, `--tx-5` and others). No unused keyframes. All PROBABLY UNUSED, expected saving a few KB of CSS (benefit F only). This is not a repeat of the 2D token consolidation.

## 10. Dependencies

No dependency is removable. `three`, `gsap` (ScrollTrigger and ScrollToPlugin), `react`, `react-dom`, `react-router`, `vgpu` and the Vite plugin are imported. `puppeteer-core` is used by Hallmark tooling. `shadcn` has no source imports, but `.mcp.json` runs `npx shadcn@latest mcp` for the React Bits workflow, so keep. The override `@modelcontextprotocol/server` 2.5.0 is kept. No dependency was installed (temporary tooling lived in a scratch folder).

## 11. Bundle analysis

Build with source maps in a scratch directory (`bundle-attribution.json`). Bytes by package in the generated chunks: three 398 KB, react-dom 207 KB, gsap 117 KB, vgpu 86 KB (+ @vgpu/wgsl 43 KB), react-router 38 KB. Largest app data modules: `tv-ads-content.js` 30 KB, `smm-2027.js` 29 KB, `cinema-content.js` 27 KB, `gbp-content.js` 25 KB, `meta-ads-content.js` 24 KB. Chunks: index 772 KB (react-dom, gsap), three.module 533 KB, AeroShards 195 KB (vgpu), SocialTunnel3D 81 KB, blog-editorial 76 KB. The desktop crawl fetched 54 of 56 JS chunks. The two missing are the legacy social hero and the fps meter. Code is already split per route. No duplicated library was found.

## 12. Network waterfalls

Medians of 3 cold runs per route (Chromium, software GL), plus one warm reload (`waterfall.json`). **Correction (Review round):** the byte column is `encodedBodySize` (bytes as encoded on the wire by `vite preview`, which gzips text for clients that accept gzip), not raw bytes and not hosting output; the earlier "gzip estimate" column duplicated it and was removed.

| Route (desktop) | Requests | Encoded KB | LCP ms | TBT ms | Warm transfer KB |
|---|---|---|---|---|---|
| `/` | 63 | 3,535 | 3,076 | 471 | 197 |
| `/services` | 27 | 1,115 | 2,932 | 0 | 189 |
| `/services/seo` | 43 | 1,145 | 548 | 0 | 193 |
| `/services/social-media-marketing` | 55 | 3,983 | 468 | 1,095 | 1,516 |
| `/about` | 33 | 1,414 | 564 | 0 | 191 |
| `/blog` | 39 | 1,567 | 564 | 0 | 192 |
| article | 30 | 1,190 | 444 | 0 | 190 |

Mobile (390 px): home 51 requests, 2,678 KB encoded; social 52 requests, 1,802 KB (uses `static.webp` instead of the 4096 px atlas and the video); other routes equal to desktop. The first route in a fresh context shows LCP of about 3 s: this is the brand opening (preloader), which was deliberately left intact. A warm reload revalidates everything (the preview server sends no cache headers; the generated `.htaccess` contains no caching or compression directives either, a hosting concern outside this stage). The social route warm transfer of 1.5 MB is its video and atlas, not cached by the preview server.

## 13. CPU / GPU / animation workload

Probe with instrumented rAF, timers, observers, listeners and WebGL contexts (`cpu-gpu-probe.json`). Observations (software GL, not representative of hardware): home hero has 54 live observers, 8 canvases, one playing video; leaving to `/services/seo` drops to 27 observers and 3 canvases; `/blog` 6 and 2; returning home restores 54 and 8 (**no accumulation**, so no leak). WebGL contexts created grows by about one per mount (3, 4, 5, 6, 6, 9) while live canvases stay at 2 to 8, which is consistent with contexts being released on unmount. rAF callbacks per second: 92 to 184 desktop, a steady 64 in reduced-motion mode (one shared loop), and the logo video pauses when the tab is hidden. No global FPS cap, shared scheduler or pause function is proposed.

## 14. Browser storage

`hpm-seen` (sessionStorage, preloader skip), `hpm-scroll` (sessionStorage, scroll restore), `hpm-motion` (localStorage, read-only). `setPaused` is never called, so the key is never written. Nothing is sent externally. No change proposed.

## 15. Repository clutter

`.DS_Store` untracked and ignored. `Google reviews/` is an empty untracked directory. `shots/` and `.hallmark/` are absent. `*.log` is in `.gitignore`, so three evidence logs referenced by earlier reports are not in git (`stage-2d-implementation-evidence/build-static.log`, `stage-3a-evidence/3a-build.log`, `3a-fix-build.log`): rename to `.txt`. `reference.png` shows as deleted (not by this stage): owner decision. No `.env`, secrets, sourcemaps or `.md` files are in `dist/`.

## 16. `dist/` findings

252 files; 202 requested in the crawl; 18 HTML, sitemap, robots and `.htaccess` are non-asset outputs. The 29 not requested files are listed in `not-requested-dist-files.json`. `dropNotes` in `vite.config.js` removes `.md` credit files from the build, as intended.

## 17. Performance baseline (lab, software GL)

CLS 0 on every route (SEO 0.0). FCP 44 to 112 ms. LCP about 3.0 s on the first visit of the opening, otherwise 0.4 to 0.6 s. TBT 471 ms home desktop, 396 ms home mobile, 1,095 ms social desktop (software GL rendering, so inflated). Long tasks: 7 on home and 34 on social desktop. DOM nodes: 2,756 home, 423 to 1,138 elsewhere. Repeated runs vary by under 20 ms except one mobile blog FCP outlier. The earlier gzip column in `waterfall.json` was removed (it repeated the encoded bytes). Bundle-size comparisons use the build-generated gzip totals in section 3 (JS 653,536 B, CSS 76,502 B). Lab numbers only, with no real-GPU or field data.

## 18. Prioritised plan

- **Priority 1 (safe housekeeping, minutes):** delete `inter-base.json`; remove empty `Google reviews/`; rename the three `.log` evidence files to `.txt`; decide on `reference.png`.
- **Priority 2 (small code tidy, optional):** remove the three unused one-line exports; delete the 16 unused custom properties and a handful of dead selectors after per-selector confirmation, with computed-style regression as in 2D.
- **Priority 3 (owner decisions on rollback and dev paths):** keep or retire the `?hero=legacy` hero (about 21 KB JS, 432 KB mosaics, 140 KB tiles) and `?fps` tool.
- **Priority 4 (repository storage, owner decision):** move `video references/` (206 MB) and `assets/video-src` (154 MB) outside the repo or into an archive, archive 40 MB of historical screenshots. History keeps old blobs, so `.git` stays 465 MB unless history is rewritten or the packs are compacted (`git gc`), which is a separate, non-destructive step.
- **Priority 5 (not recommended now):** PNG to WebP conversion (about 160 KB for brand files), `srcset` pruning.

## 19. Exact proposed deletion manifest

See `deletion-manifest.json` (machine-readable, with paths, bytes, reasons, confidence and benefit codes). CONFIRMED SAFE: `docs/audit/stage-2d-implementation-evidence/inter-base.json` (32,572 B), `Google reviews/` (empty). Everything else is PROBABLY UNUSED, UNCERTAIN, ORIGINAL MASTER or REQUIRED.

## 20. Expected improvements

| Change | Bytes | Benefit |
|---|---|---|
| Delete duplicate evidence JSON | 32,572 | E, F |
| Dead exports and CSS (optional) | a few KB source, under 5 KB CSS | F |
| Retire legacy social hero (optional) | about 21 KB JS + 573 KB images in `dist/` | C, E |
| Move masters out of repo (optional) | about 360 MB working tree | E |
| PNG to WebP (optional) | about 160 to 250 KB | B, C |

Runtime (A) and build time (D): none expected. The largest real network costs (three 533 KB, react-dom, atlas 895 KB, atlas-a.mp4 1.35 MB, earth textures) are all in use and are cinematic assets. Reducing them would change quality, which the brief forbids.

## 21. Regression risks

Deleting tile or mosaic images breaks `?hero=legacy`. Deleting dynamic-class CSS breaks service layouts. Removing `setPaused` blocks future F8/F9 pause controls. Removing the `.mov` breaks Safari. Renaming `.log` files requires updating the references in the reports.

## 22. Required verification for 3A.2

`npm run build:static` (17 routes), crawl diff against `crawl-requests.json` (no new 404s), computed-style and screenshot comparison on affected routes, axe clean, 15-cycle mount/unmount, `git status` limited to the manifest.

## 23. Files to preserve

Header logo WebM and Safari `.mov`, all fonts, `static.webp`, all earth variants, `resources/` and `assets/brand-src` masters, credits and `SOURCES.md` files, `.mcp.json` and `shadcn`, the `@modelcontextprotocol/server` override, all stage evidence except the exact duplicate.

## 24. Uncertain findings

`governance.js`; legacy hero and mosaics; `steel-*` srcset variants; the 86 CSS class candidates; whether the owner wants the 360 MB of source video in the repo; `reference.png`.

## 25. Limitations and tools used

Lab runs used Playwright (Chromium 160, WebKit, Firefox) with software GL (SwiftShader), so frame rates and TBT are not hardware figures. No field data. No perceptual image hashing, no `depcheck`, no `Lighthouse`. Tools actually used: ripgrep, Python scripts (Pillow, hashlib), a Node source-map script, ffprobe, cwebp (estimate only), graphify (`importers` for two files), Playwright. No skills were loaded and no agent was spawned. WebKit's `calc(100% - 1px)` SVG console error in `ReviewsGallery.jsx:197` remains an open optional fix. All preview servers started by this stage are stopped.

---

# Part II: Review round (final targeted investigation)

Baseline unchanged (`3bb872c`). Approved housekeeping was applied (section II.1); everything else below is investigation only. Servers started for this round (ports 4401 and 4402) are stopped. Tools used: ripgrep, Python (Pillow, hashlib), Node, Playwright (Chromium, WebKit, Firefox, plus system Chrome 159 for the GPU probe), ffprobe, cwebp (estimate only), graphify (`importers` only). A scratch copy of the repo (outside the project) was used to measure the legacy-hero and FPS removals; the project tree was not touched. No skills were loaded.

## II.1 Approved housekeeping (done, committed separately)

- `inter-base.json` was byte-identical to `inter-after.json` (`cmp`). No report referenced it (only the 3A.1 documents). Deleted; `inter-after.json` kept.
- `Google reviews/` (empty, untracked) removed.
- Renamed to `.txt` (they were hidden by `*.log` in `.gitignore`): `docs/audit/stage-2d-implementation-evidence/build-static.txt`, `docs/audit/stage-3a-evidence/3a-build.txt`, `3a-fix-build.txt`. References updated in `stage-2d-implementation.md` and `stage-3a-acceptance.md`. They are now tracked (18,491 B for the two 3A files).
- `waterfall.json` corrected: `gzip_est_bytes` removed, `raw_bytes` renamed `encoded_body_bytes` with a note on how it was measured.

## II.2 `reference.png`

Tracked since the first commit (`5c750fc`, 2026-12-11, "Initial homepage prototype"), never modified. 1,050,890 bytes, PNG 1036×868 RGBA. It shows a laptop with purple social-media tiles (LinkedIn, Instagram, Facebook, TikTok and others), gold coins and an orbit ring on a lavender background: the original visual brief for the hero (it matches the CLAUDE.md direction "platform colours on the tiles", "coins off by default"). Static, dynamic, build-time and documentation references: none, except two audit notes (`stage-2c-implementation.md` and `stage-3a-acceptance.md`) that call it unreferenced. It was never in `public/` or `dist/`, so it was never distributed. It serves no ongoing build or development purpose, but it is the origin of the approved design direction and may be a client-supplied reference, so it is not "conclusively obsolete". The deletion in the working tree is unexplained and stays uncommitted. It remains fully recoverable from Git (`git show 5c750fc:reference.png`, or `git restore reference.png`). Recommendation: restore it or include it in the archive set (II.11) rather than accept the deletion silently. Owner's call.

## II.3 Legacy social media hero (`?hero=legacy`)

How it is reached: `src/routes/ServiceDetail.jsx` line 22 (lazy import) and 46 (`legacy` from the query string), rendered at line 52. Only a hand-typed URL reaches it. No link, sitemap entry, prerender step or ordinary journey uses it. The current hero (`SocialTunnel3D.jsx`) fully replaces it, including its own static fallback for phones, reduced motion and no WebGL.

Exclusively legacy (all verified by importer search):

| Path | Bytes |
|---|---|
| `src/components/service/SocialHero.jsx` | 12,071 |
| `src/service-animations/infiniteScroll.js` (only importer is SocialHero; contains `FIN_SLOTS`) | 14,314 |
| `src/data/social-tiles.js` (importers: SocialHero and tools; contains `gridTiles`) | 4,028 |
| 71 of 108 rules in `src/components/service/social-hero.css` (about 8.2 KB) | 7,227 effective in the build |
| `public/images/social/` (22 tiles + `mosaic-left/right/ceiling.webp`, 25 files, requested by the legacy CSS and component only) | 573,216 |
| Tools that only produce those images: `tools/gen-social-art.mjs`, `social-art-lib.mjs`, `social-art-params.mjs`, `build-social-mosaics.mjs` | 23,134 |

Must remain: the 37 shared rules in `social-hero.css` (the current hero reuses `.smh-track`, `.smh-stage`, `.smh-world`, `.smh-copy`, `.smh-lede`, `.smh-actions`, `.smh--static` and the rest, so the file cannot be deleted, only trimmed), `SocialHold.jsx`, everything under `public/images/social-tunnel/` and `public/images/social-video/` (used by the current hero), `tools/build_tunnel_atlas.py`, `tools/build_living_clips.py` (reads `public/images/social/` as stills; check before removal, see risk) and `src/data/social-media-content.js`.

Measured by simulation (scratch copy, `vite build` only, same Vite): JS 2,125,425 → 2,103,764 B (−21,661, includes the FPS change), CSS 290,903 → 283,676 B (−7,227), WebP −572,032 B, total `dist` −608,876 B. The `SocialHero` chunk is 20,154 B raw, 7,745 B gzip. Initial network saving: 0 (the chunk and images are never fetched on the normal route). Runtime saving: none. Repository saving about 0.63 MB (0.66 MB if the four generators are archived). Preserved in Git history (this commit) and could additionally be archived as a patch.

Risk: low. Open points to check in 3A.2: `tools/build_living_clips.py` reads `public/images/social/` (its output folder `public/videos/social/` no longer exists, so the script is already dead; archive it with the generators); `assets/retired-public-assets/README.md` and CLAUDE-style comments mention the legacy hero; after removal, `?hero=legacy` simply shows the current hero. Verification: build, crawl diff (no new 404 except the removed files), axe, WebKit/Firefox/Chromium screenshots of the social route at 1440/390, `?hero=legacy` still renders the current hero.

## II.4 `?fps` tooling

Activation: `ServiceDetail.jsx` line 47: on social-hero routes, if the query string contains `fps`, `import('../lib/fpsMeter.js')` and `startFpsMeter()`. Anyone can activate it with a URL; it appends a fixed overlay and samples `requestAnimationFrame` only while scrolling (stops 400 ms after the last scroll). When inactive it registers nothing and does no work; the cost is a separate 1,072-byte lazy chunk (`fpsMeter-*.js`) that is never fetched, plus a string test per render of social routes. Not needed for production.

Proposal: guard the effect with `import.meta.env.DEV` (Vite's existing constant, no dependency). Verified in the scratch build: with `if (!import.meta.env.DEV || …) return undefined;` the production build contains no `fpsMeter` chunk and no `fps-meter` string in any chunk, so the dynamic import is tree-shaken, not just hidden. Development keeps the tool. Saving: 1,072 B of `dist`, no initial network or runtime change; it removes an unintended public debug feature. Its label text mentions `hero=three/legacy`, update it if the legacy hero goes.

## II.5 Dead-code verification

Exports (searched in `src`, `tools`, `scripts`, docs, dynamic imports and `import.meta.glob`):

| Export | Location | Result |
|---|---|---|
| `FIN_SLOTS` | `src/service-animations/infiniteScroll.js:168` | No importer; lives in a legacy-only file, goes with it (II.3) |
| `gridTiles` | `src/data/social-tiles.js:34` | No importer; legacy-only file, goes with it |
| `excludedClients` | `src/data/clients.js:31` | No importer; a documented, deliberate API ("an entry with `exclude` stays in the file but is not rendered"). Keep (UNCERTAIN, 60 B) |

Custom properties: the earlier list of 16 was imprecise. `--brand`, `--grade` and `--long` are matches inside BEM class names (`ss-card--brand`, `cv-media--grade`, `sv-hero--long`), not custom properties, so they are not dead. Of the 13 real definitions, none is read by `var()`, `getPropertyValue` or built dynamically (all `setProperty` names were listed and none matches; no `--${…}` construction exists). Defined in `tokens.css` and `tv.css` and referenced nowhere else:

- CONFIRMED dead, safe to remove (about 250 B): `--h-card`, `--logo-tile`, `--rx-label` (`tokens.css:51,57,60`), `--tv-ink`, `--tv-ink2`, `--tv-ink3` (`tv.css:3`).
- Dead but part of a documented palette (UNCERTAIN, keep): `--paper-1`, `--paper-2`, `--paper-ink`, `--paper-muted`, `--paper-accent` (the Hallmark stamp at `tokens.css:20` still describes them as in use, so the stamp is stale or the use was removed), `--tx-1`, `--tx-5` (ends of the `--tx-1..5` scale). Needs an owner decision on whether to keep the scale.

Selectors: of the 86 class names with no literal match, each family was traced. All are generated at runtime except `.chip` (`src/styles/sections.css:13`): no `class="chip"`, no `'chip'` string or data entry exists, and `.rv-chip`, `.em-chip`, `.as-chip-ad` are different classes. CONFIRMED dead (about 270 B). Dynamic and live (keep): `cv-s01..08` (`cv-s${c.no}`), `cv-svc--*` and `tv-f--*` (ratio and shape), `tv-billboard/cinema/ctv/mobile/video` (`tv-${s.k}`), `f-b/f-f/f-k/f-l/f-r/f-t` (`f-${f}` in `CrystalGenesis`), `ma-s-*` (`ma-s-${c.art}`), `ct-*`, `ft-ico--*`, `sx-c*`, `mb-c*`, `bl-sec--*`, `gb-t-*`, `gb-dest--*`, `vr--*`, `svc-side-*` (`svc-side-l/r` is built from `dir`, to be confirmed with `data-dir`), `jy-p*`, `ap-p-*`, `as-sc*` (prefix of `as-scwrap`). No restructuring proposed.

## II.6 Perceptual image analysis

Method (`image_dupes.py`, Pillow only, 333 tracked images): exact SHA-1, then 16×16 difference hash plus 8×8 average hash with aspect-ratio filter. Results (`image-duplicates.json`): no exact duplicates; 39 perceptual groups, all explained:

| Class | Action |
|---|---|
| Responsive variants (same image, several widths): blog `*-640/-1280/-1920`, `cinema/*-sm`, `services/*-480/-768/-1280`, `earth-*-1024/-2048`, `atlas-blur` ↔ `atlas` | Keep. All are chosen through srcset, media or tier logic |
| Original master ↔ optimised derivative: `assets/blog-photos/*.png` ↔ `public/images/blog/*.webp` (10 sets, 5.7 MB masters), `resources/IMG_69xx.jpeg`, `Cinematic …png`, `Neon …png` ↔ `public/images/services/*.webp` (about 10 MB) | Keep as ORIGINAL MASTERS; archive candidates (II.11), never delete |
| Master ↔ master: `resources/future kart.png` ≈ `assets/blog-photos/fk-a.png`, `resources/Steel group 2.PNG` ≈ `steel-a.png`, `resources/IMG_6928.JPG.jpeg` ≈ `assets/retired-public-assets/.../meta-ads-alt.webp` | Different compression of the same picture; not byte duplicates; keep both until an archive decision |
| Obsolete before/after iterations (screenshots): `docs/performance/screenshots/hero-before/after.png` (2×4 MB, near identical), `phase-1 after_gallery/base_gallery`, `contact-hub v3-idle` pairs, stage 2A.1, 2C screenshots | Historical evidence; archive candidates only |

Nothing is proposed for deletion on perceptual similarity alone.

## II.7 Social media service page (about 4 MB desktop)

Cold desktop, 53 requests, 3,772 KB encoded (script `social_phases.py`; phases: load = before the `load` event, idle = the following 6 s; no further requests occurred during scrolling or after clicking the page's buttons):

| Group | Before load | Idle (first 6 s) | Notes |
|---|---|---|---|
| JS | 245 KB (index) | 229 KB (three 130, AeroShards 61, SocialTunnel3D and others) | shared with other routes |
| CSS | 35 KB | | shared |
| Fonts | 92 KB | | 5 files, shared |
| Brand (footer logo PNG 185, poster 48, header webm 181) | 251 KB | 240 KB | shared on all routes |
| Tunnel atlas (`atlas.webp`, `atlas-blur`) | | 898 KB | desktop only, requested at about 0.5 s |
| `atlas-a.mp4` living video | | 1,319 KB | desktop only, requested at about 4.1 s, after the opening reveal |
| Instagram phone stills (`social-video/phone-1..9.webp`) | | 462 KB | desktop **and mobile** |
| `static.webp` fallback | | 36 KB | phones, reduced motion, no WebGL |

Mobile (390 px, dpr 2): 50 requests, 1,591 KB: same JS, fonts and brand files, atlas and video skipped (static fallback), but the 462 KB of phone stills still load. No legacy resources, preloads or duplicate downloads were found. Warm repeat: only revalidation requests, except the mp4 (range requests are not cached by the preview server; real hosting will behave differently).

Findings with estimates (none changes visual quality):

1. **Instagram phone grid images (462 KB)** are `loading="lazy"` but still download at idle, because the phone sits inside the sticky stage and is considered in view, although it only becomes visible at the end of the scroll sequence. Deferring their `src` until the scroll choreography approaches the phone would save about 462 KB of initial network on desktop and mobile (mobile page about 29% lighter). Risk: pop-in at the end of the corridor if the trigger is late; mitigate by starting the load at roughly half progress and showing the existing placeholder colour. Needs a before/after visual check. Confidence: medium.
2. **Footer logo mask `hpm-logo.png` (189,614 B, requested before `load` on every route)**: lossless WebP is 93,662 B, a saving of about 96 KB of initial network on all 17 routes. It is used as a CSS `mask` (`footer.css:22`), and WebP masks are supported by every target browser. The PNG must stay for Open Graph, Twitter and JSON-LD. Confidence: high; needs a pixel diff of the footer.
3. Header poster PNG (48,840 B → 32,296 B lossless WebP, about 16 KB per route): marginal, optional.
4. Not proposed: atlas, living video and textures are the approved cinematic media; fonts are all used; JS is shared and already split. The `.htaccess` has no caching or compression rules; that is a hosting matter and not changed here.

Real-GPU check (system Chrome 159, headed; renderer verified: `ANGLE (Apple, ANGLE Metal Renderer: Apple M1)`, WebGPU adapter apple/metal-3; `hw-gpu-probe.json`): home idle 60.0 fps, p95 frame 17.6 ms; home mid-scroll 57.6 fps; social route 60.0 fps; social scrolling 60.0 fps; review gallery open 60.0 fps; zero long tasks in every window. The 4-second window right after the social → home route change averaged 50.3 fps with 14 frames over 33 ms (the home hero and shards are being created in that window). That is one run on one machine, a lab number, not a field Core Web Vitals figure, and it does not reopen the Stage 2B conclusions.

## II.8 Steel blog images

`steel-c-725.webp` (12,468 B) and `steel-lead-1920.webp` (50,790 B) are the widest entries in their `srcset` (generated in `photos.js` from the build manifest; slots use `sizes` of `(min-width:1100px) 600px, 100vw`). Selection test (Chromium, article page): `steel-lead-1920.webp` is chosen at 1440×900 with device pixel ratio 2; the other tested conditions (360@2, 1440@1, 1920@1) pick 1280. `steel-c-725` is the native width of its square source and is chosen when a slot needs 641 to 725 device pixels. Both are legitimate; KEEP. They were not selected earlier only because the crawl used 1x desktop and dpr-2 phones.

## II.9 WebKit SVG error (`ReviewsGallery.jsx:197`)

Root cause: `<rect width="calc(100% - 1px)" height="calc(100% - 1px)">` uses `calc()` inside an SVG presentation attribute, which SVG 1.1 length attributes do not allow. Reproduced with a minimal page: WebKit logs `Invalid value for <rect> attribute width="calc(100% - 1px)"` (and for height), Firefox logs "Unexpected value … parsing width attribute", Chromium is silent. In all three engines the computed box was identical (199×99 in a 200×100 SVG), so the rendering impact today is none; the console noise is the only effect. Proposed fix: move the two values to the style property, `style={{ width: 'calc(100% - 1px)', height: 'calc(100% - 1px)' }}`. The same minimal page showed the CSS form logs nothing in any engine and gives the same 199×99 box. Visual and animation risk: minimal (same geometry, `pathLength` dash animation untouched). Verification: WebKit console clean, screenshot diff of the open gallery, laser perimeter animation check. Not implemented.

## II.10 Route-count discrepancy

17 routes are generated by the prerender (home, `/services`, `/about`, `/blog`, 4 blog articles and 9 service detail pages) plus `404.html` = the 18 HTML files in `dist`. The crawl visited those 17 routes plus `/nope`, a deliberate nonexistent URL that returns the 404 page, which makes 18 tested URLs. No extra route, query variant, development route or duplicate exists. Final production route count: 17 (2 indexable in the sitemap, the rest noindex drafts) plus the 404 page.

## II.11 Original masters and historical files (proposal, nothing moved)

| Area | Size | Who needs it | Classification | Proposal |
|---|---|---|---|---|
| `video references/` (11 mp4) | 206.5 MB | `tools/video-atlas/ingest_supplied.py` reads it (originals "only read"); `INVENTORY.json/.md`, `video-assets.json` name the files; permission status of several clips unconfirmed | ORIGINAL MASTER and required generation input | Archive outside the repo with SHA-256 manifest; keep `INVENTORY.*`; keep a short restore note in `tools/video-atlas/README.md` |
| `assets/video-src/raw/` (18 Mixkit mp4) | 84 MB | regenerable by `fetch_sources.py` (needs network) | REGENERABLE INPUT | Archive or drop after confirming the fetch script still works |
| `assets/video-src/frames/` (42 png) | 66 MB | written by `ingest_supplied.py`, read by `build_tunnel_atlas.py` | DERIVED, regenerable from `video references/` | Archive with the videos |
| `resources/` (20 files) | 36.4 MB | cited as `origin` notes in `photos.js`; masters for service and blog images; `hello-pixel-media-animated.webm` (27.6 MB) is the logo master | ORIGINAL MASTER | Archive; keep the filename list in a manifest (the `origin` strings stay valid) |
| `assets/blog-photos/` and `blog-photos-replaced/` | 25.6 MB | `tools/build_blog_photos.py` reads `blog-photos/`; credits file | REQUIRED INPUT (blog-photos), HISTORICAL (replaced) | Keep `blog-photos` and `CREDITS.md`; `blog-photos-replaced` archive candidate |
| `assets/brand-src`, `retired-public-assets` | 1.7 MB | documented READMEs | ORIGINAL MASTER / HISTORICAL | Keep |
| `docs/performance/screenshots`, `docs/phase-1-screenshots`, `docs/contact-hub` | 41.6 MB | no build or tool references | HISTORICAL EVIDENCE (before/after pairs) | Archive or recompress after owner OK |

Any archive must be a verified, recoverable bundle (per-file SHA-256 manifest committed in the repo, bundle kept outside the working tree, restore command documented). Git history is not rewritten, so `.git` stays at 465 MB and clones of history are unchanged; the benefit is a smaller working tree (up to about 440 MB). Nothing is moved until approved.

## II.12 Consolidated plan

Savings columns: R = repository bytes, D = `dist` bytes, N = initial network bytes (cold, per page load), RT = runtime. "–" means none.

**A. Approved housekeeping (done in this round)**

| Item | Action | Confidence | R | D | N | RT | Risk | Verification |
|---|---|---|---|---|---|---|---|---|
| `inter-base.json` | deleted | CONFIRMED | 32,572 | – | – | – | none | `cmp` identical |
| `Google reviews/` | removed | CONFIRMED | 0 | – | – | – | none | untracked, empty |
| three `.log` evidence files | renamed `.txt`, refs updated | CONFIRMED | +18,491 (now tracked) | – | – | – | none | `git status` |

**B. Confirmed safe dead-code removal (not yet applied)**

| Item | Action | Confidence | R | D | N | RT | Risk | Verification |
|---|---|---|---|---|---|---|---|---|
| `.chip` rule, `sections.css:13` | delete | CONFIRMED | about 270 B | about 270 B | – | – | very low | build, computed-style diff |
| `--h-card`, `--logo-tile`, `--rx-label`, `--tv-ink/2/3` | delete definitions | CONFIRMED | about 250 B | about 250 B | – | – | very low | same |
| `?fps` tool guarded by `import.meta.env.DEV` | edit `ServiceDetail.jsx:47` | CONFIRMED (build tested) | – | 1,072 | – | removes public debug hook | very low | build has no `fpsMeter` chunk |
| WebKit `calc()` attribute, `ReviewsGallery.jsx:197` | move to `style` | CONFIRMED cause | – | – | – | clean console | low | WebKit console, screenshot diff |

**C. Legacy functionality removal (approval required)**

| Item | Action | Confidence | R | D | N | RT | Risk | Verification |
|---|---|---|---|---|---|---|---|---|
| `SocialHero.jsx`, `infiniteScroll.js`, `social-tiles.js`, legacy branch in `ServiceDetail.jsx` (lines 22, 46, 52) | delete | CONFIRMED unreachable from any journey | 30,413 | JS −21,661 | 0 | none | low | build, crawl diff, axe, 3-engine screenshots |
| 71 legacy rules in `social-hero.css` | trim | CONFIRMED | about 8.2 KB | CSS −7,227 | 0 | none | low-medium (shared selectors) | computed-style diff on the social page |
| `public/images/social/` (25 files) | delete | CONFIRMED (only legacy CSS/JSX) | 573,216 | −572,032 | 0 | none | low | crawl shows no 404 |
| four social-art generators (`tools/`) | archive | PROBABLY | 23,134 | – | – | – | low | none |

Combined measured effect of B (fps only) and C: `dist` −608,876 B; initial network 0; runtime 0.

**D. Production performance improvements (approval required)**

| Item | Action | Confidence | R | D | N | RT | Risk | Verification |
|---|---|---|---|---|---|---|---|---|
| Footer mask `hpm-logo.png` → WebP mask (keep PNG for OG/JSON-LD) | add `hpm-logo.webp`, change `footer.css:22` | high | +93,662 | +93,662 | −95,952 per route (17 routes) | – | low | footer pixel diff, 3 engines |
| Defer Instagram phone stills until the scroll approaches the phone | `SocialTunnel3D.jsx:80` | medium | – | – | −462 KB on `/services/social-media-marketing`, desktop and mobile | – | medium (pop-in) | before/after visual, scroll end state, reduced motion |
| Poster PNG → WebP | optional | medium | +32,296 | +32,296 | −16,544 per route | – | low | header fallback check |

**E. Repository archival (owner decision, nothing moved)**: see II.11; up to about 440 MB working tree, 0 for `dist`, network and runtime, `.git` unchanged.

**F. Uncertain, keep for now**: `src/data/articles/governance.js` (approvals register, no importer), `excludedClients`, palette-scale tokens (`--paper-*`, `--tx-1/5`) and the stale Hallmark stamp, `reference.png`, `steel-*` srcset widths (now classified legitimate), `.htaccess` caching headers (hosting).

**G. Must remain**: header logo WebM and Safari `.mov`, fonts, `static.webp`, `atlas*.webp`, `atlas-a.mp4`, all earth variants, `social-tunnel` and `social-video` images, `cinema/*-sm.webp`, all responsive variants, `motionPref.setPaused`, `shadcn` and the `@modelcontextprotocol/server` override, licensing and credits files, original masters, all stage evidence.

Honest summary of benefit: housekeeping and archival change the repository only. The legacy removal shrinks `dist` by about 0.6 MB but no visitor ever downloads those files today. The only changes that reduce what a visitor downloads are D1 (about 96 KB on every route) and D2 (about 462 KB on the social route).
