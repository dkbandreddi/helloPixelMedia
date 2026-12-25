# Hello Pixel Media: Grand Launch release, Christmas edition (2026-12-25)

Built and checked locally. **Not deployed. Nothing committed or pushed. Live WordPress and DNS untouched.**

## 1. Build result
`npm run build:static` (production, 17 pages) and `npm run build:staging` both exit 0, 25 Dec 13:26 to 13:28 IST. Content check: 74 claim strings, 0 problems. Built twice in this pass: the second build includes the narrow-screen gift fix.

## 2 to 4. Packages
| Package | Bytes | Uncompressed | Files | SHA-256 |
|---|---|---|---|---|
| `release/hpm-production-christmas-20261225.zip` | 10,470,363 | 13,145,326 | 244 | `e9ac842d1d2ffaac0fbd4d74d6c00d7c86e5281761a53220342d371a5707a222` |
| `release/hpm-staging-christmas-20261225.zip` | 10,469,658 | 13,142,242 | 243 | `4e25f6816e80eb3f9c1ee0b9de3524a84ba2834681ff2e421ee52db37c4c44c8` |

Both extract straight into the document root and include `.htaccess`. No source, docs, maps, env files or earlier ZIPs. Staging has noindex (meta and header) and no sitemap; production has neither noindex on pages nor staging or localhost references.

## Fixed in this pass
1. 404 page jumped as it loaded (layout shift 1.0 on phone, 0.54 desktop): now 0.
2. Social Media Marketing on phones: consultation button was 2.5 screens down, now on the first screen. Tablet and desktop unchanged.
3. At 320px the Christmas gift covered the logo: moved slightly right.

## 5. The 19 requirements
| § | Requirement | Result |
|---|---|---|
| 2 | 404 | Pass locally: real 404, noindex, not in sitemap, way back to home. Hostinger status not yet verified |
| 3 | Above-fold CTAs | Pass, with notes below |
| 4 | Titles, descriptions, headings | Pass: unique, one h1 each. Titles 28 to 75 and descriptions 133 to 205 characters (long ones may be cut in results; approved text not rewritten) |
| 5 | Social metadata | Pass: all tags; 14 share images, all 1200x630 |
| 6 | Icons | Pass: favicon.ico, 96px, 180px touch icon, theme colour #150D29 |
| 7 | robots.txt | Pass |
| 8 | sitemap.xml | Pass: 17 URLs, no lastmod (no dates invented) |
| 9 | Canonicals, indexing | Pass |
| 10 | Image alt text | Pass: none missing. Homepage service card art is decorative (empty alt, title beside it) |
| 11 | Responsive | Pass in Chrome emulation at 320, 390, 768, 820, 1024, 1180, 1440, 1920, seven expandable cards opened at each. The fixed snow button can sit over a few characters of text while scrolling |
| 12 | Mobile contact | Pass: menu, Contact, then call, email, WhatsApp |
| 13 | Transitions | Pass (section 8) |
| 14 | Christmas | Pass (section 9) |
| 15 | Forms | Not applicable: the site has none |
| 16 | Privacy | Drafts unapproved and unpublished (section 11) |
| 17 | Analytics | None present |
| 18 | Contact details | Match site config. See notes |
| 19 | Structured data | Parses; expected types present; no dates, ratings or address invented. Not run through Google's Rich Results Test |
| 20 | .htaccess | Pass on local Apache: HTTPS and non-www redirects, clean URLs, types, gzip, caching, security headers, CSP report-only. No HSTS. No WordPress redirects (none verified). LiteSpeed and TLS not verified |

**CTA notes.** Phone, in screens from the top: social 0.54, SEO 0.8, TV 0.99, web 1.03, Google Ads 1.05, mobile app 1.08, video 1.12, Business Profile 1.13, Meta 1.36. Homepage hero offers "Explore Our Services", not a consultation button. On phones the header Contact link is inside the menu. Left as approved.

**Contact notes.** Published: marketing.hellopixelmedia@gmail.com, +91 70212 03869 and a **second number, +91 98194 42693** (not in your brief; confirm it should be public). Instagram, Facebook and LinkedIn match the site config. WhatsApp opens `wa.me/917021203869`; the account itself was not verified. No street address is published (Mumbai and Bengaluru only).

## 6. Not applicable
Enquiry form states, thank-you page, form backend, PWA, cookie banner (see 11).

## 7. Sitemap URLs (https://hellopixelmedia.com)
1. /
2. /about
3. /services
4. /services/social-media-marketing
5. /services/web-development
6. /services/video-production
7. /services/seo
8. /services/google-ads
9. /services/meta-ads
10. /services/google-business-profile-management
11. /services/mobile-app-development
12. /services/tv-commercials-digital-ads
13. /blog
14. /blog/osj-aesthetic-solutions-social-media-marketing
15. /blog/steel-group-corporate-video-storytelling
16. /blog/future-kart-solutions-ecommerce-brand-storytelling
17. /blog/why-social-media-marketing-is-important-2027

## 8. Transitions
15 checks pass: all 17 routes, direct entry, refresh, back and forward, rapid and 30 repeated navigations (no leak), slow page, stalled code (opens at about 4.4s), failed code, images, video and 3D assets, never over the opening intro, hero animation starts at reveal. Reduced motion covered in the Christmas checks and the stylesheet.

## 9. Christmas
10 checks pass: ends by itself at 00:00 IST on 1 Jan 2027 (also with the page open), nothing seasonal loads after that, reduced motion, keyboard, axe 0, snow stops when hidden, snow switch persists, no layout shift. Snow is 2D canvas: no added WebGL. `mode: 'off'` in `src/data/season.js` disables it (rebuild and upload).

## 10. Performance (lab only)
Production ZIP on local Apache with gzip, Chrome, 4x CPU, 1.6 Mbps, 150 ms, median of 3:

| Visit | LCP | FCP | Blocking |
|---|---|---|---|
| Home, first, phone | 3.53 s | 1.01 s | 398 ms |
| Home, returning, phone | 2.96 s | 1.49 s | 391 ms |
| Home, returning, desktop | 2.97 s | 1.51 s | 374 ms |
| About, returning, phone | 0.95 s | 0.95 s | 84 ms |

The homepage is above the 2.5 s LCP target. Layout shift: home 0.015 and two blog articles 0.06 on phones, 0 elsewhere. INP and field data not measured. Do not compare with earlier reports: the test server differed.

## 11. Outstanding
**Legal.** `privacy-policy-DRAFT.md` and `terms-DRAFT.md` are not approved or published. Observed: no cookies, no third-party requests, no forms or tracking; `sessionStorage` `hpm-scroll` and `hpm-seen`; `localStorage` `hpm-snow` only if snow is switched. So nothing currently calls for a consent control. This is a technical observation, not legal clearance.

**Rights and consent** (`../governance/`): Steel Group and Future Kart images show identifiable people with no written consent; OSJ written approval, claims checklist, unrecorded licences and written footage release remain open. Held clips are not in the package.

**Real devices, not tested:** iPhone and iPad Safari (including the intro camera light), Android, screen reader, safe areas. WebKit was not rerun on this final build.

## 12. Upload (only when you authorise it)
1. Back up (13).
2. hPanel, File Manager, `public_html`: move the WordPress files to a folder **outside** `public_html`. Keep `staging`.
3. Upload `hpm-production-christmas-20261225.zip` to `public_html` and extract there, not into a subfolder. Turn on hidden files and confirm `.htaccess`. Never merge it with WordPress's `.htaccess`. Delete the ZIP from the server.
4. For staging: empty `public_html/staging` first (older files there include withdrawn media), then extract the staging ZIP into it. Keep it noindex.
5. Purge the Hostinger cache.

## 13. WordPress backup and rollback
**Backup:** full hPanel backup, downloaded; database export from phpMyAdmin; copies of `wp-content/uploads`, `wp-config.php` and `.htaccess`; note PHP version, DNS and SSL settings. Store offline, never under `public_html`. Do not delete WordPress or its database.

**Rollback** (redirect loop, 5xx, missing assets, wrong noindex): move the new files out, move the WordPress folder back or restore the hPanel backup, purge cache.

## 14. After deployment
- `/` returns 200; `/nope` returns 404.
- http and www redirect once to `https://hellopixelmedia.com`; `/services/seo.html` redirects to `/services/seo`.
- Refresh a nested page; `/staging` (and the staging subdomain) still serve staging.
- `/robots.txt`, `/sitemap.xml`, security headers.
- Intro and video on a real iPhone and iPad; call, email, WhatsApp links.
- Browser console for CSP reports; enforce CSP after 24 to 48 hours.
- Submit the production sitemap in Search Console (never staging); check old WordPress URLs there for needed redirects.
- 1 Jan: confirm the Christmas decoration has gone.
