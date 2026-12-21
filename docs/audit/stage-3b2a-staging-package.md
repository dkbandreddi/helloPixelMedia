# Stage 3B.2A — Staging deployment package

Base commit `35dc79e` plus **uncommitted** changes (listed below). Nothing was pushed, deployed, or changed on any live system, DNS or GitHub. Package built 2026-12-21.
Evidence: `stage-3b2a-evidence/` (`nested_apache_test.sh`, `nested-apache-result.txt`, `staging_browser_check.py`, `staging-browser-check.json`).

## 1. What changed
- `scripts/prerender.mjs`: environment-specific output (`OUT_DIR`, `STAGING=1`). Staging: every page `noindex` (meta tag), no canonical, no sitemap, `robots.txt` that ALLOWS crawling (a Disallow would stop search engines reading the noindex tag and header), header `X-Robots-Tag: noindex, nofollow` on every response, generated CSP **enforced**. Production: SEC-06 fixed-host redirect (apex, real `%{HTTPS}`, no `X-Forwarded-Proto`), CSP still **report-only**, no HSTS. Both: MIME types, compression block (text only), cache headers, `DirectoryIndex index.html`, existing security headers, `-Indexes`. Production `X-Robots-Tag` lines now use `Header always` (same header table staging uses).
- `src/lib/usePage.js`: with `VITE_STAGING=1` the running app keeps `noindex` and no canonical after it boots (otherwise Google, which runs JavaScript, would see `/` and `/services/seo` flip to indexable). No effect on the production build.
- `vite.config.js`: `build.outDir` and note-stripping follow `OUT_DIR`. `package.json`: new `npm run build:staging` (output `dist-staging/`); `build:static` is the production build and is unchanged in behaviour. `.gitignore`: `dist-staging/`, `release/`.
- Production `dist/` was rebuilt with the new rules but is **not** packaged or deployed.

## 2. Nested staging folder: how it is handled
`/public_html/staging` is both the subdomain docroot and `hellopixelmedia.com/staging`.
- The staging `.htaccess` has its own rewrite set and never uses `RewriteOptions Inherit`, so a WordPress or production parent rewrite set is replaced, not merged.
- Any host other than `staging.hellopixelmedia.com` (apex or www `/staging/...`) is redirected (302) to the same path on the staging subdomain: one address, nothing to index twice, and nothing ever redirects to production. HTTP goes to HTTPS on the staging host. Destinations are fixed strings.
- The production `.htaccess` (later) skips `/staging` and the staging host so it cannot interfere; production never sets `Inherit`.
- Noindex works at two layers: meta tag and HTTP header (also on 404s and static files). `robots.txt` deliberately does not block crawling, so the directives can be read. The header is a single value even when a production `.htaccess` sits above it (tested).
- Bare `https://hellopixelmedia.com/staging` (no trailing slash) answers 403 with no content; `/staging/` and deeper redirect. Harmless, not indexable.
- Deleting WordPress later: keep the `staging` folder, `.well-known` and any other subdomain folders; delete only WordPress's own files. Hostinger email and DNS do not live in `public_html`.

## 3. Package
- **ZIP:** `/Users/dinu/Desktop/Hello Pixel Media/release/hpm-staging-20261221.zip`
- Size 9,100,192 bytes (8.7 MB); 243 entries = 225 files + 18 folders; unzipped 11.2 MB.
- SHA-256 of the ZIP: `ab5112cc3c488ebc90c609f717355f3057aaa0db695b009b6b2f8ade35d40025` (`hpm-staging-20261221.zip.sha256`). Per-file manifest: `hpm-staging-20261221.files.sha256` (225 lines; all verified OK after extraction).
- Contents start at the root (`.htaccess`, `index.html`, `assets/`, …): extracting into `/public_html/staging` gives `/public_html/staging/index.html`, no extra `dist` folder (checked: 0 entries begin with `dist`; extracted tree identical to `dist-staging/`).
- Excluded: source, `.git`, `node_modules`, tools, audit docs, archives, credentials, source maps, `.env`, `.md`, `.py`, `.DS_Store`. The only difference from the production build is the missing `sitemap.xml` (intentional).
- Extra file **not** in the ZIP: `release/FALLBACK-htaccess-if-redirect-loop.txt` (section 6).

## 4. Verification (local Apache 2.4 only, not Hostinger)
`nested_apache_test.sh` reproduces the layout (apex+www vhost, nested `staging/`, staging vhost, **real TLS** with a self-signed certificate, both with a WordPress-style parent `.htaccess` and with the production `.htaccess` as parent): **119 checks, 0 failures.** Covers: all 17 routes and the 404 (200 or real 404; unknown routes 404 not WordPress), staging redirects (HTTP, apex `/staging`, www `/staging`, query kept), production redirects (HTTP/HTTPS, www, unexpected and lookalike hosts, spoofed forwarded header ignored, odd path encoded, no loops over real HTTPS), noindex headers (staging all responses; production only drafts, none on `/` and `/services/seo`), report-only vs enforced CSP, no HSTS, security headers, no directory listings, MIME types, cache headers, gzip on text and none on video/images, Range 206 on mp4, webm and mov.
`staging_browser_check.py` (Chromium, served by that Apache over HTTPS with the enforced CSP): 17 routes plus a 404, desktop and mobile: **0 CSP violations**, 0 console errors or failed requests (except the 404 page's own status message), one H1, no horizontal overflow, `noindex` meta and header present, no canonical, after the app has booted. `build:static`/`build:staging` both pass; `verify-prerender` exit 0; `npm audit` 0 vulnerabilities; the two builds differ only by the sitemap.
**Not verified (needs the real host):** that LiteSpeed honours `Header always`, `<FilesMatch>`, `env=`/`E=` flags, `<IfModule>` guards and the staging redirect rules in a nested docroot; its own compression and `Cache-Control` handling (Hostinger may add or override headers); whether the host's own `upgrade-insecure-requests` CSP header coexists with ours; Firefox and WebKit against the served enforced CSP (done earlier only on a different local server: 150 runs, 0 violations).

## 5. Upload steps (Hostinger File Manager)
1. hPanel → Websites → your site → **Files → File Manager**. In its settings turn on **Show hidden files** (otherwise you will not see `.htaccess`).
2. Open `public_html/staging` (not `public_html` itself; leave everything above it alone).
3. **Default files:** the new folder usually holds a placeholder such as `default.php`, `index.php` or `index.html`. Delete those (or rename to `old-default.php`). If there is an existing `.htaccess` there, rename it `old-htaccess.txt`; the package brings its own. Do not touch other unfamiliar files: tell me what you see.
4. Click **Upload**, choose `hpm-staging-20261221.zip` from `/Users/dinu/Desktop/Hello Pixel Media/release/`.
5. Right-click the ZIP → **Extract**. The destination must read `/public_html/staging` (no sub-folder name added). Choose overwrite if asked.
6. Check the folder shows `.htaccess`, `index.html`, `404.html`, `robots.txt` and folders `assets`, `images`, `videos`, … and **no** `dist`, `dist-staging` or `hpm-staging` folder. If there is one, move its contents up one level.
7. Delete the ZIP from the server.
8. Open https://staging.hellopixelmedia.com/ and tell me what you see.

## 6. If something is wrong
- **"Too many redirects" on the staging address:** the host terminates TLS elsewhere. Replace `.htaccess` with `release/FALLBACK-htaccess-if-redirect-loop.txt` (rename to `.htaccess`; one extra condition, `X-Forwarded-Proto`). Tell me.
- **500 error:** the host rejected a directive. Rename `.htaccess` to `htaccess-off.txt`, reload (the site should load without headers), and send me the error-log line from hPanel → Advanced → Error logs.
- **WordPress or a Hostinger page shows instead of the site:** a default `index.php` is still there; remove it.

## 7. Staging acceptance checklist (after upload)
1. `http://staging…` redirects to `https://staging…`; padlock valid.
2. Home loads with the preloader, hero, header logo and all sections; no broken images; videos play and seek (try Safari/iPhone).
3. Open all 17 routes (list in the report evidence) and a nonsense URL (must show the site's 404 page, status 404).
4. `https://hellopixelmedia.com/staging/` and `https://www.hellopixelmedia.com/staging/` land on the staging subdomain.
5. View source on any page: `<meta name="robots" content="noindex">`, no canonical. `…/robots.txt` says `Allow: /` (no Disallow, no Sitemap line). Browser DevTools → Network → any response has `x-robots-tag: noindex, nofollow`.
6. DevTools → Console: no errors and **no "Content Security Policy" messages** (staging enforces it). Do this on desktop Chrome, Safari, Firefox and a phone.
7. Response headers show nosniff, `x-frame-options`, referrer and permissions policy, and the `content-security-policy` (staging); no `strict-transport-security`.
8. Compression: `curl -sI -H 'Accept-Encoding: br,gzip' https://staging.hellopixelmedia.com/assets/<any .js>` shows `content-encoding`; caching: `cache-control: …immutable` on `/assets`, `no-cache` on HTML.
9. Video: `curl -sI -H 'Range: bytes=0-99' https://staging.hellopixelmedia.com/videos/atlas/atlas-a.mp4` returns 206.
10. `https://hellopixelmedia.com/` still shows the old site and is unaffected.

## 8. Risks and owner decisions
- Local Apache is not LiteSpeed (section 4). Staging exists to find the differences before production.
- The package was built from the working tree with uncommitted changes. Approve a commit (suggested: "build: separate staging and production builds") so the staging build is reproducible from a commit.
- Confirm apex `hellopixelmedia.com` as canonical, and that the SSL certificate covers `www` too (the production redirect needs it).
- Existing site backup: its contents and restorability are still unconfirmed; before production replacement take a fresh manual backup (weekly automatic backups are 7 days old at worst) and confirm you can see it in hPanel.
- Production `.htaccess` will replace WordPress's rules, so the WordPress site stops working at that moment; this happens only in a later, separately approved stage.
- SFTP/SSH not tested; File Manager is sufficient for now.
- Staging caches unhashed media for 30 days (same as production, to test it): re-uploading a changed image may need a hard refresh.
- Still open and unchanged: client logos temporary, legal pages, media rights, personal email in git history.

## 9. Owner approvals recorded (2026-12-21)
Package approved; build changes committed locally (not pushed). `hellopixelmedia.com` confirmed as the canonical production host with www redirecting to it; **www SSL coverage still unverified** (check at staging acceptance: open `https://www.hellopixelmedia.com/` and look for a certificate warning). Staging `robots.txt` now allows crawling (`Allow: /`, no sitemap) so search engines can read the noindex meta tag and header; package rebuilt and re-verified (119/119 Apache checks, browser check unchanged). Production deployment, WordPress removal and live hosting changes remain unapproved.
