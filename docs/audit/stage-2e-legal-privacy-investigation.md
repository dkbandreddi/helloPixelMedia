# Stage 2E.1: Legal, privacy and data governance investigation

Date: 2026-12-20. Updated the same day with the owner's publication decision (section 0). Investigation only: no production source changed, nothing committed, pushed or deployed, no live form or enquiry submitted. Evidence: `docs/audit/stage-2e-evidence/` (`source-scan.txt`, `storage.py`, `storage-runtime.json`). Roadmap: `docs/PROJECT-ROADMAP.md`.

**This is not legal advice and not a compliance certification.** Anything marked LEGAL REVIEW needs a qualified lawyer (India, and any target market the owner names).

Labels used: `CONFIRMED` (verified in this repo or at runtime), `SOURCE` (taken from a cited source), `RECOMMENDATION`, `UNRESOLVED`.

## Closure (2026-12-20)

Stage 2E.1 is complete. **Stage 2E.2 (implementation) was skipped by project decision.** The owner questionnaire in section 12 was not pursued, and no privacy policy, terms of use, cookie policy, cookie banner, consent tool or analytics was created. All media and content are retained, `SOURCES.md` and `CREDITS.md` are unchanged, and the SEO publication policy is unchanged. Sections 7, 10, 11, 13 and 16 are kept as **documented limitations and unresolved legal and business considerations**. Nothing here is, or should be read as, a statement of legal compliance. The "Stage 2E.2 acceptance criteria" in section 15 are retained for reference only and are not scheduled. The footer legal slot stays empty.

## 0. Owner decision on media publication (2026-12-20, supersedes the earlier IP-1 blocker)

The owner has approved **all existing website assets for public accessibility**: atlas video, social-tunnel images, blog photographs, client logos, founder photographs and biographies, testimonials and review excerpts, portfolio media, illustrations and animations. There are no confidential media. Consequences:

- Nothing is removed or replaced for confidentiality reasons.
- Cancelled, not to be built: asset-level access control, protected media directories, signed URLs, media authentication, separate dev/production media collections, asset permission frameworks, restricted-media build pipelines, extra media filtering at build time, and a media publication approval register.
- **Public accessibility of media is no longer a launch blocker** (finding IP-1 is withdrawn).
- This decision is **not independent verification** of third-party copyright, trademark or licensing rights. The existing `SOURCES.md` and `CREDITS.md` records are kept as they are, including their cautionary wording.
- The SEO publication policy is unchanged: only `/` and `/services/seo` are indexable, draft pages stay `noindex`, sitemap, canonicals and prerendering are untouched.

## 1. Executive summary

1. **The website collects no personal data itself.** There is no form, no backend or API call, no newsletter, no booking tool, no analytics, no pixel, no embed and no cookie. Visitors reach the business through plain links: `mailto:`, `tel:`, `https://wa.me/`, Instagram. CONFIRMED by source scan and by a runtime check of 6 routes (section 5).
2. **No third-party request is made when a page loads.** All 6 checked routes made requests to the local origin only; fonts, images, video and the 3D assets are self-hosted. CONFIRMED on a local preview. Production hosting behaviour (server logs, headers, the host's own scripts) is UNRESOLVED until deployment.
3. **No cookie-consent mechanism is necessary for the current inventory** (section 8). The only browser storage is interface state, set without any identifier. A banner would add nothing today and should not be built. It becomes necessary the moment analytics, advertising or embeds are added.
4. **The real privacy exposure is content, not code:** named people published on the site (9 Google reviewers, the founder and co-founder with photos and bios, staff first names inside reviews, people appearing in client photographs), and the business's handling of enquiries that arrive by email, phone and WhatsApp. These are business-process questions the owner must answer (section 12).
5. **Media rights are recorded, not verified.** The repo's credit files describe client logos, client photographs, Instagram screenshots and supplied videos as *publication permission unconfirmed*. The owner has since approved public accessibility of all assets (section 0). That is a publication decision, not a verification of third-party rights; the records stay as written.
6. **No legal page exists.** `footerLegal` in `src/data/footer.js` is empty. A short, accurate privacy notice and light website terms are recommended; a cookie policy and cookie banner are not applicable today (section 11).
7. **India's DPDP Act core duties are not yet in force** on the sources found (expected 13 May 2027), but the business should plan for them now (section 7).

Skills actually applied: see section 14. No privacy or legal skill exists in this environment.

## 2. Personal-data inventory

Every mechanism the site contains. None writes to a server the site controls.

| # | Mechanism | Where (file / route) | Data involved | Purpose | Mandatory? | Destination | Third parties | Retention | Security | Status |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Email link | `site.email` in `Footer.jsx`, `ContactHub` (`data/contact.js`), service sections (`GbpSections`, `MetaSections`, `SocialSections`, `TvSections`, `MobileSections`, `CinemaSections`); all routes | Whatever the visitor writes in their own mail app: address, name, message | Enquiries | Optional | The visitor's mail client, then the Gmail account `marketing.hellopixelmedia@gmail.com` | Google (mailbox provider) | Unknown | Provider's; nothing on site | Functional (a link) |
| 2 | Telephone links | `site.phones` (2 numbers); Contact Hub "Call Us", footer, service CTAs | Caller's number and call content | Enquiries | Optional | The visitor's phone app, then the business | Telecom/phone provider | Unknown | n/a | Functional |
| 3 | WhatsApp deep link | `data/contact.js` (`wa.me/<first phone>?text=...`), footer social, Contact Hub | Visitor's number, name and messages, sent inside WhatsApp; a pre-filled sentence is supplied by the site | Enquiries | Optional | WhatsApp (Meta) then the business number | Meta/WhatsApp | Unknown | WhatsApp's | Functional. The number is "chosen by the owner, not independently verified as a WhatsApp Business number" (`contact.js` comment) |
| 4 | Instagram link | `site.instagram`, Contact Hub, footer | Whatever the visitor does on Instagram (DM) | Enquiries and social proof | Optional | Instagram (Meta) | Meta | Unknown | Provider's | Functional |
| 5 | Blog share buttons | `components/blog/ShareBar.jsx` | Opens LinkedIn share and `wa.me` share with the article URL in a new tab; native share and copy link stay local | Sharing | Optional | LinkedIn, WhatsApp, only after the visitor clicks | LinkedIn, Meta | n/a | `noopener,noreferrer` | Functional. Comment in the file: "no SDKs, trackers or counts" (CONFIRMED) |
| 6 | "View all Google reviews" link | `ReviewsSection.jsx`, `data/reviews.js` | Link to a Google search page | Verification of reviews | Optional | google.com | Google | n/a | `rel=noreferrer noopener` | Functional |
| 7 | Browser storage (3 keys) | `index.html`, `lib/usePage.js`, `lib/motionPref.js`, `lib/preloader.js` | See section 5: no personal data, no identifier | Preloader skip, scroll restore, motion preference | n/a | The visitor's own browser | None | Session, or until cleared | Same-origin | Functional |
| 8 | Contact form, enquiry form, booking, newsletter, login, comments | none | none | none | none | none | none | none | none | **Do not exist** (`rg` for `<form`, `<input`, `<textarea`, `onSubmit`, `fetch(`, `XMLHttpRequest`, `sendBeacon`: no production hits; the only `fetch` loads a local JSON file in `createSocialTunnelScene.js`) |
| 9 | Server-side endpoints, serverless functions, external submission services | none | none | none | none | none | none | none | none | **Do not exist.** The deliverable is static files (`dist/`). |

**Personal data that is published on the site (not collected):**

| Item | Where | Note |
|---|---|---|
| 9 Google reviewers, full display names, text, ratings, dates | `data/reviews.js`, homepage Reviews | Copied from screenshots of Google Business Profile. Public on Google, but re-publication on the site needs the owner's confirmation (section 10, C-3) |
| Founder and co-founder names, photographs, biographies | `data/about-content.js`, `public/images/about/*.webp`, `/about` (draft, `noindex`) | Needs each person's written confirmation; copy flagged "temporary" in the file |
| Staff first names inside reviews ("Riya and Khushal", "Ria") | `data/reviews.js` | Reviewer's words; fine as a quotation, but note them |
| People appearing in client photographs and video | `assets/blog-photos/CREDITS.md` (OSJ "clinic session being photographed"), `tools/video-atlas/CREDITS.md` (supplied reference videos) | Individuals' consent not recorded; images were not inspected face by face in this stage |
| Business phones and a Gmail address | `data/site.js` | Business contact details; intended to be public |

## 3. Contact-form and enquiry assessment

There is **no form**. The questions requested for forms, answered for what exists:

- Does it submit information? No. The site opens the visitor's own mail, phone or WhatsApp app. CONFIRMED.
- Backend or provider configured? None. No environment files; `git check-ignore .env` reports nothing because no `.env*` exists.
- Server-side validation, spam protection, rate limiting: not applicable (nothing receives input). An address in plain text on a public page can be harvested by spam bots; that is the one spam exposure (OPTIONAL).
- Credentials in client code: none found (scan for key, secret, token, password, `AIza`, `sk_live`: no hits in `src/`, `index.html`, `scripts/`, `vite.config.*`).
- Accurate success or failure feedback: not applicable. The ShareBar copy-link message is accurate (it reports failure to copy).
- Privacy notice at the point of contact: none exists, and none is needed technically, but see section 10.
- Unnecessary personal information requested: none requested.

Production blockers in this area: **none for the code.** Items for the owner:

- **Enquiry handling (REQUIRES BUSINESS CONFIRMATION):** who reads the Gmail inbox, WhatsApp and the two phones, how long messages are kept, whether prospects are added to any mailing list or CRM, whether numbers are saved to marketing lists. Needed to write an honest notice.
- **Shared Gmail address as the public business contact (RECOMMENDED):** a domain address (for example `hello@hellopixelmedia.com`) is more credible and keeps enquiries in an account the business controls. Optional, owner's choice.
- If a form is ever added (not requested), it needs its own review: server-side validation, spam control, a privacy notice, a retention rule, and a data-processing agreement with the provider.

## 4. Cookies and browser-storage inventory

Method: source search for `localStorage`, `sessionStorage`, `indexedDB`, `document.cookie`, `caches`, `serviceWorker`; then Chromium on a local `vite preview` of the production build, 6 routes (`/`, `/services/seo`, `/services/web-development`, `/about`, `/blog`, one article), 5 s settle and a scroll, inspecting storage, cookies, response headers and request hosts (`storage-runtime.json`). Local preview behaviour: no cookie header, no `Set-Cookie`. Production hosting could add cookies or headers on its own (UNRESOLVED until the host is chosen).

| Name | Mechanism | Provider | Purpose | Lifetime | Necessary? | Analytics, advertising or personal data? | Observed |
|---|---|---|---|---|---|---|---|
| `hpm-seen` (value `1`) | `sessionStorage` | First party | Skips the branded opening after the first view in a tab; also read by an inline script in `index.html` | Until the tab or browser session ends | Interface preference (functional) | No | Present on all 6 routes |
| `hpm-scroll` | `sessionStorage` | First party | Restores scroll position per history entry (the last 60) | Session | Functional | No (page paths and numbers only) | Written on `pagehide`; not present in the runtime snapshot (taken before leaving a page). Source-verified (`lib/usePage.js:10-16`) |
| `hpm-motion` | `localStorage` | First party | Saved "pause decorative animation" preference | Persistent | Functional | No | **Never written today:** `setPaused` is exported but no component calls it (`rg setPaused`: only its own definition). It is read at start-up. Absent in every runtime snapshot |
| Cookies | none | none | none | none | n/a | none | `document.cookie` empty on all routes, `context.cookies()` empty |
| IndexedDB, Cache Storage, service workers | none | none | none | none | n/a | none | `indexedDB.databases()` empty, `caches.keys()` empty, 0 service-worker registrations |
| Persistent identifiers, analytics or advertising identifiers | none | none | none | none | n/a | none | none found |

Reduced motion: the site reads `prefers-reduced-motion` live from the browser (a media query); it stores nothing for it. The preloader skip uses the same media query plus `hpm-seen`.

`hpm-motion`: the "no animation pause functionality" constraint applies to new work. The read-only preference code already exists; if a pause control is ever added, it would write this key (a functional preference, still no consent issue, but it should then appear in the privacy notice).

## 5. Analytics and tracking assessment

Verified scope: the repository source, `package.json`, `index.html`, `public/`, `scripts/`, `vite.config.js`, and runtime requests on 6 routes of the production build.

| Service | Present? |
|---|---|
| Google Analytics, Google Tag Manager, `gtag`, `dataLayer` | No |
| Meta Pixel (`fbq`) | No |
| Microsoft Clarity, Hotjar, session recording | No (the only text matches are the English word "clarity" in prose) |
| Advertising conversion tags (Google Ads, LinkedIn, TikTok), remarketing | No |
| Behavioural profiling, heat maps, A/B tools, chat widgets | No |
| Social embeds or share counters | No (ShareBar is plain links) |

**Statement within the verified scope: the website currently contains no analytics, tracking or advertising technology and makes no request to any third party on page load.** Whether the owner *plans* analytics or ad conversion tracking is UNRESOLVED (question Q6). Note the commercial services the site sells include Google Ads and Meta Ads; the agency's own site may later want conversion measurement. That decision, not the current code, triggers the consent question.

## 6. Third-party service inventory

| Category | Service | Type | Receives visitor data? |
|---|---|---|---|
| Fonts | Instrument Sans, Cinzel | Self-hosted woff2 in `public/fonts/` | No (no Google Fonts request; CONFIRMED in `global.css` and at runtime) |
| CDN | none | n/a | No |
| Media hosting | Images and one video | Self-hosted (`public/images`, `public/videos/atlas`) | No |
| Embedded video, maps, social widgets | none | n/a | No |
| Form services, external APIs | none | n/a | No |
| Analytics | none | n/a | No |
| Hosting | Production domain currently answers from LiteSpeed with a WordPress "under construction" page (Stage 2C evidence); provider presumably Hostinger-class, not confirmed | Server-side | **Yes, necessarily:** the host sees visitor IP addresses and request logs. Retention and location UNRESOLVED (Q4) |
| Build-time dependencies | React, React Router, three, vgpu, GSAP, Vite and others | npm, bundled into the files served | **No.** They are code in the visitor's browser; they make no outside calls. Installing a package does not send visitor data anywhere |
| Browser-initiated external requests | none on load | n/a | n/a |
| External links needing a click | Instagram, `wa.me`, LinkedIn share, Google reviews, reference links inside articles (YouTube Help, Pinterest Help, Facebook Business Help, LinkedIn, GST, ASCI) | Outbound navigation | Only after the visitor clicks, and then the destination's own policy applies. The share links send the article URL and title |
| Server-side integrations | none | n/a | n/a |
| Existing WordPress installation on the live domain | Unknown plugins, cookies and forms | Out of scope (must not be changed) | UNRESOLVED: when this site replaces or coexists with it, anything the WordPress side collects must be inventoried in Stage 3B |

## 7. Applicable legal requirements and authoritative sources

Business facts used: India-based agency (Mumbai and Bengaluru per `site.js`), international-looking client base (reviewers at PayAfta and elsewhere; a case study titled "India and Kenya"). Target markets are **not recorded** (Q5).

Limits of this research: several official pages (meity.gov.in, pib.gov.in press pages, the ICO cookie guidance, indiacode.nic.in) returned HTTP 403 or a redirect to automated fetches, so statements below marked "(secondary)" come from search summaries of those sources and from law-firm or tracker pages, and were **not** read in the official text during this session. Fetch dates are 2026-12-20. Confirm each in the official text before relying on it.

| Instrument | What it says (as found) | Source and date | Status | Applies to this site? |
|---|---|---|---|---|
| **Digital Personal Data Protection Act, 2023** (Act 22 of 2023) | Applies to digital personal data processed in India, and outside India when connected with offering goods or services to people in India (s.3). Consent or "certain legitimate uses" as lawful grounds (s.4, s.7), including data a person voluntarily provides for a stated purpose (s.7(a)). s.44(2) omits IT Act s.43A | Text: https://www.meity.gov.in/static/uploads/2024/02/Digital-Personal-Data-Protection-Act-2023-1.pdf and https://www.indiacode.nic.in/bitstream/123456789/22037/1/a2023-22.pdf (enacted 2023; text read via search summary) | Enacted. Substantive duties commence with the Rules | Likely, as the business will process enquirers' digital personal data in India. Whether the 2023 Act's exemptions (small business is *not* exempt; start-ups get a "simplified framework" per PIB) change anything is a LEGAL REVIEW question |
| **DPDP Rules, 2025** | Notified 13-14 Nov 2025; phased: Board and definitions immediately; consent-manager provisions after 12 months (about 13 Nov 2026); the core Data Fiduciary duties (notice, consent, safeguards, breach intimation, rights, retention, children) after 18 months, **about 13 May 2027**. Response to rights requests within 90 days | PIB press release, 14 Nov 2025, https://www.pib.gov.in/PressReleasePage.aspx?PRID=2190014&reg=3&lang=2 ; backgrounder 17 Nov 2025, https://www.pib.gov.in/PressReleasePage.aspx?PRID=2190655&reg=48&lang=2 ; phase dates (secondary): https://corpbridge.in/compliance/dpdp-updates and https://www.pyroniq.ai/resources/dpdpa-compliance-timeline | Notified. Core duties **not yet effective** on the sources found. A proposal reported in Jan 2026 to shorten 18 to 12 months (aimed at Significant Data Fiduciaries per some reports) was, as of the latest reports found (late 2026), **not notified** | Core duties start after the planned launch window, so the site should be built to meet them. A 6 Oct 2026 Removal of Difficulties Order on ss.9-10 is reported (secondary); not read |
| **IT Act 2000 s.43A and the SPDI Rules 2011** | Reasonable security practices and, for bodies corporate collecting "sensitive personal data", a published privacy policy | Repealed (s.43A) only when DPDP s.44 commences. PIB note, 2024 (https://www.pib.gov.in/PressReleasePage.aspx?PRID=2078028&reg=48&lang=2) says s.43A is omitted on commencement | Currently in force until then (secondary) | The site collects no sensitive personal data (passwords, financial or health data); applicability is LEGAL REVIEW |
| **CERT-In Directions, 28 April 2022** (IT Act s.70B) | Incident reporting within 6 hours; log retention for 180 days for covered entities | https://www.cert-in.org.in (not fetched) | In force | Likely a hosting-provider matter; LEGAL REVIEW whether any duty falls on this business |
| **Consumer Protection Act 2019, CCPA Guidelines for Prevention of Misleading Advertisements 2022; ASCI Code** | Advertising must not mislead; testimonials and endorsements must be genuine; disclosure of material connections | CCPA (central consumer authority, 2022); ASCI https://www.ascionline.in/ (not fetched, linked from site content) | In force | Applies to marketing claims, reviews and case studies (section 11). Detailed reading: LEGAL REVIEW |
| **GDPR (EU) 2016/679, Art. 3** | Applies to a non-EU business only if it offers goods or services to people *in the EU* or monitors their behaviour there. **Mere accessibility of a website in the EU is not enough**; Recital 23 and the EDPB guidelines list targeting factors (EU languages or currencies, naming EU customers, EU-targeted ads, an EU top-level domain) | EDPB Guidelines 3/2018, final version 2.1 adopted 7 Jan 2020 (page dated 12 Nov 2019 for v1): https://www.edpb.europa.eu/system/files/documents/files/file1/edpb_guidelines_3_2018_territorial_scope_after_public_consultation_en_1.pdf | In force | **Not established on current evidence.** Nothing targets the EU (English only, no currency, no EU customers named). Would change if the owner targets EU clients or runs EU-targeted ads (Q5) |
| **UK GDPR and PECR** | Same territorial logic for the UK. The UK Data (Use and Access) Act 2025 amended PECR: new consent exceptions (statistical analytics under conditions, appearance, emergency) with a required simple opt-out; commencement reported as 5 Feb 2026; ICO final guidance reported 29 Apr 2026; fines raised to UK-GDPR levels | Secondary: https://www.cookiebot.com/en/uk-data-use-and-access-act-duaa/ and https://uk.practicallaw.thomsonreuters.com/w-049-0580 ; ICO page returned 403 | In force (secondary) | Not established; and no cookies or similar technology exist, so PECR consent is not engaged either way |
| **ePrivacy Directive 2002/58/EC Art. 5(3)** | Consent for storing or reading information on a device unless strictly necessary | EUR-Lex (not fetched) | In force in EU states | Not established; no non-essential storage exists |
| **Business disclosures and website terms** | India has no general legal duty found for a non-e-commerce brochure site to publish terms of use. The Consumer Protection (E-Commerce) Rules 2020 apply to e-commerce entities (the site sells nothing online). Company-law disclosure duties attach to business documents; whether a website counts is LEGAL REVIEW | Not researched to primary text | UNRESOLVED | LEGAL REVIEW |
| **GSAP licence** | Standard "no charge" licence; commercial use free since GSAP 3.13 (30 Apr 2025, per Webflow announcement) | https://gsap.com/community/standard-license/ and https://webflow.com/blog/gsap-becomes-free | In force | Meets use here; restriction is on building a competing no-code animation tool |

**Not a legal requirement found, but a recommendation:** publishing a plain-language privacy notice and naming a contact for privacy questions before launch.

**Unresolved questions for a lawyer (summary):**
- L1. Which DPDP duties attach to a small agency that receives enquiries by email, phone and WhatsApp, and from what date? Is a notice needed for data given voluntarily under s.7(a)?
- L2. Is a published grievance or privacy contact mandatory before May 2027, and in what form?
- L3. Does the business have any EU, UK or other overseas target market that engages GDPR, UK GDPR or local rules?
- L4. May Google review text and reviewer names be re-published on the site with a "selected" label? Does selecting only positive reviews create a misleading-advertisement risk?
- L5. What company-law or consumer-law disclosures (entity name, address, GSTIN) should the site carry?
- L6. Does the Kenya and Nigeria client work create obligations in those countries?

## 8. Cookie consent recommendation

Classification against the verified inventory (sections 4-6):

- **No consent mechanism currently necessary: YES.** There are no cookies, no tracking and no non-essential device storage. The three storage keys are interface state created at the visitor's own request and carry no identifier. CONFIRMED for the verified scope (local preview, 6 routes).
- **Informational disclosure required: RECOMMENDED, not shown to be mandatory.** One short sentence in a privacy notice that the site uses browser storage only to remember the opening animation and scroll position and sets no cookies.
- **Consent required before non-essential tracking: NOT TRIGGERED today.** It would be triggered by adding analytics, advertising tags, embeds that load third-party scripts, or session recording.
- **Additional business or jurisdictional information required: YES** (target markets, analytics plans, hosting provider). See section 12.

Do not implement a banner, consent platform or controls now. A banner on a cookie-free site is misleading in itself ("manage cookies" when there are none) and adds a script and storage of its own.

Condition to revisit: if the owner decides on analytics, prefer a cookieless, first-party or self-hosted measurement option, then re-run this classification before adding it (the UK exception for aggregate statistics is conditional and narrow, per the ICO guidance as reported).

## 9. Intellectual property and licensing findings

Records reviewed: `public/clients/SOURCES.md`, `public/earth/SOURCES.md`, `public/images/cinema/CREDITS.md`, `public/images/social-tunnel/CREDITS.md`, `assets/blog-photos/CREDITS.md`, `tools/video-atlas/CREDITS.md`, `assets/retired-public-assets/videos/social/CREDITS.md`, npm licence fields. Nothing was removed or replaced.

| Asset group | Provenance on record | Status |
|---|---|---|
| **Client logos, 24** (`public/clients/`) | 23 are JPEG/PNG crops from page 9 of the company profile PDF ("Temporary. Low resolution"); CEAT is a Wikimedia Commons SVG, "public domain with a trademark restriction". `SOURCES.md`: "Before launch: obtain official high-resolution files from the clients, confirm permission to display each logo" and confirm the names of three entries | **Unclear provenance and missing client publication permission.** Trademark use implies a client relationship (section 11) |
| **Blog photographs** (`public/images/blog/`) | `CREDITS.md`: "Supplying a file does not confirm ownership, publication rights... Publication permission is NOT confirmed for any of these." Includes Instagram feed screenshots (third-party interface captures) and client event photos | **Missing client publication permission; ownership unconfirmed** |
| **Social-tunnel stills and video atlas** (`public/images/social-tunnel/`, `public/videos/atlas/atlas-a.mp4`) | "Frames extracted from the supplied reference videos... Client/third-party content; publication permission UNCONFIRMED" and "do not publish until permission is confirmed". Looks like third-party bakery, boutique, salon, jewellery and OSJ content | **Missing publication permission. Shipped in `dist/`** |
| **Cinema concept photographs** (`public/images/cinema/`) | Unsplash, fetched via picsum.photos, several named photographers; Unsplash licence (free for commercial use, no attribution required, no model or property release) | **Confirmed licence.** Condition recorded: do not imply the people shown are HPM subjects or endorse a client. The page says concept images |
| **Mixkit clips** (referenced in `src/data/video-assets.json` and `video-atlas.manifest.json`) | "Mixkit Stock Video Free License" per `tools/video-atlas/CREDITS.md` | The clips are not in `dist/` (only `atlas-a.mp4` is); licence text not verified in this stage |
| **Earth textures** (`public/earth/`) | Derived from `three-globe` example images; "believed origin (NOT verified)" NASA Visible Earth; "confirm the exact source and licence, or replace" | **Unclear provenance.** NASA imagery is generally credit-requested public domain per the file, but unconfirmed |
| **Fonts** | Cinzel: SIL OFL 1.1, self-hosted from Fontsource (comment in `global.css`). Instrument Sans: no licence note in the repo; the family is published under OFL by its authors (not verified here) | Cinzel documented; Instrument Sans needs a one-line record. OFL files should travel with a licence notice when served |
| **Icons and illustrations** | Service art is original inline SVG (per page credits). `src/scene/icon-paths.json` holds brand icon paths (Instagram, TikTok, etc.) with no recorded source | **Unclear provenance** for the brand icon set; brand marks are trademarks |
| **Audio** | None found in `public/` or `dist/` | Not applicable |
| **Founder and co-founder photographs** | Supplied by the client; roles "guessed" per memory; no consent record | Missing personal permission (section 2) |
| **UI components and libraries** | `three` MIT, `react`, `react-dom`, `react-router`, `vgpu`, `vite` MIT; `gsap` Standard "no charge" licence (commercial use allowed per https://gsap.com/community/standard-license/); React Bits components copied into `src/components/reactbits/` (AeroShards, LogoLoop, MaskedHeading, CardSwap, LaserFlow) under **MIT + Commons Clause** (https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md): commercial use allowed, reselling or redistributing the components themselves is not | **Confirmed licences, use compatible.** The Commons Clause matters only if the code is later resold or packaged for others. Third-party notices: MIT requires keeping the copyright notice; see IP-3 |
| **Testimonials and portfolio** | See section 11 | |

**Findings**

- **IP-1 (WITHDRAWN 2026-12-20):** the finding that media with unconfirmed permission ships in `dist/` is closed by the owner's decision in section 0. No access control or build filtering is to be added.
- **IP-2 (REDUCED to a record-keeping note):** the provenance statements in the credit files remain the only record. If a rights holder objects after launch, the response is a content decision then, not a build change.
- **IP-3 (RECOMMENDED):** a third-party notices file (licence text for MIT packages bundled into the output, GSAP, React Bits, OFL fonts, Unsplash credit). Bundled JS retains only a handful of licence comments.
- **IP-4 (REQUIRES BUSINESS CONFIRMATION):** NASA source and licence for the Earth textures; source of the brand icon paths.

## 10. Testimonials and marketing-claim findings

| Content | Where | Finding |
|---|---|---|
| **9 Google reviews** (verbatim, all positive, with names) | Homepage Reviews, `data/reviews.js` | Copied from screenshots dated 2026-12-12; "Two further 5-star reviews have no text". Labelled "Selected Google reviews, shown as written" and links to Google. **C-1:** rating 4.7 from 12 reviews is a point-in-time figure and will be stale at launch: re-check or remove the number. **C-2:** selecting only positive reviews is disclosed ("Selected"); whether that is acceptable is LEGAL REVIEW (L4). **C-3:** permission to republish reviewer names and text is not recorded |
| Reviews that name staff and clients | `reviews.js` | Staff named in third-party text; fine as a quotation. Client "PayAfta" is named; confirm they accept being named |
| **24 client logos** under "Our Clients" | Homepage Clients, `public/clients/` | A logo wall asserts a client relationship. Includes large brands (JBL, Vicks, CEAT, Sunfeast YiPPee!). Per `SOURCES.md` the files came from the company profile; the relationship (client of HPM, or the logo of a product the agency worked on) and permission are unconfirmed. **Required before publication** |
| **Case studies / articles** (OSJ, Steel Group, Future Kart, "social media in 2027") | `/blog` and 4 articles | All `draft` and `noindex`; `CREDITS.md` states HPM did not film the Steel Group event and that permissions are unconfirmed. The articles' own source lists are third-party help pages. Each needs client approval before publishing. No invented statistics found in this pass; `google-ads-content.js` and `seo-content.js` explicitly refuse to guarantee results |
| **About page** (founder bios, mission) | `data/about-content.js`, `/about` draft | File header: "EVERYTHING here is editable and TEMPORARY until the client supplies official copy: no dates, awards, qualifications, client numbers" |
| Statistics, awards, certifications, "years of experience", prices | all data files | **None found** in the files searched; `mobile-app-content.js` states the rule. Not exhaustively re-read |
| "Mumbai and Bengaluru" locations | `site.locations`, titles | A review places the office in Mira Road, Mumbai; the Bengaluru presence is unverified in this stage (owner to confirm) |
| JSON-LD | `data/jsonld.js` | Deliberately contains no ratings, reviews, street address or awards. Good; keep so unless verified |

No copy was rewritten.

## 11. Required legal pages

Existing: none. `footerLegal = []` (`src/data/footer.js:15`); the footer bar renders entries automatically when added. No `/privacy`, `/terms` or `/cookies` route exists.

| Document | Verdict | Reason |
|---|---|---|
| Privacy notice (short, plain language) | **RECOMMENDED before publication; REQUIRES LEGAL REVIEW whether mandatory now.** DPDP core duties start about May 2027. It should say: who the business is, that the site collects nothing by itself, how enquiries by email, phone and WhatsApp are handled and kept, the hosting provider's logs, the browser storage in section 4, outbound links, published reviewer and team information, rights and a grievance contact |
| Website terms of use | **OPTIONAL to RECOMMENDED**, light: acceptable use, content ownership, no guarantee of results, links, third-party marks. No evidence a statute requires it |
| Cookie policy | **NOT APPLICABLE** today (no cookies). Fold the storage sentence into the privacy notice |
| Cookie preferences or banner | **NOT APPLICABLE** today |
| Intellectual property and attribution notice | **RECOMMENDED** once permissions are settled: third-party notices (IP-3) and logo/trademark statement ("logos belong to their owners; shown with permission") |
| Data-rights and grievance contact | **REQUIRED to be settled before May 2027 (secondary source on the Rules; LEGAL REVIEW)**; place inside the privacy notice |
| Business disclosures (entity name, address, GSTIN) | **REQUIRES LEGAL REVIEW** (L5); owner facts in section 12 |
| Service agreements, client contracts, refund policy | **NOT IN SCOPE**; these are commercial documents, not website legal pages, and no verified business instructions exist. No drafting recommended |

## 12. Business-owner questionnaire (remaining, mandatory unless marked optional)

Questions about media permissions, confidentiality and access restrictions were removed after the owner's decision (section 0).

**Business identity**
1. Registered legal entity name and type (company, LLP, proprietorship), and the trading name.
2. Registered business address, and the Bengaluru address if that office exists.
3. Who answers privacy questions and complaints (name or role, plus an email or phone for them)?

**Markets, hosting and tools**
4. Hosting provider and country for the new site. Does the existing WordPress site stay alive beside it, and does anything on it collect data (forms, plugins, cookies)?
5. Target countries: India only, or named overseas markets (EU, UK, Kenya, Nigeria, Gulf, US)? Any plan for ads aimed at the EU or UK?
6. Do you plan analytics, an advertising pixel or conversion tracking on this site? If yes, which tool?

**Enquiry handling**
7. Where do enquiries land (Gmail account, WhatsApp, the two phones), who can read them, are enquirers saved in a CRM, spreadsheet or mailing list, how long do you keep them, and do you send marketing messages to people who enquired?

**Accuracy of published claims**
8. Reviews: will you keep the "4.7 from 12" figure current or remove it at launch?
9. Client logos and case studies (OSJ, Steel Group, Future Kart): is each named company a client of Hello Pixel Media, and is the wording of each case study accurate?

**Optional**
10. Use a domain email instead of the shared Gmail address? Confirm the first phone number is your WhatsApp Business number? Publish GSTIN or registration numbers? Add a contact form later (new scope)?

## 13. Prioritised implementation plan

Classes: RBP required before publication, REC recommended, OPT optional, N/A not applicable, BC requires business confirmation, LR requires legal review.

| ID | Finding | Class | Evidence and files | Risk | Action | Needs from owner | Complexity | Production change? |
|---|---|---|---|---|---|---|---|---|
| IP-1 | Public accessibility of media | WITHDRAWN (owner decision, section 0) | n/a | n/a | None | n/a | n/a | No |
| IP-2 | Third-party rights not independently verified; credit files keep their cautions | REC (record only) | `public/clients/SOURCES.md`, `assets/blog-photos/CREDITS.md` | Low-res temporary logos; rights not verified | Keep the records unchanged; optionally replace logos with official files later | Q5 (relationship accuracy only) | Low | No |
| PD-1 | Reviewer names and text, founder photos and bios are published | LR (low), owner-approved | `data/reviews.js`, `data/about-content.js` | Personal-data and publicity complaints | Cover in the privacy notice; lawyer to confirm the review republication point (L4) | Q8 | Low | Maybe |
| LG-1 | No privacy notice | REC (LR whether mandatory) | `src/data/footer.js` empty `footerLegal` | Misstated practices later; DPDP readiness (about May 2027) | Draft after Q1-Q7 answered, lawyer review | Q1-Q7 | Low | Yes (page, footer link) |
| LG-2 | Website terms | OPT/REC | none exists | Low | Short terms after owner input | Q1, Q2 | Low | Yes |
| LG-3 | Cookie banner or policy | N/A | storage inventory | A banner would misstate the site | Do nothing; recheck if Q6 is yes | Q6 | n/a | No |
| AN-1 | If analytics or ad tags are added later | LR/BC | none present | Triggers consent and notice duties | Re-run section 8 before adding anything | Q6 | n/a | n/a |
| CL-1 | "4.7 from 12" is a dated figure; positive-only selection | RBP, LR | `reviews.js` header, `ReviewsSection.jsx:103` | Misleading-claim risk | Refresh or remove at launch; lawyer view on selection | Q8 | Low | Possibly copy |
| CL-2 | Case-study claims and client names (drafts, `noindex`) | RBP before they are published, BC | `data/articles/*`, drafts | Inaccurate claims, false affiliation | Owner confirms wording and relationships when each article is published | Q5, Q9 | Low | No (content) |
| HO-1 | Hosting logs, WordPress side unknown | BC | Stage 2C notes | Undisclosed processing | Name provider; inventory the WordPress side | Q4 | Low | No |
| IP-3 | Third-party notices and OFL licence record | REC | licence scan | Attribution gaps | Add a notices file and a one-line Instrument Sans record | none | Low | Yes (file, optional page) |
| IP-4 | Earth texture licence, brand icon source | REC (technical, not an owner question) | `public/earth/SOURCES.md`, `icon-paths.json` | Low | Verify at source (NASA Visible Earth) when convenient; record the result in the existing `SOURCES.md` | none | Low | Maybe |
| EM-1 | Public Gmail address (harvestable, shared mailbox) | OPT | `data/site.js` | Spam, continuity | Domain email | Q10 | Low | Yes (one data file) |
| SC-1 | No security headers (CSP, `Referrer-Policy`, etc.) in generated `.htaccess` | REC for 3B | `dist/.htaccess` has only index flags | Defence in depth | Review at hosting; not a pen test | none | Low | Yes (hosting config) |
| WA-1 | WhatsApp number unverified as Business | OPT/BC | `data/contact.js` | Wrong channel | Confirm | Q10 | Trivial | No |

Nothing in this stage requires changing the existing animations, designs or SEO publication policy.

## 14. Skills and research applied

Applied in this stage: **ripgrep and targeted source reads** (graphify was not queried: the project's overrides call for targeted reads for this kind of scan), **Playwright** (runtime storage and request check, local preview only), **WebSearch and WebFetch** for the legal sources, and the **project memory index** for earlier decisions (client logos temporary, reviews real but dated, drafts `noindex`, WhatsApp number choice, WordPress placeholder).

Not loaded as skills: accessibility-engineering, frontend-ui-engineering, code-review, ponytail (the session hook kept ponytail's lean-output mode on). No installed skill covers privacy, data governance or legal compliance; the closest available, `security-and-hardening`, was not needed because no input-handling code exists. Accessibility and frontend UI skills become relevant in Stage 2E.2 when legal pages are built.

## 15. Stage 2E.2 acceptance criteria (proposed)

1. Owner answers to the mandatory questions in section 12 are received and recorded.
2. Existing `SOURCES.md` and `CREDITS.md` records are left as written (owner decision, section 0); no media is removed, replaced, filtered or access-controlled.
3. Privacy notice and (if approved) website terms drafted from verified facts only, marked as awaiting lawyer review, then reviewed by a qualified lawyer before publication. No claim of compliance on the pages.
4. Footer links added through `footerLegal`; pages are real routes, prerendered, `noindex` or indexable per an explicit owner decision, with a sitemap decision; one H1, accessible, responsive; existing designs and animations unchanged.
5. Reviews: rating figure refreshed or removed.
6. No analytics, cookie banner, consent platform, form or dependency added unless separately approved.
7. Storage inventory re-run after changes: still no cookies; the privacy notice matches the inventory.
8. `npm run build:static` passes; 17 routes plus new legal routes verified; publication policy unchanged unless the owner approves it.
9. Findings LG-1 to WA-1 each marked resolved, accepted or deferred with the owner's decision (IP-1 is withdrawn).

## 16. Limitations

- Local preview only for runtime checks; no production host exists yet, so response headers, server logs and any host-injected scripts are unverified.
- Legal research relies on secondary summaries where official pages blocked automated reading (section 7); dates and clause numbers need confirmation in the official text.
- Images and videos were not inspected for identifiable people; the repo's records were used.
- No exhaustive re-read of every article and content file for claims; targeted scans only.
- The live WordPress site was not touched and not inspected beyond Stage 2C's recorded findings.
- No lawyer has reviewed anything here.
