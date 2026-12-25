#!/usr/bin/env python3
"""Video atlas builder. Single source of truth: src/data/video-assets.json (see tools/video-atlas/README.md).
For every clip it makes a seamless loop (tail crossfaded into the head), rotates it by the clip's temporal offset so neighbours are not in sync, crops it to its
atlas region (crop position = where the crop window sits), and composites all regions of an atlas into ONE muted video. It then writes the manifest the Three.js
scene reads (src/data/video-atlas.manifest.json). Replacing temporary footage = edit the clip's `file` (and placeholder flag) in the config and re-run.
Usage: python3 tools/video-atlas/build_video_atlas.py [--atlas a] [--dry]"""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CFG = json.load(open(os.path.join(ROOT, 'src/data/video-assets.json')))
FPS_X = 0.5   # crossfade length (s) used to make the loop seamless
GUT = 8       # px gutter between regions (stops mip/bilinear bleed)
for _c in CFG['clips']:
    _a = next(a for a in CFG['atlases'] if a['id'] == _c['atlas']); _c['region'] = _a['regions'][_c['shape']]; _c['aspect'] = round(_c['region'][0] / _c['region'][1], 4)
only = sys.argv[sys.argv.index('--atlas') + 1] if '--atlas' in sys.argv else None
dry = '--dry' in sys.argv

def pack(atlas, clips):  # shelf packing, tallest first
    W, H = atlas['width'], atlas['height']; x = y = rowh = 0; out = {}
    for c in sorted(clips, key=lambda c: (-c['region'][1], -c['region'][0], c['id'])):
        w, h = c['region']
        if x + w > W: x, y, rowh = 0, y + rowh + GUT, 0
        if y + h > H: sys.exit(f"atlas {atlas['id']} is full: cannot place {c['id']} ({w}x{h}); enlarge the atlas or shrink regions")
        out[c['id']] = [x, y, w, h]; x += w + GUT; rowh = max(rowh, h)
    return out, y + rowh

manifest = {'_generated': 'by tools/video-atlas/build_video_atlas.py; do not edit', 'atlases': [], 'clips': []}
for ai, atlas in enumerate(CFG['atlases']):
    clips = [c for c in CFG['clips'] if c['atlas'] == atlas['id'] and not c.get('hold') and (os.path.exists(os.path.join(ROOT, c['file'])) or print('  MISSING source, clip skipped:', c['id'], c['file']))]
    rects, used_h = pack(atlas, clips); D, fps = atlas['duration'], atlas['fps']
    print(f"atlas {atlas['id']}: {len(clips)} clips, {atlas['width']}x{atlas['height']}, content height {used_h}px ({used_h / atlas['height']:.0%})")
    manifest['atlases'].append({'id': atlas['id'], 'file': f"/videos/atlas/{atlas['id']}.mp4", 'width': atlas['width'], 'height': atlas['height'], 'fps': fps, 'duration': D})
    for c in clips:
        manifest['clips'].append({k: c[k] for k in ('id', 'category', 'screens', 'placeholder', 'crop', 'offset', 'loopDuration', 'aspect', 'keep') if k in c} | {'atlas': ai, 'rect': rects[c['id']]})  # rights notes stay in video-assets.json: this file ships in the public bundle
    if dry or (only and only != atlas['id']): continue
    args = ['ffmpeg', '-y', '-v', 'error', '-stats']; fl = [f"color=c=0x0a0618:s={atlas['width']}x{atlas['height']}:r={fps}:d={D}[bg]"]; last = 'bg'
    for i, c in enumerate(clips):
        L, X, off = c['loopDuration'], FPS_X, c['offset'] % c['loopDuration']; w, h = c['region']; cx, cy = c['crop']
        args += ['-ss', str(c['start']), '-t', str(L + X), '-i', os.path.join(ROOT, c['file'])]
        g = f"[{i}:v]scale={w}:{h}:force_original_aspect_ratio=increase,crop={w}:{h}:(iw-{w})*{cx}:(ih-{h})*{cy},fps={fps},setsar=1,format=yuv420p"
        if c.get('gain', 1) != 1 or c.get('saturation', 1) != 1: g += f",eq=brightness={c.get('gain', 1) - 1:.3f}:saturation={c.get('saturation', 1)}"
        fl.append(g + f",split=3[h{i}][t{i}][m{i}]")
        fl.append(f"[h{i}]trim=0:{X},setpts=PTS-STARTPTS[hh{i}];[t{i}]trim={L}:{L + X},setpts=PTS-STARTPTS[tt{i}];[m{i}]trim={X}:{L},setpts=PTS-STARTPTS[mm{i}]")
        fl.append(f"[tt{i}][hh{i}]blend=all_expr='A*(1-T/{X})+B*(T/{X})'[bl{i}];[bl{i}][mm{i}]concat=n=2:v=1:a=0[lp{i}]")
        cur = f"lp{i}"
        if off > 0: fl.append(f"[{cur}]split[o{i}a][o{i}b];[o{i}a]trim={off}:{L},setpts=PTS-STARTPTS[o{i}c];[o{i}b]trim=0:{off},setpts=PTS-STARTPTS[o{i}d];[o{i}c][o{i}d]concat=n=2:v=1:a=0[rot{i}]"); cur = f"rot{i}"
        if L < D - 1e-6: n = round(D / L); fl.append(f"[{cur}]loop=loop={n - 1}:size={int(L * fps)}:start=0,trim=0:{D},setpts=PTS-STARTPTS[rep{i}]"); cur = f"rep{i}"
        x, y = rects[c['id']][:2]; fl.append(f"[{last}][{cur}]overlay={x}:{y}:eof_action=pass[b{i}]"); last = f"b{i}"
    out = os.path.join(ROOT, 'public/videos/atlas'); os.makedirs(out, exist_ok=True)
    args += ['-filter_complex', ';'.join(fl), '-map', f'[{last}]', '-an', '-r', str(fps), '-frames:v', str(int(D * fps)), '-c:v', 'libx264', '-preset', 'slow', '-crf', str(atlas.get('crf', 30)), '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-g', str(fps * 2), '-movflags', '+faststart', os.path.join(out, atlas['id'] + '.mp4')]
    subprocess.run(args, check=True); print('wrote', atlas['id'], os.path.getsize(os.path.join(out, atlas['id'] + '.mp4')) // 1024, 'KB')
json.dump(manifest, open(os.path.join(ROOT, 'src/data/video-atlas.manifest.json'), 'w'), indent=1)
print('manifest:', len(manifest['clips']), 'clips,', len(manifest['atlases']), 'atlas(es)')
