# Media rights inventory (2026-12-24)

Private. "Not recorded" means the project holds no source or licence for the file. That is not the same as "not allowed", and it is not clearance.
"Owner-confirmed" means the owner said so in this project; no written licence or release was supplied.

| Asset (under `public/`) | Source | Ownership | Licence / permission | Attribution | Restrictions / action |
|---|---|---|---|---|---|
| `images/services/meta-ads-*`, `google-ads-*`, `graphic-design.webp`; `images/blog/osj-*` | Drawn in `tools/make_service_art.mjs` (2026-12-24) | Made for Hello Pixel Media | Original artwork | None | Illustrative only; never present as client work |
| Blog cover art, TV "AURA" art, cinema camera, other SVG/CSS art | Drawn in this project | Made for Hello Pixel Media | Original artwork | None | Same |
| `images/services/app-development`, `seo`, `videography`, `web-development`, `social-media-marketing-*`, `google-business-profile-*`, `tv-commercials-*` | Supplied files | Not recorded | **Not recorded. Owner to confirm or replace** | Not known | No third-party company branding or watermark seen; camera maker marks incidental; the GBP art shows five decorative stars |
| `images/web-development/cinematic-landscape.webp` | Not recorded | Not recorded | **Not recorded** | Not known | Confirm or replace |
| `images/blog/smm-lead-*` | Supplied; appears computer-generated | Not recorded | **Not recorded** | Not known | Labelled illustrative |
| `images/blog/steel-*`, `fk-*` | Client file set | Client or third party | **Not recorded** | Not known | See `consent-inventory.md` |
| `images/social-video/`, `images/social-tunnel/`, `videos/atlas/` (supplied clips) | Client footage supplied to the company; one clip forwarded by WhatsApp | Client / videographer, not recorded | **Owner-confirmed 2026-12-24**, no written release | None | Held clips excluded. Shows Caviure signage (a client) and a "Nutella Hazelnut Crunch" caption (third-party trademark as a flavour name) |
| Clips `mx42664`, `mx4800` | Mixkit | Mixkit / creator | Mixkit Stock Video Free License | Not required | No redistribution as stock |
| `images/cinema/*` | Unsplash, listed in `images/cinema/CREDITS.md` | Photographers named there | Unsplash License | Not required (credited in repo) | No model or property releases; do not imply endorsement |
| `clients/*` (logos) | 23 cut from the company profile PDF, 2 supplied, CEAT from Wikimedia Commons | Each brand | Display permission **not recorded** | None | Trademarks; obtain official files; confirm "Payafta" |
| `images/about/founder`, `co-founder` | Supplied 2026-12-16 | Not recorded (photographer) | Owner-confirmed use | None | |
| `brand/*` | Company logo files | Hello Pixel Media | Company's own | None | |
| `earth/*` | `three-globe` package examples; believed NASA | Believed NASA | Package is MIT; **image origin unverified** | NASA credit if confirmed | Re-download from NASA or confirm (`earth/SOURCES.md`) |
| `fonts/*` | Cinzel, Instrument Sans | Font authors | SIL Open Font License | Keep licence record | |
| `images/og/*` | Generated from the card art and article images above | As their source | As their source | | Regenerate after any source change |

Platform names and marks (Meta, Instagram, Google, Facebook, LinkedIn, WhatsApp) appear to identify the services and links. No partnership is stated.

## Withdrawn from the public build
Copies in `~/Documents/Hello-Pixel-Media-Archive/11-withdrawn-media-2026-12-24/` (outside the website): the BitBlazeTec poster used as the Meta Advertising card, the previous Google Ads art (image-generator "ai" badge), the previous Graphic Design art (another design's "Now active online" advert with Adobe icons), the OSJ photographs and crops, and the footage derivatives that included held clips. `src/data/video-assets.json` keeps every clip entry.

The blog originals in `assets/blog-photos/osj-*.png` are now the illustrations, so the build tool cannot bring the old photographs back. Older versions remain in Git history.
