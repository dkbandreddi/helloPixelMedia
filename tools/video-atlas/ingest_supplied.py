#!/usr/bin/env python3
"""Ingest the supplied "video references" into the Social Media hero pipeline. Originals are only READ (never modified or copied over).
Writes: tools/video-atlas/INVENTORY.json + INVENTORY.md (probe + notes), assets/video-src/frames/*.png (stills for the photo atlas), the phone-grid stills
(public/images/social-video/phone-N.webp) and rewrites the clip list of src/data/video-assets.json (supplied clips + two kept stock placeholders for the Intelligence Chamber).
Then run: python3 tools/video-atlas/build_video_atlas.py && python3 tools/build_tunnel_atlas.py assets/video-src/frames   (see README)."""
import json, os, subprocess
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
REF = 'video references'
FR = os.path.join(ROOT, 'assets/video-src/frames'); PH = os.path.join(ROOT, 'public/images/social-video'); os.makedirs(FR, exist_ok=True); os.makedirs(PH, exist_ok=True)
# key: file, what it shows, burned-in text/branding, permission, loop start (s), still times (s), landscape-crop y (None = no landscape crop: text/branding would be cut), stages (panel groups)
V = {
 'cake':      dict(f='Cake.mp4', subject='Chocolate hazelnut cake revealed on a turntable, black studio background', text='Caption "Nutella Hazelnut Crunch" appears in the last second', start=0.0, stills=[0.3, 1.6], ly=None, stages=['panel-0', 'panel-1', 'panel-4'], keep=True),
 'cake2':     dict(f='cake2.mp4', subject='Bakery interior and cake display (Caviure signage visible)', text='Shop logo/signage visible, no overlaid captions', start=0.9, stills=[0.6, 2.0, 3.4], ly=0.6, stages=['panel-0', 'panel-1', 'panel-4']),
 'clothing':  dict(f='clothing .mp4', subject='Embroidered kurta garments held up in a boutique', text='none', start=1.5, stills=[0.4, 2.6], ly=0.35, stages=['panel-0', 'panel-3']),
 'clothing2': dict(f='clothing 2.mp4', subject='Jewellery and embroidered buttons, hands in close-up', text='none', start=1.0, stills=[0.5, 2.4, 4.1], ly=0.5, stages=['panel-0', 'panel-2'], l2=2.2),
 'haircut1':  dict(f='Haircut 1.mp4', subject='Salon haircut and blow-dry (RUA badge overlay)', text='Small RUA logo badge top right', start=0.3, stills=[0.8, 3.0], ly=0.4, stages=['panel-3'], l2=1.7),
 'haircut2':  dict(f='haircut 2.mp4', subject='Hair styling transformation in a salon (RUA badge)', text='Small RUA logo badge', start=1.0, stills=[0.5, 2.2, 3.6], ly=0.45, stages=['panel-3']),
 'haircut4':  dict(f='Haircut4.mp4', subject='Foil colouring to finished curls (RUA badge)', text='Small RUA logo badge', start=1.0, stills=[0.6, 2.6, 3.8], ly=0.4, stages=['panel-3']),
 'necklace':  dict(f='New.mp4', subject='Gold initial necklace advert', text='Readable headline "A gift they\'ll never take off" in the first seconds', start=0.0, stills=[2.2, 3.3], ly=None, stages=['panel-2', 'panel-4'], keep=True, nowall=True),
 'redad':     dict(f='New2.mp4', subject='Red jewellery campaign advert (offer text)', text='Readable offer and price text throughout (client advertisement)', start=0.6, stills=[3.4, 4.4], ly=None, stages=['panel-2', 'panel-4'], keep=True, nowall=True),
 'osj':       dict(f='OSJ.mp4', subject='Behind-the-scenes: makeup session then a facial treatment', text='none visible', start=0.5, stills=[0.5, 3.0], ly=0.55, stages=['panel-1']),
 'bts':       dict(f='WhatsApp Video 2026-12-19 at 2.08.32 PM.mp4', subject='Behind-the-scenes on a set: monitors and crew (low resolution, phone-forwarded)', text='none', start=0.4, stills=[], ly=None, stages=['panel-1'], loop=1.5, lowres=True),
}
LANDSCAPE_SCREENS = ['wall-left', 'wall-right', 'ceiling']
def probe(path):
    j = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', path]))
    v = next(s for s in j['streams'] if s['codec_type'] == 'video'); rot = 0
    for sd in v.get('side_data_list', []): rot = sd.get('rotation', rot)
    w, h = v['width'], v['height']
    if abs(int(rot)) == 90: w, h = h, w
    n, d = v['r_frame_rate'].split('/')
    return dict(width=w, height=h, aspect=f'{w}:{h}', fps=round(int(n) / int(d), 2), duration=round(float(j['format']['duration']), 2), codec=v['codec_name'], audio=any(s['codec_type'] == 'audio' for s in j['streams']), bytes=int(j['format']['size']))
inv = {}
for k, d in V.items():
    p = os.path.join(ROOT, REF, d['f']); inv[k] = dict(file=f'{REF}/{d["f"]}', **probe(p), subject=d['subject'], burned_in_text_or_branding=d['text'], publication_permission='UNCONFIRMED: client/third-party footage, not verified as HPM-produced or cleared for public use')
json.dump(inv, open(os.path.join(ROOT, 'tools/video-atlas/INVENTORY.json'), 'w'), indent=1)
with open(os.path.join(ROOT, 'tools/video-atlas/INVENTORY.md'), 'w') as f:
    f.write('# Supplied video references: inventory\n\nOriginals live in `video references/` (read only, never modified). **Publication permission is UNCONFIRMED for every file**: they look like client/third-party social content (bakery, boutique, salon, jewellery, OSJ), not verified as Hello Pixel Media productions or cleared for public use. Confirm before publishing.\n\n| id | file | size | resolution | fps | duration | subject | text / branding |\n|---|---|---|---|---|---|---|---|\n')
    for k, i in inv.items(): f.write(f"| {k} | {i['file']} | {i['bytes'] / 1e6:.1f} MB | {i['width']}x{i['height']} ({i['aspect']}) | {i['fps']} | {i['duration']} s | {i['subject']} | {i['burned_in_text_or_branding']} |\n")
def ff(*a): subprocess.run(['ffmpeg', '-y', '-v', 'error', *a], check=True)
# stills for the photo atlas: portrait originals (1080 wide) + 3:2 landscape crops of the text-free clips
for old in os.listdir(FR): os.remove(os.path.join(FR, old))
for k, d in V.items():
    src = os.path.join(ROOT, REF, d['f'])
    for n, t in enumerate(d['stills']):
        ff('-ss', str(t), '-i', src, '-frames:v', '1', '-vf', 'scale=1080:-2', os.path.join(FR, f'{k}-{n}-p.png'))
        if d['ly'] is not None: ff('-ss', str(t), '-i', src, '-frames:v', '1', '-vf', f"scale=1620:-2,crop=1620:1080:0:(ih-1080)*{d['ly']}", os.path.join(FR, f'{k}-{n}-l.png'))
# phone grid: nine 4:5 crops (kind of frame the profile grid shows) from distinct clips
GRID = [('clothing2', 2), ('cake', 1), ('clothing', 0), ('redad', 1), ('cake2', 1), ('clothing', 1), ('clothing2', 1), ('cake2', 0), ('necklace', 0)]   # no held clips here either
for i, (k, n) in enumerate(GRID, 1):
    d = V[k]; ff('-ss', str(d['stills'][n]), '-i', os.path.join(ROOT, REF, d['f']), '-frames:v', '1', '-vf', 'scale=720:-2,crop=720:900:0:(ih-900)*0.42', os.path.join(FR, f'..phone-{i}.png'))
    subprocess.run(['cwebp', '-quiet', '-q', '82', os.path.join(FR, f'..phone-{i}.png'), '-o', os.path.join(PH, f'phone-{i}.webp')], check=True); os.remove(os.path.join(FR, f'..phone-{i}.png'))
# clip list
cfg = json.load(open(os.path.join(ROOT, 'src/data/video-assets.json'))); keep = [c for c in cfg['clips'] if c['id'] in ('mx42664', 'mx4800')]
for c in keep: c['screens'] = ['panel-5']
clips = []; off = 0.0
def mk(cid, k, shape, start, screens, crop, loop=3, text=False):
    global off; d = V[k]; off = (off + 0.41) % 3
    c = dict(id=cid, file=f'{REF}/{d["f"]}', category=d['subject'], shape=shape, crop=crop, start=start, loopDuration=loop, offset=round(off, 2), atlas='atlas-a', screens=screens, placeholder=False,
             source=f'Supplied reference "{d["f"]}" (client/third-party content, publication permission unconfirmed)', license='UNCONFIRMED: not cleared for public use')
    if text: c['keep'] = True
    return c
for k, d in V.items():
    kp = bool(d.get('keep')); loop = d.get('loop', 3)
    clips.append(mk(f'{k}-p', k, 'P', d['start'], d['stages'] + ([] if d.get('nowall') else ['wall-left', 'wall-right']), [0.5, 0.5], loop, kp))
    if d['ly'] is not None:
        clips.append(mk(f'{k}-l', k, 'L', d['start'], LANDSCAPE_SCREENS + [s for s in d['stages']], [0.5, d['ly']], loop))
        if d.get('l2'): clips.append(mk(f'{k}-l2', k, 'L', d['l2'], LANDSCAPE_SCREENS, [0.5, min(0.9, d['ly'] + 0.15)], loop))
held = {c['id']: c['hold'] for c in cfg['clips'] if c.get('hold')}
for c in clips:
    if c['id'] in held: c['hold'] = held[c['id']]   # a re-ingest must not release held footage
cfg['clips'] = clips + keep
json.dump(cfg, open(os.path.join(ROOT, 'src/data/video-assets.json'), 'w'), indent=1)
print(len(clips), 'supplied clip entries +', len(keep), 'kept stock; stills:', len(os.listdir(FR)))
