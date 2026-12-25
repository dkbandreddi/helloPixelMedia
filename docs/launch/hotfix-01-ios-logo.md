# Production hotfix 01: iOS logo playback (2026-12-25)

**Not deployed, committed or pushed.** The live site ran `hpm-production-christmas-20261225.zip` when checked (same script bundle).

## Root causes
| Symptom | Cause | Evidence |
|---|---|---|
| Intro does not play, site opens directly | iOS refuses `play()` (Low Power Mode). The intro gave up at once and hid the logo | Code path, reproduced with a stubbed refusal. Low Power Mode behaviour: secondary sources, not verified on a device |
| Play button over the header logo | Header `<video autoplay>` stayed visible when playback was refused; WebKit then draws its own button | Video fully visible with `autoplay` on the live build. The button itself cannot be reproduced without a device |
| Intro missing on later loads | `hpm-seen` was written **before** playback, so a refusal, error or refresh mid-load counted as seen | Reproduced |
| Slower start on Apple devices (contributing) | `hpm-intro.mov` had its index at the end of the file, against a 6 s start limit | File inspection |
| Intro cut off in a tab opened in the background (found in testing) | The 15 s safety timer in `index.html` removed the overlay mid-playback | Reproduced |

Ruled out: hosting (byte ranges answer 206), codec and alpha (Apple's decoder reads both), adaptive skip (Safari reports no connection type).
Also normal, not a bug: iOS **Reduce Motion** shows no intro, and it plays once per tab session.

## Behaviour now
| Case | Visitor sees | Session record |
|---|---|---|
| Plays | Original animation, docks into header | `played` |
| Skip button, Reduce Motion, data saver | As before | `skipped` |
| Autoplay refused | Official still logo docks into header; header stays still, video removed | `blocked` (not retried this session) |
| Error, unsupported, nothing after 6 s (9 s if it has started arriving) | Official still logo | nothing: next full load tries again |
| Background tab | Waits, plays when first seen | |

The header video is visible only while actually playing; it has no `autoplay` attribute or controls.

## Animated-image fallback: evaluated, not adopted
| Option (96 frames, 4 s) | Size |
|---|---|
| Current video (mov / webm) | 410 / 286 KB |
| WebP 960 px, 24 fps | 3.5 MB |
| WebP 640 px, 24 fps, smallest | 1.5 MB |
| WebP 640 / 480 px, **12 fps** | 788 / 531 KB |
| APNG 640 px | 7.4 MB |
| Header loop as WebP | 3.0 MB |

Keeping the approved frame rate costs about 4 times the video, paid by phones that are saving battery. Visual fidelity and device playback were not compared, since size ruled it out. Can be added if motion in Low Power Mode matters more.

## Changed files
`index.html`, `src/lib/preloader.js`, `src/lib/logoSrc.js`, `src/components/HeaderLogo.jsx`, `src/styles/nav.css`, `tools/check_intro_alpha.py` (also checks fast start), `public/brand/hpm-intro.mov` (index moved to the front, **not re-encoded**: same 409,310 bytes, 96 identical frames with alpha in Apple's decoder; URL now `?v=3`). Main script +1.7 KB, CSS +0.3 KB.

## Packages
| File | Bytes | Files | SHA-256 |
|---|---|---|---|
| `release/hpm-production-hotfix01-20261225.zip` | 10,473,006 | 244 | `a680324b76447b6ccf53e0cc6aadfaeb16efb8174555c48c675fdbb8c3c05f22` |
| `release/hpm-staging-hotfix01-20261225.zip` | 10,472,217 | 243 | `e378776bf6e9f8c181d8ee0c46905073257cf9782e27d6266a5a3af9d43ab229` |

Production is indexable; staging has noindex and no sitemap. URLs, sitemap, canonicals and robots unchanged.

## Tests (emulation only, no physical device)
Playwright: WebKit as iPhone 13, iPad, desktop Safari and a Chrome-on-iOS user agent; Chrome desktop and Pixel 7; Firefox. First visit, repeat, refresh, direct entry, navigation, refused playback, missing and unsupported source, slow clip, interrupted play, background and foreground, back-forward restore event, skip, reduced motion, data saver: all pass. No sample showed a logo video visible while not playing. Header logo position unchanged.
Lab timing, throttled phone: first-visit overlay clears at 9.2 s before and after; main content 3.5 s both. Refused playback clears 0.4 s later than before (1.4 s against 1.0 s: the still logo now docks).

**To check on a real iPhone:** normal mode plays the intro; Low Power Mode shows the still logo with no play button anywhere; header logo after switching apps and after Back; the camera light on iPad.

## Upload (only when authorised)
1. Keep `hpm-production-christmas-20261225.zip`: it is the rollback (extract it over the site again).
2. Extract the production hotfix ZIP into `public_html`, overwriting everything, **including `.htaccess`** (it allows the changed inline script). Leftover old files in `assets/` are harmless.
3. Purge the Hostinger cache if a CDN is on. Delete the ZIP from the server.
4. Staging: extract the staging ZIP into `public_html/staging`.
