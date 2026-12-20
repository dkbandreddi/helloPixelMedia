# Stage 3A.2: Final cleanup and optimisation, implementation report

Baseline: `3bb872c` (Stage 3A closed). Investigation: `stage-3a-final-cleanup-investigation.md`. Evidence: `docs/audit/stage-3a2-evidence/` (scripts and JSON). Nothing was pushed or deployed. Stage 3B was not started.

## 1. Result in one paragraph

All approved items were implemented and verified except one planned benefit that turned out not to exist: the Instagram phone stills cannot be deferred on phones, tablets-in-flat-mode or reduced motion, because the phone is visible in the first viewport there, so the deferral only applies to the desktop WebGL hero. No optimisation was reverted. One regression was caught by the comparison tests and fixed before committing (CSS cascade order, section 3.1). Browser console, accessibility, keyboard and route checks are clean. Real-GPU frame rates are unchanged within noise.

## 2. Commits (this stage adds 6; 20 commits ahead of `origin/main` after the documentation commit)

| Commit | Message |
|---|---|
| `6220a53` | chore: remove legacy social hero and dead code |
| `30e3bbf` | chore: exclude development fps tooling from production |
| `73357db` | fix: resolve review gallery svg attribute warnings |
| `9ff3117` | perf: optimise footer logo and social media image loading |
| `b0f3475` | chore: archive historical media and development resources |
| (this commit) | docs: complete final production cleanup and optimisation |

Earlier in the same stage: `82d29e3` (evidence tidy) and `729625c` (investigation), both accepted.

## 3. Implemented changes

### 3.1 Legacy social hero and dead code (`6220a53`)

Deleted from the repository (all archived first, see section 5): `src/components/service/SocialHero.jsx`, `src/service-animations/infiniteScroll.js` (contained `FIN_SLOTS`), `src/data/social-tiles.js` (contained `gridTiles`), the 25 images in `public/images/social/`, and the tools `gen-social-art.mjs`, `social-art-lib.mjs`, `social-art-params.mjs`, `build-social-mosaics.mjs` and `build_living_clips.py` (its input and output folders were already gone). The `?hero=legacy` switch in `ServiceDetail.jsx` is gone, so that URL now shows the current hero (verified). `social-hero.css` was trimmed from 12,979 to 4,640 bytes (75 legacy rules removed, shared rules kept). `.chip` and the custom properties `--h-card`, `--logo-tile`, `--rx-label`, `--tv-ink`, `--tv-ink2`, `--tv-ink3` were removed. Retained as instructed: `excludedClients`, `--paper-*`, `--tx-1`, `--tx-5`, `--brand`, `--grade`, `--long`, every dynamic selector family. (`--brand`, `--grade` and `--long` were never custom properties; the earlier scan matched class names.) The exact list is in `deleted-production-and-tool-files.txt`.

**Regression found and fixed.** The first build after the CSS trim changed the layout of the static (reduced-motion) social hero: 125 px taller. Cause: in the old build the shared `social-hero.css` was a separate stylesheet linked after `social-tunnel3d.css`, so its rules won ties even though the source imported it first. With the legacy component gone the two sheets merged in source order and the winner flipped (`--smh-run` 560svh instead of 360svh). Fix: the two imports in `SocialTunnel3D.jsx` were swapped, with a comment. After the fix a computed-style comparison of the old and new build showed 0 differences (section 7).

Distribution effect (actual, clean rebuild, before the footer logo change): 252 to 225 files, 12,225,031 to 11,624,792 bytes = **−600,239 B** (the investigation had estimated −608,876 from a build without prerendered HTML). This is distribution size only; visitors never downloaded these files on the normal route.

### 3.2 FPS tool (`30e3bbf`)

`ServiceDetail.jsx` guards the effect with `import.meta.env.DEV`. Verified: production build has no `fpsMeter` chunk and no string `fps-meter` or `fpsMeter` in any JS file; `?fps` in production requests no chunk and shows no overlay; the development server still shows the overlay. The label in `fpsMeter.js` now reads `THREE.JS` (the CSS 3D comparison no longer exists).

### 3.3 Review gallery SVG (`73357db`)

`ReviewsGallery.jsx:197`: `width` and `height` moved from attributes to `style`. Console, opened review gallery, 1440 and 390 px: Chromium clean (as before), Firefox no longer logs "Unexpected value calc(100% - 1px)", WebKit no longer logs "Invalid value for <rect> attribute". Geometry identical in all three engines (rect box 559×439 at 1440, 365×439 at 390; dash offset identical).

### 3.4 Footer logo (`9ff3117`)

`public/brand/hpm-logo.webp` (lossless, `-exact`, 93,466 B; the PNG is 189,614 B). Pixel check: RGBA identical to the PNG after decoding, and composites on white and dark backgrounds identical. The WebP is used by the footer image, the footer mask, the contact phone and the About page (CrystalGenesis, particle fallback), so no route downloads both formats (verified: zero PNG logo requests on every smoke run). The PNG stays for Open Graph, Twitter and JSON-LD (`index.html`, `site.js`). Rendered screenshots of the footer logo (with the shine mask forced on), the contact-phone logo and the About logo are byte-identical between the old and new builds in Chromium, Firefox and WebKit at 1440 and 390 px (18 of 18).

Cold-cache transfer (unique URLs, 3-run waterfall, first 7 s after load): the logo costs 189,614 B before and 93,466 B after, **−96,148 B (−50.7%) on every route**, desktop and mobile.

### 3.5 Instagram phone stills (`9ff3117`)

What was found: the nine stills (462 KB) and the avatar are fetched by `createInstagramPhone` right after the atlas is ready, in the desktop WebGL hero. In flat mode (phones, reduced motion, no WebGL) the same images are real `<img>` elements inside the first viewport, so they must load at once. Therefore:

- Desktop WebGL hero: `startLoading()` now runs when scroll progress passes 0.12 (`LOAD_P` in `createSocialTunnelScene.js`), or immediately when a restored or anchored scroll position is already past it. The nine cards need the images from about p = 0.33 and the phone rises at 0.79, so the stills have most of the journey to arrive.
- Flat mode: unchanged by design (9 of 9 images loaded at load, identical to before).

Verification (`phone_defer_test.py`, `phone_defer_extra.py`, `phone-defer-*.json`): initial phone requests 9 to 0 on desktop in Chromium, Firefox and WebKit; total after the scroll journey 9 in both builds; reload at 0.9 progress loads all 9 immediately and the screenshot differs from the old build by 122 to 240 pixels (noise). Screenshots at progress 0 to 0.97, forward and reverse, normal speed and an immediate jump to 0.93, throttled to 1.6 Mbps with 150 ms latency (Chromium): differences between old and new are inside the old-versus-old noise (the same script compared the old build with itself: up to 2,981 to 5,492 pixels of 1.3 million in Chromium, 14,764 in Firefox, 10,053 in WebKit; slow-network jump at 1.5 s 88,095 old-versus-old and 108,418 old-versus-new, both timing noise; at 6 s 3,241 versus 4,129). No blank phone screen, no layout shift (the stage is a canvas), no change to the choreography code. Limits: a visitor who jumps to the end within the first second on a very slow connection can see the phone's cells fill a moment later than before; this was not visible at the tested settings, but it is the one residual risk of this change.

Measured effect: desktop social page, first 7 s: 3,772 KB to 3,213 KB (−558 KB = logo 94 KB + stills 462 KB + rounding), requests 52 to 42. Whole scroll journey: 3,772 KB to 3,675 KB (−97 KB, the logo only; the stills move from the initial window to the scroll phase, they are not removed). Mobile 390 px: 1,591 KB to 1,494 KB (−97 KB, the logo only). The phone-image saving applies to desktop visitors who do not scroll past the first chapter. It is not a saving for mobile or for anyone who scrolls the whole page.

### 3.6 Housekeeping carried over

`duplicates.json` was removed in `729625c` (superseded by `image-duplicates.json`; no document or tool referenced it). `reference.png`: recovered from `5c750fc`, archived to `03-design-references/` with its checksum, deletion committed in `b0f3475`.

## 4. Exact deletion manifest

`deleted-production-and-tool-files.txt` (35 paths: the 25 images, the three source files, the five tools, `reference.png`, `inter-base.json`). The other 140 deletions in `b0f3475` are archived files (section 5).

## 5. Archive (outside the repository)

Location: `~/Documents/Hello-Pixel-Media-Archive/` (nothing existed there before; nothing was overwritten). 175 files, 456,953,180 bytes (436 MB on disk including `README.md` and manifests).

| Folder | Content |
|---|---|
| `01-original-video-masters/` | `resources/hello-pixel-media-animated.webm` (27.6 MB) |
| `02-video-references/` | 11 supplied clips, 18 temporary Mixkit clips, 42 extracted stills |
| `03-design-references/` | `reference.png` (original social hero design brief) and three concept mock-ups |
| `04-legacy-social-hero/` | the retired hero's source, the pre-trim stylesheet, 25 images |
| `05-historical-resources/` | remaining `resources/` originals, `assets/blog-photos-replaced/` |
| `06-historical-screenshots/` | `docs/phase-1-screenshots`, `docs/performance/screenshots`, `docs/contact-hub` |
| `07-retired-development-tools/` | four art generators, `build_living_clips.py` |

Verification: for each file the script (`archive_files.py`) recorded path, destination, size and SHA-256, copied it, re-hashed the copy, checked it is readable (ffprobe for video, Pillow for images), and only then removed the repository copy. Independent checks afterwards: `shasum -a 256 -c SHA256SUMS.txt` gave 175 of 175 OK; the checksum of every archived file (174 compared) equals the SHA-256 of the committed Git blob. Restoration workflow tested on a scratch copy: restoring `video references/` and running `ingest_supplied.py` reproduced the 42 stills byte-identical to the archive and the nine phone stills and `video-assets.json` byte-identical to the repository. `README.md`, `archive-manifest.json` and `SHA256SUMS.txt` are in the archive and copied to `docs/audit/stage-3a2-evidence/`.

Kept in the repository on purpose: `assets/blog-photos/` (input of `build_blog_photos.py`) and its `CREDITS.md`, `assets/brand-src/`, `assets/retired-public-assets/`, `tools/video-atlas/` (including `INVENTORY.*`, `CREDITS.md`, `sources.json`), all stage evidence, licensing and credit files. Git history was not touched; `.git` did not shrink (about 496 MiB now, 465 MiB before, grown by the new commits and evidence).

## 6. Before and after

| Measure | Baseline `3bb872c` | Final | Change |
|---|---|---|---|
| Tracked files | 831 | 687 | −144 |
| Working tree (excl. `.git`, `node_modules`, `dist`, `graphify-out`) | about 529 MB | 73.8 MB | −455 MB (repository only) |
| `.git` | 465 MiB | 496 MiB | +31 MiB (history kept, new commits) |
| `dist/` files | 252 | 225 | −27 |
| `dist/` bytes | 12,225,031 | 11,717,189 | −507,842 |
| Image payload in `dist/` | 6,677,194 | 6,198,628 | −478,566 |
| JavaScript raw / gzip | 2,125,425 / 653,536 | 2,103,883 / 645,044 | −21,542 / −8,492 |
| CSS raw / gzip | 290,903 / 76,502 | 283,192 / 74,050 | −7,711 / −2,452 |
| Footer logo transfer (every route) | 189,614 | 93,466 | −96,148 |
| Desktop social, first 7 s (unique URLs) | 3,772 KB, 52 requests | 3,213 KB, 42 requests | −558 KB, −10 |
| Desktop social, full scroll journey | 3,772 KB | 3,675 KB | −97 KB |
| Mobile social, first 7 s and journey | 1,591 KB | 1,494 KB | −97 KB |
| Other routes, desktop and mobile (home, SEO, about, blog) | | | −94 KB each (the logo) |

gzip sizes are computed per file at level 6 over `dist/assets`, the same method that gave the 653,536 and 76,502 baseline. The three kinds of saving are separate: repository (455 MB working tree), distribution (508 KB), visitor network (94 KB per route, up to 558 KB on the desktop social page's first window). Runtime savings: none claimed.

Lab timings (Chromium, software GL, 3 cold runs per route, `waterfall-baseline.json` and `waterfall-final.json`): CLS 0 on every route in both builds; LCP identical within run-to-run spread (home 3.06 s both, which is the opening animation; other routes 0.18 to 0.59 s, differences of 2 to 24 ms inside the spread of the runs); long tasks home desktop 8 to 6, social desktop 37 to 34; TBT home desktop 479 to 590 ms and social desktop 1,166 to 1,051 ms, which are inside the variation of software-rendered runs and are not claimed as changes. DOM node counts unchanged. Real GPU (system Chrome, ANGLE Metal, Apple M1, verified): home idle 60.0 fps, mid-scroll 57.2 to 57.8, social route 60.0, social scrolling 60.0, review gallery 60.0, social to home transition about 52 fps with 8 to 12 frames over 33 ms in both builds (`hw-gpu-baseline-run*.json`, `hw-gpu-final-run*.json`). One run of this probe in each build failed to start because the headed browser was closed by the system (retried). These are lab numbers on one machine, not field Core Web Vitals.

## 7. Browser and regression results

- Build: `npm run build:static` exit 0 on a clean `dist/`; 17 routes prerendered plus `404.html` (18 HTML files); `npm audit`: 0 vulnerabilities; `scripts/verify-prerender.mjs` exit 0 (SEO page: title, canonical, description, one JSON-LD block, no noindex).
- Static checks of `dist/`: 1,173 local `src`/`href` targets, 0 missing; no `.map`, `.md`, `.log` or `.env` files; no `fpsMeter`, `SocialHero` or `/images/social/` anywhere; `sitemap.xml`, `robots.txt` and `.htaccess` byte-identical to the baseline build (two indexable URLs, `/` and `/services/seo`, drafts noindex).
- Smoke test (`smoke_all_routes.py`): 17 routes and the 404 URL, Chromium, Firefox and WebKit, 1440 and 390 px (108 runs): HTTP 200, zero console errors, zero failed requests, zero horizontal overflow, no legacy or fps resource, no PNG logo request. The only flagged items are the six `/nope` runs, because `vite preview` answers 200 with the 404 page; the generated `.htaccess` returns a real 404 (unchanged), and `404.html` is identical to the baseline apart from hashed asset names. Title, description, canonical, robots, `og:image` and JSON-LD of all 18 pages equal the baseline build.
- Layout and style: computed structural styles (display, position, margins, padding, colours, fonts, borders, z-index) of every element, at four scroll positions, in 3 engines, desktop and mobile, normal and reduced motion, on the social page and on the SEO page as a control: 0 differences after the cascade fix; reduced-motion runs compare all layout properties.
- Accessibility (`a11y_keyboard.py`, axe-core 4.14.1, WCAG 2 A and AA plus 2.1 and 2.2 AA rules): 0 violations on home (reviews in view), social service page and About, three engines, desktop and mobile (18 of 18). Tab order of the first 18 stops identical to the baseline in 18 of 18 runs; two WebKit runs differed once on the home page and were identical in four repeats (timing during the opening). axe was not run with the review gallery open; the SVG change only moves two presentation values into `style` and leaves the `aria-hidden` SVG and its markup unchanged.
- Reduced motion and fallbacks: flat hero still loads and shows all nine phone images; static hero layout identical; Safari `.mov` and WebM logo files untouched; `?hero=legacy` shows the current hero; preloader and header logo untouched.
- Known, unchanged: F8 and F9 (pause controls) remain acknowledged; WebGPU is disabled in Firefox and the shards fall back as before.

## 8. Reverted or rejected

Nothing was reverted. Not done: deferring the phone stills on phones and reduced motion (the images are visible at first paint), header poster PNG to WebP (optional, not approved), caching or compression headers (hosting), any change to the approved cinematic media. The investigation's expected distribution saving of 608,876 B was not reached in the final build because the footer WebP adds 93 KB.

## 9. Remaining limitations

Lab measurements only (software GL for network and timing runs, one Apple M1 for the GPU probe); no field data. `vite preview` is not the production server: compression, caching and 404 behaviour depend on hosting. WebKit/Safari and Firefox were tested through Playwright builds, not on devices. The residual slow-network risk of the phone deferral (section 3.5). `.git` remains large; shrinking it needs history rewriting, which was explicitly excluded. The `docs/audit/stage-3a-final-cleanup-investigation.md` figures predate this stage where they differ from the table above.

## 10. Deployment-readiness checklist

- [x] Production build, 17 routes and 404, clean `dist/`
- [x] No legacy hero or debug tool in `dist/`
- [x] Console clean in tested journeys, no failed requests
- [x] axe clean on affected pages, keyboard order unchanged
- [x] SEO metadata, canonicals, sitemap, robots, JSON-LD unchanged
- [x] Archive verified and documented
- [ ] Stage 3B decisions (hosting H1 to H8 in `stage-3a-acceptance.md`): hostname, redirects, `.htaccess` placement, compression and cache headers, WordPress coexistence
- [ ] Push to remote (not done, needs approval)
- [ ] Stage 3C post-launch verification
