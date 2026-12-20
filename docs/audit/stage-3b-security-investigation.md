# Stage 3B.0: Website security investigation

Baseline: commit `3e615f4` (clean tree; `origin/main` is 20 commits behind). Scope: the new React/Vite site only; WordPress was not touched. Investigation only: no source, dependency, hosting, GitHub or DNS change, no commit, no push. Evidence and the machine-readable register are in `docs/audit/stage-3b-security-evidence/` (`findings-register.json`).

## 1. Executive summary

No Critical or High finding. The site is a static front end with no backend, forms, accounts, cookies, API calls or visitor-controlled content, so most OWASP categories do not apply. The code review found no `dangerouslySetInnerHTML`, no string evaluation, no unsafe HTML sink and no third-party runtime resources. `npm audit` reports 0 vulnerabilities, the lockfile is clean, and a read-only secrets scan of the working tree, the whole Git history and `dist/` found nothing.

Findings: 1 Medium (the generated `.htaccess` has no security headers and does not disable directory listing; this is a Stage 3B.1 configuration requirement, not a code defect), 5 Low (two latent code risks that are not exploitable with today's first-party data, three supply-chain and configuration items), 5 Informational, 3 Unverified. No code defect blocks deployment. SEC-01 must be resolved at hosting configuration time.

A strict hash-based CSP (no `unsafe-eval`, no script `unsafe-inline`) is feasible. In report-only mode it produced 0 violations across 34 page loads (17 routes, desktop and mobile, Chromium); a deliberately weak policy produced violations, which shows the detector works.

## 2. Attack-surface inventory

- Static files only (225 in `dist/`): 18 HTML pages, JS/CSS chunks, media, fonts. No server code ships.
- Visitor input that reaches code: URL path (router), `#hash` (scroll target), query parameters `dpr`, `scr`, `phoneyaw`, `hero=three`, `fps` (dev only). Nothing else.
- Outbound: link clicks only (mailto, tel, WhatsApp, Instagram, LinkedIn share, Google reviews, article sources). One same-origin `fetch` (`atlas.json`). No analytics, no third-party scripts, styles or fonts, no iframes.
- Browser storage: `sessionStorage` (`hpm-seen`, `hpm-scroll`), `localStorage` (`hpm-motion`). No personal data, all reads guarded.
- Browser APIs: clipboard write and `navigator.share` on user click, WebGL, WebGPU (`navigator.gpu`). No camera, microphone, geolocation, notifications, sensors, payments.
- Build chain (developer machine): npm registry, `puppeteer-core` for prerendering (local server on 127.0.0.1), shadcn MCP via `.mcp.json`.

## 3. Threat model

Realistic threats: (1) a compromised dependency or developer tool during install or build; (2) a mistake that publishes private files; (3) header and hosting misconfiguration; (4) future content that becomes untrusted (CMS, user text) reaching the two latent sinks; (5) account takeover of the Git hosting or hosting panel (outside the code). Not realistic for this architecture: injection into a server, session theft, CSRF, data breach of user records (none are stored). Mixed-origin and phishing risks are reduced by having no third-party scripts.

## 4. OWASP applicability (Top 10, current edition; ASVS used as the check list)

| Category | Result |
|---|---|
| Broken access control | Not applicable (no protected resources; media is public by decision) |
| Cryptographic failures | Not applicable (no data, no secrets); HTTPS is a hosting requirement (SEC-01, SEC-06) |
| Injection (incl. XSS) | Reviewed: no sinks found; two latent items SEC-03, SEC-04 |
| Insecure design | Reviewed in section 3; no issue |
| Security misconfiguration | SEC-01 (headers, listing), SEC-06 |
| Vulnerable and outdated components | `npm audit` 0; SEC-05, SEC-11 |
| Authentication failures | Not applicable |
| Software and data integrity failures | Lockfile integrity and signatures verified; SEC-02 (unpinned MCP) |
| Logging and monitoring | Not applicable to the static site; hosting access logs are a 3B.1 item |
| SSRF | Not applicable |

## 5. Frontend security findings (traced)

- `dangerouslySetInnerHTML`: none. `innerHTML`/`outerHTML` in `src/`: none (only in `scripts/prerender.mjs`, where it reads the page Chrome rendered at build time). `insertAdjacentHTML`, `document.write`, `srcdoc`, `eval`, `new Function`, string `setTimeout`: none, in source and in the built JS.
- Redirects and navigation: all `navigate()` targets are constants; no `location` assignment; `window.open` is used once, with `noopener,noreferrer` and `encodeURIComponent` on the shared URL.
- Query and hash: the numeric parameters are clamped (SEC-08). `HomePage.jsx:30` uses `document.querySelector(hash)` inside `try/catch`: a crafted hash can only scroll the page. `useHashScroll` compares for equality only.
- Storage: values are parsed in `try/catch`; stored scroll offsets are numbers used for `scrollTo`.
- postMessage: no `message` listener; `AeroShards.jsx:1101` uses its own `MessageChannel` as a scheduler.
- Prototype pollution and DOM clobbering: no deep merge of untrusted data; no lookup of elements by untrusted ids. Not applicable.
- Content injection: article markup goes through `Rich.jsx` (React elements only; no HTML). Its link scheme check is incomplete: SEC-03.
- JSON-LD: runtime path uses `textContent` (safe). Build path writes `JSON.stringify` unescaped: SEC-04.

## 6. Dependency and supply chain

`npm audit`: 0 vulnerabilities (23 production, 284 development, 29 optional, 306 lock entries). `npm audit --omit=dev`: 0. `npm audit signatures`: 280 verified registry signatures, 88 attestations. All lock entries have integrity hashes and resolve to `registry.npmjs.org`; no git, tarball or link dependencies. `overrides`: `@modelcontextprotocol/server` 2.5.0 (pulled by `vgpu`; development-style tooling, not shipped). Install scripts: `@vgpu/adapter-node`, `webgpu` (native binaries) and `fsevents` (SEC-05). Runtime production exposure: only `gsap`, `react`, `react-dom`, `react-router`, `three` and the `vgpu` browser code end up in the bundle; nothing from the Node-side packages is in `dist/`. Newer versions exist (vite 8.4.4, react-router 8.5.5, puppeteer-core 26.3.0, vgpu 0.6.0); no upgrade is proposed on security grounds. Limitation: advisories were taken from the npm audit database only; I did not run a separate search of other advisory sources. `three` stays pinned at 0.170.0 by project rule.

## 7. Secrets scan

Result: no credentials found in the tracked tree (including docs and audit evidence), in all Git history, or in `dist/`; no sensitive file names ever committed; no `.env`, `.npmrc` or key files in the tree. The phone numbers, email, WhatsApp number and Instagram handle are intentionally public. `.claude/settings.local.json` is git-ignored and was not read. Details and the not-covered list: `secrets-scan-summary.txt`. No remediation needed.

## 8. Production distribution

`dist-inspection.txt`: 225 files, only `.htaccess` is hidden; no `.env`, `.git`, source maps, Markdown, logs, backups, archives, original masters, FPS tool, legacy hero or tool scripts. The `dropNotes` plugin in `vite.config.js` removes `*.md` from `dist/`. Public media stays public by decision. No finding.

## 9. Content Security Policy proposal (report-only first)

File: `csp-report-only-proposed.txt`. Header name for the first stage: `Content-Security-Policy-Report-Only`.

```
default-src 'none';
script-src 'self' 'sha256-7HR5aNdNaypAasC6loIxMJpF/pRZ82+PDCdcpVdYROg=';
style-src 'self' 'sha256-q5YJ…' 'sha256-6CAo…' 'sha256-Ubj6…' 'sha256-IMOx…';   (full values in the file)
style-src-attr 'unsafe-inline';
img-src 'self' data:;  font-src 'self';  media-src 'self';  connect-src 'self';
manifest-src 'self';  worker-src 'none';  frame-src 'none';  object-src 'none';
base-uri 'none';  form-action 'none';  frame-ancestors 'none'
```

Why each directive: `default-src 'none'` makes every other type opt-in. `script-src 'self'` plus one hash covers the bundles and the single identical inline boot script (it appears with the same hash on all 18 pages); no `unsafe-eval` is needed (no eval or `Function`, Three.js and GSAP do not use them) and WebGL/WebGPU need no CSP allowance. JSON-LD blocks are data, not executed, so they need no allowance. `style-src` hashes cover the 4 inline `<style>` blocks (two shared by all pages, two page-specific). `style-src-attr 'unsafe-inline'` is needed because the prerendered HTML carries 180 `style=""` attributes and the runtime sets inline styles; this is the only inline allowance and it does not permit script. `img-src data:` is needed for two CSS mask icons that are `data:image/svg+xml`. `media-src`, `font-src`, `connect-src` (one same-origin `fetch`) stay on `'self'`. `blob:` is not used by the site (only a string in React's URL allowlist), so it is not allowed. Workers, frames, plugins, `<base>` and forms are not used and are blocked. `frame-ancestors` is not honoured in `<meta>` and only works as a header.

Hash maintenance: the hashes change when the inline boot script in `index.html` or the inline style blocks change. A 20-line build step that computes them from `dist/*.html` (the script used for this report is in the evidence) would avoid stale hashes. Results: `csp-report-only-result.json` (0 violations) and `csp-negative-control.json` (a weak policy gives violations). Chromium only; repeat in Firefox and WebKit and with real GPU on staging (UV-02). Do not enforce until staging shows 0 violations in all three engines. Third-party additions later (analytics, fonts) will need explicit directives.

## 10. Security headers proposal (apply in Stage 3B.1)

- `Content-Security-Policy`: report-only first (section 9), enforce after staging.
- `Strict-Transport-Security: max-age=31536000` after HTTPS is verified on every subdomain in use. Start with a short max-age (for example 300) on staging. No `includeSubDomains` and no `preload` until all subdomains (including the WordPress site and mail hosts) are confirmed HTTPS-only.
- `X-Content-Type-Options: nosniff`: yes, with correct MIME types (`.webm`, `.mov`, `.mp4`, `.json`, `.woff2`, `.webp`, `.svg`).
- `X-Frame-Options: DENY` (legacy browsers; `frame-ancestors 'none'` in the CSP does the modern job). The site is not meant to be framed.
- `Referrer-Policy: strict-origin-when-cross-origin`: the browser default; set explicitly. Outbound links already use `noopener`; `noreferrer` is used on some.
- `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), bluetooth=(), accelerometer=(), gyroscope=(), magnetometer=(), interest-cohort=()`. Leave defaults for autoplay (muted header video), clipboard-write, web-share and fullscreen.
- `Cross-Origin-Opener-Policy: same-origin`: safe here (no popups or OAuth flows; outbound links open with `noopener`). Optional hardening.
- `Cross-Origin-Resource-Policy`: not recommended site-wide; setting `same-origin` on the logo used by Open Graph could break some link previews. Skip.
- `Cross-Origin-Embedder-Policy`: not needed; do not enable (no `SharedArrayBuffer`; it would only add breakage risk). No cross-origin isolation.
- Also: `Options -Indexes`, `ServerSignature Off` and remove version headers where the host allows.

## 11. External links and browser permissions

All `target="_blank"` links (9 places: blog sources, reviews, gallery, Instagram, share, Logo Loop, Contact Hub) carry `rel="noopener"` (some with `noreferrer`); the programmatic share window uses `noopener,noreferrer`. `mailto:` and `tel:` links are built from `site.js` constants; the WhatsApp URL is built from digits and `encodeURIComponent`. Browser capabilities genuinely used: clipboard write, share, WebGL/WebGPU, muted autoplay video. Everything else can be denied (section 10).

## 12. Git repository security

Local: remote `https://github.com/dkbandreddi/helloPixelMedia.git`; 32 commits, one branch; git hooks only run graphify; no secrets (section 7); 31 commits use a personal university email as author (SEC-07). No `.github/` (no CI, Dependabot config, `SECURITY.md`, `CODEOWNERS`). The `gh` CLI is not installed and I made no external request, so repository settings are Unverified. Administrator checklist: confirm private/public visibility (the repo contains the full source and historical media in history); two-factor on the owner account; branch protection on `main` (require PR, block force-push and deletion); enable secret scanning and push protection; enable Dependabot alerts and security updates; limit collaborators; use deployment credentials stored only as secrets with least privilege, preferably SFTP/SSH keys scoped to the site folder; if GitHub Actions are added later, pin actions by commit SHA, use `permissions: contents: read` by default and avoid `pull_request_target` with checkout of untrusted code. Do not rewrite history; the repository size and email exposure are accepted unless the owner decides otherwise.

## 13. Secure deployment requirements (for Stage 3B.1)

1. HTTPS on all hostnames, HTTP to HTTPS redirect to the literal canonical host (SEC-06), then HSTS (section 10).
2. Deploy only the contents of `dist/`; never the repository, `node_modules`, `docs/`, `.git` or `.claude`. Upload by SFTP/SSH or a CI job with a scoped key; no FTP without TLS; no shared admin credentials.
3. Do not overwrite an existing WordPress `.htaccess` (generated file says so); merge rules deliberately. The WordPress site itself remains out of scope.
4. Directory listing off (`Options -Indexes`), verify `/assets/`, `/images/`, `/services/` return 403 or 404. File permissions: files 644, directories 755, nothing writable by the web server.
5. Correct MIME types and compression for text types; long cache for hashed `/assets/*`, short for HTML; no caching of `.htaccess` behaviour assumptions.
6. 404 must return status 404 from `/404.html` (the `vite preview` server does not; production rules do).
7. Rollback: keep the previous `dist/` as a dated folder or ZIP and switch by renaming the folder; keep the last known-good build artefact. Do not delete it before the new release passes the smoke test.
8. Integrity: record the SHA-256 of every deployed file (`shasum -a 256 -r dist/**`) at build time, compare against the server after upload, and keep that list with the release.
9. Re-run `npm audit` and a secrets scan on the release commit.

## 14. Findings register (summary; full detail in `findings-register.json`)

| ID | Severity | Item | Blocking |
|---|---|---|---|
| SEC-01 | Medium | `.htaccess` has no security headers; no `Options -Indexes` | Configuration, before go-live |
| SEC-02 | Low | `.mcp.json` runs `npx shadcn@latest` unpinned (dev only) | No |
| SEC-03 | Low | `Rich.jsx` link scheme/`//` not validated (latent) | No |
| SEC-04 | Low | Prerender JSON-LD not escaped for `<` (latent) | No |
| SEC-05 | Low | Install-script packages in the `vgpu` tree (install time only) | No |
| SEC-06 | Low | HTTPS redirect uses `HTTP_HOST` and trusts `X-Forwarded-Proto` | No |
| SEC-07 | Info | Personal email in 31 commits; visibility unverified | No |
| SEC-08 | Info | Test query parameters active in production | No |
| SEC-09 | Info | No CI, Dependabot, SECURITY.md, CODEOWNERS | No |
| SEC-10 | Info | CSP feasibility result | No |
| SEC-11 | Info | Newer dependency versions exist; audit clean | No |
| NA-01 | N/A | Backend and session classes | n/a |
| UV-01 to 03 | Unverified | Host behaviour, Firefox/WebKit CSP, GitHub settings | UV-01 yes until verified |

## 15. Deployment-blocking items

No code vulnerability blocks deployment. Blocking until done and verified on staging: SEC-01 (headers and listing) and UV-01 (host MIME, compression, TLS behaviour). Everything else is optional hardening.

## 16. Proposed remediation plan (needs your approval; nothing was changed)

Small code and config set (about 40 lines total, no new dependency, no visual change):
1. SEC-03: restrict `Rich.jsx` link targets to `/path` and `https://` (3 lines).
2. SEC-04: escape `<` in the prerender JSON-LD output (1 line).
3. SEC-02: pin the MCP command to the locked shadcn version.
4. SEC-08 (optional): gate `dpr`, `scr`, `phoneyaw`, `hero=three` behind `import.meta.env.DEV`, as done for `?fps`.
5. SEC-01 and SEC-06: add the header block, `Options -Indexes` and the literal-host redirect to the generated `.htaccess` template in `scripts/prerender.mjs` with the CSP in report-only mode and a build step that computes the inline hashes; the hostname decision from Stage 2C is a prerequisite.
6. Stage 3B.1: staging verification in the three engines, then enforce CSP; run `npm audit` and the secrets scan on the release commit.
7. Owner actions: SEC-07 (email, visibility) and the GitHub checklist in section 12.
Not proposed: dependency upgrades, history rewrite, cross-origin isolation, HSTS preload.

## 17. Performance and compatibility

All proposed headers are response headers: no extra requests, no runtime cost. Hash-based CSP adds no script overhead. The proposed policy was tested against all 17 routes in Chromium with no violation, so it should not affect the homepage, preloader, header animation, WebGL/WebGPU scenes, GSAP, the social hero, video, reduced motion or fallbacks. The one real compatibility risk is stale inline hashes after a template change, which the report-only stage and a build-time hash step address. No pause functionality or security library is introduced.

## 18. Testing limitations

Static analysis was by search and reading (no Semgrep, gitleaks or osv-scanner installed; none added). The CSP run used Chromium with software GL on `127.0.0.1`, not the real host, not Firefox or WebKit. No dynamic scanning, fuzzing or live testing of any remote system was done. Advisory data comes from `npm audit` only. Server, TLS, MIME and directory-listing behaviour, GitHub settings and the WordPress `.htaccess` interaction were not tested. Secrets scan covers the repository and `dist/`, not stashes, other clones or the server. Findings are first-party-content-dependent: SEC-03 and SEC-04 stay latent only while all content stays in the repository.
