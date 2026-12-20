# Stage 3A: Production readiness and final acceptance report

Date: 2026-12-20. **Status: COMPLETE (approved correction D1 applied and verified).** Acceptance testing ran on the production output (`npm run build:static`, served by `vite preview`, now stopped) at commit `dedcd79` with no source changes; the one approved correction was made afterwards and is described in section 8. Nothing pushed or deployed, no dependency added. Evidence: `docs/audit/stage-3a-evidence/` (scripts, JSON results, build log, two screenshots). Earlier completed audits were not repeated.

## 1. Result summary

**Overall: ready for deployment planning. The one genuine accessibility defect (D1) is corrected and verified (section 8); the hosting requirements remain (section 5). This is not a claim of full WCAG conformance.**

- PASS: preloader, navigation, Space/Enter on expandable cards, keyboard focus, responsiveness, cross-browser load, production build, basic security readiness, performance regression indicators.
- One genuine defect (D1): 23 elements on the homepage failed WCAG 2.5.3 "Label in Name" (axe, impact "serious"). **Fixed in section 8: 23 violations before, 0 after.**
- Stage 2B items F8 and F9 (no pause control for marquees and the header logo) remain open by instruction; not retested, no pause feature added.
- Everything under "Deployment requirements" (section 5) is outside what a local test can prove.

## 2. Acceptance results

| # | Area | Method | Result |
|---|---|---|---|
| 1 | Preloader opening and transitions | Fresh context, motion on, Chromium, Firefox, WebKit: appears, removed after about 4.0-4.1 s, `hpm-seen` set, header present, 0 console errors. Same tab reload: skipped. `prefers-reduced-motion`: skipped. JavaScript off: not shown, one H1, about 1,240 words of prerendered content | **PASS** (3 engines) |
| 2 | Navigation and interactions | Header links: Home, Services, Process, Clients, Reviews, Contact scroll to their sections (landing 36 px above the viewport top, consistent across links, section heading visible under the header); About goes to `/about`, Blogs to `/blog`. `/about`, `/blog`, `/services/seo` show the right H1 and title; unknown URL shows the 404 page; browser back and forward return to the right routes. Chromium and Firefox; WebKit anchors confirmed on a retest (see note) | **PASS** |
| 3 | Space-key activation on expandable cards | Real keyboard: focus the card button, press Space twice, then Enter twice, 8 service pages (58 cards present, first card tested on each page), 3 engines. Space and Enter each toggle `aria-expanded` false, true, false; focus stays on the button; the closed panel is `visibility:hidden` with height 0 | **PASS** 8/8 pages on Chromium, Firefox and WebKit. The earlier `false` (Stage 2D parity script) was a **test-script artifact**, not a keyboard defect |
| 4 | Keyboard accessibility | Tab through 45 stops on `/`, `/services/seo`, `/services/web-development`, `/about`, `/blog` at 1440 and 390 px: no trap, every stop reaches a focused control, visible focus indicators (the two controls the first scan flagged, the Process stage and the services card stack, draw their ring on a child element via `:focus-visible` and are fine). axe-core 4.14.1 (WCAG 2.0/2.1/2.2 A and AA): **0 violations** on `/services/seo`, `/services/web-development`, `/about`, `/blog` at both widths; **1 rule on `/`** (D1) | **PASS with D1** |
| 5 | Desktop and mobile responsiveness | 17 routes at 320, 390, 768, 1024, 1440 and 1920 px (102 loads), scrolled through: horizontal overflow on **0**; page and console errors on **0** | **PASS** |
| 6 | Cross-browser compatibility | Chromium 160, Firefox 162 and WebKit 27 (Playwright builds, not the retail browsers): 7 routes each, 0 console errors, 0 failed requests, WebGL available, header video playing, no horizontal overflow | **PASS** within the limits in section 6 |
| 7 | Animation and visual integrity | Screenshots after the opening (`stage-3a-evidence/vis-home-1440.png`, `vis-services_seo-390.png`): Earth, orbiting platform tiles, Aero Shards, headings and navigation render correctly; no blank canvases (8 canvases created on `/` at 1440 px). The header logo is a looping video and may be mid-loop in a still. Software GL only | **PASS** (not a real-GPU check) |
| 8 | Production build | `npm run build:static`: exit 0, 17 routes prerendered (`3a-build.log`); the only warning is the existing large-chunk notice for `index`. Working tree stayed clean (`dist/` is ignored) | **PASS** |
| 9 | Basic security readiness | `npm audit --omit=dev`: 0 vulnerabilities. No source maps, `.env`, `.md` or `.py` files in `dist/`. No `innerHTML`, `dangerouslySetInnerHTML`, `eval` or `new Function` in `src/`. Every `target="_blank"` has `rel="noopener"` (the one multi-line case in LogoLoop uses `noreferrer noopener`). No `http://` references in the built pages. No secrets or forms (Stage 2E scan). No security headers are set (section 5, H3) | **PASS** for code; headers need hosting |
| 10 | Performance regression checks | Production JS +42 B and CSS -2,215 B against the pre-2D baseline (Stage 2D); same chunk structure. Software-GL run (`a3-perf.json`): CLS 0.00-0.016, `/services/*` and `/blog` LCP about 0.5 s on mobile; desktop homepage and web-development LCP 3.0-3.3 s while the 4 s opening runs; main-thread long-task time about 0.6 s on the desktop homepage and 0 on service pages. No baseline LCP figures exist, so a regression cannot be ruled out numerically, but nothing in the code, bundle or CLS changed | **PASS (no regression indicators)**; real-GPU figures still unmeasured |

Note on WebKit anchors: one run read the Contact section while WebKit's smooth scroll was still in progress; a retest at 1 s, 2 s, 3.5 s and 5 s found it at the same 36 px offset as Chromium. Test timing, not a defect.

## 3. Genuine defects

**D1: Accessible name does not contain the visible text (WCAG 2.5.3, axe `label-content-name-mismatch`, 23 nodes at 1440 px, 19 at 390 px, homepage only).** Moderate; affects voice-control users, who say the visible words and the control does not respond.
- Service card stack: `.svc-card[role=button]`, e.g. `aria-label="01 of 09: Social Media Marketing. Open preview"` (`CardShowcase.jsx:279`).
- Review cards: `.rv-hit[role=button]`, e.g. `aria-label="Read full review by kad"`, 9 of them (`ReviewsSection.jsx`).
- Contact Hub: 4 `.ct-card` elements, e.g. `aria-label="Email marketing.hellopixelmedia@gmail.com"` while the visible text is "Email / Send us a message anytime."
- Pre-existing, found only now because no earlier stage ran axe on the homepage after the section rebuilds. Fix (not applied, needs approval): start each `aria-label` with the visible text, or remove the label where the content already names the control. Low complexity, no visual change.

No other defect was found. Not defects, listed for completeness: the F8/F9 pause controls (open by instruction); the absence of a "skip to content" link (axe's bypass-blocks rule passes via landmarks and headings; RECOMMENDED only).

## 4. Constraints respected

No redesign, no refactor, no optimisation, no pause control, no dependency, no change to content or SEO publication settings (only `/` and `/services/seo` indexable, drafts `noindex`, unchanged), no source change, no push, no deployment.

## 5. Outstanding deployment requirements (for Stage 3B, not defects)

- **H1: Production host unverified.** The live domain serves a WordPress placeholder on LiteSpeed (Stage 2C). The generated `.htaccess` (rewrites, `X-Robots-Tag` for drafts, 404 page) is verified on Apache only. Decide replace-or-coexist with WordPress, then verify rewrites and headers on the real host, using `STAGING=1` first (Stage 2C notes).
- **H2: Owner decisions still open from 2C:** www or apex hostname and the slash/`.html` redirect rules, social images, schema enrichment, city spelling.
- **H3: Security headers are not set** by the generated `.htaccess` (no HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, or a Content Security Policy). RECOMMENDED at the host. A CSP must allow the self-hosted assets, inline scripts and styles in `index.html`, WebGL workers and the video, so it needs testing on staging.
- **H4: HTTPS and redirects:** confirm HTTP to HTTPS and canonical host behaviour; the canonical and sitemap URLs are `https://hellopixelmedia.com/`.
- **H5: Real-device and real-GPU checks are not done:** iOS Safari, Android Chrome, desktop Chrome, Edge and Safari on real hardware, and frame rates on a real GPU. This run used Playwright's engines with software GL. Do these on staging before launch.
- **H6: Caching headers** for `/assets/*` (hashed filenames, long-lived), `/fonts`, `/images`, `/videos`, and `no-cache` for the HTML: nothing is configured in the build output.
- **H7: The WordPress side** may carry its own forms, plugins and cookies that this site's inventory does not cover (Stage 2E limitation).
- **H8: Post-launch (3C):** re-run the route, indexation, console and a11y checks against the live URL.
- Carried forward as documented limitations (no action here): legal pages not created (2E.2 skipped), media rights not independently verified, client logos temporary, review rating dated 12 Dec 2026, draft pages hold claims to confirm.

## 6. Limitations

- Cross-browser means Playwright's Chromium, Firefox and WebKit builds, not the retail browsers; no real mobile devices.
- WebGL ran on software rendering, so frame rate and thermal behaviour are unmeasured.
- Cards: the Space/Enter test covers the first card on each of 8 service pages, not every card; the card code is shared (`useDisclosure`).
- The 17-route console and overflow sweeps used reduced motion for speed; the preloader and console checks with motion on were run on `/` and the performance routes.
- axe finds roughly a third of accessibility issues; this is not a conformance audit.
- No lawyer, security tester or accessibility specialist reviewed anything.

## 7. Acceptance status

| Criterion | Status |
|---|---|
| Preloader opening and transitions | PASS |
| Navigation and functional interactions | PASS |
| Space-key activation on expandable cards | PASS (script artifact explained) |
| Keyboard accessibility | PASS, with D1 open |
| Desktop and mobile responsiveness | PASS |
| Cross-browser compatibility | PASS (Playwright engines) |
| Animation and visual integrity | PASS (software GL) |
| Production build verification | PASS |
| Basic security readiness | PASS for code; headers DEFERRED to 3B |
| Performance regression checks | PASS (no indicators); real-GPU numbers DEFERRED to 3B |
| D1 correction (Label in Name) | PASS (section 8) |
| Preloader verification (deferred from Stage 2D) | **CLOSED: PASS** |
| Space-key activation on cards (deferred from Stage 2D) | **CLOSED: PASS; the earlier `false` is a confirmed test-script artifact** (the Stage 2D script did not send real focused keyboard events) |
| Stage 3A | **COMPLETE** |

## 8. D1 correction (approved 2026-12-20)

**Defect:** 23 homepage controls had an `aria-label` that did not contain their visible text (axe `label-content-name-mismatch`, WCAG 2.5.3): 10 card-stack cards visible at 1440 px (6 service and 4 article cards, `.svc-card[role=button]`), 9 review cards (`.rv-hit`) and 4 contact cards (`.ct-card`); 19 at 390 px because fewer stack cards are visible.

**Root cause:** the cards were given short custom labels ("02 of 09: Web Development & Design. Open preview", "Read full review by kad", "Email marketing...@gmail.com") that replaced the name the browser would compute from the visible text. axe requires the name to contain the visible text; punctuation or reordering ("Call Us. Speak...") also fails.

**Correction (4 files, +9/-8 lines, no visual change):**
- `src/components/CardShowcase.jsx`: removed the `aria-label` from `.svc-card`. The name now comes from the visible content.
- `src/components/ReviewsSection.jsx`: removed the `aria-label` from `.rv-hit`, and changed the inner `<article className="rv-card">` to `<div className="rv-card">`. Chromium returned an **empty** name for a `role=button` whose only content sits inside an `<article>`; this was found during verification and corrected before commit. Inside a `role=button` the article's semantics are not exposed anyway; no CSS or script referenced the element name.
- `src/components/ContactHub.jsx` and `src/data/contact.js`: removed the `aria-label` from the four contact cards; the details the old labels carried (the email address, the WhatsApp number, "(opens in a new tab)") are now an off-screen `sr-only` span inside the card, fed by a new `detail` field in the contact data. The `Choose a number` hint was dropped; `aria-expanded` and `aria-haspopup` already convey the menu.
- Roles, keyboard handlers, focus handling and destinations are untouched. `ServiceCardFace` (shared with the preview) was not edited.

**Accessible names, before and after (Chromium accessibility tree):**

| Control | Before | After |
|---|---|---|
| Service card | "02 of 09: Web Development & Design. Open preview" | "Digital Marketing 02 / 09 Web Development & Design Responsive websites that reflect your brand. Explore this service" |
| Review card | "Read full review by Ayodeji Odesola" | "Ayodeji Odesola 5 months ago 5 out of 5 stars Working with Hello Pixel Media has been a great experience... Read full review" |
| Call | "Call Us. Speak with our team directly. Choose a number" | "Call Us Speak with our team directly." |
| Email | "Email marketing.hellopixelmedia@gmail.com" | "Email Send us a message anytime. marketing.hellopixelmedia@gmail.com" |
| WhatsApp | "Chat with us on WhatsApp, +91 70212 03869 (opens in a new tab)" | "WhatsApp Chat with us instantly. +91 70212 03869 (opens in a new tab)" |
| Instagram | "Hello Pixel Media on Instagram (opens in a new tab)" | "Instagram Explore our work and send us a DM. (opens in a new tab)" |

The names are longer because they now equal the visible content, which is what the label-in-name rule asks for. Trade-offs: the "01 of 09" position and the words "Open preview" moved from the label to the visible "01 / 09" text and the control's `aria-haspopup="dialog"`.

**Verification (`stage-3a-evidence/fixverify-*.json`, `names-before.json`, `names-after.json`):**
- axe (same configuration: WCAG 2.0/2.1/2.2 A and AA) on the homepage at 1440 and 390 px: **before 1 rule / 23 nodes; after 0 violations** in Chromium, Firefox and WebKit.
- Computed names: every service, review and contact control that is exposed to assistive technology has a non-empty name. The only empty names are cards of the card stacks that are `visibility:hidden` (3 at 1440 px, 7 at 390 px); they are ignored in the accessibility tree, and had names before only because their `aria-label` was kept while hidden.
- Keyboard, all three engines, both widths: review cards open their dialog with Enter and Space and return focus to the card on Escape; the service card opens the preview with Enter; the Call card toggles with Space and closes with Escape with focus back on the card; email, WhatsApp (`target=_blank`) and Instagram destinations unchanged.
- Visual: homepage full page at 1440 and 390 px against the pre-fix build: identical (the only pixels that differ are hero WebGL noise, at most 5/255, same as the baseline noise floor). Keyboard-focus screenshots of a service card and a review card: identical. The contact-card focus screenshot differs only by animation phase (phone tilt and screen glow), layout and text identical (`ct-pair.png`).
- Console: 0 errors in Chromium and Firefox, with the interactions above. WebKit logged `Invalid value for <rect> attribute width="calc(100% - 1px)"` when a review dialog opens: this comes from `src/components/ReviewsGallery.jsx:197`, **a file not modified by this change**, so it is pre-existing (SVG `calc()` attributes are not valid in Safari; the card outline in the review dialog probably does not draw there). New finding, minor, not fixed: the fix is to move those two values to CSS or use `100%` with an inset.
- Static build: `npm run build:static` exit 0, 17 routes prerendered, 2 URLs in the sitemap, one JSON-LD block on `/`. Route verification against the Stage 2D build: **identical** (H1, canonical, robots, JSON-LD, missing assets) except `/` prerendered words 1,686 to 1,700, the 14 added off-screen words in the contact-card spans. SEO publication policy unchanged.

**Not run (as instructed):** the full 102-load responsive matrix and any broader accessibility, performance or design audit.

## 9. Deferred items after closure

- F8 and F9 (no pause control for the marquees and header logo video): open accessibility findings, acknowledged; no pause feature added.
- Deployment requirements H1 to H8 (section 5).
- ReviewsGallery SVG `calc()` attributes in WebKit (above): optional fix.
- Stage 2E.2 skipped by project decision; no legal pages, banner or analytics.
- Real-device, real-GPU and retail-browser checks, to do on staging.
- `reference.png` (a tracked file from the initial prototype) was found deleted in the working tree during this work; it was not touched or committed here.
