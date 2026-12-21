# Project roadmap (stage-based)

Last updated 2026-12-20 (Stage 3B.0.2 security remediation done). This is the stage roadmap. The performance-only plan stays in `docs/performance/roadmap.md` (not changed). Reports live in `docs/audit/`.

## Status

| Stage | Scope | Status | Report |
|---|---|---|---|
| 1 | Initial audit | Complete | `audit/stage-1-website-audit.md` |
| 2A | Foundation improvements | Complete | `audit/stage-2a-foundation.md` |
| 2B | Runtime performance | Complete | `audit/stage-2b-runtime-investigation.md`, `stage-2b-targeted-validation.md` |
| 2C | Technical SEO and static prerendering | Complete | `audit/stage-2c-implementation.md` |
| 2D | Design system and code quality | Complete (committed locally, not pushed) | `audit/stage-2d-implementation.md` |
| 2E | Legal, privacy and data governance | Complete: 2E.1 investigation done; 2E.2 implementation skipped by project decision (2026-12-20) | `audit/stage-2e-legal-privacy-investigation.md` |
| 3A | Production readiness and final QA | Complete (acceptance passed; D1 accessible-name defect fixed and verified) | `audit/stage-3a-acceptance.md` |
| 3A.1 | Final cleanup investigation | Complete (commits `82d29e3`, `729625c`) | `audit/stage-3a-final-cleanup-investigation.md` |
| 3A.2 | Final cleanup and optimisation | Complete (committed locally, not pushed) | `audit/stage-3a-final-cleanup-implementation.md` |
| 3B.0 | Website security investigation | Complete (investigation, commit `c74f9bf`; 0 Critical/High) | `audit/stage-3b-security-investigation.md` |
| 3B.0.2 | Website security remediation | Complete locally (headers, report-only CSP, link and JSON-LD fixes, dev-only test parameters; SEC-06 pending owner facts; CSP not enforced) | `audit/stage-3b-security-remediation.md` |
| 3A.3 | Final homepage content, footer robot logo, email fallback | **Closed** with owner-approved deferrals (client logos, metadata, hi-res logo, minor checks); baseline commit `abcd02e` | `audit/stage-3a-final-content-update.md` |
| 3B.1 | Hosting and infrastructure readiness | Planning complete, **awaiting owner answers and approval**; nothing deployed, pushed or changed live | `audit/stage-3b1-hosting-readiness.md` |
| 3B.2A | Staging package | Package prepared and verified locally (119 Apache checks, CSP enforced, 0 violations); **not uploaded**; awaiting owner upload and staging acceptance | `audit/stage-3b2a-staging-package.md`; ZIP in `release/` (git-ignored) |
| 3B | Hosting, migration and deployment | Pending 3B.1 approval (needs approval; Stage 3B.1 verifies headers on the real host) | n/a |
| 3C | Post-launch verification | Pending | n/a |

## Outstanding deferred items by stage

Stage 2A: open items listed in `audit/stage-2a-foundation.md` (not re-audited here).

Stage 2B: F8 and F9 accessibility findings recorded as unresolved (`audit/stage-2b-targeted-validation.md`).

Stage 2C (owner decisions): hostname canonicalisation (www or not) and slash/`.html` redirects; social images; schema enrichment; WordPress replace-or-coexist plan and where the generated `.htaccess` goes; M5 city spelling; Low items in the 2C.1 report. Rewrite and header behaviour is verified on Apache only; the live host is LiteSpeed.

Stage 2D items sent to Stage 3A are closed: preloader verified (PASS) and Space-key activation verified (PASS; the earlier failure was a test-script artifact). Not approved: SEO amber to brand gold; blog `!important` clean-up.

Content and rights: on 2026-12-20 the owner approved public accessibility of all existing media (atlas video, social-tunnel images, blog photos, client logos, founder photos and bios, reviews, portfolio media). No access control, filtering or permission register is planned. The existing `SOURCES.md` and `CREDITS.md` records stay as written; the approval is not verification of third-party rights. Still open as technical records: Earth texture source check, brand icon source, draft pages and articles hold claims to confirm, the WhatsApp number is not verified as a WhatsApp Business number.

Stage 2E (closed): 2E.2 was skipped by project decision. No privacy policy, terms, cookie policy, banner, consent tool or analytics was created, and the questionnaire was not pursued. The unresolved legal and business points remain documented limitations in the 2E.1 report, not a compliance claim. `footerLegal` in `src/data/footer.js` stays empty.

Stage 3A (closed): open accessibility findings F8 and F9 stay acknowledged; the ReviewsGallery SVG `calc()` warning was fixed in Stage 3A.2. Stage 3B needs the hosting requirements H1 to H8 in `audit/stage-3a-acceptance.md` (WordPress plan, LiteSpeed rewrite and header verification with `STAGING=1`, hostname, security and caching headers, real-device and real-GPU checks).
