# Hello Pixel Media: production readiness (2026-12-24)

## 1. Executive summary
All 17 content pages are approved and configured for indexing. **Not ready to deploy**: the decisions in section 3, Privacy/Terms approval, real-device checks and the WordPress backup are open. Nothing was deployed, committed or pushed; no DNS or WordPress change.

**Do not upload any existing ZIP in `release/`.** All of them, including `hpm-production-20261224c.zip` and `hpm-staging-20261224e.zip`, contain the artwork and footage withdrawn in section 3a. No new package was made: a production release waits for the decisions below.

## 2. Verified status
| Item | Status |
|---|---|
| Nine services in official order, header/menu/dock | Present (registry `src/data/services.js`) |
| 26 client logos | 26 distinct files render on the homepage |
| Facebook, LinkedIn, Instagram links and `sameAs` | Present |
| Tablet and live rotation | No horizontal overflow, 6 size changes per page, no reload |
| Camera light fix | Encoding check passes; **iPad confirmation still outstanding** |
| Blog listing and 4 articles; homepage links | Published and indexable; no draft label; no publication date (none confirmed) |

Changed in this phase: favicons and Apple touch icon (cut from the official logo); 1200x630 share images and `summary_large_image`; `.html`, `index.html` and trailing-slash 301s; 404 heading without JavaScript; header shows the real logo (not "hello pixel" text) under reduced motion/pause/failure; service-page layout shift fixed; internal rights notes removed from the public bundle and image descriptions.

## 3. Open before deployment
1. **Steel Group and Future Kart images** are still in the build: identifiable delegates, a speaker, feed screenshots with faces. No client or individual consent is on file (`../governance/consent-inventory.md`). Confirm consent, or have them replaced with illustrations.
2. **OSJ**: photographs withdrawn; the logo, name and article text still need the client's written approval.
3. **Claims**: answer `../governance/claims-approval-checklist.md`.
4. **Unrecorded licences** (`../governance/media-rights.md`): seven sets of service art, the web-development landscape, the 2027 lead image, Earth textures, client logos.
5. **Footage**: owner-confirmed permission, no written release on file.
6. Privacy Policy and Terms approval; company details for them.
7. Real-device checks (iPad camera light, iPhone, Android, Safari) and WordPress backup.

### 3a. Brand integrity and content clearance (24 Dec)
- **Meta Advertising card**: the other agency's (BitBlazeTec) poster is replaced by original art, "The Audience Intelligence Engine" (480/768/1280 WebP). Evidence: `evidence-brand-clearance/meta-card-before-after.jpg`.
- **Google Ads card** (had an image-generator "ai" badge) and **Graphic Design image** (another advert's "Now active online" design): replaced by original art.
- **OSJ** photo and feed screenshots: replaced by illustrations labelled as not OSJ content.
- **Footage**: clips showing a young child, a hair model who may be under 18 and a facial treatment are held (9 of 22 clips). Corridor, video atlas and four phone images rebuilt from the remaining clips.
- **Wording**: unfinished wording removed from the TV, cinema, Google Business Profile, Social Media and OSJ pages. No new capability claim added.
- **Internal data**: claim lists, permission notes and source file names no longer ship. `python3 tools/check_public_bundle.py dist dist-staging` checks 74 claim strings, draft wording, hold reasons, file types and withdrawn files: 0 problems. No source maps; no EXIF or XMP in built JPG, PNG or WebP.
- **Intro timeout**: the existing limit is 6 s without playback (no separate approval of another value is on record). With the clip stalled, the overlay cleared about 6.5 s after load in Playwright WebKit and Chromium, at 390 and 1440 px, and in Chromium with the Network Information API removed; with a missing clip, under 1 s. The page was left usable each time. Real Safari and real iPhone not tested.
- **Checks**: 17-route SEO, metadata, sitemap, robots, redirects, links, noindex and adaptive-intro script: 0 failures. 14 affected pages at 390 and 1440 px: no overflow, console errors, broken images, failed requests or axe (WCAG A/AA) violations. Not rerun: throttled performance, other widths, screen reader, keyboard pass.

## 4. Publication status (owner approval 2026-12-24)
Indexable, in the sitemap: `/`, `/about`, `/services`, the nine `/services/*` pages, `/blog` and the four `/blog/*` articles (17). Everything else is a 404. `/privacy-policy` and `/terms` do not exist yet.

Switches, to withdraw a page: service `published` in `src/data/services.js`; article `status` in `src/data/articles/listing.js`; `/about` and `/services` in their route files and `scripts/prerender.mjs`. Publication dates: set `publishedAt` once you confirm one (for example the go-live date).

## 5. SEO
All 17 pages: self-canonical on `https://hellopixelmedia.com`, no noindex, unique title and description, one H1, prerendered text, Open Graph and Twitter tags with a 1200x630 image, metadata identical before and after JavaScript runs. Internal links and section anchors resolve. `/`, `/about`, `/services` and `/blog` use the default share image. Some descriptions run 195 to 205 characters and may be truncated; approved copy unchanged.

## 6. Sitemap
The 17 URLs above, no `lastmod`. `robots.txt`: `Allow: /` plus the sitemap line. Staging has no sitemap and keeps `noindex, nofollow` in header and meta.

## 7. Structured data
Homepage: Organization, WebSite. About: AboutPage. Services overview and Blog: CollectionPage. Nine services: Service. Four articles: BlogPosting, without `datePublished`. All except the homepage have BreadcrumbList. JSON parses; **not** run through Google's Rich Results Test.

## 8. Legal and privacy
Observed: no forms, cookies, analytics or third-party requests; only session/local storage on the device; Hostinger logs; enquiries by email, phone, WhatsApp. No consent banner is needed for this as built.
Law (secondary sources; the MeitY PDF returned HTTP 403, so verify): DPDP Rules notified 13 Nov 2025; main duties including notice start about 13 May 2027. Until then the IT (SPDI) Rules 2011, rule 4, require a published privacy policy from businesses handling personal information.
Sources: https://www.digio.in/blog/the-dpdp-rules-2025-explained-rule-by-rule/ , https://bafnalaw.com/blog/spdi-rules-still-binding , https://www.taxmann.com/post/blog/spdi-rules-vs-dpdp-act
Owner to supply: legal entity, address, grievance contact, retention period, jurisdiction city, effective date.

## 9. Media and claims approval
Pages are approved; rights and facts are tracked separately in `../governance/`: `claims-approval-checklist.md`, `consent-inventory.md`, `media-rights.md`.

## 10. Performance (lab only, not field data)
Staging on Hostinger, previous build, Chrome, 390px, 4x CPU, 1.6 Mbps, 150 ms, two runs:

| Page | LCP | CLS | Blocking time |
|---|---|---|---|
| / | 6.6 to 6.9 s | 0.015 | ~450 ms |
| /services/seo | 3.1 to 3.2 s | 0.112 | ~80 ms |
| article | 3.1 s | 0.053 | ~155 ms |

After the fix, shift on SEO, Google Ads and Meta pages measured 0.000 locally. INP not measured. **LCP misses the 2.5 s target**: the largest element is the intro video, which plays on the first visit to any page. Options: skip it on inner pages, or shorten it. That changes an approved design, so not done.
JavaScript: main 773 KB (254 KB gzip), three.js 533 KB (134), shards 195 KB (63). The size warning is left visible. Splitting service content out of the main chunk is the next candidate, not attempted before launch. Homepage first load about 4.1 MB uncompressed locally. Hidden-tab and memory-leak checks were not repeated in this phase.

### Pre-launch correction pass (24 Dec)
Same machine and server, median of 3 runs, previous staging package against the new one (390px, 4x CPU, 1.6 Mbps, 150 ms):

| Homepage | Before | After |
|---|---|---|
| LCP | 7.04 s | 3.52 s |
| Intro starts playing | 11.07 s | 6.92 s |
| Intro gone | 13.43 s | 9.28 s |

`/services/seo` unchanged (LCP 3.4 s). Cause: offscreen card, blog and logo images downloaded at page load ahead of the script. Fix: native lazy loading; card cache warming waits for the section. Animation and intro clips untouched.
Still above 2.5 s: the video can only be requested after the 246 KB main script. The connection-based intro skip is now implemented (below); splitting the main chunk is the next candidate.

Web Development artwork now reads "WEB DESIGN" (original in `~/Documents/Hello-Pixel-Media-Archive/10-artwork-originals/`); it now has a share image. Other service, cinema and blog artwork was checked by eye on contact sheets: no further spelling error noticed. Small interface text inside artwork and photographs was not proofread at full size.

That pass was run before publication; its sitemap and indexing results are superseded by section 16.

Privacy date confirmed against the [gazette notification](https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf): DPDP rule 3 (notice) starts 18 months after publication, about 13 May 2027. Owner still to supply for the drafts: legal entity name and type, postal address, effective date, enquiry retention and access, hosting log retention and locations, grievance contact and response time, court city. No footer links added until the pages are approved.

### Adaptive introduction (24 Dec, approved)
The intro is skipped on data saver or a 2g/3g connection; the decision is made before any script loads. Tested in Chrome: skipped for data saver, 3g, 2g and slow-2g; plays for 4g and where the browser reports nothing (Safari, so iPhone and iPad keep it). Chrome's emulated 3G also skipped. The animation is otherwise unchanged; the 1.6 Mbps figures above are classed as 4g and are unaffected.

## 11. Accessibility
The axe and width results below are from the previous build; the 24 December publication pass checked 390px only and did not rerun axe.
axe (WCAG 2.0 to 2.2 A/AA): 0 violations on 18 routes at 390 and 1440 px. Intro skip works by keyboard; homepage tab order logical. Not done: screen reader, full manual keyboard pass of menus, accordions and cards, contrast by eye over animated backgrounds. Stage 2B findings F8/F9 were not re-checked.
Layouts: no overflow at 320 to 1920 px on 18 routes; screenshots reviewed at 390, 820, 1024, 1440 only, as contact sheets.

## 12. Security
`npm audit`: 0 vulnerabilities. No maps, env files, docs or backups in the package. Staging on Hostinger sends the CSP (enforced), nosniff, frame deny, referrer and permissions headers; `/.htaccess` is 403. Production CSP is report-only for the first 24 to 48 hours, then enforce. No HSTS yet (start `max-age=300` after HTTPS is stable). No forms, so no form abuse surface. Git history holds a personal email (earlier SEC-07).

## 13. WordPress migration and redirects
Seen on 2026-12-24: an "under construction" WordPress page; no robots.txt or sitemap; `wp-json` 404. Web Archive was offline, so history is unchecked: **check Search Console and any backlinks report**.

| Old | New |
|---|---|
| / and /?p=1 | / (same address, no redirect needed) |
| /wp-login.php, /wp-admin, /wp-content | 404 (intended) |
| anything Search Console reveals | 301 to the closest page, not automatically to / |

## 14. Hostinger deployment (needs separate approval)
1. Back up (section 15).
2. In `public_html`, move WordPress files into a folder **outside** `public_html`. Keep the `staging` folder.
3. Upload the **new** production ZIP (not yet built) to `public_html` and extract; confirm `.htaccess` arrived. Delete the ZIP from the server.
4. For staging, empty the `staging` folder before extracting a new package, so withdrawn files do not stay online.
5. Purge the Hostinger CDN cache.
6. Check: `/` 200; `/nope` 404; http and www redirect to `https://hellopixelmedia.com`; `/services/seo.html` 301; `/staging` still goes to staging; sitemap, robots, headers; video plays on iPhone.

## 15. Backup and rollback
Before changes: full hPanel backup, downloaded; database export from phpMyAdmin; copies of `wp-content/uploads`, `wp-config.php`, `.htaccess`, robots/sitemap settings; note PHP version, DNS records and SSL settings. Store offline, never under `public_html`. Do not delete WordPress or the database.
Rollback: move the new files out, move the WordPress folder back (or restore the hPanel backup), purge CDN. Triggers: redirect loop, 5xx, missing assets, wrong noindex.

## 16. Release packages
See `release-report-christmas.md` (25 Dec): current production and staging ZIPs, checksums, upload and rollback steps. It supersedes the package notes in this file.

## 17. Search Console and Bing
Use the existing property if there is one; otherwise add a Domain property and publish the TXT record Google gives you (DNS change, your approval). After launch: submit `https://hellopixelmedia.com/sitemap.xml`; URL-inspect the main pages and request indexing; watch Pages, Core Web Vitals, crawl stats. In Bing Webmaster Tools, import from Search Console. Never submit staging.

## 18. Analytics
None installed. If wanted: GA4 property and measurement ID from you (no Tag Manager needed at this size). Events: page_view, cta_click, call, email, whatsapp, article scroll depth; no personal data. It adds cookies, so it needs a consent control, a CSP update and a privacy policy update first.

## 19. After launch
First hour: section 14 checks, browser console for CSP reports, iPhone and Android pass. Day 2: enforce CSP. Week 1: Search Console coverage and errors, Hostinger error logs, uptime check. Month 1: Core Web Vitals field data, then HSTS.

## 20. Final owner checklist
- [ ] Steel Group and Future Kart images: consent confirmed, or replace
- [ ] OSJ, Steel Group, Future Kart written approval to be named
- [ ] Claims checklist answered
- [ ] Media licences confirmed (service art, landscape, 2027 image, Earth, logos)
- [ ] Privacy and Terms approved (8)
- [ ] New staging package built, uploaded and accepted on iPad, iPhone, Android, desktop Safari
- [ ] Apex domain confirmed as preferred
- [ ] WordPress backup taken and downloaded (15)
- [ ] Explicit approval to deploy

## Tools used
Claude-Mem (history), shipping-and-launch skill, debugging skill (video fault), Playwright with Chrome/WebKit/Firefox, axe-core, `npm audit`, local Apache, Hallmark linter script (442 findings, 388 of them rule 48; rule 67 is an approved exception; not triaged; skill not loaded), web search.
Not used: Graphify, Unslop (no design changes), accessibility, performance, frontend and code-review skills (not loaded). Chrome DevTools MCP and SEO/security plugins: none available. shadcn and Watermelon failed to connect and were not needed.

## Christmas launch edition (2026-12-25)

**Added:** a page transition (`src/components/RouteTransition.jsx`) and a temporary Christmas header (`src/components/season/`, config `src/data/season.js`).
The header runs until **2027-01-01 00:00 IST** (moved from 27 December on the owner's instruction) and then removes itself; changing the date or switching it off needs a rebuild and upload.

**Package:** `release/hpm-staging-20261225.zip` (staging only, noindex). No production ZIP was made. Older ZIPs in `release/` still contain withdrawn media and must not be uploaded.

**Checked locally:** 17 routes by in-site navigation; rapid and 30x repeated navigation; back/forward scroll; slow, stalled (opens at about 4 s) and failed page code; failed images, video and 3D textures; expiry and reduced motion; keyboard and axe (0 violations); no layout shift from the decoration; 17-route SEO check on Apache (0 failures); enforced staging CSP (no violations).

**Performance (local, throttled, median of 5):** homepage largest paint +4 to +40 ms, About +60 ms; first paint +40 to 60 ms. Compressed main script +1.3 KB and style +0.5 KB; Christmas chunk 4.7 KB, loaded after the page is idle. A navigation adds about 0.3 s of dissolve, with the new page visible through it.

**Still needs real devices:** iPhone and iPad Safari (ribbon, gift tap, greeting, snow, rotation, the camera-light intro), a mid-range Android phone (snow and dissolve smoothness, battery), and a screen reader.

