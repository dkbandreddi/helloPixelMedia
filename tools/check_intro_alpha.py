#!/usr/bin/env python3
"""WebKit composites HEVC alpha as premultiplied, so no colour channel may exceed alpha. Needs ffmpeg.
A straight-alpha encode turns the camera light into a solid blob on iPad/iPhone/Safari.
Also: the index (moov) must precede the data (mdat), or an iPhone has to fetch the end of the file before it can start."""
import subprocess, sys

for path in sys.argv[1:] or ['public/brand/hpm-intro.mov', 'public/brand/hpm-animated-logo.mov']:
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-vf', r'select=not(mod(n\,24))', '-fps_mode', 'vfr',
                          '-frames:v', '8', '-f', 'rawvideo', '-pix_fmt', 'bgra', '-'], capture_output=True, check=True).stdout
    soft = over = 0
    for b, g, r, a in zip(raw[0::4], raw[1::4], raw[2::4], raw[3::4]):
        if 8 < a < 247:
            soft += 1
            over += max(b, g, r) > a + 16
    assert soft, f'{path}: no semi-transparent pixels, alpha lost?'
    print(f'{path}: {over / soft:.1%} of soft pixels brighter than their alpha')
    assert over / soft < 0.05, f'{path}: not premultiplied'
    data = open(path, 'rb').read()
    assert data.find(b'moov') < data.find(b'mdat'), f'{path}: not fast-start (moov after mdat)'
