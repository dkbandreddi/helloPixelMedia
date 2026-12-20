# Stage 2C.1 — Technical SEO and static prerendering investigation

Date: 2026-12-20. Investigation only: no production source, build config or content was changed. Supporting scripts and raw results are in `docs/audit/stage-2c-evidence/`.

How to read the evidence labels used below:
- **Verified (local Apache)**: tested against the macOS system Apache 2.4.67 (real `mod_rewrite`/`mod_headers`) serving a copy of the current `dist/`, with `X-Forwarded-Proto: https` sent to bypass the HTTPS redirect. This is a real Apache, but not the production host.
- **Verified (live)**: a read-only request to the public domain.
- **Source reading**: from the code or generated files, not exercised at runtime.
- **Not verified**: needs the production host, Search Console or a real crawler.

## 1. Executive summary

1. **`/services` is a bare SPA shell (Critical).** Its raw HTML is the homepage shell: homepage title, homepage description, **canonical pointing at `/`**, 0 words, 0 headings. The page only becomes correct after JavaScript runs (title "Services | Hello Pixel Media", canonical `/services`, 228 words). Root cause (verified): `scripts/prerender.mjs` has loops for service detail pages, `/about`, `/blog` and articles, but **no entry for `/services` or `/`**, and the generated `.htaccess` rule `RewriteRule ^(services/?)?$ /index.html [L]` deliberately sends both to the empty shell. The `/services` page is also a Phase 1 placeholder ("final All Services directory design comes later", `ServicesIndex.jsx`), and it is neither `noindex` nor in the sitemap.
2. **The homepage has the same defect (High).** Raw HTML: 0 words, 0 `<h1>`, 0 `<h2>`. Rendered: 1,192 words (reduced motion), 2,306 words in the DOM by default. Google can render JavaScript, but link-preview scrapers, no-JS readers and non-rendering crawlers see nothing.
3. **All nine service pages, About, Blog and the four articles are properly prerendered** (raw word counts 457–3,896, one `<h1>` each, raw ≈ rendered). Only two URLs are currently indexable by design: `/` and `/services/seo`. Everything else is `noindex` (draft policy), and the sitemap lists only those two. That is a publication decision, not a defect.
4. **The production domain is not this site yet (verified live).** `hellopixelmedia.com` is served by LiteSpeed and currently shows a WordPress "under construction" page. Both `www` and the apex return 200 (no host canonicalisation). Arbitrary paths (for example `/services/seo`) also return 200 with that placeholder. Its `robots.txt` and sitemap are WordPress/WooCommerce ones. None of the generated `.htaccess` behaviour has been verified on the real host.
5. **One generated rule does not work on Apache (Medium, verified).** `Header set X-Robots-Tag "noindex" env=HPM_NOINDEX` never fires, because inside `.htaccess` the variable set by `RewriteRule [E=…]` is exposed as `REDIRECT_HPM_NOINDEX`. With `env=REDIRECT_HPM_NOINDEX` the header appeared on all draft routes. No page is exposed today because every prerendered draft also carries `<meta name="robots" content="noindex">`.
6. **Duplicate JSON-LD in the rendered DOM (Medium, verified).** After the client boots, `/services/seo` and the four articles carry two identical JSON-LD blocks (the prerendered one plus the one `usePage` appends). Raw HTML has one.
7. **No change needed** for: unique titles and descriptions, canonicals on indexable pages, heading hierarchy (no skipped levels, one `<h1>` on all 17 crawled pages), image alt text (0 missing), link names (0 unnamed or vague), internal links (all 17 route targets return 200), and content availability without WebGL or scroll.
8. **Owner input is needed** before schema can be improved: preferred hostname, official entity name, street addresses, service areas, a consistent city spelling (Bangalore ×73 vs Bengaluru ×12 in source), second phone, and any social profiles beyond Instagram.

No SEO scores, rankings or traffic estimates are given: none were measured, and none can be from a local lab.

## 2. Complete route inventory

Routes come from `src/App.jsx`, `src/data/services.js` and `src/data/articles/`. "Inbound" is the number of the 17 crawled pages that link to the route (header, footer and mega menu repeat on every page).

| Route | Type | Publication state | Inbound |
|---|---|---|---|
| `/` | Homepage (all sections, hero scene) | Indexable | 16 |
| `/about` | About Us | Draft, noindex | 17 |
| `/services` | Services overview (Phase 1 placeholder) | Not noindex, not in sitemap | 17 |
| `/services/seo` | Service | **Published, indexable** | 17 |
| `/services/social-media-marketing` | Service | Draft, noindex | 17 |
| `/services/web-development` | Service | Draft, noindex | 17 |
| `/services/google-ads` | Service | Draft, noindex | 17 |
| `/services/meta-ads` | Service | Draft, noindex | 17 |
| `/services/google-business-profile-management` | Service | Draft, noindex | 17 |
| `/services/mobile-app-development` | Service | Draft, noindex | 17 |
| `/services/video-production` | Service | Draft, noindex | 17 |
| `/services/tv-commercials-digital-ads` | Service | Draft, noindex | 17 |
| `/blog` | Blog listing | Draft, noindex (`LIST_DRAFTS = true`) | 17 |
| `/blog/osj-aesthetic-solutions-social-media-marketing` | Article | Draft, noindex | 5 |
| `/blog/steel-group-corporate-video-storytelling` | Article | Draft, noindex | 4 |
| `/blog/future-kart-solutions-ecommerce-brand-storytelling` | Article | Draft, noindex | 4 |
| `/blog/why-social-media-marketing-is-important-2027` | Article (pillar) | Draft, noindex | 4 |
| `/404` and any unknown path | Not-found page | noindex | n/a |
| Contact | **No route.** Contact is the homepage `#contact` section (ContactHub). | n/a | n/a |
| Legal (privacy, terms, cookies) | **None exist**; `/privacy`, `/terms`, `/legal` return 404. `footerLegal` is empty in `src/data/footer.js`. Out of scope here (no legal drafting). | n/a | n/a |

## 3. Prerendering and indexability matrix

Raw = HTML as served, no JavaScript. Words and `<h1>` counted inside `#root`. HTTP column is verified on local Apache with the generated `.htaccess` (the live host is a different, unverified environment).

| Route | Prerendered file | Raw words | Raw H1 | JS needed to find primary content | HTTP (local Apache) | Raw robots | Raw canonical | In sitemap |
|---|---|---|---|---|---|---|---|---|
| `/` | none (shell) | **0** | **0** | **Yes** | 200 | indexable | `/` | yes |
| `/about` | `about.html` | 514 | 1 | No | 200 | noindex | none | no |
| `/services` | none (shell) | **0** | **0** | **Yes** | 200 | indexable | **`/` (wrong)** | no |
| `/services/seo` | `services/seo.html` | 1,437 | 1 | No | 200 | indexable | `/services/seo` | yes |
| 8 other services | `services/<slug>.html` | 2,156–3,896 | 1 each | No | 200 | noindex | none | no |
| `/blog` | `blog.html` | 664 | 1 | No | 200 | noindex | none | no |
| 4 articles | `blog/<slug>.html` | 1,844–4,130 | 1 each | No | 200 | noindex | none | no |
| unknown path (`/nope`, `/services/nonexistent`, `/contact`, `/privacy`) | `404.html` | 0 | 0 | n/a | **404** | noindex | none | no |

Notes:
- Word counts in `render-vs-raw-apache-local.json` (JavaScript disabled vs enabled) agree within about 5% on every prerendered route, so the prerendered markup matches what the client builds.
- No console errors on any route except the expected 404 resource on the not-found pages. (Four 404s for `/earth/*.jpg` on the homepage were caused by my test docroot omitting `earth/` and `videos/`; they are a harness artifact, not a finding.)

### 3.1 Root cause of the `/services` problem (and the homepage)
1. `scripts/prerender.mjs` builds the page list from `services.filter(published || prerender)` (detail pages), a hand-written `/about` block and `blogPages`. `/` and `/services` are never rendered.
2. The generated `.htaccess` ends with `RewriteRule ^(services/?)?$ /index.html [L]` ("the other app routes"), so `/services` and `/services/` get the shell.
3. `dist/index.html` contains the homepage's `<link rel="canonical" href="https://hellopixelmedia.com/">`, title, description and Organization/WebSite JSON-LD. Any route served from it inherits those until JavaScript runs.
4. 15+ pages link to `/services` (it is in the header, mega menu and footer), so a crawler discovers it constantly and gets an empty page declaring the homepage as canonical.

Recommended correction (Stage 2C.2, not done): add `/services` (and `/`) to the prerender script, write `services.html` (the `blog.html` + `blog/` pattern already works), add `RewriteRule ^services/?$ /services.html`, and decide whether `/services` is indexable now or `noindex` like the draft pages until the directory design is final.

## 4. Metadata audit

Source: rendered DOM of all 19 probed routes (`render-vs-raw-apache-local.json`).

- **Titles:** unique on every real page. The only duplicate is the not-found page, which is intended. Lengths: home 75, most services 58–70, `/services` 28, `/about` 49. Anything over about 60 characters may be truncated in results; this is cosmetic.
- **Descriptions:** unique. Lengths 133–205. Three exceed 200 (seo 195, social-media-marketing 205, web-development 205); roughly 160 is where results usually truncate. Copy is client-supplied; no rewrite proposed.
- **Canonicals:** correct on `/` and `/services/seo` (raw and rendered). Absent on `noindex` pages by design (same rule in `usePage.js` and the prerenderer). **`/services` raw canonical is `/` (wrong); rendered is `/services`.**
- **Robots meta:** `noindex` present in raw HTML for all drafts, About, Blog, articles and 404.
- **Open Graph / social:** `og:title`, `og:description`, `og:url`, `og:type` are per page (articles use `article`). **`og:image` and `twitter:image` are the same wide logo (`/brand/hpm-logo.png`, 1687×607) on every page; `twitter:card` is `summary`.** No image dimensions or alt. Articles have lead images that are used in JSON-LD but not in `og:image`.
- **Raw vs rendered vs client navigation:** identical for prerendered routes. Differences:
  - `/services`: raw title/description/canonical/OG are the homepage's; rendered ones are correct.
  - After client-side navigation from the homepage, the homepage Organization/WebSite JSON-LD from the shell stays in `<head>` on every page, and a page's own graph is added next to it (verified on `/services/seo` and an article).
  - `og:url` for the not-found page differs between raw (`/404`) and rendered (the real path). Harmless.
- **Keyword stuffing / generic copy:** none observed in the metadata; no change proposed.

## 5. Technical SEO findings

| Item | Finding | Evidence |
|---|---|---|
| `robots.txt` | Build output: `Allow: /` plus the sitemap URL; `STAGING=1` produces `Disallow: /`. Correct. | `dist/robots.txt`, source |
| Sitemap | Lists `/` and `/services/seo` only, with no `lastmod` (deliberate). Accurate for the publication state. `/services` is not listed. | `dist/sitemap.xml` |
| HTTPS redirect | Works (301) when the request is not marked HTTPS. Live host also 301s `http://` to `https://`. | Verified (local + live) |
| Host canonicalisation | **None.** Local rules do not redirect `www`; live `www` and apex both return 200. `site.url` ("CONFIRM the preferred hostname") is unconfirmed. | Verified (local + live) |
| Trailing slash and duplicates | `/about/`, `/blog/`, `/services/seo/`, article paths with a slash, `/services/seo.html`, `/about.html`, `/blog.html`, `/index.html` all return 200 with the same content and no redirect. Indexable duplicates are covered by canonical on `/` and `/services/seo`; draft duplicates are `noindex`. `/Services/Seo` correctly 404s (case-sensitive). | Verified (local Apache) |
| Query strings | `/?utm_source=x` and `/services?x=1` return 200; canonical present on `/`. | Verified (local) |
| Redirects | Only the HTTPS rule. No legacy redirects exist (the old `/services/search-engine-optimization` redirect is client-side only). | Source |
| Real 404s | Unknown paths return a genuine 404 with the 404 page (`ErrorDocument`). `/404` returns 404. Direct `/404.html` returns 200 with `noindex` (only matters if linked; nothing links to it). | Verified (local) |
| Soft 404 | None on local Apache. **On the live host, arbitrary paths return 200 with the placeholder page.** | Verified (live) |
| `X-Robots-Tag` header | Never emitted (see executive summary item 5). | Verified (local) |
| Internal links | 17 distinct route targets across 17 crawled pages, all 200. No broken internal links. `href="#"` appears once per page (footer "back to top"). | `links-crawl-apache-local.json` |
| JS-dependent navigation | Header, footer and mega-menu links are real `<a href>` elements, so a rendering crawler can follow them. Raw-HTML crawlers on `/` and `/services` see no content links at all (shell). | Verified |
| Static assets | `robots.txt`, `sitemap.xml`, logo, fonts and images served with correct types. `/.htaccess` was readable on my minimal Apache config only because that config omits the default `<Files ".ht*">` deny; not a finding (production servers deny it by default; not verified). | Verified (local) |
| Production domain | LiteSpeed (Hostinger-style), WordPress "under construction" placeholder, WordPress/WooCommerce `robots.txt`, sitemap URL returns HTML. The generated `.htaccess` says "do not overwrite an existing WordPress `.htaccess`". **No behaviour here can be verified until deployment.** | Verified (live) |
| Apache vs LiteSpeed | LiteSpeed reads `.htaccess` rewrite rules, but `env=` handling and `Header` conditionals can differ. All header behaviour above is unverified on LiteSpeed. | Not verified |

## 6. Structured data assessment

Existing (from `src/data/jsonld.js` and `index.html`):
- **Homepage:** `Organization` (name, url, logo, email, one telephone, `sameAs` Instagram) and `WebSite`. Valid Schema.org.
- **`/services/seo`:** `Organization` + `Service` (provider by `@id`) + `BreadcrumbList`. Draft services and About emit none.
- **Articles (all draft):** `Organization` + `BlogPosting` + `BreadcrumbList`; `datePublished` and `dateModified` are omitted because no real dates exist.
- `FAQPage` is deliberately not emitted (comment in `jsonld.js`: Google restricts FAQ rich results to authoritative government and health sites). Correct.

Assessment:
| Type | Recommendation | Rich-result eligibility (Google) | Needs from owner |
|---|---|---|---|
| Organization | Keep. Enrich only with confirmed facts: second phone, other profiles, legal name. | Logo/knowledge-panel signals only; not guaranteed. | Entity name, phones, profile URLs |
| WebSite | Keep as is. A search action would be wrong (there is no site search). | None (Google no longer shows a sitelinks search box). | none |
| BreadcrumbList | Keep on service pages and articles; add to `/services` when prerendered. | Eligible (breadcrumb display in results). | none |
| Service | Keep for service pages. Add `areaServed` only after the service areas are confirmed. | No rich result for Service; valid and descriptive. | Service areas |
| BlogPosting | Keep; add `datePublished` / `dateModified` at publish time using real dates. | Article-related features; author, date and image help. | Real dates |
| LocalBusiness / ProfessionalService | **Do not add now.** It needs a real postal address (and ideally hours); only city names exist (`site.locations: Mumbai, Bengaluru`). | Local features depend on a verified Business Profile, not on markup alone. | Street addresses, opening hours |
| Review / AggregateRating | **Do not add.** Reviews on the site are labelled placeholders. | n/a | n/a |

Defects: duplicate rendered JSON-LD (summary item 6), and the shell's homepage graph persisting after client navigation. Valid Schema.org markup and Google rich-result eligibility are different things: only `BreadcrumbList` (and, once dated, `BlogPosting`) are plausible candidates here, and neither guarantees a rich result. The Rich Results Test and Search Console were not run.

## 7. On-page SEO findings

- **Headings:** one `<h1>` on all 17 crawled pages; **no skipped heading levels**. Homepage `<h1>` is the brand line "Where dreams become brands." (client-supplied, kept verbatim); keyword context comes from the title, meta description and section headings. No change proposed. The homepage repeats its nine service `<h3>` headings and four story `<h3>` headings twice in the DOM (carousel plus list); low impact.
- **Semantic HTML:** exactly one `<main>` per page, `lang="en"`, header, nav and footer landmarks present.
- **Images:** 0 images without an `alt` attribute across 17 pages (47 on the homepage). Empty `alt=""` exists on decorative images (22 on the homepage). 9 images on `/services/social-media-marketing` lack explicit `width` and `height` (layout-shift, not SEO).
- **Link text:** 0 anchors without an accessible name and 0 vague ("click here", "read more"). (An early check flagged hidden menu links; that was an artifact of reading `innerText` on hidden elements and was corrected.)
- **Service-page structure:** consistent: one H1, 7–13 H2 sections, FAQ blocks, related-services links, gateway CTA. Content depth is substantial (2,000–3,900 words on drafts; 1,437 on SEO).
- **Blog structure:** one H1, 17–22 H2s per article, breadcrumbs, BlogPosting.
- **Duplicate content:** each article and service has unique text. Titles and descriptions unique. The Phase 1 `/services` page repeats each service's blurb only.
- **Internal linking:** the nine service pages, About and Blog are each linked from every page (header, mega menu, footer). Articles are linked only from the homepage showcase and `/blog` (4–5 pages each), and there are no contextual links from service pages to the relevant articles or from articles to the services they discuss (opportunity; see section 8).
- **Search intent:** service titles use "Agency/Services … Mumbai & Bangalore | HPM" patterns, consistent with transactional intent. Whether the locations apply to each service is flagged for owner confirmation in `seo-content.js` comments already.
- **Preserve existing copy:** no copy changes are recommended.

## 8. Internal linking assessment

- Strengths: global navigation guarantees every page is within one click of the services, About and Blog; breadcrumbs exist on service pages and articles.
- Weaknesses: (1) `/services` is an indexable-looking hub that is empty to non-rendering crawlers; (2) the homepage's links to services depend on JavaScript in raw HTML; (3) 8 of 9 service pages are `noindex`, so 15+ pages pass internal links to pages that cannot rank until published; (4) articles are not linked from the services they relate to; (5) no link from the homepage or footer to individual published-only content beyond SEO.
- Opportunities (optional, Stage 2C.2 or later): link each article to its related service page and back (for example the Steel Group and TV/video pages, the OSJ article and social media marketing); link the pillar article "Why Social Media Marketing Is Important in 2027" from the social media marketing page. This needs content approval because articles and pages are drafts.

## 9. Missing business information (needs your confirmation)

Nothing below was invented or inferred into markup.

| Item | Current state | Why it matters |
|---|---|---|
| Preferred hostname (apex vs `www`) | `site.url = https://hellopixelmedia.com`, marked "CONFIRM"; live domain serves both | Canonical, sitemap, redirects |
| Official legal entity name | Only "Hello Pixel Media" (and "HPM" in titles) | Organization `legalName`, footer |
| Street addresses | None; only city names Mumbai and Bengaluru | Required for LocalBusiness; NAP consistency |
| Whether both cities are real offices or service areas | Unstated | `areaServed` vs `address` |
| City spelling | Source uses "Bangalore" 73× (service pages, titles) and "Bengaluru" 12× (homepage title, `site.js`) | Consistency for search and for Business Profile matching |
| Phones | Two numbers in `site.js`; JSON-LD uses the first only; WhatsApp uses the first (owner's choice, not verified as a WhatsApp Business number) | Organization contact points |
| Email | `marketing.hellopixelmedia@gmail.com` (a Gmail address, not a domain address) | Trust and Organization email |
| Social profiles | Instagram only. No Facebook, LinkedIn or YouTube profile URLs in source | `sameAs` |
| Google Business Profile | A Google reviews link exists in `reviews.js` (place identifier in a search URL); not confirmed as the official profile | `sameAs`, local SEO |
| Opening hours, founding date | Not present | Optional schema |
| Which services are offered in which city | Flagged in `seo-content.js` comments | `areaServed`, metadata |
| Real publish dates for articles | None | `datePublished` |
| Social preview images | Single logo image | Share cards |

## 10. Animation and SEO compatibility

Test: JavaScript on, no scrolling, no pointer input, GPU/WebGL disabled with Chromium flags, viewport 1024×768 (`animation-seo-apache-local.json`).
- Word counts in the DOM are **identical** with default settings and with the GPU/WebGL flags: home 2,306; `/services` 226; SEO 914–918; Google Ads 1,536; article 3,480. No page errors.
- The `<h1>` is present on every route in every mode.
- **Scroll-reveal text:** by default the DOM contains text in elements whose computed opacity is 0 until scrolled (home 2,274 words, Google Ads 1,412, SEO 802). Text is present in the DOM but not visible without scrolling. With `prefers-reduced-motion`, opacity-0 words fall to 0. How Googlebot treats such text is **not verified**; the prerendered service pages already contain the full text because the prerender captures with reduced motion and strips inline styles. A prerendered homepage would do the same.
- **Video / WebGL:** no `<video>` is required for content; header logo video aside, content does not depend on video playback. Canvas elements remain in the page (7–8 on the homepage) even with the flags, so the WebGL-failure path was **not truly exercised** here (earlier stages covered the fallback separately).
- **Preloader:** an overlay with a 15-second fallback removal (inline script). Content is behind it in the DOM; it does not remove content from the DOM. UX, not SEO.
- Animation code was not touched.

## 11. Prioritised Stage 2C.2 implementation plan

All proposals require approval; none implemented.

### Critical
**C1. `/services` serves the empty shell with the homepage canonical.**
- Evidence: matrix above; `.htaccess` rule; `prerender.mjs` has no `/services` entry. Verified (local Apache).
- Affected: `/services`, and `/services/` (also `/services//`).
- Files: `scripts/prerender.mjs`, `src/routes/ServicesIndex.jsx` (read only), generated `.htaccess` template inside `prerender.mjs`.
- Search impact: the page that 15+ pages link to is empty and mis-canonicalised for non-rendering crawlers.
- Correction: prerender `/services` to `services.html` with its own title, description, canonical, breadcrumb JSON-LD; add the rewrite rule; decide `noindex` vs indexable with sitemap entry (the content is still a Phase 1 placeholder).
- Complexity: low. Regression risk: low (same mechanism as `/blog`).

### High priority
**H1. Homepage has no content in raw HTML (0 words, 0 H1).** Verified.
- Files: `scripts/prerender.mjs`, `index.html` template. Correction: add `/` to the prerender (snapshot of `#root`, reduced-motion, animation-driven inline styles stripped as for other pages). The client replaces markup with `createRoot`, so the preloader overlay must continue to cover the swap; check for a flash or layout shift.
- Complexity: medium. Regression risk: medium (the homepage is the most animation-heavy page and the preloader/`createRoot` handover is visual).

**H2. Production domain serves a WordPress placeholder; deployment path is undefined.** Verified live.
- Correction (needs your decision): replace-vs-coexist plan for WordPress; where the generated `.htaccess` goes; remove WordPress sitemap/robots; verify rewrites on LiteSpeed; run with `STAGING=1` first. Complexity: depends on hosting. Regression risk: high if rules overwrite a live WordPress.

**H3. Decision: which pages become indexable.** Only `/` and `/services/seo` are today. Not a defect; it needs your approval per page (content claims are already flagged in each `*-content.js`).

### Medium priority
**M1. `X-Robots-Tag` never sent.** Change `env=HPM_NOINDEX` to `env=REDIRECT_HPM_NOINDEX` (verified on Apache; confirm on LiteSpeed). Complexity: one line. Risk: low (meta tags already protect).
**M2. Duplicate JSON-LD after client boot.** Mark the prerendered script with `data-page-ld` so `usePage` replaces it, and give the homepage a `jsonLd` so the shell block is owned and removed on navigation. Not yet tested. Complexity: low. Risk: low.
**M3. Host and trailing-slash duplicates.** After the hostname decision, add apex/`www` redirect and slash/`.html` redirects. Complexity: low. Risk: medium (redirect loops on the shared WordPress `.htaccess`).
**M4. Missing business facts for schema** (section 9). No code until supplied.
**M5. City spelling consistency** (decide Bengaluru vs Bangalore, then a copy pass). Needs owner approval; touches client copy.

### Low priority
- L1. Per-page social images (1200×630) and `twitter:card` `summary_large_image`; needs design assets.
- L2. Titles longer than about 60 characters and descriptions longer than about 160 (home title 75; three descriptions over 190).
- L3. `/404.html` returns 200 when requested directly (not linked).
- L4. Footer back-to-top `href="#"`.
- L5. Internal contextual links between articles and services (after publishing decisions).
- L6. Add `datePublished`/`dateModified` when articles are published.
- L7. Width/height on nine images in `/services/social-media-marketing`.

### No change required
Unique titles/descriptions; canonicals and `noindex` rules on prerendered pages; one H1 and no skipped heading levels; image alt coverage; link text; internal link health; `robots.txt` and sitemap content for the current state; real 404 behaviour on Apache; `FAQPage` omission; content independent of WebGL/GPU; reduced-motion rendering.

### Confirmed technical issues vs optional enhancements
- Confirmed technical issues: C1, H1, M1, M2, H2 (deployment state).
- Optional or owner-driven: H3, M3 (needs hostname), M4, M5, L1–L7.

## 12. Verification limitations

- Local Apache is not LiteSpeed/Hostinger. Rewrite and header behaviour on production is unverified.
- The live domain is a different (WordPress) site, so no live indexability, redirect or sitemap behaviour of this build could be tested.
- No Search Console, Rich Results Test, Lighthouse SEO audit, real Googlebot render, or backlink/ranking data. No SEO scores are stated.
- Rendering tests use Chromium only (Playwright), with reduced motion where noted; Googlebot's treatment of opacity-0 text is not verified.
- WebGL-disabled test did not remove canvases, so the failure path was not exercised.
- Crawl covered 17 routes (one probe route set); article images and the full homepage content were not individually reviewed.
- Test docroot omitted `earth/` and `videos/`; homepage requests for earth textures failed for that reason only.

## 13. Skills and tools actually used

- **Available relevant skills:** Ponytail, Frontend UI Engineering, Accessibility Engineering, Code Review, Unslop, Graphify, Performance Optimization (and others unrelated).
- **Not available:** no "SEO Audit", "Technical SEO" or "Schema Markup" skills exist in this environment, so none were used.
- **Applied this stage:** Ponytail (loaded this stage: smallest-change plan, no code changes, risks stated). The accessibility-style checks (alt text, link names, heading order, landmarks) were my own scripted checks; I did not run the Accessibility Engineering workflow or axe in this stage.
- **Loaded earlier in the session but not applied as formal passes here:** Frontend UI Engineering, Code Review, Unslop.
- **Graphify and Claude-Mem search:** not used. Project decisions were recovered from the project memory files (`seo-page-state`, `stage-2a-foundation`, `about-page-state`, `blog-editorial-studio`) and `docs/ROUTING.md`.
- **Tools:** macOS system Apache 2.4.67, Playwright Chromium, Python `http.client`, a few read-only HTTP requests to the public domain. Servers stopped (port 8089 and the earlier ports have no listeners).
