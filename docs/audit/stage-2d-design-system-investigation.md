# Stage 2D.1: Design system and code quality investigation

Date: 2026-12-20. Investigation only: no production source was changed (see section 13). Evidence is in `docs/audit/stage-2d-evidence/`. Counts come from my own read-only scripts (listed in section 13) and from one static run of the Hallmark linter; they are static text scans, not proof of runtime behaviour, except where a runtime check is named.

## 1. Executive summary

The codebase is in better shape than the raw linter numbers suggest. There is a real token layer for the brand (colours, display and body fonts, heading sizes and weight, one easing, page padding, section rhythm), and the shared chrome (buttons, nav, footer, focus ring, reduced motion) is consistent when measured at runtime. Most of the "851 colour" and "225 spacing" findings are intentional artwork, scene and glass-material values, or a deliberate half-step rhythm inside service-page cards.

Nothing is a confirmed defect that has to change. What is worth doing, all small and low risk:

| # | Finding | Class |
|---|---|---|
| 1 | About 80 CSS colour literals repeat an existing token's exact value (`#C4B5FD` 22, `#D4B77A` 22, `#15101F` 10, `#0C0815` 6, `#21182F` 5, and others), plus 106 `rgb(196 181 253/α)` | CONFIRMED, OPTIONAL |
| 2 | A second, older gold `#F4B740` survives in 10 files (SEO scene art, WhyCards, ContactCta, `support.css`, Social hero) although `--gold` is now `#D4B77A` | CONFIRMED value; whether to change it is a visual decision |
| 3 | `1320px` container width is written 17 times, `1240px` twice, with no token | CONFIRMED, OPTIONAL |
| 4 | The same "deliverables" card shell (open state, glass spot, id triple, button, panel) is copied into 7 files | CONFIRMED, OPTIONAL (extract a hook, not a card) |
| 5 | Dead CSS: about 35 rules for blog classes no component renders (`.bl-feat*`, `.bl-card*`, `.bl-gallery`, `.bl-more`, `.bl-count`), `.sec-head` (its component was deleted in 2C.2), `.about-soon`, `.au-done`, `.sv-kicker`, `.sv-nav-h` | CONFIRMED, OPTIONAL |
| 6 | Six unused imports; `.sr-only` defined twice (identical); `--elevated` and `--smoked` are read but never defined (their fallbacks always apply) | CONFIRMED, trivial |
| 7 | `CLAUDE.md` still says no Tailwind or new dependency without approval, which the saved dependency policy (2026-12-19) supersedes; memory still says to use `SectionHeader` | CONFIRMED stale documentation |

Everything else I looked at is an intentional design decision, expected implementation, or not worth changing. A zero-change outcome is acceptable for colour (beyond item 1), spacing, typography, breakpoints, component size and `!important`, as set out below.

**Skills.** Applied for real: Hallmark's static linter (run over every CSS and JSX file); Graphify (one scoped `query`, plus structural checks by script); Claude-Mem and project memory (read `dependency-policy`, `brand-typography`, Stage 2A triage, tokens.css waiver stamp). Loaded and used only as a lens, not run as a formal review: Unslop (I did not run its `signs.md` audit; I used its 4px and token guidance as a reference and its own rules conflict with the approved design system in places such as uppercase labels, so I treated those as intentional per CLAUDE.md). Not loaded this stage, so not applied: Frontend UI Engineering, Accessibility Engineering, Code Review and Quality, `ponytail-review`. Accessibility evidence here is limited to a static check of focus states. No axe run was made. Ponytail mode governed how I scoped and wrote this report.

## 2. Existing design-system architecture

Sources of truth, and how much code uses them:

| Area | Source | Reality |
|---|---|---|
| Brand colours | `src/styles/tokens.css`, re-declared by `obsidian.css` (loaded last) | `--midnight --deep --purple-dark --violet --lavender --offwhite --gold --bg --ink --muted --accent --glow`. Obsidian changed `--gold` to `#D4B77A` and the dark ramp |
| Heading type | `tokens.css` | `--font-display`, `--font-body`, `--h-hero --h-section --h-gallery`, `--h-weight --h-lh --h-ls --h-ink`. Used by about 19 heading rules |
| Body and UI type sizes | none | 134 distinct `font-size` values, 5 of 471 declarations use a token |
| Weights | none needed | 600 dominates (122), then 500 (20), `var(--h-weight)` (17), 700 (5, the wordmark exception), 400 (3) |
| Line height | none | 14 values; 1.6, 1.55, 1.5 for body, 1.1 to 1.2 for display |
| Spacing | `--pad-x`, `--section-y`, `--svs-gap` (service sections) | 707 literal-px spacing declarations; only 53 declarations reference a token; 142 use `clamp/calc/min/max` |
| Radius | none | 50% (60), 999px (24), 12px (19), 14px (18), 16px (14), 2px (14), 18px (10), 20px (9) |
| Shadows | none | 118 `box-shadow` declarations, 109 distinct values |
| Gradients | none | 262 gradient functions |
| Breakpoints | none (CSS cannot use variables in media queries) | 27 literal values, see section 8 |
| Z-index | none | Values 1, 2, 3, 4, 5, 6, 7, 15, 19, 20, 60, 90, plus negatives. The high values are all fixed-position layers: modal 15, nav 20, veil 19, blog progress 60, pixel trace 90, preloader 100 in `index.html` |
| Durations | none | .3s (30), .2s (15), .35s, .25s (13 each), .5s, .18s |
| Easing | `--ease: cubic-bezier(.22,1,.36,1)` | defined, used rarely; 148 plain `ease` and 186 `linear` (SVG loops) |
| Container | none | `min(1320px, 100% - 2*var(--pad-x))` written 17 times |
| Fonts | `global.css` `@font-face` (4 Instrument Sans weights, 1 Cinzel variable), preloads in `index.html` for 400, 600 and Cinzel | `font-display: swap`; body stack ends in `system-ui, sans-serif`; display stack has Trajan, Georgia, serif fallbacks |

Page-level component families own their own palettes by design: each service page defines local `--tv-*`, `--g-*`, `--mh-*`, `--bl-*` sets, which matches the CLAUDE.md rule to preserve per-service identity.

## 3. Colour findings and classifications

Scope: all CSS, JSX and JS under `src/` except the two token files. 1,431 literal colour occurrences, 681 distinct values (`colour-scan.json`). This is broader than the Hallmark count (939 gate-48 hits over CSS and JSX only; the earlier 851 was a narrower file set).

| Class | Meaning | Occurrences | Recommendation |
|---|---|---|---|
| A | Reusable brand colours | about 190 (hex that equals a token, plus lavender alpha) | See G: the CSS ones are tokenisable, the JS ones are not worth it |
| B | Shared interface colours (nav, footer, buttons, glass, reviews, clients, blog) | 164 | Mostly glass alphas on the same lavender; part of item 1 |
| C | Component-specific visual colours (one service page's palette) | 817 | Leave. Each page's palette is its identity |
| D | Artwork and illustration (`*-art.jsx`, phone, icons) | 214 | Leave. `tv-art.jsx` alone has 103 |
| E | WebGL, WebGPU, canvas, shader | 150 | Leave. Three.js and vgpu take hex strings, not CSS variables |
| F | Animation-specific (`service-animations/`, `contactFx`) | 86 | Leave |
| G | Duplication or accidental inconsistency | see below | The only class where I recommend action |

Files with the most literals: `contact.css` 265 (a CSS-drawn phone and brand tiles), `tv-art.jsx` 103, `seo.css` 71, `meta-hero.css` 62, `social-hero.css` 62, `cine-art.jsx` 53, `cinema.css` 52. All are class C or D.

**Class G detail** (`colour-detail.txt`, `colour-split.json`; "CSS" = a `var()` is possible, "JS" = SVG attribute or three.js, not practical):

| Literal | Equals | CSS | JS | Note |
|---|---|---|---|---|
| `#C4B5FD` | `--lavender` | 22 | 37 | |
| `rgb(196 181 253/α)` | `--lavender` at alpha | 106 | 4 | The project already uses the triple pattern `--lg-rim:161 139 203` for this |
| `#D4B77A` | `--gold` (Obsidian) | 22 | 41 | |
| `#15101F` | `--purple-dark` | 10 | 6 | |
| `#21182F` | `--surface-raised` | 5 | 3 | `--surface-raised` is defined and never read |
| `#0C0815` | `--deep` | 6 | 0 | |
| `#8B5CF6` | `--violet` | 1 | 15 | |
| `#F4B740` | the superseded gold | 3 | 7 | Not the current gold: see below |
| `#F3EEFF`, `#150D29` | superseded `--ink`, `--midnight` | 7, 4 | 2, 6 | Pre-Obsidian values |
| `#E2C58A`, `#F1DCAA` | gold variants with no token | 16 (4 files), 0 | 0, 12 (`tv-art.jsx`) | |

Two real inconsistencies:

1. **Two golds.** `--gold` is champagne `#D4B77A`. `WhyCards.jsx`, `ContactCta.jsx`, `support.css` (`.wy-sym .gold`), `seo-journey.jsx`, `seo-sculptures.jsx`, `createSeoReactorScene.js`, `google-ads.jsx` and `social-hero` use amber `#F4B740`, left over from before Obsidian Violet. `WhyCards`, `ContactCta` and `SupportSections` render only on `/services/seo` (they are imported by `ServiceDetail` for the SEO content). I did not render the page to confirm the two golds are visibly different there. Changing it is a visible colour change, so it needs approval.
2. **Token written under the wrong name.** `mobile-sections.css` and `meta-sections.css` read `var(--elevated,#21182f)` and `var(--smoked,...)`. Neither is defined, so the hex fallback always wins. The defined token is `--surface-raised`.

Recommendation: in CSS only, replace exact-value duplicates with the existing tokens and add one rgb-triple token for lavender alpha; do not touch class C to F; do not add tokens for `#fff`/`#000` (99 uses, mostly masks and highlights). Intended gradients, shader values and glass lighting stay as they are.

## 4. Spacing findings and classifications

257 of 707 literal-px spacing declarations contain a value off the 4px grid (values of 1 and 2 excluded) (`spacing-scan.json`). By kind: service pages 191, homepage and shared 33, blog 29, other 4. By property: `gap` 94, `padding` 90, `margin` 60.

The off-grid values are not random. The same few recur: `gap:10px` 30 times, `gap:14px` 22, `gap:6px` 16, `margin-top:6px` 16, `padding:14px 16px` 9. That is a consistent half-step dialect (6, 10, 14, 18) used inside service-page cards, tiles and chips. Classification:

| Kind | Where | Verdict |
|---|---|---|
| Component padding and gaps in service cards (6, 10, 14, 18) | `meta-sections`, `mobile-sections`, `social-sections`, `web`, `cinema` | INTENTIONAL rhythm; moving to 8/12/16 would visibly change dense cards |
| Shared UI spacing | `nav.css` (20 hits), footer, buttons | Small; the shared button is already 0 24px by 48 |
| Optical alignment | 3px, 5px, 7px, 9px, 11px | Leave |
| Responsive and fluid | 142 `clamp/calc` declarations | Already expressed as scale-by-viewport; not a grid issue |
| Scene geometry and animation offsets | live in JS (`scene/`, `service-animations/`), not in CSS | Out of scope by instruction |

Recommendation: no normalisation. The only candidate with benefit is documenting the 6/10/14/18 dialect in the stylesheet header so it reads as deliberate. NOT WORTH CHANGING otherwise.

## 5. Typography assessment

- **Families:** two, as designed: Cinzel for headings, Instrument Sans for everything else. 67 declarations use `var(--font-display)`, 5 use `var(--font-body)`, 4 name `"Instrument Sans"` directly, 1 names `"Cinzel"` directly, 1 monospace. Direct names bypass the fallback stack; they are few. Computed family is correct on every route I measured.
- **Heading hierarchy at runtime** (`runtime-styles.json`, 7 routes at 1440 and 390): H1 is Cinzel 600 everywhere; size varies by page design: home 64.8px, blog 56, About 46, SEO 46, other service pages 42; at 390 it is 34, 34, 28, 30, 30. Service H1s come from `clamp(30px,…cqw,46px)` in `service-pages.css` and a `--long` variant at 42px. This reads as per-page design. INTENTIONAL.
- **Weights:** within the approved set (600 headings, 500 UI, 700 only for the wordmark, dismissed already in the stamp).
- **Line height:** 14 values, reasonable groups (1.5 to 1.65 body, 1.05 to 1.2 display).
- **Uppercase labels:** 31 rules set `text-transform:uppercase` with 7 tracking values (.06em to .2em) and 18 distinct tracking, size and weight combinations. The `.sv-eyebrow` class renders 12px at .16em on `/services/seo` and 11.5px at .2em on `/services/meta-ads` because per-page rules (`gbp.css`, `meta-hero.css`, `social-tunnel3d.css`, `cinema.css`) override it. Gate 67 is a documented intentional exception, so this is only a consistency note: OPTIONAL, low value.
- **Body sizes:** 14, 14.5, 15 and 16px are all in common use (49, 29, 42 and 21 declarations). Fractional sizes (`14.5px`, `11.5px`, `12.5px`, `13.5px`) come from tuning against Instrument Sans. I would not introduce a scale here: the visual risk is higher than the benefit.
- **Font loading:** self-hosted woff2, preloads for the three files used above the fold, `font-display:swap`. The 500 and 700 weights are declared but not preloaded, which is correct. No finding.

## 6. Component architecture assessment

Graphify (`query` on FAQ, CTA and related-service structure) confirmed the registry design: `services.js` is the single source and `RelatedServices`, `ServiceNav`, footer and prerender all read it. Size scan (`export-scan.json`): the only files over 250 lines that are not vendored React Bits sources (AeroShards 2,234 lines, LogoLoop, LaserFlow, CardSwap, PixelCard) or data files are `ServicePreview.jsx` (493), the Three.js scene factories, `MetaSections.jsx` (318) and `CardShowcase.jsx` (307). No oversized or over-propped components.

Findings:

- **Repeated disclosure card (CONFIRMED, OPTIONAL).** `AdvertisingSolutions`, `EcoGallery`, `CinemaSections`, `MetaSections`, `SocialSections`, `TvSections` and `WebSections` each hold the same shell: `useRef` for panel and glass spot, `useState(open)`, three ids (`b`, `h`, `p`), `useGlassSpot`, the `as-btn` button with `aria-expanded` and `aria-controls`, and an `as-panel` region. The cards' content differs (art, labels, extra lines), so I would extract a small hook (`useDisclosure(id)` returning refs, ids and toggle), not a generic card component. Saves about 7 lines per file and, more usefully, makes the accessibility wiring one piece of code.
- **Shared pieces done well:** `FaqAccordion` (used by seven pages), `ServiceSection`, `RelatedServices`, `ContactCta` pattern, `useGlassSpot`, `useReveal`. No change.
- **Small helper duplicates (NOT WORTH CHANGING):** `clamp` in 7 files (5 are vendored React Bits), `lerp` in 3, `pad` in 4 (two differ: `n+1`), `easeOut` in 3. Each is one line.
- **Unused exports:** 36 exports are not imported elsewhere; 30 are used inside their own file (the `export` keyword is just unnecessary), 6 are unreferenced: `APPROVALS`, `claimsToConfirm`, `mediaInventory` (`governance.js`, deliberately retained), `excludedClients`, `gridTiles`, `FIN_SLOTS`. Trivial.
- **Wrappers and abstraction:** none found that I would call over-engineered.

## 7. CSS quality findings

Source: `css-stats.json`, `selector-scan.json`, `state-scan.json`, plus targeted reads. 50 CSS files, 352 KB.

- **Unused selectors.** 1,580 class names appear in CSS; 52 have no textual reference in JS, JSX, data, `index.html` or scripts. After accounting for dynamically built names (`bl-ed-s${k}`, `mb-c${i}`, `sx-c${i}`, `cv-s0${n}`, `jy-p${n}`) about 40 remain and they come from three sources: (a) `blog.css` legacy list layout, `.bl-feat`, `.bl-feat-img`, `.bl-feat-body`, `.bl-card`, `.bl-card-img`, `.bl-card-body`, `.bl-gallery`, `.bl-more`, `.bl-count`, 0 references in 8 to 13 rules each, left from before the Blog Editorial Studio; (b) `.sec-head` (its component was removed in 2C.2); (c) `.about-soon`, `.au-done`, `.sv-kicker`, `.sv-nav-h`. I confirmed by search that no template string builds them. A single check is not enough to delete, so before removal each should also be exercised in `/blog` and `/about` in a browser. Benefit is about 3 KB and less confusion. CONFIRMED, OPTIONAL.
- **Custom properties.** 223 defined. 18 are never read in CSS: seven `--paper-*`/`--logo-tile` (the pale clients band), `--tx-1`, `--tx-5`, `--h-card`, `--rx-label`, `--surface-raised`, `--tv-ink*`, `--bl-violet`, `--grade`, `--brand` (some are read from JS: `--brand` 4 mentions, `--tx-4`, `--bl-violet`, `--grade`). 74 are read but not defined; almost all are component inputs set at runtime (`--swap-*`, `--tile-*`, `--logoloop-*`, `--i`, `--o`, `--W`, `--header-bottom`) and are expected. Real misses: `--elevated` and `--smoked` (section 3).
- **Duplicate declarations.** `.sr-only` appears identically in `nav.css` (global) and `social-tunnel3d.css`. The "same selector in several files" list (24) is mostly `*-hold` min-height/margin rules that set different properties in `service-section.css` and `service-pages.css`; not conflicts. `.card-swap-card-rim` is set in both `CardSwap.css` and `services.css` by design (vendor base plus site override).
- **`!important`:** 58, in 11 files: `blog.css` 12, `blog-editorial.css` 11, `social-tunnel3d.css` 10, `social-hero.css` 6, `social-sections.css` 5, `services.css` 4. The blog ones defeat generic prose rules (`.bl-prose ul`, `li`) and the Social ones defeat `.sv-body h1` specificity. Lowering the specificity of the base rule would remove most, but with a layout risk on four long articles. OPTIONAL, medium risk.
- **Focus and states.** A global `:focus-visible` rule exists (`global.css:17`). 66 explicit `:focus-visible` rules, 9 `outline:none/0`, and I checked each: review cards, service cards, process stages and pixel cards all supply their own focus indicator. A naive hover-versus-focus scan flagged 52 selectors; that was a false positive because of the global rule. No finding.
- **Reduced motion:** 41 `prefers-reduced-motion` blocks across the CSS.
- **Browser workarounds:** `-webkit-` mask and backdrop prefixes appear with `@supports` guards for `backdrop-filter`; I did not find an obsolete hack.
- **Selector specificity and global styles:** no problems beyond the `!important` set above. The Obsidian layer is a late-loaded token override by design, documented in its own header.

## 8. Responsive architecture findings

Breakpoints: 27 literal values in 50 files, but they form pairs (`max` = `min` minus 1) around five thresholds: 700/720, 767/768, 899/900, 999/1000, 1023/1024, plus 820 for the scene "low power" query (`AeroBackground`, `createHeroScene`, `processConfig`).

- Homepage sections use 700 in CSS and in JS (`CardShowcase`, `ClientsSection`, `ReviewsSection`, `reveal.js`), so CSS and JS agree. Service pages and blog use 719/720. Nav and contact use 999/1000; service hero and sidebar use 1023/1024. About and section pages use 899/900.
- This is a page-family split, not a conflict: I found no page where two thresholds fight over the same component. The only shared chrome (header, footer) uses one threshold each everywhere.
- Container: `min(1320px, 100% - 2*var(--pad-x))` is used on every wide section (17 times with `--pad-x`, `--mh-px` and `--nav-gap` variants); two sections use 1240px.
- Runtime check: all 14 loads (7 routes at 1440 and 390) have 0 px horizontal overflow, and the primary button is identical on every route (15px, `999px`, `0 24px`, 48px high).
- Recommendation: do not merge breakpoints (a 20px move shifts layouts and was not asked for). Optionally add the `--container` token (item 3) and one comment listing the five thresholds.

## 9. Code maintainability findings

- Unused imports (6): `useLayoutEffect` in `ClientsSection` and `ReviewsSection`; `Link` in `ServicesMenu`; `Platform` in `GbpSections`; `S` in `SocialSections`; `fig` in `articles/steel-group.js`.
- No `console.log`, TODO, FIXME, HACK or commented-out code in `src/`.
- Stale or misleading documentation: `CLAUDE.md` line 22 ("Don't install Tailwind CSS or add any new dependency without approval") and line 12 ("Still not installed: Tailwind, motion, shadcn runtime deps") conflict with the user's saved dependency policy of 2026-12-19. The `brand-typography` memory still tells future work to use `SectionHeader`, which no longer exists. The `tokens.css` stamp is current. `docs/ROUTING.md` was updated this session.
- Dependencies: every runtime dependency is used (`gsap`, `react`, `react-dom`, `react-router`, `three`, `vgpu`). `shadcn` (dev) has no import in `src`; it is the CLI behind the MCP and `components.json`, so it is tooling, not a bundle dependency. UNCONFIRMED as a problem; leave.
- Duplicate constants: the SEO scene palette `LAV/GOLD/PLAT` is declared in `WhyCards.jsx` and `seo-journey.jsx`, both with the old gold (item 2).
- Vendored React Bits files (`AeroShards`, `LogoLoop`, `LaserFlow`, `CardSwap`, `PixelCard`) are large by nature; restructuring them has no maintainability payoff.

## 10. Intentional design exceptions (do not "fix")

- Uppercase, tracked eyebrow and label style (Gate 67), per CLAUDE.md.
- Per-service palettes, glass materials, CSS-drawn phone, SVG artwork, lighting alphas, gradients and shader or Three.js values.
- Half-step card spacing (6/10/14/18) and per-page H1 sizes.
- `#8B5CF6` as the client-proposed token; white client-logo tiles.
- Page-family breakpoints (700 versus 720) and the 820 low-power query.
- Hero copy and wordmark weight 700, already waived in the tokens stamp.
- Vendored React Bits sources and their `clamp` helpers.
- Per-service tracking on `.sv-eyebrow`.

## 11. Prioritised implementation plan (proposal only)

Classification key: CC = confirmed, change required; CO = confirmed, optional; INT = intentional; EXP = expected implementation; UNC = unconfirmed; NWC = not worth changing.

| Pri | Item | Class | Files | Evidence | Benefit | Complexity | Visual risk | Verification |
|---|---|---|---|---|---|---|---|---|
| 1 | Remove 6 unused imports | CO | `ClientsSection`, `ReviewsSection`, `ServicesMenu`, `GbpSections`, `SocialSections`, `articles/steel-group.js` | `code-scan.json` | Cleaner, one less warning class | Trivial | None | Build; a bundle diff should be empty |
| 2 | Delete the duplicate `.sr-only` in `social-tunnel3d.css` | CO | that file | byte-identical rule in `nav.css` | One source | Trivial | None, nav.css is global | Compare the computed style of the Social page's `.sr-only` before and after |
| 3 | Rename `--elevated` to `--surface-raised`; replace `--smoked` with a real token or its value | CO | `mobile-sections.css`, `meta-sections.css`, possibly `obsidian.css` | `css-stats.json` | The token finally works as named | Low | None if values match | Computed-style diff on the affected cards |
| 4 | Add `--container: 1320px` (and use it in the 17 sites; leave 1240 alone unless the owner wants parity) | CO | about 12 CSS files | `css-stats.json` | One place to change page width | Low | None, same value | Computed width at 1440 and 1920 on 6 routes |
| 5 | In CSS only, swap exact-value duplicates for tokens: `#C4B5FD`, `#D4B77A`, `#15101F`, `#0C0815`, `#21182F`; add `--lav-rgb: 196 181 253` and convert the 106 alpha uses | CO | about 25 CSS files | `colour-detail.txt`, `colour-split.json` | Palette changes in one place; matches the `--lg-rim` precedent | Medium (many small edits) | Low; identical values. Highest where `color-mix` or alpha is combined | Automated: computed-style snapshot of 20 shared elements before and after; screenshot diff on 6 routes |
| 6 | Remove confirmed-dead blog list CSS, `.sec-head`, `.about-soon`, `.au-done`, `.sv-kicker`, `.sv-nav-h` | CO | `blog.css`, `sections.css`, `about.css`, `service-pages.css`, `nav.css` | `selector-scan.json` plus grep | Less CSS, no confusing leftovers | Low | Low; verify by rendering | Open `/blog`, 4 articles and `/about` at 2 widths; compare screenshots |
| 7 | Extract `useDisclosure` for the deliverables cards | CO | 7 `*Sections.jsx` / `EcoGallery` / `AdvertisingSolutions` | section 6 | One accessible pattern instead of 7 copies | Medium | Low; markup is unchanged | DOM snapshot of ids and ARIA per card before and after; keyboard open and close on 2 pages |
| 8 | Decide on the old gold `#F4B740` on the SEO page | UNC / owner | `WhyCards`, `ContactCta`, `support.css`, `seo-*`, `createSeoReactorScene`, Social hero | section 3 | Palette consistency | Low | **Visible change**, needs approval | Screenshot comparison of `/services/seo` |
| 9 | Update `CLAUDE.md` dependency lines and the `brand-typography` memory | CC (documentation) | `CLAUDE.md`, memory | section 9 | Docs match policy | Trivial | None | Read-through |
| 10 | Lower `.bl-prose` specificity to drop `!important` | CO, defer | `blog.css`, `blog-editorial.css` | section 7 | Cleaner overrides | Medium | Medium on long articles | Full article screenshots |
| 11 | Unify `.sv-eyebrow` tracking | NWC / INT | `gbp.css`, `meta-*.css` | section 5 | Marginal | Low | Low | n/a |
| 12 | Normalise 6/10/14/18 spacing, create a type scale, merge breakpoints, tokenise shadows, gradients, z-index | NWC | n/a | sections 4, 5, 8 | Not worth the risk | High | High | n/a |

Not recommended in any form: global colour replacement, memoisation, restructuring vendored or animation components, new dependencies, any visual redesign.

## 12. Proposed Stage 2D.2 acceptance criteria

1. No visual change: before and after screenshots of `/`, `/about`, `/blog`, one article, `/services/seo`, `/services/meta-ads`, `/services/video-production`, `/services/mobile-app-development` at 1440 and 390, reviewed by me and compared by pixel diff with a stated tolerance; any difference explained.
2. A computed-style snapshot (colour, background, border, shadow, padding, width) of about 20 shared elements is identical before and after.
3. `npm run build:static` passes; JS bundle byte-identical for items 1 and 2; CSS bytes reported before and after.
4. No new console errors or failed requests on the 17 prerendered routes; prerender word counts unchanged.
5. Reduced-motion behaviour, focus rings and the preloader opening untouched (spot check with keyboard on 3 pages).
6. No animation added, removed or paused; no dependency added; publication policy unchanged (`/` and `/services/seo` only).
7. Item 8 (old gold) and item 10 (blog `!important`) only if approved separately.
8. Each change is its own commit with the exact before and after evidence stored in `docs/audit/stage-2d-evidence/`.

## 13. Evidence and limitations

Scripts (all read-only) in `docs/audit/stage-2d-evidence/`: `colour_scan.mjs`, `colour_detail.mjs`, `colour_split.mjs`, `css_stats.mjs`, `eyebrow_scan.mjs`, `spacing_scan.mjs`, `selector_scan.mjs`, `state_scan.mjs`, `export_scan.mjs`, `import_scan.mjs`, `runtime_styles.py`, and Part A's `missing_words.py`; outputs are the matching `.json` and `.txt` files and `sloplint-static.txt`. The Hallmark run was static only; I did not run its rendered pass, the 21st.dev `check`, or axe.

Production source: unchanged. `git status` before the commit of this report shows no modified files under `src/`, `scripts/`, `public/` or `index.html`.

Limitations: static scans cannot see classes built from data at runtime, so the dead-CSS list needs the rendering check in item 6 before deletion; the colour classes C to F are assigned by file path, not by reading each of the 1,431 values; spacing counts include only px declarations, not `rem`/`em` or values inside shorthand variables; the runtime style check covered 7 routes and two widths, not hover states or modals; line counts include comments.
