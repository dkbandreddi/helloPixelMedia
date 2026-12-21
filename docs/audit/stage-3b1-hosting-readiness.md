# Stage 3B.1 — Hosting and infrastructure readiness (planning only)

Baseline: `abcd02e` (= `origin/main`). Nothing was pushed, deployed, or changed on any live system, DNS, GitHub or WordPress. Evidence: `stage-3b1-evidence/`.
Limits: the earlier "approved 3B.1 prompt" was not in my context, so I worked from the scope list in the closing message. Hosting facts below come from read-only public lookups (HEAD requests, DNS), not from hPanel access; treat them as observations to confirm.

## 1. What I observed (read-only, 2026-12-21)
- `hellopixelmedia.com` and `www.hellopixelmedia.com` both answer **200 over HTTP/2** from **Hostinger shared hosting, LiteSpeed, PHP 8.3, hPanel**. Both resolve to the same IP (www is a CNAME to the apex). A `retry-after: 86400` header suggests a coming-soon or maintenance placeholder.
- HTTP goes to HTTPS with a 301 that keeps the requested host (so www stays www): the host redirects before our `.htaccess` runs.
- The host already adds `content-security-policy: upgrade-insecure-requests`. It sends no HSTS, nosniff, referrer or permissions headers. HTTP/3 is advertised.
- Name servers are Hostinger "dns-parking"; no CAA record.
- Consequence for CSP: the host's enforced header and our report-only header will coexist. When we enforce ours, browsers apply both (the stricter result wins); this must be tested on staging.

## 2. Outstanding questions H1–H8 with recommended answers
| # | Question | Recommendation |
|---|---|---|
| H1 | Replace the WordPress placeholder or coexist? | Replace in the production docroot, after a full hPanel backup. Stage on a separate subdomain first. Coexisting would need a WordPress-aware `.htaccess`, which this plan avoids. (I did not inspect WordPress.) |
| H2 | Canonical hostname, slash and `.html` rules | **Apex** `https://hellopixelmedia.com`. Canonical tags, sitemap, JSON-LD and `site.url` already use it. Redirect www to apex. Leave trailing-slash handling as is (canonical tags cover it). Optional later: 301 from `/x.html` to `/x`. |
| H3 | Security headers | Already generated (nosniff, frame deny, referrer, permissions, report-only CSP, `-Indexes`). Only unproven part is that LiteSpeed honours `Header always set` and `<FilesMatch>` in `.htaccess`: check on staging. |
| H4 | HTTPS, TLS, redirects | Confirm one valid certificate covers apex and www (needed so www can redirect over HTTPS), auto-renewal, TLS 1.2+. Apply SEC-06 (section 4). HSTS later (section 6). |
| H5 | Real-device checks | Do on staging: iOS Safari, Android Chrome, desktop Chrome, Edge, Safari, on real GPUs. Includes the WebGPU background and video playback. |
| H6 | Caching | Proposal in `htaccess-hosting.proposed` (section 7). |
| H7 | WordPress side (forms, plugins, cookies) | Out of scope by instruction. After replacement the site has no forms or cookies of its own. Owner confirms nothing else depends on WordPress (e.g. a contact form). |
| H8 | Post-launch verification | Stage 3C, using the acceptance list in section 11. |

## 3. Questions for the owner
1. Is the plan Hostinger shared hosting with hPanel, and do you have SSH/SFTP, backups and a free "staging" or subdomain feature?
2. Confirm apex as canonical and www redirecting to it.
3. May a staging subdomain (e.g. `staging.hellopixelmedia.com`) be created later? This is a DNS/hPanel change I will not make without approval.
4. Does anything besides this site depend on the current WordPress install (forms, email, SEO plugin)?
5. Who holds hPanel and domain-registrar access, and is two-factor on for both and for GitHub?
6. Is the GitHub repo public or private? (`gh` is not installed here, so I could not check.) Commit history holds a personal email address in 37 commits (SEC-07).
7. CSP reports: accept having no collector (no backend, no paid service)? Recommendation: yes, use console checks on staging and real devices.
8. Launch window and who is on call for rollback.

## 4. SEC-06 redirect resolution
Hostinger's LiteSpeed terminates TLS itself, so `%{HTTPS}` is reliable and the `X-Forwarded-Proto` condition can be dropped (the safe default: no forged-header bypass, no loop risk). Recommended block: `stage-3b1-evidence/redirect-canonical-noproxy.htaccess.proposed`. Destination is the fixed apex; the Host header is only compared, so `evil.example` no longer ends up in `Location` (today it does).
- Already tested locally (15 cases, proxy variant): query strings kept, no loop, lookalike hosts handled, odd paths encoded. The HTTPS-on path needs real TLS and is **not tested yet**: it is the first thing to test on staging.
- **Catch found while planning:** the fixed-apex rule would redirect a staging subdomain to production. The staging build (`STAGING=1`) must get a variant that only forces HTTPS on the request host. This needs a small change in `scripts/prerender.mjs`, to be made in the implementation stage after approval.
- Rollback if staging loops: restore the previous `.htaccess` (the generator output is unchanged until approved).

## 5. Staging strategy
1. Build from a clean checkout of the approved commit: `npm ci && STAGING=1 npm run build:static` (needs Chrome for prerender). STAGING writes noindex meta tags and `X-Robots-Tag: noindex, nofollow`; `robots.txt` allows crawling so those can be read (updated in 3B.2A).
2. Upload to the staging subdomain docroot; protect it with hPanel password protection so crawlers and strangers stay out.
3. Run the section 10 checks, then the section 11 acceptance list. Staging passes before production is touched.
4. Production build is a separate non-STAGING build; never copy the staging `.htaccess` or `robots.txt` to production (it would de-index the site).

## 6. HTTPS, headers, CSP and HSTS plan
- Headers: verify with `curl -sI` on staging for `/`, a draft route, `/assets/…`, a 404 and a video.
- CSP: the policy is generated from the final HTML each build, so **deploy `dist/` and `.htaccess` together, always**; a stale `.htaccess` would block the page's own inline script. Local harness: 150 enforced runs, 0 violations (Chromium, Firefox, WebKit, desktop and mobile).
  1. Staging: serve the enforced form, run `csp_verify.py` against the staging URL plus real-device checks; fix anything found.
  2. Production go-live in report-only for the first 24–48 h while real devices are checked (browser console only; no collector).
  3. Flip to enforced (header rename, rebuild, redeploy) after zero violations; then add `frame-ancestors 'none'` (works only when enforced). Keep `X-Frame-Options`.
  Enforcement is **not** done now.
- HSTS: none yet. After production HTTPS is stable: `max-age=300`, then 1 day, 1 week, 1 month, then 6 months. `includeSubDomains` only once every subdomain (staging included) is HTTPS-only. No `preload` without an explicit owner decision (hard to undo).

## 7. Compression, caching, MIME, ranges
Proposal (not applied): `stage-3b1-evidence/htaccess-hosting.proposed`, tested on local Apache with `run-local-test.sh` (`local-apache-result.txt`):
- MIME: explicit types for js, woff2, webp, mp4, webm, mov, svg; UTF-8 on text. Confirmed correct locally.
- Caching: `/assets` js and css are content-hashed (only js/css exist there), so `max-age=1y, immutable`. Fonts, images and videos keep stable names: 30 days. HTML `no-cache` (deploys change asset hashes). sitemap and robots 1 hour. All matched locally.
- Ranges: mp4 and webm return 206 with correct `Content-Range`; out-of-range returns 416 (local). Compression excludes video and images so ranges stay exact.
- Compression: the local Apache has no `mod_deflate`, so **not tested here**. Check on staging: `curl -sI -H 'Accept-Encoding: br,gzip' …/assets/<js>` should show `br` or `gzip`; Hostinger often does this at server level, in which case the snippet is not needed. For scale: JS is 2.10 MB raw, about 0.64 MB gzip.
- Caveat: a Hostinger CDN/cache layer may keep old copies after a deploy; purge it from hPanel after each release.

## 8. Secure deployment procedure (manual, v1)
1. From the approved commit, clean tree, `npm ci`, `npm run build:static`, `node scripts/verify-prerender.mjs`, `npm audit`.
2. Confirm `dist/` has `.htaccess` (a zip of `dist/*` silently drops dotfiles: zip the folder itself or upload via SFTP), no `.map`, `.env`, `.md`, `.py`.
3. Upload by SFTP with an SSH key or hPanel File Manager. No credentials in the repo, scripts or shell history; 2FA on hPanel.
4. Delete any upload archive from the server afterwards.
5. No auto-deploy from GitHub yet: it would need repository secrets and settings changes, which I did not touch.

## 9. Backup and rollback
- Before touching production: full hPanel backup (files and database) and a downloaded copy; note the backup id and time. Keep the previous `.htaccess`.
- Tag the released commit in git (`release-YYYYMMDD`) when the owner approves tagging.
- Rollback: restore previous `.htaccess` and files from the backup (target under 10 minutes; no DNS change involved because it is the same host). Rehearse once on staging.
- Rollback triggers: redirect loop, 5xx, missing assets or a blocked page under CSP, wrong indexing headers.

## 10. Staging verification commands (to run when approved)
Redirect matrix (HTTP and HTTPS × apex and www, with a query string, a lookalike host), headers on 5 URL types, `Accept-Encoding` check, cache headers, Range on mp4, webm and mov, 404 body and status, `X-Robots-Tag: noindex` on every route except `/` and `/services/seo`, `robots.txt` and `sitemap.xml` (staging: crawling allowed, noindex only, no sitemap).

## 11. Production acceptance plan
17 routes return 200 and the 404 page returns 404; only `/` and `/services/seo` are indexable (drafts carry `noindex`); canonical equals apex; one H1 per page; valid JSON-LD; sitemap lists only the two indexable URLs; certificate valid and www redirects to apex over HTTPS; headers as designed; compression on; caching headers as proposed; video seeks on iOS Safari and Chrome; no console errors or CSP reports on real devices; preloader, header logo and WebGPU fallback work; contact links (mailto, tel, WhatsApp) work; rollback rehearsed. Search Console and DNS verification belong to 3C and need approval.

## 12. GitHub readiness (recommendations only; no settings changed)
`origin/main` already holds `abcd02e`. Owner to consider: keep the repo private until launch, branch protection on `main`, 2FA, secret scanning and push protection, Dependabot alerts. History contains the personal email `dkbandreddi@mun.ca` in 37 commits; rewriting means a force-push of already-pushed history, which I recommend against unless the owner wants it. CI is optional and awkward (prerender needs Chrome).

## 13. Not done / remaining risks
Compression and real-TLS redirect untested; LiteSpeed behaviour of `Header always`, `<FilesMatch>` and `env=` unverified; staging variant of the redirect not yet written; repo visibility unknown; legal pages, media-rights and temporary client logos remain carried-forward limitations.

## 14. Approvals needed
Answers to section 3; permission to (a) edit `scripts/prerender.mjs` for the staging redirect variant and to merge the proposed redirect, MIME, caching and compression blocks, then (b) create a staging subdomain and deploy there. Production deployment needs a separate approval.
