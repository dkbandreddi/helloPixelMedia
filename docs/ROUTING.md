# Routing, hosting and SEO (Phase 1)

## Routes (React Router 8.5.4, `BrowserRouter`)

| URL | Page | Chunk |
|---|---|---|
| `/` | `src/pages/HomePage.jsx` (all homepage sections, hero scene) | main bundle |
| `/services` (layout route `ServiceShell`) | `src/routes/ServicesIndex.jsx` | lazy; prerendered, `noindex` |
| `/services/:slug` (9 slugs from `src/data/services.js`) | `src/routes/ServiceDetail.jsx`, one template | lazy |
| anything else, unknown service slug | `src/routes/NotFound.jsx` | lazy |
| `/about` | temporary stand-in, outside the shared layout (as before) | main bundle |

`src/layout/RootLayout.jsx` is the persistent shell: `AeroBackground`, `Nav`, the page (`<Outlet/>` inside `Suspense`), `Footer`.
These stay mounted across navigation; the homepage components unmount and release their scenes, timelines and observers.

## Ownership
- Persistent: Aero Shards (single renderer, `dpr=1`), header, footer (entrance plays once, fibre loop is footer-owned), preloader controller, motion preference, Pixel Card engine (delegated listeners), scroll position store (`lib/usePage.js`).
- Homepage only: Hero + `HeroScene`, About (+ particles), Services Card Swap and gallery, Process DNA, Clients, Reviews, Blogs, Contact Hub.
- Service routes only: `ServiceShell` (layout route: breadcrumb + `ServiceNav`), `ServiceVisual`, `service-pages.css`, and any file in `src/service-animations/`.

## Service data
`src/data/services.js` is the single source: stable `id`, `slug`, `title`, `navTitle`, `no`, `blurb`, `text`, `tagline`, `image`, `imageAlt`
(temporary generic text), `seoTitle`, `metaDescription`, `canonicalPath`, `animation`, and empty `deliverables`, `benefits`, `process`, `faq`
(to be supplied by the client; nothing is invented). `relatedServices(s)` is derived.

## Lazy service animations
`ServiceVisual` finds `src/service-animations/<animation id>.jsx` with `import.meta.glob` (each file is its own chunk, requested only on that
service's page; none exist yet). Text and the static image render without it; a missing, slow or crashing module leaves the image.

## Hosting: SPA rewrite (required)
Every non-file path must be answered with `index.html` (200) so refresh and direct links work. Vite dev and `vite preview` already do this.
- Netlify `_redirects`: `/*  /index.html  200`
- Vercel `vercel.json`: `{"rewrites":[{"source":"/(.*)","destination":"/index.html"}]}`
- nginx: `location / { try_files $uri $uri/ /index.html; }`
- Apache: `FallbackResource /index.html`
Static assets under `/assets`, `/images`, `/brand` must keep their own paths (the rewrite applies only when no file matches).

## Real HTTP 404s
Superseded by the static build (see "Current delivery and publication policy" below): `npm run build:static` writes a file for every route plus `404.html`, and the generated `.htaccess` answers unknown paths with a real 404. The `FallbackResource` / catch-all rewrites above apply to `npm run dev`, `vite preview` and hosts that are not using the static output.

## SEO: what exists, what does not
Per route: `document.title`, meta description, canonical, one `h1`, breadcrumb links, `noindex` on not-found (`lib/usePage.js`).
Client-side metadata is not a guarantee of indexing: crawlers that do not run JavaScript see only the `index.html` shell. Search engines
that render JavaScript may index it, but this is not something to rely on.

## Prerendering
Implemented (Stage 7, extended in Stage 2C): see "Technical SEO and prerender" and "Current delivery and publication policy" below. The client replaces the prerendered markup with `createRoot` (no hydration).

## Phase 2: service navigation
- `ServiceShell.jsx` is a layout route for `/services` and `/services/:slug`: the breadcrumb and `ServiceNav` stay mounted across service-to-service and index navigation. An unknown slug skips the shell (not-found page).
- `ServiceNav.jsx`: one `<nav>` of real `NavLink`s from `data/services.js`. CSS decides the presentation: sticky glass sidebar at >=1024px wide AND >=720px tall, otherwise a compact disclosure (`aria-expanded`, Escape, closes on route change). Active item = route (`aria-current="page"`), no local state.
- `ServicesMenu.jsx` (header, every route): the Services link plus a separate chevron disclosure button and the mega menu. Hover (fine pointer, >=1000px) opens with a 120 ms intent delay and closes after 200 ms; touch and keyboard use the button. In the mobile menu the same panel expands in place.
- Pixel Card rows: `.sv-nav-link` and `.mm-link` are in the engine's selector list (`lib/pixelButtons.js`), with a sparser grid (`NAVITEM`). The engine now also releases the canvas of an element that became hidden (closed menu under a still pointer).
- Detached canvases seen in heap snapshots on the homepage are the live hero scene's textures; they are released after leaving `/` (verified with snapshots after 6 and 36 route cycles). Measuring with `Runtime.queryObjects` inflates the count (the console array retains the objects): use snapshots.

## SEO hero (Stage 1): The Search Ascension
- Data: `services.js` `HERO.seo` (tagline, description, CTA label, scene text, scene alt) is provisional and replaceable; a service with a `hero` block gets the two-column hero in `ServiceDetail.jsx`, every other service keeps its Phase 1 layout.
- Scene: `src/service-animations/seo.jsx` + `seo.css`, its own lazy chunk (8.1 kB JS, 6.4 kB CSS before gzip), requested only on `/services/seo`. CSS 3D + SVG + GSAP; no canvas, no WebGL.
- The markup is the resting composition (reduced motion and a failed script show it). One paused GSAP timeline plays once when the scene is on screen, the page is revealed and the tab is visible; it pauses otherwise. Cursor tilt (fine pointers) uses `quickTo`; no permanent loop (idle rAF equals the other service pages).
- If the module fails to load, `ServiceVisual` falls back to the static service image inside the same fixed-aspect figure.

## SEO Stage 2 (Intelligence Reactor): verification status (recorded at the start of Stage 3)

Implemented: `src/scene/createSeoReactorScene.js` (one Three.js renderer, DPR 1, on-demand rendering, own lazy chunk), `src/components/service/ReactorSection.jsx` + `reactor.css`, data in `HERO.seo.reactor`. **Not verified; do not treat Stage 2 as passed.** Deferred to the final SEO integration phase:
- **Intermittent initialisation failure.** In software-rendered Chromium (swiftshader) the reactor sometimes stayed at `data-state="idle"`: the scene was created and PMREM drew once, but the visibility observer never reported "visible", so no frame was drawn. Cause not found. A passive scroll check now backs the observer up until it has reported visible once. It reached the first frame in about 10 later runs, but this is unproven. The first frame can also take several seconds under swiftshader.
- **Hidden-tab suspension is untested.** The test opened a second page in headless Chromium, which does not hide the first; the 870 draws it measured are not valid.
- **Idle activity** after the entrance was about 36 rAF/s in one probe; not attributed (the SEO hero's float also runs rAF until about 16 s).
- Partial results (swiftshader, not GPU): 22 draw calls per rendered frame, 0 draws while offscreen, 60 rapid module switches ended with the correct panel and one pressed button, 30 SEO to Google Ads route cycles left 0 canvases, heap 9.2 to 8.9 MB (flat), listeners 309 to 298 (flat), 24 WebGL contexts created and released over the cycles.
- Not yet run: axe on the section, WebKit, widths 320-2560, short/landscape, touch, keyboard, reduced-motion capture review, the WebGL-failure fallback review, Stage 2 bundle/transfer comparison.

## SEO Stages 3-5 (Growth Engine, Search Journey, supporting sections): status and open items

All three are implemented and exercised in a production build (software-rendered Chromium, plus WebKit for layout; no GPU, no physical device).
Files: `src/components/service/{BenefitCard,BenefitsSection,JourneySection,WhyCards,FaqAccordion,RelatedServices,ContactCta,SupportSections}.jsx` + `benefits.css`, `journey.css`, `support.css`;
`src/service-animations/seo-sculptures.jsx`, `seo-journey.jsx`; content in `src/data/services.js` (`HERO.seo.growth|journey|why|faq|related|contact`; `cta` is the hero button label).
Reuse for another service: add its own `HERO.<id>` blocks (same keys) and, for Sections 3-4, a `src/service-animations/<id>-sculptures.jsx` / `<id>-journey.jsx`; nothing in the components is SEO-specific.

- Reactor change made while testing Stage 3 (not a refinement): the scene now self-checks every 12 frames and stops rendering when its container is offscreen, because the IntersectionObserver callback could arrive late under slow software GL. With Growth visible the Reactor draws 0 frames/3 s (was 2,610).
- Stage 2 lifecycle verification is still outstanding (see the Stage 2 section above); nothing in Stages 3-5 claims it passed.
- Stage 5 final-integration items: FAQ structured data, prerendering and sitemap are deliberately not implemented; related-service thumbnails use `alt=""` (decorative, the link text names the service) and the generic `imageAlt` is still a placeholder; all copy is provisional.
- Search Journey has no return connection on the vertical (narrow) layout; the wide serpentine is not widened beyond 900 px (content column cap).

## SEO Stage 6B: content integration (status and open items)

- **Source of truth:** `src/data/seo-content.js` holds every customer-facing string from "SEO content page.docx" (verbatim); `HERO.seo` in `src/data/services.js` is composed from it. Animation files hold no copy (only presentation keys: `icon`, `art`, `sym`, and the Journey `label` words, which are NOT in the document).
- **Deferred, kept but NOT rendered:** `SEO_CONTENT.deferred.industries` ("SEO That Works Across Industries.", 7 items) and `SEO_CONTENT.deferred.seoVsPaid` ("Organic Visibility Meets Paid Reach.", comparison table and recommendation). No component reads these keys. Do not add them as hidden DOM text.
- **Metadata:** title and description applied through the registry (`seoTitle`, `metaDescription`). Canonical is now `/services/seo` (changed on request; there is no alias: `/services/seo` is the approved canonical route). Keywords are stored in the module for reference only; no meta-keywords tag.
- **Business commitments to confirm with the client:** the free SEO consultation (hero CTA), monthly SEO reports (FAQ Q7), all 39 listed deliverables as capabilities, and the Mumbai and Bangalore SEO keywords.
- **Notes on source content:** document section labels (SECTION 01..., "Suggested visual", "Copy title") are scaffolding and not rendered. Section eyebrows use the document's own labels ("What we do", "Why SEO matters", "How we work", "FAQ"); "WHY HPM" is written out as "Why Hello Pixel Media" and the related-services block keeps its earlier copy (not in the document). The CTA "Contact Our Team" goes to the footer "Get in Touch" panel (`#ft-touch`).
- **Still to do for final SEO integration:** prerendering (the six orbit panels, FAQ answers and journey stage texts are all in the DOM at load, but hidden panels are `visibility:hidden`), sitemap entry, FAQ and Organization structured data, Stage 2/6A lifecycle sign-off on real hardware.


## Stage 7: technical integration (SEO page = reference implementation)

**Route:** `/services/seo` is canonical (no alias). `published: true` in the registry (`src/data/services.js`) is the switch for a finished page: it makes the page indexable, adds Service/Breadcrumb JSON-LD, lists it in the sitemap and prerenders it. Every other service keeps `noindex` until its content is approved.
**Production origin:** `site.url` in `src/data/site.js` (`https://hellopixelmedia.com`) is an assumption: confirm the preferred host (www or not) before deploying; canonical, Open Graph, JSON-LD, sitemap and robots all read it.

### Root causes found and fixed
- **`isReady` error (reproduced: 5 errors in 30 rapid navigations, now 0 in 3 x 30).** `createHeroScene` awaits `renderer.compileAsync`; three polls that on its own `setTimeout` and reads each material's `currentProgram`. Unmounting the hero disposed the materials mid-poll, so the next tick read `undefined.isReady`. Fix: `dispose()` defers the scene teardown until the compile settles (`compiling` / `flushDispose`).
- **Orbit blow-up (cause of glitchy first frames).** `tick` computed `dt` from rAF's timestamp minus `kick()`'s `performance.now()`; the timestamp can precede it, so `dt < 0`, `k = 1 - exp(-7dt)` went negative and the eased values diverged (an orb glow reached -5.8 million, which also kept the loop busy). Fix: `dt` clamped to `>= 0`. The Orbit now goes idle after settling (no rAF from the scene) and stops offscreen. The "intermittent initialization failure" was not reproduced (16/16 ready: 8 jump + 8 slow scroll), so this is the best-evidenced cause, not a proven one.
- **Hidden content for up to ~20 s (software GL).** Every section starts at opacity 0 and waited for its ScrollTrigger, with no fallback in `useReveal`. Fix: `failOpen()` in `src/lib/reveal.js` plays any entrance after 1.2 s of visibility and forces a started one to its end after 2.6 s (used by `useReveal` and `ServiceSection`). Direct jumps to a section now show content in 1.1 to 4.2 s under software GL (before: 1.7 s to over 20 s).
- **"0 WebGL contexts".** Confirmed: the Orbit creates its context only when its section nears the viewport (0 contexts on a direct load, 1 once visible, 0 after leaving the route). The old run never reached it.
- **Scroll p95.** Software rasterisation: with the glass effects forced off p95 fell from about 430 to about 250 ms, with the Aero canvas hidden the median fell from about 117 to 83 ms. Nothing was removed (approved visuals). Not representative of a GPU; verify on hardware.

### Technical SEO and prerender
- `npm run build:static` = `vite build` then `scripts/prerender.mjs`: loads each published route in the installed Chrome (puppeteer-core, already a dev dependency) with reduced motion, writes `dist/services/<slug>.html` (rendered `#root` + the route's lazy stylesheets + its own head metadata), `404.html` (noindex), `sitemap.xml`, `robots.txt` and `.htaccess` from the registry. The client still boots with `createRoot` and replaces the markup (no hydration, so no mismatch). `STAGING=1` writes a robots.txt / header that blocks everything.
- `node scripts/verify-prerender.mjs` checks the raw HTML against `SEO_CONTENT` (149 strings; the 6 reported are SVG path data, not copy), H1 count, FAQ count, metadata.
- Head: `usePage` sets title, description, canonical (from `site.url`), `og:title/description/url`, robots and one JSON-LD block (`jsonLd` option). `index.html` carries the homepage Organization + WebSite JSON-LD, `og:image`/`twitter:card` and a `<noscript>` rule that removes the preloader. FAQPage markup is intentionally omitted (Google restricts FAQ rich results to authoritative government and health sites).
- The shared social image is `/brand/hpm-logo.png` (1687 x 607, 190 KB): not the 1200 x 630 shape platforms prefer. A dedicated share image is still needed.

### Hostinger (not verifiable locally: check on the host)
`dist/.htaccess` is generated, not tested on Apache (a Python emulation of the same rules was tested: 200 for `/services/seo`, 404 + `404.html` for unknown paths, `X-Robots-Tag: noindex` for unfinished services). On Hostinger confirm: mod_rewrite/mod_headers enabled, no clash with an existing WordPress `.htaccess` (do not overwrite it), HTTPS redirect, gzip/brotli, cache headers (hashed `/assets/*` immutable, HTML no-cache), `.webm/.mov/.woff2` MIME types, no trailing-slash redirect on `/services/seo`. Do not deploy the staging robots.txt to production and vice versa.

### Security
`npm audit`: 2 high, both `@modelcontextprotocol/server` pulled in by `vgpu@0.3.1` (an MCP server SDK; not in the browser bundle, no server runs on a static host). `npm audit fix --force` would downgrade vgpu (breaking): not run. No secrets found in `src`, `index.html`, `public`. External links use `rel="noreferrer noopener"`.

### Reusable infrastructure vs SEO-specific
Reusable: registry (`services.js`, `published`), routing, `ServiceShell` + dock, `ServiceSection` (glass panel + entrance), `Sentences`, `reveal.js` (`useReveal`, `REVEAL`, `failOpen`), `service-section.css`, `support.css` (FAQ, Related, CTA), `usePage` + `jsonld.js`, `prerender.mjs`. SEO-specific (own lazy chunks, never loaded by other services): `seo.jsx/css` (Search Ascension), `ReactorSection` + `createSeoReactorScene` (Orbit), `BenefitsSection` + `seo-sculptures` (Growth Engine), `JourneySection` + `seo-journey` (Search Journey).

### Checklist for the next service page
1. Content module `src/data/<id>-content.js` (verbatim, no invented numbers); compose `HERO[id]`.
2. Set `published: true` only when approved. 3. Wrap each block in `ServiceSection`; headings through `Sentences`; reveals through `useReveal` with `delay: REVEAL.lead`.
4. Animation in its own lazy module; one WebGL renderer at most, created on visibility, disposed on unmount, finite motion, reduced-motion path, static fallback. Never dispose a three.js material while `compileAsync` is pending; clamp frame `dt >= 0`.
5. Add the id to the prerender list (automatic through `published`), run `npm run build:static` and `verify-prerender`, axe, the width sweep, 30 rapid navigations, and an idle-rAF check offscreen.

### Deferred (website-wide, after all service and blog pages)
Media compression, animated-logo video, global asset delivery, final font loading, CDN/cache config, full-site performance tuning. Industries We Serve and SEO vs Paid Advertising stay deferred.


## Current delivery and publication policy (Stage 2C, 2026-12-20)

**Prerendered routes (17):** `/`, `/services`, `/about`, `/blog`, the nine `/services/<slug>` pages and the four `/blog/<slug>` articles, plus `404.html`. `npm run build:static` writes `dist/index.html` (homepage, written last), `dist/services.html`, `dist/<route>.html` and the rest. Nothing is served from a client-only shell any more: raw HTML for each route contains its own content, one H1, title, description and (where listed) JSON-LD.

**`/services`** is prerendered as `services.html` (321 words, one H1). It is `noindex` (meta tag plus `X-Robots-Tag`), keeps its own canonical (`https://hellopixelmedia.com/services`; `usePage` option `keepCanonical`) and is not in the sitemap. The generated rule is `RewriteRule ^services/?$ /services.html [L,E=HPM_NOINDEX:1]`. It used to fall back to the homepage shell with a canonical pointing at `/`; that no longer happens.

**Homepage:** `/` is prerendered into `dist/index.html`. The snapshot sits in `<div id="root" data-prerender>`, hidden (`visibility:hidden`) until `RouteReady` in `RootLayout` removes the flag after the first commit; a `<noscript>` rule shows it when JavaScript is off. The masked headline is snapshotted unmeasured so the no-JS view shows plain text.

**Publication matrix** (`published` in `src/data/services.js`, `LIST_DRAFTS` in `src/data/articles/config.js`):
| Route | Indexable | In sitemap | Header and meta |
|---|---|---|---|
| `/` | yes | yes | none |
| `/services/seo` | yes | yes | none |
| `/services`, `/about`, `/blog`, 4 articles, 8 other services | no | no | `noindex` meta + `X-Robots-Tag: noindex` |
| unknown paths | no | no | real 404 (`404.html`, `noindex`) |
Changing publication is a deliberate owner decision; this stage did not change it.

**Apache note:** per-directory `RewriteRule ... E=HPM_NOINDEX:1` is exposed to `mod_headers` as `REDIRECT_HPM_NOINDEX`; the generated header rules test both names.

**Not verified (deferred production-readiness items):** behaviour of the generated `.htaccess` on the real host (LiteSpeed; the live domain currently serves a WordPress placeholder), Googlebot's rendering of the pages, and testing on physical devices. Verified locally on Apache 2.4 only.
