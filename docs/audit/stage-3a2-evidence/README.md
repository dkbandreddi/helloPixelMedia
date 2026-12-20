# Hello Pixel Media archive

Created 2026-12-20 during Stage 3A.2 (final cleanup). Files moved here left the project repository because no production build or normal development workflow reads them. Every file was copied, checksum-verified (SHA-256), checked for readability (ffprobe or Pillow where applicable) and compared against the committed Git blob before the repository copy was removed. Git history still contains every file, so the repository can also restore them (`git show <commit>:<path>`).

| Folder | Files | Size |
|---|---|---|
| `01-original-video-masters/` | 1 | 27.6 MB |
| `02-video-references/` | 71 | 360.3 MB |
| `03-design-references/` | 4 | 6.9 MB |
| `04-legacy-social-hero/` | 29 | 0.6 MB |
| `05-historical-resources/` | 23 | 19.0 MB |
| `06-historical-screenshots/` | 42 | 42.5 MB |
| `07-retired-development-tools/` | 5 | 0.0 MB |

Files: `archive-manifest.json` (original path, archive path, size, SHA-256, verification flags for every file), `SHA256SUMS.txt` (verify with `cd` to this folder and `shasum -a 256 -c SHA256SUMS.txt`). A copy of both is kept in the repository under `docs/audit/stage-3a2-evidence/`.

## What each folder is

- `01-original-video-masters/`: `resources/hello-pixel-media-animated.webm`, the original animated-logo master (27.6 MB). The header logo files in `public/brand/` and the 480 px master in `assets/brand-src/` were derived from it.
- `02-video-references/`: the 11 supplied clips from `video references/` (originals; permission status of several is unconfirmed, see `tools/video-atlas/INVENTORY.md`), the 18 temporary Mixkit clips (`assets/video-src/raw/`, regenerable with `tools/video-atlas/fetch_sources.py`) and the 42 stills extracted from the supplied clips (`assets/video-src/frames/`, regenerable with `ingest_supplied.py`). Inputs for rebuilding the social hero atlas.
- `03-design-references/`: `reference.png` (the original social hero design brief: laptop, orbiting social tiles, coins; first committed in `5c750fc`, recovered from Git) and three generated concept mock-ups from `resources/`.
- `04-legacy-social-hero/`: the retired CSS3D social hero (`SocialHero.jsx`, `infiniteScroll.js`, `social-tiles.js`, the pre-trim `social-hero.css`) and its 25 tile and mosaic images.
- `05-historical-resources/`: client-supplied source images from `resources/` (blog and service photo originals; the `origin` notes in `src/data/articles/photos.js` name them) and `assets/blog-photos-replaced/`.
- `06-historical-screenshots/`: before/after screenshots from the Phase 1, performance and Contact Hub work (`docs/phase-1-screenshots`, `docs/performance/screenshots`, `docs/contact-hub`). Current audit evidence stays in the repository.
- `07-retired-development-tools/`: generators for the retired hero's artwork and `build_living_clips.py` (its output folder no longer exists).

## Restore

The archive keeps each file's original repository path below its folder. To restore a folder, copy it back over the repository root without overwriting (`cp -n`), for example:

```
cd "<repo>"
cp -Rn ~/Documents/Hello-Pixel-Media-Archive/02-video-references/ .
```

then `shasum -a 256 -c` the restored files against `SHA256SUMS.txt` (paths are relative to the folder that holds the original path). To rebuild the social atlas: restore `02-video-references/video references/`, run `python3 tools/video-atlas/ingest_supplied.py` and then the two build commands in `tools/video-atlas/README.md`. This workflow was tested on a scratch copy: it regenerated all 42 stills byte-identical to the archive, the nine phone stills and `video-assets.json` byte-identical to the repository.

Do not edit files in the archive; add new material in a new dated folder.
