# Stage 2C.2 — SEO and prerendering fixes, with repository cleanup

Date: 2026-12-20. Nothing was committed, pushed or deployed. Evidence and scripts: `docs/audit/stage-2c-evidence/`. Findings referenced (C1, H1, M1, M2) come from `stage-2c-seo-investigation.md`.

Testing environment: local macOS Apache 2.4.67 serving a copy of the production build, plus Playwright Chromium (software GL) and WebKit. The real host (LiteSpeed) and a physical device were not tested.

## 1. What changed

| Item | Change | Files |
|---|---|---|
| C1 `/services` was the empty shell with the homepage canonical | Prerendered to `services.html` with its own title, description and canonical (`/services`); rewrite rule `^services/?$ → /services.html`. The old catch-all `^(services/?)?$ → /index.html` is gone. Superseded by the closure corrections in section 7: the page is now `noindex` (meta and header) while keeping its own canonical, and stays out of the sitemap. | `scripts/prerender.mjs` |
| H1 homepage had 0 words in raw HTML | `/` is prerendered into `dist/index.html` (written last, because every other page is built from the shell). Metadata is read from the live page so it has one source. To keep first paint unchanged, the prerendered markup is `visibility:hidden` (`#root[data-prerender]`) until the app mounts; a `<noscript>` rule shows it to readers without JavaScript. | `scripts/prerender.mjs`, `src/layout/RootLayout.jsx` (clears the flag) |
| M1 `X-Robots-Tag` never fired | Header rule now matches `REDIRECT_HPM_NOINDEX` (what Apache exposes inside `.htaccess`) and the plain name. | `scripts/prerender.mjs` |
| M2 duplicate JSON-LD, and the homepage graph leaking onto other routes | Prerendered JSON-LD carries `data-page-ld`, so `usePage` replaces it instead of appending a second copy. The homepage now supplies its graph (`homeLd`, equal to the one in `index.html`, checked) so it is owned and removed when you navigate away. | `scripts/prerender.mjs`, `index.html`, `src/data/jsonld.js`, `src/pages/HomePage.jsx` |
| Build-script bug exposed by the new route | The prerender's helper server crashed on `/services` because `dist/services/` is a directory (`ERR_HTTP_HEADERS_SENT`). It now serves only real files. | `scripts/prerender.mjs` |
| Source notes shipped to production | A Vite build step removes `*.md` from `dist/` (`public/clients/SOURCES.md`, `earth/SOURCES.md`, `images/cinema/CREDITS.md`, `images/social-tunnel/CREDITS.md`). The files stay in the repo. | `vite.config.js` |

Not done (needs your input or was out of scope): hostname canonicalisation and slash/`.html` redirects, social images, schema enrichment, `/services` in the sitemap or `noindex`, the WordPress/deployment plan, M5 city spelling, and the Low items in the 2C.1 report.

## 2. Verification (one production build, `npm run build:static`)

The build was run twice: once for the SEO changes and once more after a visual regression found in testing (below). The cleanup itself did not trigger separate rebuilds.

Raw HTML (no JavaScript), local Apache:
| Route | Before | After |
|---|---|---|
| `/` | 0 words, 0 H1 | 1,676 words, 1 H1, canonical `/` |
| `/services` | 0 words, 0 H1, canonical **`/`** | 321 words, 1 H1, canonical `/services`, now `noindex` (section 7) |
| unknown path | 404 | 404 (unchanged; `/contact`, `/privacy`, `/terms`, `/nope` all 404) |
| draft pages | `noindex` meta only | `noindex` meta **plus** `X-Robots-Tag: noindex` (about, blog, 4 articles, 8 draft services) |
| `/services/seo` | indexable, no header | indexable, no header (correct) |

Other checks:
- **JSON-LD:** rendered pages now carry one block each (`/services/seo`: Organization+Service+BreadcrumbList; articles: Organization+BlogPosting+BreadcrumbList; `/` one Organization+WebSite; `/services` none). Previously the SEO page and the four articles had two copies, and `/services` inherited the homepage graph.
- **Sitemap and robots:** unchanged (two URLs).
- **Smoke test, 70 page loads:** six widths (320, 390, 768, 1024, 1440, 1920) on six key routes, 390 and 1440 on the rest, a no-WebGPU pass and a WebKit pass. Result: 0 console or page errors, 0 failed requests, 0 px horizontal overflow, exactly one H1, the prerender flag cleared after boot. This used reduced motion, so it does not exercise entrance animations.
- **Homepage handover:** layout shift 0 on desktop and 0.005–0.013 on mobile, with the bundle artificially delayed 2.5 s. I viewed the pre-JS screenshot: first paint is the plain dark background, as before. **A first version of the homepage prerender was visible before boot and showed the headline as a lavender tile; I caught it in a screenshot and added the hidden-until-boot flag above.**
- **Browser fallbacks:** header logo, motion enabled, returning visitor: Chromium loads the WebM, WebKit loads the `.mov` (HTTP 206). The no-WebGPU path loads with no errors.
- **Not covered:** physical Safari/iOS, Firefox, real GPU, LiteSpeed, entrance-animation visual comparison, a pixel-by-pixel homepage regression check.

## 3. Cleanup

### 3.1 Demo and test pages
None exist. Evidence: `src/App.jsx` registers only `/`, `/about`, `/services`, `/services/:slug`, `/blog`, `/blog/:slug` and the `*` not-found route; the only HTML file outside `dist/` and `node_modules/` is `index.html`; `public/` contains no HTML. No demo route, prerender entry or sitemap entry was found, so none was removed. The "no removed demo route returns 200 through the fallback" requirement holds trivially: no catch-all rewrite exists and unknown paths return a real 404 (verified).

### 3.2 Removal inventory
| Path | Size | Reason and evidence | Dependency/route change |
|---|---|---|---|
| `src/components/SectionHeader.jsx` | 376 B | Dead component. No importer in the import-graph scan; Graphify reports no importers; only a stale comment mentioned it. | Comment in `src/styles/tokens.css` reworded. No route change. |
| `src/layout/AppLayout.jsx` | 246 B | Dead layout. No importer (scan and Graphify). The shell is `RootLayout.jsx`. | `CLAUDE.md` said AeroBackground is "mounted in AppLayout"; corrected to `RootLayout`. |
| `center-after-1440.png` | 76,078 B | Stray tracked screenshot from Dec 13. No reference in any file (`git grep`). | none |
| `shots/` (243 files) | 198,620,961 B | Untracked, git-ignored local screenshots, all older than `package.json`; only referenced by `tools/screenshot.py`, which recreates them. Not audit evidence (that lives in `docs/audit/*-evidence`). **Moved to `~/.Trash/hpm-shots-removed-2026-12-20`, so it is recoverable until you empty the Trash.** | none |
| `src/hooks/` | empty dir | Empty, untracked. | none |
| 4 × `.DS_Store` | about 29 KB | macOS metadata, git-ignored. | none |
| `*.md` in `dist/` (4 files) | 5,168 B | Internal source notes were being shipped to production (one says permission is "UNCONFIRMED"). Excluded at build time; sources kept in the repo. | `vite.config.js` step |

Removed: 3 tracked files, 243 + 4 untracked files, 1 empty directory (250 files); 4 more files no longer reach `dist/`. All three tracked deletions are recoverable from Git (commit `339163f` and earlier).

### 3.3 Retained although they looked unused (reason)
- `src/data/articles/governance.js`: nothing imports it, but it is the blog's approvals and claims register (documentation as code, referenced in project memory). Retained.
- `src/data/video-assets.json`: only read by `tools/video-atlas/*.py` (the single source of truth for the atlas build). Retained.
- `public/images/social-tunnel/atlas-blur.webp`: the scan flagged it, but `SocialTunnel3D.jsx` builds the URL from `${DIR}atlas-blur.webp`. Used.
- All other `public/` files: 64 matched by full path, the rest by derived names. The blog images equal the manifest exactly (21 of 21, none extra), and every file in the other image folders is named in source. I could not prove any public file unused, so none was deleted. A full real-browser request trace of every route was started but stopped after about 25 minutes; the partial result was discarded rather than reported.
- `assets/` (blog originals, `blog-photos-replaced`, `brand-src`, `video-src`, `retired-public-assets`), `video references/`, `resources/`, `tools/`: original masters, retired sources kept for recovery, and the asset-build pipelines that every production data module cites. Retained by your rule.
- `reference.png` (tracked, Dec 10 initial design reference, unreferenced) and the empty `Google reviews/` folder (referenced by `.graphifyignore`, probably a drop folder): purpose uncertain, retained.
- `tools/build_living_clips.py`, `tools/make_service_placeholders.py`: their outputs are retired or replaced, but they are cited in the retired-assets credits and the 2A report; kept as recovery tooling.
- `shadcn` dev dependency: nothing imports it, but `.mcp.json`, `components.json` and CLAUDE.md depend on the shadcn tooling. Retained. No other unused dependency (all six runtime packages and the dev tools are imported).
- Selector-level dead CSS was **not** assessed: every stylesheet is reachable, and proving individual rules unused needs coverage across every state.
- Graphify graph was not rebuilt (two dead files deleted; its output is local and regenerable).

## 4. Measurements

Method: sum of apparent file bytes via `docs/audit/stage-2c-evidence/measure_repo.py`, skipping `.DS_Store`; identical script and rules before and after (`measure-before.json`, `measure-after.json`).

| Measure | Before | After |
|---|---|---|
| Working directory, excluding `.git` and `node_modules` | 702.33 MB (1,357 files) | 513.04 MB (1,115 files) |
| Same, also excluding generated dirs (`dist`, `shots`, `graphify-out`) | 495.31 MB (727 files) | 495.32 MB (732 files; the new reports and evidence added) |
| Tracked files (index entries; 3 are now deleted in the working tree) | 495.14 MB | 495.07 MB |
| Production `dist/` | 11.55 MB (255 files) | 11.66 MB (251 files) |
| `public/` | 8.26 MB (149 files) | 8.26 MB (149 files) |
| Production routes | 17 + 404 | 17 + 404 (none removed or added) |
| Pages with real content in raw HTML | 15 | 17 |
| Files removed | | 250 (plus 4 files excluded from `dist/`) |

The 189 MB drop is almost entirely the local `shots/` folder. The tracked repository and `public/` did not shrink meaningfully, because the large directories are preserved masters. `dist/` grew 0.12 MB because `/` and `/services` now carry their real markup.

## 5. Risks and notes
- The homepage prerender is the change most worth your eye in a browser. First paint was verified blank and layout shift is low, but I have not compared the booted homepage pixel by pixel with the previous build.
- The hidden-until-boot flag means a visitor whose JavaScript is enabled but fails to boot sees nothing (as before this stage). JavaScript-disabled visitors see the content through the `<noscript>` rule (section 7.2).
- (Resolved in section 7: `/services` is now `noindex`.)
- Header behaviour and rewrite rules are verified on Apache only. The production host is LiteSpeed and currently serves a WordPress placeholder.
- Because `docs/ROUTING.md` predates this change, its note that `/services` falls back to the shell is now out of date; I did not edit it.

## 6. Skills and tools used
- Ponytail (smallest change, dead-code decisions, stating what was not checked). Graphify `importers` was used to cross-check four dead-code candidates. A dependency-free import-graph scan was my own script. The accessibility and SEO checks were scripted checks, not the Accessibility Engineering workflow. No SEO, Technical SEO or Schema Markup skills exist in this environment.
- Servers: the local Apache on port 8089 is stopped (no listeners on 8089, 4173, 4181, 5173).

## 7. Final corrections and closure (2026-12-20)

### 7.1 `/services` is `noindex`
- `ServicesIndex.jsx` passes `noindex: true` and a new `keepCanonical: true` option (`src/lib/usePage.js`). The existing rule removed the canonical on every `noindex` page; this route is the one deliberate exception, as requested.
- `scripts/prerender.mjs`: the prerendered page has `<meta name="robots" content="noindex">` and `<link rel="canonical" href="https://hellopixelmedia.com/services">`; the generated rule is `RewriteRule ^services/?$ /services.html [L,E=HPM_NOINDEX:1]`.
- Verified on local Apache: `/services`, `/services/` and `/services?x=1` return 200 with `X-Robots-Tag: noindex`, the `noindex` meta, the canonical and the full prerendered HTML (321 words, one H1). The sitemap still lists only `/` and `/services/seo`.

### 7.2 Homepage rendering handover
**Mechanism: client-side replacement, not hydration.** `src/main.jsx` calls `createRoot(...).render(...)`; React discards the markup inside `#root` and builds the live page. Nothing is matched or reused, so a mismatch cannot produce a hydration error or a duplicate tree.

**What the prerendered markup is.** A snapshot of the app's own render of `/`, taken in Chromium with `prefers-reduced-motion` (so no entrance leaves content hidden), with canvases and inline animation styles removed. It is not a separate crawler representation. Until the app mounts, `#root[data-prerender]` is `visibility:hidden`, so first paint is unchanged; `RootLayout` removes the flag when the page commits; a `<noscript>` rule makes it visible when JavaScript is off. The preloader (shell markup, unchanged) and every animation are untouched.

**Equivalence (`handover-check.json`, Chromium):**
| Check | Result |
|---|---|
| Headings in raw HTML vs live DOM | 43 vs 43, identical lists |
| Links | 52 vs 52, identical lists |
| Words, raw vs live with reduced motion | 1,676 vs 1,689 (+13: punctuation and an email address split across elements) |
| Words, live with motion enabled | 2,781: the extra words are repeated copies in the looping marquees; the only distinct tokens live and not raw are punctuation. 32 distinct words in the raw HTML (service-card taglines and blog-card excerpts such as "Rank higher…", "Paid ads…", "How Hello Pixel Media…") were not in the animated DOM at sampling time; I did not establish why (they are likely drawn on card faces in motion mode). They are text the app itself renders for reduced-motion users. |
| H1 count / JSON-LD blocks / duplicate element ids / leftover `data-prerender` | 1 / 1 / none / none |

**Defect found and fixed.** The JavaScript-disabled view showed the headline as the lavender low-poly tile: the snapshot had captured the masked headline in its "ready" state, and the SVG clips it relies on had been stripped. The snapshot now removes `data-ready`, `is-live` and the reveal layers from `.masked-heading` elements, so the heading's own CSS fail-safe shows plain text after 2.5 s. Re-captured with JavaScript disabled: legible headline, no tile (screenshot `after-no-javascript-desktop.png`). Only the homepage uses this heading component; no other prerendered page is affected.

**SEO risk assessment.** Content is visually hidden only until the app mounts; a rendering crawler sees the live visible page, and a non-rendering or JavaScript-disabled reader sees the full text. The residual risk is a client with JavaScript on that never mounts the app: it would see hidden content, just as it saw an empty page before this stage. I found no other risk that justifies an architectural change, and made none.

### 7.3 Animation-enabled verification
Method: Chromium with software GL, motion enabled. A scratch copy of the pre-Stage-2C code (commit `339163f`, built with `vite build` into a scratch folder, plain empty shell) was compared with the Stage 2C.2 build. Four scenarios per build: first-time and returning visitor, at 1440 and 390 px. After the final headline fix the "after" side was re-run (`anim-compare-after-rebuild.json`).

| Check | Before (pre-2C) | After (2C.2) |
|---|---|---|
| Console errors / failed requests | 0 / 0 in all four | 0 / 0 in all four |
| Preloader completes | yes (4.3–10.1 s) | yes (4.2–10.0 s) |
| Headline visible and animates | yes | yes |
| Header logo video advances | yes | yes |
| Canvases after settle (hero scene, shards, etc.) | 8 desktop / 4 mobile | 8 desktop / 4 mobile |
| Navigate to `/about` and back | hero returns, 8 / 4 canvases | same |
| Layout shift, delayed bundle | n/a | 0 desktop, 0.005–0.013 mobile |
| `data-prerender` flag after boot | n/a | cleared |
| JSON-LD on `/about` after navigating from home | 1 stale homepage block | 0 (fixed) |

Screenshots I viewed (first frames, preloader, settled hero on desktop and mobile, services scroll position, return from `/about`, JavaScript-disabled homepage, Firefox): the lavender tile appears nowhere with JavaScript enabled, and no layout or typography difference was visible between builds apart from animation phase (icon positions, which card the carousel was showing). The after-return focus ring around the headline is the existing route-change focus behaviour; the pre-2C build shows the same.

Caveats: software GL makes timings jittery, and the first-visit preloader took 5.0 s in one "after" run and 10.0 s in another, against 10.1 s in the "before" run, so preloader duration differences are noise, not a regression. This is not real-GPU or real-device evidence, and I did not compare the pre-2C scroll-triggered animations frame by frame.

Firefox 162 (`firefox-smoke.json`, 7 loads: home at two widths, `/services`, `/services/seo` at two widths, `/blog`, the 404 page): no errors, no failed requests, no overflow, one H1, flag cleared, WebGL2 available, preloader completed in about 4 s, home screenshot viewed and correct.

### 7.4 Cleanup closure
No further unused-file investigation was done. `reference.png`, `Google reviews/`, original masters, build tools, audit evidence and all components were preserved, and the Trash copy of `shots/` was not touched. The abandoned partial asset-trace script was removed from the evidence folder.

### 7.5 Final verification (one final `npm run build:static`)
- **17 routes, raw prerendered content:** `/` 1,676 words; `/about` 514; `/services` 321; `/blog` 664; nine services 1,437–3,896; four articles 1,844–4,130; every route has exactly one H1.
- **Duplicate JSON-LD:** none. Rendered blocks per route: `/` 1, `/services/seo` 1, each article 1, all other routes 0 (`render-vs-raw-final.json`), including after client navigation.
- **Internal documentation excluded:** 0 `*.md` files in `dist/`.
- **Console errors and failed requests:** none on the 17 routes (`links-crawl-final.json`); the two expected 404 resources on not-found routes only. All internal link targets 200, 0 images without `alt`.

Final publication and indexability matrix (local Apache, generated `.htaccess`):
| Route | Meta robots | `X-Robots-Tag` | Canonical | Sitemap | Indexable |
|---|---|---|---|---|---|
| `/` | none | none | `/` | yes | **yes** |
| `/services/seo` | none | none | `/services/seo` | yes | **yes** |
| `/services` | noindex | noindex | `/services` | no | no |
| `/about` | noindex | noindex | none | no | no |
| `/blog` and 4 articles | noindex | noindex | none | no | no |
| 8 other services | noindex | noindex | none | no | no |
| 404 / unknown paths | noindex | n/a (real 404) | none | no | no |

### 7.6 Remaining limitations
- All tests are Chromium (software GL), one Firefox smoke pass and a WebKit smoke pass with reduced motion. No physical device, no real GPU, no Safari on iOS.
- The production host is LiteSpeed and currently serves a WordPress placeholder; rewrite and header behaviour is verified on Apache only. Hostname and slash redirects, social images, schema enrichment, the deployment plan and the city-spelling decision remain open (section 1, "Not done").
- Googlebot's actual rendering of the homepage was not tested (no Search Console, no live URL).
- The 32 words that appeared in the prerender but not in the sampled motion-mode DOM are explained (section 8): expected dynamic behaviour, not a content mismatch.
- `docs/ROUTING.md` was updated in the housekeeping pass (section 8).

### 7.7 Decisions
| Item | Decision |
|---|---|
| `/services` noindex, canonical kept, not in sitemap, header verified | PASS |
| Only `/` and `/services/seo` indexable | PASS |
| Homepage handover explained; no crawler-only representation; no duplicate content after boot | PASS |
| JavaScript-disabled visitors get meaningful content | PASS (after fixing the headline tile found in this check) |
| Animation-enabled comparison, desktop and mobile, vs pre-2C scratch build | PASS for what was tested; real-device and real-GPU DEFERRED |
| Firefox smoke | PASS |
| Duplicate JSON-LD, docs excluded from `dist/`, console and asset errors | PASS |
| Repository cleanup | PASS (approved) |
| LiteSpeed/production behaviour, Googlebot rendering, owner-dependent SEO items | DEFERRED |

**Stage 2C is closed.**

## 8. Housekeeping after closure (2026-12-20)

**`docs/ROUTING.md`** now describes the prerendered `/services` route, the 17 prerendered routes, the homepage handover and the publication matrix, and marks the old SPA-fallback and "proposed prerendering" sections as superseded.

**The 32 words (`stage-2d-evidence/missing_words.py`, `missing-words.json`).** Compared text nodes of the prerendered homepage with the live DOM (Chromium, software GL, 1440 and 390 px, motion and reduced motion). Cause by group:
| Group | Cause | Verdict |
|---|---|---|
| Nine service-card blurbs ("Rank higher and earn relevant organic traffic.", "Story-driven commercials and digital ads." etc.) and the 28-card total (services + articles) | **Conditional rendering plus delayed content.** `CardShowcase` mounts the card stack only after its entrance fires (`onEnter -> setShown(true)`); in reduced motion it mounts immediately. At the top of the page the live DOM has 2 card bodies; after scrolling to `#services` it has 11, and the service blurbs are all present | Expected |
| Counters such as "02 / 09" | **Markup split**: live markup is `<b>02</b> / 09`, the prerender text-node comparison split it differently | Artefact of my comparison |
| "01, Social Media Marketing. ..." and "01, Case Study. ..." | **Carousel state**: an `sr-only aria-live` region that always describes the currently active card; live shows whichever card is active | Expected |
| Five long review excerpts | **Not missing.** All 9 prerendered review texts are present exactly in the live DOM; motion mode just clones them for the marquee (36 nodes, 9 distinct). My first normalisation mismatched the typographic apostrophe and ellipsis | Artefact of my comparison |
| "hello pixel" | `StaticLogo` fallback text in the prerender; live shows the animated logo video instead | Expected |
Responsive behaviour did not change the outcome (identical groups at 390 px). No content mismatch and no defect, so no production change.

**Deferred production-readiness items (recorded, not done):** Googlebot rendering check, physical-device testing, LiteSpeed verification of `.htaccess` behaviour.
