# Hello Pixel Media: Stage 1 website audit (read-only)

Date: 2026-12-19. Build audited: the `dist/` from the latest `npm run build:static` (exit 0), served by `vite preview` on :4173. Nothing was committed, installed, rewritten or published. 129 uncommitted entries preserved.

## How this was measured (and what it is not)
Playwright Chromium headless, software GL (swiftshader), no WebGPU adapter ("No available adapters" in every console: the Aero fallback path was therefore tested, not the WebGPU path). Fresh context per page, 8.5 s wait (preloader), then a scroll-through and a full-page screenshot. 18 routes x 2 widths (1440x900, 390x844) = 36 loads. LCP, CLS and long tasks come from PerformanceObservers in the page. These are laboratory numbers on software rendering: not real-device results, not field INP, and the frame rates are not hardware frame rates. LCP is distorted by the 2-3 s preloader overlay on `/`.

## 1. Executive summary
- No horizontal overflow on any of 36 loads. Every route returns a page with one `<h1>` (the prerendered `index.html` has none until hydration; see SEO).
- Biggest launch risks: no Privacy/Terms pages (footer legal list is empty), all blog articles and 7 of 9 service pages are draft/noindex and absent from the sitemap by design, publication permission is unconfirmed for every supplied client image, video and Instagram screenshot, `LIST_DRAFTS = true`.
- Biggest performance costs: main JS 771 KB (250 KB gzip), three.js 533 KB (133 KB gzip), Aero Shards 195 KB, a 1.1 MB header logo WebM that loads on every page, and 8 canvases on the homepage. Baseline transfer is about 1.8 MB on every route (3.2-3.6 MB on `/`, 4.7 MB on the Social Media page).
- Real defects found: GSAP "target not found" warnings on `/about` (both widths); a gsap "Missing plugin" warning on `/services/meta-ads`; layout shift 0.056 (1440) and 0.09 (390) on the 404 page; footer "Our Expertise" lists 6 items and labels the SEO link "Digital Marketing" (does not match the 9-service registry).
- `npm audit`: 2 high, both transitive (`@modelcontextprotocol/server` 2.0.0 via `vgpu`; 2.5.0 via dev-only `shadcn`). Not in the browser bundle (not verified by bundle inspection beyond grep).

## 2. Completion status of the recent work
- Four distinct blog sections, supplied images, sync of homepage blog cards: verified complete in the browser (earlier this session); the homepage cards were viewed in the full-page capture today.
- Blogs nav naming: verified (header, footer "Blogs", homepage heading).
- Service order: verified in /services (01-09 matches), dock, footer lists are NOT consistent (see Functional).
- Three homepage service images: verified earlier at 390/768/1440/1920 (768 and 1920 not viewed). 
- Pixel Trace: verified earlier (counts, idle 0 frames). Not re-measured now.
- Social Media supplied videos and hero cleanup: verified earlier. Today's capture shows `/services/social-media-marketing` loads 4.7 MB and 54 requests at 1440, 57 long-task ms.
- "Obsidian Violet phone refinement": not independently verified in this audit (no dedicated check was run).
- Hero V2 earth, Contact Hub, About: appear in the captures and look intact.

## 3. Route inventory (all 18 loaded, none broken)
`/`, `/about`, `/services`, nine `/services/<slug>` (social-media-marketing, web-development, seo, google-ads, meta-ads, google-business-profile-management, mobile-app-development, video-production, tv-commercials-digital-ads), `/blog`, four `/blog/<slug>`, `/nope` (404 page renders). No legal pages exist. Contact is a homepage section (`/#contact`), links: mailto, wa.me, tel. Prerendered HTML exists for services, about, blog, articles and 404 (`dist/`). Sitemap lists only `/` and `/services/seo`.

## 4. Visual findings (screenshots inspected: home 1440 full page; home, about, services, seo at 390; about and services at 1440)
Not individually viewed: the other 7 service pages, 4 articles, blog and 404 captures (saved, see section 19).
- Heading fonts are inconsistent: the SEO page body headings ("Complete SEO Solutions...") render in a bold sans while other pages use Cinzel; eyebrow labels are uppercase tracked everywhere (approved system, gate 67).
- Mobile home: a long empty band below the hero globe before the About card.
- The mobile footer is tall (about 900 px) with four stacked panels.
- Homepage sections are all the same glass-card pattern (about, services, process, clients, reviews, blogs): consistent, but repetitive.
- Hallmark static lint (atmospheric): 930 FAIL, 222 REFLEX across 68 files. By gate: 48 (literal colours outside tokens) 836, 24b (off the 4px scale) 221, 67 (tracked uppercase) 46, 7a 16, 33 16, 62 5, 2a 3, 20 3, 63 2, 34 2, 47b 1, 54 1. Gate 67 is a documented waiver (eyebrows, chips, step numbers). Gate 48 and 24b are not covered by any recorded waiver and should be triaged, not blanket-waived. A blog CSS waiver header is reported "malformed" by the linter and is ignored (`blog-editorial.css`/`blog.css` header). Existing DISMISSED items (28a lazy first image, 54 MaskedHeading, 74 `#8B5CF6`) look justified and scoped.
- Unslop was NOT run in this audit.

## 5. Obsidian Violet and Aero Shards
Tokens are in `src/styles/tokens.css`. In the captures the shards sit behind glass cards and do not compete with text on the sampled pages; calm mode exists for blog routes only. Recommend a calm mode for the service pages with long reading sections (SEO, Web Development) after a visual check. Renderer untouched.

## 6. Responsive findings
Checked 390 and 1440 only on all routes (overflow measured on all 36). 320, 768, 820, 1024, 1920 were only checked earlier for the blog and service-image work. Mobile page heights: Meta Ads 26,285 px, 2027 article 27,092 px, Web Development 21,387 px, Social Media 22,069 px: very long. The 404 page shifts layout after load (CLS 0.056/0.09). Touch-target sizes and tablet compositions were not audited this pass.

## 7. Animation inventory (from code search plus captures)
WebGL scenes (own `WebGLRenderer`): hero Earth, About particles, Process DNA, SEO reactor, Social Media tunnel; plus the Aero Shards (vgpu, WebGPU, CSS fallback) mounted in the layout. About 36 files create IntersectionObserver/ResizeObserver. GSAP ScrollTrigger drives the shared `useReveal`. Pixel Trace is a 2D canvas overlay. Not done: a per-animation duplicate-controller review, forward/reverse/rapid scroll tests on every route, route-exit disposal tests (the hero 15-cycle leak test was done in an earlier session, not repeated).

## 8. Bundle analysis (file sizes; no visualizer tool installed, no tool added)
Current: main `index` 771,255 B (250,565 gzip); three.module 532,904 (132,887 gzip); AeroShards 195,388; global CSS 90,734 (20,113 gzip); SocialTunnel3D 81,283; blog-editorial 75,808 JS plus 23,967 CSS; LaserFlow 25,294. Versus reference: main 769.04 to 771.26 KB (+2.2), SocialTunnel3D 80.73 to 81.28 (+0.55), blog editorial 76.04 to 75.81 (-0.2). The main chunk contains gsap, ScrollTrigger, react-router, the article listing (including the 2027 article's six advantages/challenges and client names) and Pixel Trace. The full article bodies are in separate chunks. Unused exports, unused CSS and duplicate dependency analysis were not run. `vgpu` pulls the MCP server SDK transitively (install weight, not shipped; unverified).

## 9. GPU and rendering
Counted DOM canvases: home 8 at 1440 and 4 at 390; most other routes 2 (Aero plus Pixel Trace); Social Media page 3. Idle/offscreen/hidden-tab activity, texture memory, DPR, shader cost and memory growth under repeated navigation were NOT measured in this audit. Software GL shows 12 long tasks on `/` and 57 ms of excess long-task time on the Social Media page (lab only). Pixel Trace overhead: no new measurement; the earlier test showed identical frame times with it on or off, on software GL only.

## 10. Media inventory
`public/` 11 MB, `dist/` 15 MB. Largest shipped files: `videos/atlas/atlas-a.mp4` 1.35 MB (Social Media only), `brand/hpm-animated-logo.webm` 1.13 MB (every page), `social-tunnel/atlas.webp` 895 KB, JS above. `dist/brand/hpm-animated-logo.mov` (351 KB) is a source file shipped in `dist/` and is likely unreferenced. `public/images/services/` still holds old non-responsive `.webp` files for three services (unreferenced; also shipped). `dist/images/cinema` (508 KB) holds stock imagery still used by service pages. Unconfirmed permissions: 11 supplied reels (`video references/`), OSJ/Steel/Future Kart images and Instagram screenshots (`assets/blog-photos/CREDITS.md`, `tools/video-atlas/CREDITS.md`). Source folders `resources/`, `assets/`, `video references/` are outside `public/` and not in `dist/` (verified: `dist/assets` is Vite's bundle folder).

## 11. Performance baseline (lab, software GL, 1440x900, preview server, one run each)
Transfer (KB) / requests: `/` 3,559 / 58; `/about` 1,954 / 32; `/services` 1,840 / 26; social-media-marketing 4,707 / 54; web-development 1,994 / 40; seo 1,870 / 43; google-ads 1,872 / 44; meta-ads 1,868 / 41; GBP 1,867 / 41; mobile app 1,867 / 41; video 1,970 / 46; TV 1,871 / 41; `/blog` 2,294 / 38; articles 1,912-1,977 / 30. At 390: `/` 3,220 / 47; social media 2,526 / 51. CLS 0 everywhere except 404 and `/` at 390 (0.013). LCP values of about 400-580 ms are measured against the preloader screen, so they are not representative; `/` 3,164 ms and `/services/web-development` 3,300 ms, `/services` 2,936 ms are the outliers worth a real-device check. Cold vs warm cache, TBT, JS execution time, scroll frame times, memory and video decode cost were not measured (the page records `performance.memory` as 0 in this browser).

## 12. Functional findings
Verified now: all 18 routes load; 4 article CTAs map to the correct slugs; filter and jump links verified earlier on `/blog`. Found: footer "Our Expertise" (`src/data/footer.js`) lists 6 entries and labels `seo` as "Digital Marketing"; no legal pages. Not tested this pass: header dropdown, mobile menu, dock, back/forward, refresh, TOC, related articles, forms (the contact hub has links, no submit form found), phone/email/WhatsApp link behaviour. No real messages were sent.

## 13. Accessibility
Automated axe-core was NOT run (not installed; not added). Not tested: keyboard order, focus visibility, contrast, screen reader. Observed: one `<h1>` per route; 0 images without an `alt` attribute across all 36 loads (attribute present; quality of the text not reviewed). Decorative canvases and the pause control were verified in earlier sessions only. This is not a compliance claim.

## 14. SEO and content
Meta descriptions exist on all 18 routes (the 404 one is only 25 characters). Robots: only `/`, `/services` and `/services/seo` are indexable; the other 15 are `noindex`. `/services` is indexable but not in the sitemap and links to 8 noindex pages: confirm that is intended. JSON-LD blocks: home 1, services 1, seo 2, articles 2 each, other service pages 0, about 0. Canonical present on `/` and `/services/seo`; `/blog` is `noindex` with no canonical, as intended. `og:image` is the logo PNG on all sampled pages (no per-page share images). The prerendered `index.html` contains no `<h1>` (the hero H1 appears only after hydration; verify what crawlers see). Sitemap has 2 URLs. The claims register is `claims` in each article file and `claimsToConfirm()` in `src/data/articles/governance.js`; service content files carry their own to-confirm notes (seo, google-ads, gbp, mobile-app, cinema, tv). A consolidated list was not compiled in this stage. Earlier research for several pages used search summaries only. Local-SEO positioning, internal-link audit, structured-data validation and duplication checks were not run.

## 15. Security and maintainability
`npm audit`: 2 high (transitive MCP server SDK; advisory fix is `npm audit fix --force`, breaking, not applied). Outdated: three 0.170.0 (latest 0.187.0, pinned on purpose), vgpu 0.3.1 (0.6.0), vite 8.4.2 (8.4.4), react-router 8.5.4 (8.5.5), puppeteer-core 26.1.0 (26.3.0). One `target="_blank"` link (LogoLoop) has `rel="noreferrer noopener"`. No `.env` files, no `dangerouslySetInnerHTML`/unsafe matches, no `console.log` in `src`, no TODO/FIXME in `src`. Dead files: old service images and `hpm-animated-logo.mov`. Not done: dead-export scan, duplicate-component scan, form architecture (none), static-hosting header review (`.htaccess` is generated and marked "review before use").

## 16. Outstanding approvals
Publication permission for every supplied image, video and Instagram screenshot; client claims in four articles and six service pages (see `claims` data); client logos in `public/clients/` are temporary extractions; reviews are labelled placeholders/selected Google reviews; Privacy/Terms content. `LIST_DRAFTS` and draft statuses must be set by the owner.

## 17. Plugin and tool utilization (what was actually invoked this audit)
Used: Playwright (own venv), Hallmark static linter (`sloplint.mjs`), `npm audit`/`npm outdated`, bash/grep/PIL. Available but not invoked this audit: Unslop, Graphify, Claude-Mem search, Ponytail audit/review, Kokonut UI, Watermelon, Code Review, Accessibility, Performance and Browser Testing skills. shadcn MCP failed to connect (CONNECT_TIMEOUT). Hallmark `--render` and Puppeteer-based checks were not run. Earlier in the session, Unslop/Hallmark/accessibility skills were used on specific tasks, not on the whole site.

## 18. Prioritized roadmap
P0 (launch blockers)
- Privacy Policy and Terms pages plus footer links (`footerLegal` empty). Evidence: `src/data/footer.js`. Benefit: legal readiness for a site with phone/email/WhatsApp contact. Visual risk low; effort small; validate route, footer, sitemap.
- Permissions register: obtain written permission for supplied client media and confirm the claims lists before publishing. No code.
- Publication switch plan: decide which pages go live; today only `/` and `/services/seo` are in the sitemap; `LIST_DRAFTS = true`. Owner decision.
P1
- Header logo WebM (1.13 MB on every route) re-encode or lazy-load; recorded as the top recommendation in `docs/performance/roadmap.md`. Expected: about 0.6-0.9 MB less on first load; verify visually; effort small.
- Social Media route weight (4.7 MB, 54 requests): atlas video and atlas WebP load together; consider deferring the video until the hero is in view and posters first. Needs real-device check.
- Homepage: 8 canvases. Confirm which are mounted offscreen; pause or unmount outside the viewport. Needs measurement first.
- Fix GSAP warnings: `/about` ("target not found") and `/services/meta-ads` ("Missing plugin"): likely a selector that matches nothing and a plugin tween not registered; both are silent runtime defects.
- Run axe-core plus keyboard/focus/contrast pass; none done yet.
- Hydration `<h1>`: confirm the prerendered homepage exposes the headline to crawlers.
P2
- Footer expertise list should render from the service registry (one source), with correct labels.
- Gate 48 (836 literal colours) and 24b (221 off-scale values): triage into tokens centrally; do not change designed values just for the linter.
- Fix the malformed Hallmark waiver header in the blog CSS.
- Heading-font consistency on service sections; mobile page length (Meta Ads, Web Dev, Social, 2027 article); empty band under the mobile home hero.
- 404 layout shift (CLS 0.056/0.09).
- Per-page `og:image` and structured-data validation.
- Remove dead assets (`.mov`, old service images) from `public/`.
P3
- Evaluate dependency bumps one at a time (vite 8.4.4, react-router 8.5.5); resolve the audit advisory when `vgpu`/`shadcn` release patched dependencies; consider a calm Aero mode on long-read service sections.

## 19. Performance budgets (recommended, to be agreed)
Initial JS gzip under 300 KB excluding three.js (now about 250 KB main + 133 KB three on pages that use it); CSS under 25 KB gzip critical; first-load transfer under 1.5 MB on non-hero routes (now about 1.9 MB); no single media over 500 KB on first paint; LCP under 2.5 s and CLS under 0.1 on a real mid-range phone; TBT under 200 ms. Budgets must be validated on real devices.

## 20. Screenshot references
`/private/tmp/claude-501/s/683153136661/scratchpad/au/*.png` (36 full-page captures, named `<route>-<width>.png`) and `audit.json` (per-route metrics). The scratchpad is temporary; copy anything needed. Viewed: home 1440, home/about/services/seo 390, about and services 1440.

## 21. Remaining validation
Real-device (iOS Safari, mid-range Android, real GPU) for WebGPU path, frame rates, memory and video decode; Lighthouse and Search Console after hosting; axe-core and screen reader; keyboard sweep; 320/768/820/1024/1920 for every route; the 15-cycle navigation leak test for the Social Media and homepage scenes; Hostinger `.htaccess` and 404/redirect behaviour; per-route Unslop and Hallmark rendered checks.
