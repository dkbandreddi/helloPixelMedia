#!/usr/bin/env python3
"""Downloads the TEMPORARY stock clips used by video-assets.json from Mixkit (public 720p download URLs, licence: Mixkit Stock Video Free License) into assets/video-src/raw/.
Polite: honest User-Agent, 3 s between requests, existing files skipped, and it STOPS on any 429/403 instead of retrying. Files are not committed (assets/ is a working folder)."""
import json, os, re, subprocess, sys, time
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
files = sorted({c['file'] for c in json.load(open(os.path.join(ROOT, 'src/data/video-assets.json')))['clips']})
for f in files:
    m = re.search(r'mixkit-(\d+)\.mp4$', f)
    out = os.path.join(ROOT, f)
    if not m or os.path.exists(out): continue
    os.makedirs(os.path.dirname(out), exist_ok=True); i = m.group(1)
    code = subprocess.run(['curl', '-sS', '-m', '180', '-A', 'hpm-prototype/1.0', '-o', out, '-w', '%{http_code}', f'https://assets.mixkit.co/videos/{i}/{i}-720.mp4'], capture_output=True, text=True).stdout.strip()
    print(code, f, flush=True)
    if code != '200': os.path.exists(out) and os.remove(out); sys.exit('stopped: server refused (' + code + '); do not retry in a loop')
    time.sleep(3)
