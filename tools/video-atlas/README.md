# Video atlas pipeline (Immersive Motion Gallery)

The hero's screens play ONE shared composited video (an "atlas"); each screen samples its own rectangle of it. Replacing the temporary footage is an asset update:
**edit `src/data/video-assets.json`, run the builder, done.** The Three.js scene, screen positions, camera, scroll choreography and the Instagram convergence are not touched.

## Files
| file | role |
|---|---|
| `src/data/video-assets.json` | SINGLE SOURCE OF TRUTH (hand-edited): atlases + one entry per clip |
| `tools/video-atlas/sources.json` | where each temporary clip came from (title, page, licence) |
| `tools/video-atlas/fetch_sources.py` | re-downloads the temporary Mixkit clips into `assets/video-src/raw/` (polite, stops on 429/403) |
| `tools/video-atlas/CREDITS.md` | sources, licences, 'temporary, not client work' notice |
| `tools/video-atlas/build_video_atlas.py` | loops, offsets, crops, packs and encodes the atlas; writes the manifest |
| `public/videos/atlas/<atlas>.mp4` | OUTPUT: the shipped, muted atlas video(s) |
| `src/data/video-atlas.manifest.json` | OUTPUT: regions per clip, read by the scene (do not edit) |

## Clip fields (`clips[]`)
`id`, `file` (mezzanine, any ffmpeg-readable video), `category`, `shape` (`L` landscape / `P` portrait; sizes come from the atlas's `regions`, `aspect` is derived), `crop` [x,y] 0..1 (where the cover-crop window sits when the
source aspect differs), `start` (seconds into `file` where the loop begins), `loopDuration` (s, must equal the atlas duration or divide it), `offset` (s, rotates the loop so neighbours are not in sync),
`atlas` (atlas id), `screens` (which screen groups may show it: `wall-left`, `wall-right`, `ceiling`, `panel-0` Photography, `panel-1` Reels, `panel-2` Design, `panel-3` Social, `panel-4` Brand, `panel-5` Strategy),
`placeholder` (true = temporary footage), `source`, `license`; optional `gain`, `saturation`.

## Replace temporary footage with genuine clips
1. Put the clip (no audio needed, any length >= loopDuration + 0.5 s) in `assets/video-src/`.
2. In `video-assets.json` change that clip's `file`, set `placeholder:false`, update `source`/`license`, adjust `start`/`crop`.
3. `python3 tools/video-atlas/build_video_atlas.py` (add `--atlas a` for one atlas, `--dry` to only repack and rewrite the manifest).
4. Reload. Region sizes, atlas size and screen assignments live in the same file.
Requires `ffmpeg` (libx264). Loops are made seamless by crossfading the last 0.5 s into the first.

## Safe by design
The scene imports the generated manifest statically, so it always builds. With an empty manifest, a missing atlas file, a blocked request or no video support, the screens simply keep their photographic poster (the existing photo atlas).
Missing source files make the builder skip that clip with a warning. The atlas has free space (bottom right at 1080p) for more clips: add entries to `clips`, rerun the builder, nothing else changes.
Atlas size/fps/crf live in `atlases[]`; 1080p (1920x1080) is the default, 1440p is a one-line change (`width`, `height`, `regions`).

## Supplied references (2026-12-19)
`python3 tools/video-atlas/ingest_supplied.py` reads `video references/` (never modified), writes `INVENTORY.json/.md`, the stills in `assets/video-src/frames/`, the phone-grid frames in
`public/images/social-video/` and rewrites the clip list; then `python3 tools/video-atlas/build_video_atlas.py` and `python3 tools/build_tunnel_atlas.py assets/video-src/frames`.
Clips flagged `keep` (readable text/branding) are never mirrored or zoomed. All supplied footage is permission-UNCONFIRMED (see INVENTORY.md).

## Archived inputs (Stage 3A.2)

`video references/`, `assets/video-src/raw/` and `assets/video-src/frames/` are no longer in the repository. They are in `~/Documents/Hello-Pixel-Media-Archive/02-video-references/` (checksums in `docs/audit/stage-3a2-evidence/SHA256SUMS.txt`). To rebuild: copy that folder back into the repository root (`cp -Rn`), then run the commands above. Verified on a scratch copy: `ingest_supplied.py` reproduces the 42 stills, the phone stills and `video-assets.json` byte for byte.
