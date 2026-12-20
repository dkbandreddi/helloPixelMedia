# Stage 3B.0.2: Website security remediation

Baseline: `3e615f4` (approved frontend); investigation committed as `c74f9bf`. Scope: the new Hello Pixel Media site only. Nothing was pushed or deployed; no hosting, DNS, GitHub or WordPress change; CSP is **not enforced**. Evidence: `docs/audit/stage-3b-security-evidence/`.

## 1. Final status of every finding

| ID | Finding | Final status |
|---|---|---|
| SEC-01 | No security headers, no `-Indexes` | **Implemented** in the generated `.htaccess`; verified on local Apache 2.4 only. Still to verify on the real host (LiteSpeed or other). |
| SEC-02 | `npx shadcn@latest` in `.mcp.json` | **Implemented**: pinned to `shadcn@4.24.1` (the installed, locked version). Functionality **could not be verified** here (section 5). |
| SEC-03 | `Rich.jsx` link schemes | **Implemented and tested** (`src/lib/safeLink.js`; section 8). |
| SEC-04 | JSON-LD `<` escaping | **Implemented and verified** (section 8). |
| SEC-05 | `vgpu` install scripts | **Reviewed, documented, kept** (section 7). No change. |
| SEC-06 | HTTPS/host redirect | **Prepared and tested, not applied**: needs owner confirmation of hostname and of whether the host is behind a trusted proxy (section 6). |
| SEC-07 | Personal email in 31 commits | **Documented only**, no rewrite, no identity change (section 9). |
| SEC-08 | Test query parameters in production | **Implemented**: development only (section 4). |
| SEC-09 | No SECURITY.md, CI, settings | `SECURITY.md` added; GitHub settings are recommendations only; no CI added. |
| SEC-10 | CSP feasibility | **Implemented as report-only**, hashes generated at build; verified in three engines (section 3). |
| SEC-11 | Newer dependency versions | No change (audit clean; no upgrades). |
| UV-01, UV-02, UV-03 | Host behaviour, browsers, GitHub settings | UV-02 closed (three engines tested locally). UV-01 and UV-03 remain open: they need the real host and repository admin. |

## 2. Changed files

- `src/lib/safeLink.js` (new), `src/components/blog/Rich.jsx`: link validation.
- `scripts/prerender.mjs`: JSON-LD escaping; generated headers, `-Indexes`, CSP-Report-Only built from the final HTML.
- `src/components/service/SocialTunnel3D.jsx`, `src/scene/createInstagramPhone.js`: test parameters read only in development.
- `.mcp.json`: pinned version.
- `SECURITY.md` (new): reporting contact is the public business email already on the site; no response time promised.
- Evidence and scripts in `docs/audit/stage-3b-security-evidence/`; this report; roadmap; findings register.
- No change to `package.json`, `package-lock.json` or any dependency.

## 3. Security headers and CSP (SEC-01, SEC-10)

Generated into `dist/.htaccess` by `scripts/prerender.mjs` (inside `mod_headers`):

```
Options -MultiViews -Indexes
Header always set X-Content-Type-Options "nosniff"
Header always set X-Frame-Options "DENY"
Header always set Referrer-Policy "strict-origin-when-cross-origin"
Header always set Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=(), usb=(), bluetooth=(), accelerometer=(), gyroscope=(), magnetometer=()"
<FilesMatch "\.html$">  Header always set Content-Security-Policy-Report-Only "<policy built from the final pages>"  </FilesMatch>
```

`always` makes the headers apply to error responses (the 404 page) too; `set` replaces, so none is duplicated. The existing `X-Robots-Tag` rules are untouched. Not enabled: COEP, COOP, CORP, HSTS (no HSTS at all until HTTPS is verified on the production host; never preload or `includeSubDomains` without infrastructure verification). `frame-ancestors` is ignored in report-only mode, so `X-Frame-Options: DENY` carries the framing protection.

**CSP generation.** After every page, including `404.html`, is written, the script reads all 18 HTML files and hashes (SHA-256) each inline `<script>` (JSON-LD blocks are data and are skipped) and each `<style>` block. Current result: 1 script hash (identical on all 18 pages) and 4 style hashes. The policy cannot go stale: it is rebuilt with every `npm run build:static`. Policy: `default-src 'none'; script-src 'self' <hash>; style-src 'self' <4 hashes>; style-src-attr 'unsafe-inline'; img-src 'self' data:; font-src 'self'; media-src 'self'; connect-src 'self'; manifest-src 'self'; worker-src 'none'; frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`. No `unsafe-eval`, no script `unsafe-inline`, no wildcard. The only inline allowance is `style-src-attr 'unsafe-inline'`, required because the prerendered markup carries 180 `style=""` attributes and the components set inline styles; it does not permit script. `img-src data:` is for two CSS mask icons. No reporting endpoint is configured (no new infrastructure): violations show in the browser console only.

**Local Apache test** (`headers_apache_test.sh`, Apache 2.4.67 with directory listing deliberately enabled in the server config): every page, asset, video range request, sitemap, robots and the 404 response carries the four headers once; HTML (including the 404 page) carries the CSP-Report-Only once; draft pages still carry `X-Robots-Tag: noindex` and `/` and `/services/seo` do not; `/assets/` and `/images/` return 403 instead of a listing; unknown routes return a real 404. This is Apache, not LiteSpeed: **no production-host compatibility is claimed.** If the host rejects `Options` in `.htaccess` (AllowOverride), remove `-Indexes` there and set it in the host panel, as the existing `-MultiViews` already requires.

**Browser verification** (`csp_verify.py`; local server sending the policy read from the generated `.htaccess`; Chromium, Firefox, WebKit, desktop 1440 and mobile 390; software GL). 150 runs per pass: 17 routes plus a 404 URL by direct access; homepage first visit with the opening/preloader; services interaction; client-side navigation (`/` to `/about`, `/blog`, `/services/seo`, `/`); social hero scrolled through; review gallery opened and closed (opened confirmed); reduced-motion home and social.
- Report-only pass: 0 `securitypolicyviolation` events in all three engines.
- **WebKit caveat:** Safari/WebKit logs "delivered in report-only mode, but does not specify a 'report-to'; the policy will have no effect", so a report-only policy is inert there and "0 violations" proves nothing for WebKit. To close that gap the same 150 runs were repeated with the policy **enforced in the local test harness only**: 0 violations, 0 console errors, every page rendered its `<h1>`, canvases and videos present, all three engines. Production is not enforced.
- No violation was dismissed as extension noise (Playwright has no extensions). The 50 WebKit console lines are the report-to notice above, not violations.
- Limits: software GL (not real GPU), local origin over HTTP, and the policy's behaviour with a real CDN/proxy that injects scripts is unknown. Enforcement still requires a staging run on the real host.

## 4. Test parameters (SEC-08)

`dpr`, `scr`, `phoneyaw`, `hero=three` (plus the same-kind `living`, `mips`, `atlases`) are developer test hooks used by the evidence scripts; no production fallback or user journey reads them (automatic fallbacks use `onFail` and capability checks, unchanged). They are now read only when `import.meta.env.DEV`, so the production bundle ignores them. Verified in three engines (`param_test.py`): production with all parameters equals production without (canvas 1440×793, `window.__smh3` undefined, 3D active, no errors); the dev server still honours them (canvas 2880×1586 with `dpr=2`, `__smh3` object).

## 5. SEC-02 pin and MCP verification

`.mcp.json` now runs `shadcn@4.24.1` (`npm ls`: installed `shadcn@4.24.1`; `package.json` range `^4.24.1`, lock-pinned). No version was invented and no package added. **Functional verification failed to complete, independent of this change:** in this environment the installed CLI does not answer even `shadcn --version` (hangs with no output), and an MCP handshake over stdio gets no response. I repeated the `--version` call with the original `.mcp.json` restored and got the same hang, so the pin did not cause it. The MCP server also failed to connect at the start of this session with `@latest` (connection timeout). The pinned command should be checked once on the owner's machine (open Claude Code and list the shadcn tools); if it fails, revert that one line.

## 6. SEC-06 redirect, prepared not applied

`redirect-canonical.htaccess.proposed` replaces the `# HTTPS` block with fixed-destination rules (`https://hellopixelmedia.com%{REQUEST_URI}`; Host is only compared, never copied). Tested on local Apache with the proxy-header variant (`redirect_apache_test.sh`, 15 cases): HTTP apex, www and unexpected hosts all redirect to the fixed apex (an `evil.example` Host no longer appears in `Location`, unlike today); query strings and routes are preserved; HTTPS-via-proxy apex returns 200 with no loop (also for unknown routes, which return 404); a lookalike host `hellopixelmedia.com.evil.example` is redirected; a spoofed `X-Forwarded-Proto: http` is redirected; CRLF in the path stays encoded. Not testable locally: the real `HTTPS=on` path (needs TLS) and the host's proxy behaviour.

Left **pending** because the generated file must keep working in production and two facts need the owner: (1) the canonical hostname (apex assumed, from `site.url`; the Stage 2C decision about www is still open) and (2) whether the host terminates TLS behind a reverse proxy that always sets or overwrites `X-Forwarded-Proto`. If it does not, delete the header condition (safe default); if it does and the line is dropped, the site would redirect forever. The current live rule is unchanged, so SEC-06 remains Low and non-blocking.

## 7. SEC-05 vgpu lifecycle scripts

Reviewed, not changed. `vgpu@0.3.1` and `@vgpu/adapter-node@0.3.1` (maintained under `vercel-labs/vgpu`) and `webgpu@0.4.0` (the Dawn project's `node-webgpu`) are published from GitHub Actions with SLSA provenance attestations. `webgpu`'s postinstall only removes the macOS quarantine attribute from its own bundled `.node` file. `@vgpu/adapter-node`'s postinstall is best-effort: it tries to download a Dawn binary from `github.com/vercel-labs/vgpu/releases` with a 500 ms/750 ms timeout, verifies a SHA-256, ignores every failure and exits 0. Both affect only Node-side use (tests, headless rendering); the site uses the browser build, and none of this code is in `dist/`. `fsevents` is a macOS file watcher dependency of Vite. No vulnerability was found (`npm audit` 0). Residual consideration: the install runs third-party scripts on developer and CI machines; mitigations are the exact pins, the lockfile integrity hashes, and reviewing scripts before any `vgpu` upgrade (0.6.0 exists, not approved). `--ignore-scripts` was not adopted because it is untested for this project and the brief excludes blanket disabling.

## 8. SEC-03, SEC-04 verification

**Links** (`safe_link_test.mjs`, 30 fixed cases plus every link in the article data): only `/path` and `https://host/...` render as links. Rejected (shown as plain label text): `javascript:` in any case or with tab/newline/control characters or a leading space, `data:`, `vbscript:`, `blob:`, `http:`, `ftp:`, `mailto:`, `tel:`, `//host`, `/\host`, `\\host`, URLs with credentials or a bare `https://`, whitespace, bidi characters, entity-encoded schemes, relative paths, empty and non-string input. All 44 existing link targets in `src/data/articles` pass; the prerendered anchors of all blog pages (379) are identical to the previous build (same hrefs, `target`, `rel`, text), so appearance is unchanged. The `a.sources` list in `BlogArticle.jsx` renders first-party https URLs directly and was not changed (it is not a `Rich` path; all current URLs are https).

**JSON-LD:** `<` is now emitted as `\u003c` (valid JSON, not an HTML entity). All 18 pages parse as JSON, none contains a raw `<` inside a JSON-LD block, and the parsed JSON-LD, title, description, canonical, robots and `og:url` are identical to the previous build for all 18 pages. `sitemap.xml` and `robots.txt` are unchanged; only `/` and `/services/seo` are indexable (all other pages keep `noindex`).

## 9. Git identity and repository recommendations (no change made)

31 commits (author address at a university domain) cannot be changed without rewriting history, which was excluded; the exposure is **informational** and matters only if the repository is, or becomes, public. Recommended, owner-approved only: set `git config user.email` to the GitHub no-reply address for future commits (the one existing commit already uses it); confirm repository visibility (private is advisable because history contains historical media and personal contact data). Administrator checklist, not applied: two-factor authentication on the owner account; branch protection on `main` (pull request required, no force-push, no deletion); secret scanning and push protection; Dependabot alerts and security updates; minimum collaborators with least privilege; deployment keys scoped to the site folder. No CI/CD was added.

## 10. Verification summary

- `npm run build:static`: exit 0; 17 routes plus `404.html` (18 HTML files); 225 files in `dist/`, as before.
- `npm audit`: 0 vulnerabilities; `npm audit signatures`: verified (88 attestations); `package.json` and `package-lock.json` unchanged; no new dependency.
- Secrets: no match for credential patterns in tracked files, `dist/` or the evidence; no `.map`, `.md` or `.env` in `dist/`; `SECURITY.md` carries only the already-public business email.
- Smoke and console: the 150-run enforced pass gave 0 console errors and 0 violations across 17 routes plus 404, three engines, desktop and mobile, with reduced-motion runs; axe (WCAG 2 A/AA, 2.1 and 2.2 AA) on two article pages and the social page, three engines, desktop and mobile: 0 violations (18 runs).
- No failed requests were seen in these runs' consoles; the full request-level smoke of Stage 3A.2 was not repeated, since no asset path changed.

## 11. Bundle and runtime effect

| | Stage 3A.2 | Now | Change |
|---|---|---|---|
| JS raw / gzip | 2,103,883 / 645,044 | 2,104,116 / 645,100 | +233 / +56 B |
| CSS raw / gzip | 283,192 / 74,050 | 283,192 / 74,050 | 0 |
| `dist/` files | 225 | 225 | 0 |
| `dist/` bytes | 11,717,189 | 11,718,748 | +1,559 (mostly the larger `.htaccess`, now 4,122 B) |

The JS increase is the link check and the dev-only parameter reads. No new request, listener, loop, dependency or visual change. Headers add about 900 bytes per HTML response and about 330 bytes on other responses (the CSP is HTML-only); no runtime cost.

## 12. Remaining hosting-dependent requirements (Stage 3B.1)

1. Verify the generated headers and `-Indexes` on the real host and confirm which server (LiteSpeed/Apache) and whether `.htaccess` `Header` and `Options` are honoured.
2. Owner decisions for SEC-06: hostname and trusted-proxy fact; then apply the proposed block and run the test cases against staging (including real HTTPS).
3. HSTS only after HTTPS works on every hostname in use: start with a short max-age; no preload, no `includeSubDomains` until subdomains (including the WordPress site) are confirmed.
4. Run the report-only CSP on staging in three engines with real GPU; add `report-to`/endpoint only if wanted; enforce only after zero violations.
5. MIME types, compression and caching on the host; directory listing and file permissions; rollback and checksum procedure (investigation section 13).
6. GitHub administrator settings (section 9); verify the pinned MCP command on the owner's machine.

## 13. Residual risks and deployment-blocking status

Residual: install-time scripts in the `vgpu` tree (Low, informational); stale-hash risk eliminated by build generation but report-only gives no protection until enforced; WebKit ignores report-only without `report-to`; redirect rule still reflects the request Host (Low) until the owner confirms SEC-06; personal email in history (Informational); MCP pin unverified. **No confirmed Critical or High vulnerability. Deployment-blocking:** none in the code. For go-live, the generated headers and directory-listing behaviour must be verified on the real host (UV-01), and SEC-06 should be applied once the two facts are known. CSP must stay report-only until staging verification.
