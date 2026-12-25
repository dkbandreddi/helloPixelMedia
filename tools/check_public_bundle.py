#!/usr/bin/env python3
"""Fails if a built site carries internal governance data, draft wording or withdrawn media. Usage: python3 tools/check_public_bundle.py [dist dist-staging]"""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

def strings(v):
    if isinstance(v, str): yield v
    elif isinstance(v, dict):
        for x in v.values(): yield from strings(x)
    elif isinstance(v, list):
        for x in v: yield from strings(x)

# the first 60 characters of every registered claim note, cut before any quote or escape so minification cannot hide it
claims = {m.group(0) for s in strings(json.loads((ROOT / 'docs/governance/claims-register.json').read_text())) if (m := re.match(r'[A-Za-z0-9 ,.:;()/-]{25,60}', s))}
held = {c['hold'] for c in json.loads((ROOT / 'src/data/video-assets.json').read_text())['clips'] if c.get('hold')}
PATTERN = re.compile(r'UNCONFIRMED|permission (not|to be) confirmed|to be confirmed|consent (not|pending)|not cleared|publication permission|claimsToConfirm|claims:\{|unverified:\[|reference footage|'
                     r'TEMPORARY PLACEHOLDER|temporary stock|proposed services|proposed formats|proposed advertising|Draft preview, not|/Users/|video references|resources/|assets/blog-photos|IMG_\d{4}|OSJ blog|bitblaze', re.I)
ALLOW = re.compile(r'Draft preview, not')   # the template string for an unpublished article stays in the script; no published page renders it
WITHDRAWN = ['images/services/meta-ads.webp', 'images/services/google-ads.webp']

assert claims, 'no claim strings loaded'
bad = []
for name in sys.argv[1:] or ['dist']:
    d = ROOT / name
    for f in d.rglob('*'):
        rel = f'{name}/{f.relative_to(d)}'
        if not f.is_file(): continue
        if f.suffix.lower() in ('.md', '.map', '.py', '.env', '.yml') or f.name == '.DS_Store': bad.append((rel, 'file type'))
        if f.suffix in ('.js', '.css', '.html', '.json', '.txt', '.xml', '.svg') or f.name == '.htaccess':
            t = f.read_text(errors='ignore')
            bad += [(rel, f'claim note: {c}') for c in claims if c in t] + [(rel, f'hold reason: {h}') for h in held if h in t]
            bad += [(rel, f'text: {m.group(0)}') for m in PATTERN.finditer(t) if not (f.suffix == '.js' and ALLOW.match(m.group(0)))]
    bad += [(f'{name}/{w}', 'withdrawn file present') for w in WITHDRAWN if (d / w).exists()]
print(f'{len(claims)} claim strings checked;', f'{len(bad)} problems')
for x in sorted(set(bad))[:40]: print(' ', *x)
sys.exit(1 if bad else 0)
