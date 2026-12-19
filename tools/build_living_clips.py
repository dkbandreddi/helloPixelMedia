#!/usr/bin/env python3
"""Living Gallery (Stage 1F.1): builds the short looping motion studies in public/videos/social/ from the licensed temporary stock stills in public/images/social/.
Each clip is 2.5 s at 24 fps (60 frames), muted (no audio track), H.264, and loops seamlessly because pan and crossfade are periodic in 2.5 s.
Not client footage. To use real footage instead, drop clips with the same names (or edit src/data/living-gallery.js) and keep them short and muted."""
import subprocess, math, sys
from PIL import Image
ROOT = 'public/images/social/'; OUT = 'public/videos/social/'; T = 2.5
CLIPS = {  # name: (size, imageA, imageB)
  'behind-the-scenes': ((480, 360), 'studio-camera', 'studio-rig'),
  'hospitality': ((480, 360), 'plate-overhead', 'cup-latte'),
  'architecture': ((480, 360), 'glass-tower', 'facade-warm'),
  'fashion-reel': ((360, 640), 'fabric-editorial', 'fabric-lifestyle'),
}
for name, ((W, H), a, b) in CLIPS.items():
    args = ['ffmpeg', '-y', '-v', 'error']; chains = []
    for i, (img, ph) in enumerate([(a, 0), (b, math.pi * 0.9)]):
        w, h = Image.open(f'{ROOT}{img}.webp').size; s = max(1.3 * W / w, 1.3 * H / h); sw, sh = int(w * s) // 2 * 2, int(h * s) // 2 * 2
        args += ['-loop', '1', '-framerate', '24', '-t', str(T), '-i', f'{ROOT}{img}.webp']
        chains.append(f"[{i}:v]scale={sw}:{sh},crop={W}:{H}:x='(in_w-out_w)/2*(1+sin(2*PI*t/{T}+{ph:.3f}))':y='(in_h-out_h)/2*(1+cos(2*PI*t/{T}+{ph:.3f}))',format=yuv420p[v{i}]")
    chains.append(f"[v0][v1]blend=all_expr='A*(0.5+0.5*cos(2*PI*T/{T}))+B*(0.5-0.5*cos(2*PI*T/{T}))',eq=brightness='0.02*sin(2*PI*t/{T})'[o]")
    args += ['-filter_complex', ';'.join(chains), '-map', '[o]', '-an', '-r', '24', '-frames:v', str(int(T * 24)), '-c:v', 'libx264', '-preset', 'slow', '-crf', '31', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', f'{OUT}{name}.mp4']
    subprocess.run(args, check=True); print('built', name)
