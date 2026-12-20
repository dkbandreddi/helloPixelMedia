# Stage 2D.2: Design system and code quality implementation

Status: **APPROVED AND CLOSED (Stage 2D complete)**. Committed locally in two commits, not pushed, not deployed. All preview servers stopped. Evidence in `docs/audit/stage-2d-implementation-evidence/`. Baseline for every comparison is the pre-2D.2 state (commit `883cce1`, built to a scratch `base-dist`).

## 1. Changes made (2D.1 plan, section 11)

| Item | Result |
|---|---|
| 1 Unused imports | Removed in `ClientsSection`, `ReviewsSection`, `ServicesMenu`, `GbpSections`, `SocialSections`, `articles/steel-group.js`. |
| 2 Duplicate `.sr-only` | Removed from `social-tunnel3d.css`; the identical rule in `nav.css` (imported globally in `main.jsx`) remains. |
| 3 `--elevated` / `--smoked` | Literal fallbacks of undefined variables replaced with existing tokens. No new values invented. |
| 4 `--container` | New token `1320px`; 17 declarations use it. The 1240px measure is untouched. |
| 5 Colour literals | Exact-match literals and lavender-alpha values moved to tokens (`--lavender-rgb`, existing colour tokens). Same values, so no visual change. Per-service local palettes not merged. |
| 6 Dead CSS | See section 2. |
| 7 `useDisclosure` | New `src/components/useDisclosure.js`; seven card components use it. Markup unchanged. |
| 9 `CLAUDE.md` | Dependency lines updated to the dependency policy. |

Not changed, by design: item 8 (SEO amber `#F4B740`), item 10 (blog `!important`), 11, 12. No dependency added (`package.json` and lockfile untouched), no animation changed or paused.

## 2. Dead-CSS diff review

Method: for every deleted rule, searched the whole repo (JSX, JS, data, HTML; excluding only `node_modules`, `dist`, docs, `public`) for the class name, and checked for dynamically built class names (`bl-sec--${layout}`, `bl-ed-s${k}`; the only template classes in the blog and nav code). Result after the edit: zero references anywhere to any removed class.

| Removed | Original declaration | Why it was safe |
|---|---|---|
| `blog.css` `.bl-count`, `.bl-feat*`, `.bl-card*`, `.bl-gallery`, `.bl-more` and their responsive/hover variants | Old gallery/featured listing layout | No JSX emits these classes; `/blog` now renders `.bl-ed` sections. |
| `blog.css` `.bl-feat-img,.bl-card-img,.bl-hero-img` shared rule | `object-fit` rule shared with the article hero | **Kept** for `.bl-hero-img`: `.bl-hero-img :is(img,svg){display:block;width:100%;height:100%;object-fit:cover}` is byte-for-byte the original declarations (`BlogArticle.jsx` uses the class). Only the two dead selectors were dropped; the box rule was never applied to `.bl-hero-img`. |
| `blog-editorial.css` `.bl-ed--panorama .bl-ed-lead figcaption` | Caption moved to bottom-left | `bl-ed--panorama` is never emitted. The panorama layout renders as `bl-sec--panorama`; `Blog.jsx:121` only emits `bl-ed--lead-left`. |
| `about.css` `.about-soon*` | Old "coming soon" stub | No reference; `/about` is built. |
| `sections.css` `.sec-head` | Max-width heading wrapper | No reference. |
| `service-pages.css` `.sv-nav-h` | `display:none` heading | No reference (the live nav heading is `.mm-h`). |
| `service-pages.css` `.sv-kicker` | Gold kicker | No reference. |
| `aura.css` `.au-done*` | Progress-bar decoration | No reference. |
| `social-tunnel3d.css` `.sr-only` | Visually hidden helper | Identical rule remains in `nav.css`, loaded on every route. |

The earlier finding that "several selectors were live" was a grep that matched the selectors' own definitions, plus live selectors with similar names (`.bl-hero-img`). It is resolved: no live selector lost a declaration. **No declaration was restored**, since none failed the check. The remaining modified lines in the diff are token substitutions only (`1320px` to `var(--container)`, `rgb(196 181 253/a)` to `rgb(var(--lavender-rgb)/a)`), which the computed-style diff confirms are value-identical.

## 3. Visual regression

Setup: Chromium (SwiftShader), DPR 1, viewports 1440x900 and 390x900, `prefers-reduced-motion: reduce`, same scroll-through to load lazy content, 3.5 s settle. Routes: `/`, `/about`, `/blog`, a blog article, `/services/seo`, `/services/meta-ads`, `/services/video-production`, `/services/mobile-app-development` (16 full-page screenshots per build). A second baseline run (baseline vs baseline) measured the noise floor.

- 14 of 16 pairs are **pixel-identical** (exact diff, no threshold).
- `blog-1440`: 16 pixels differ by at most 1/255 in one channel, a 3x18 px area beside the filter chips. Baseline vs baseline is identical here, so it is an after-change difference, but imperceptible; most likely a rounding difference in a converted alpha colour. Inspected side by side (`blog-pair.png`): no visible change.
- `home-1440`: hero/WebGL region differs, max 4/255 after-vs-baseline, while baseline vs baseline differs by up to 32/255. This is WebGL noise, not a regression.
- Animations enabled: full-page pixel comparison is not meaningful (WebGL, video, timed motion), so it was not done. The card interaction parity check (click, Enter, focus, both motion settings, 7 service pages) is identical before and after, and no console errors appeared with animations on (section 5).
- Computed-style snapshot: 36,259 elements across 17 routes at 1440, **0 changed**.

## 4. Static build (`npm run build:static`)

Exit 0, full output kept in `build-static.txt`. Only warning: the existing chunk-size warning for `index` (772 kB), unchanged.

- 17 routes prerendered (`/`, `/services`, 9 service pages, `/about`, `/blog`, 4 articles). All have meaningful content; word counts per route are **identical to the baseline build**.
- One `<h1>` on every route.
- Only `/` and `/services/seo` are in `sitemap.xml` and carry a canonical without `noindex`; `/services` is `noindex` with its canonical; every other route has `noindex`. Identical to the baseline output, so the Stage 2C publication policy is unchanged.
- JSON-LD: one block each on `/`, `/services/seo` and the four articles, no duplicates.
- No `.md` files in `dist/`; `robots.txt`, `sitemap.xml`, `.htaccess` present.
- No missing local `src`/`href` targets on any of the 17 pages.

## 5. Console and content

17 routes, 1440 wide, animations on, scrolled: **0 console errors, 0 page errors, 0 failed requests, 0 HTTP >= 400, one H1 each**, for both builds (`cons-base.json`, `cons-after.json`).

## 6. Bundle and CSS sizes (static build before vs after, same config)

| Metric | Before | After | Delta |
|---|---|---|---|
| Total `dist/` | 12,228,611 | 12,226,495 | -2,116 |
| JavaScript | 2,125,451 | 2,125,493 | +42 |
| CSS | 293,118 | 290,903 | -2,215 |
| JS gzip (level 6) | 653,278 | 653,529 | +251 |
| CSS gzip (level 6) | 76,960 | 76,502 | -458 |

Chunk changes: new `useDisclosure` chunk (271 B); seven section chunks shrink by 36-42 B each; `ServiceDetail` +59 B; `blog-editorial.css` -1,748 B; `mobile-hero.css` -263 B; `service-pages.css` -160 B; `social-hero.css` +105 B (literal replaced by a longer `var()` reference). All other differences are hash renames only. The per-item "JS byte-identical for items 1 and 2" criterion cannot be isolated now because the items are combined; the combined JS change is +42 B.

## 7. Hallmark

Comparable static run (`src/styles/*.css`, `src/components/*.jsx`, `index.html`, atmospheric): **464 FAIL before, 443 after** (`hl-base.txt`, `hl-after.txt`); no new gate appeared. The earlier 1016 to 1047 figures are **not comparable**: that run covered 155 files and its scope was not reconstructed. No change was made solely to improve the score.

## 8. SEO gold (deferred)

Amber `#F4B740` is unchanged. The comparison was prepared in an isolated scratch copy only: Decision: **retain amber; no production colour change approved.** Evidence kept: two representative before/after pairs (`gold-shots/seo-hero-1440-reduce.png`, `seo-hero-390-reduce.png`) and `summary.json`. The other 16 comparison images (18 captured, no page errors) were moved out of the repository to `~/hpm-stage-2d-gold-shots-backup/`.

## 9. Final source-file changes

31 tracked files modified (83 insertions, 125 deletions) plus new `src/components/useDisclosure.js`. Untracked docs: this report and `stage-2d-implementation-evidence/` (about 2.4 MB after cleanup).

## 10. Acceptance criteria

| # | Criterion | Status |
|---|---|---|
| 1 | No visual change, 8 routes at 1440 and 390 | PASS (14/16 identical; 2 explained: 1-level, 16 px; WebGL noise) |
| 2 | Computed-style snapshot identical | PASS (0 of 36,259 changed) |
| 3 | `build:static` passes; bundle and CSS sizes reported | PASS; JS byte-identity WAIVED by owner |
| 4 | No new console errors or failed requests; word counts unchanged | PASS |
| 5 | Reduced motion, focus, preloader untouched | PASS for reduced motion and focus (parity and screenshots); preloader verification DEFERRED to Stage 3A |
| 6 | No animation, dependency or publication change | PASS |
| 7 | Gold and blog `!important` only if approved | PASS (not approved, not applied; amber retained) |
| 8 | Each change its own commit | WAIVED by owner: two commits (source, then docs) |

## 11. Closure decisions (owner approval)

- SEO amber retained; blog `!important` unchanged; JS byte-identity waived (bundle changes accepted: CSS -2,215 B, JS +42 B).
- Historical Hallmark 1016 to 1047 stays documented as incomparable; the comparable 464 to 443 FAIL improvement stands.
- No further dead-CSS removal, refactoring, dependencies or animation-pause functionality.
- Deferred to **Stage 3A (production readiness)**: separate preloader opening verification; targeted accessibility check of Space-key activation on expandable card buttons (distinguish a test-script issue from a real keyboard defect; it reported `false` in both builds).
- Verified results: 0 of 36,259 computed styles changed; 14 of 16 screenshots pixel-identical (the other two: 16 px at 1/255 on `/blog`, and hero WebGL noise on `/`); static build succeeded with all 17 routes prerendered and publication policy preserved; 0 console errors or failed requests.

## 12. Remaining limitations and deferred decisions

- Playwright's Chromium has no real GPU; animations-enabled visuals were checked by interaction and console, not by pixel diff.
- Space key on card buttons reported `false` in both builds (test-script behaviour or pre-existing); unchanged by this stage and not investigated.
- Space-key check deferred to Stage 3A (see section 11).
