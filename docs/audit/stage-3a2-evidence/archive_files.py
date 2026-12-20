#!/usr/bin/env python3
"""Verified archival: copy -> sha256 verify -> readability check -> (optionally) remove the repo copy from the working tree.
usage: archive_files.py LISTFILE   (LISTFILE: JSON [{"src": repo path (or a temp copy, with "orig" = the repo path to record), "dest": archive subfolder, "keep": bool, "rel": optional path under dest}])
Never overwrites: an existing archive file with the same checksum counts as archived, a different checksum aborts. Manifest and SHA256SUMS.txt are merged, not replaced."""
import sys,os,json,hashlib,shutil,subprocess,datetime
ARC=os.path.expanduser('~/Documents/Hello-Pixel-Media-Archive')
def sha(p):
    h=hashlib.sha256()
    with open(p,'rb') as f:
        for c in iter(lambda:f.read(1<<20),b''): h.update(c)
    return h.hexdigest()
def readable(p):
    e=p.rsplit('.',1)[-1].lower()
    if e in('mp4','webm','mov'): return subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p],capture_output=True).returncode==0
    if e in('png','jpg','jpeg','webp'):
        from PIL import Image; Image.open(p).verify(); return True
    open(p,'rb').read(4096); return True
items=json.load(open(sys.argv[1]));os.makedirs(ARC,exist_ok=True)
mp=os.path.join(ARC,'archive-manifest.json');man=json.load(open(mp)) if os.path.exists(mp) else {'created':datetime.date.today().isoformat(),'files':[]}
done={f['original_path'] for f in man['files']};bad=0
for it in items:
    s=it['src']
    if not os.path.isfile(s): print('MISSING',s);bad+=1;continue
    orig=it.get('orig',s);rel=it.get('rel') or orig;d=os.path.join(ARC,it['dest'],rel);ssha=sha(s)
    if os.path.exists(d):
        if sha(d)!=ssha: print('ABORT: differing file exists',d);sys.exit(2)
    else:
        os.makedirs(os.path.dirname(d),exist_ok=True);shutil.copy2(s,d)
    dsha=sha(d);ok=dsha==ssha and readable(d)
    if not ok: print('VERIFY FAILED',s);bad+=1;continue
    if orig not in done: man['files'].append(dict(original_path=orig,archive_path=os.path.relpath(d,ARC),size=os.path.getsize(s),sha256=ssha,verified_sha256=dsha,readable=True,removed_from_repo=False))
    if not it.get('keep'):
        subprocess.run(['git','rm','-q','-f','--',s],check=True) if subprocess.run(['git','ls-files','--error-unmatch',s],capture_output=True).returncode==0 else os.remove(s)
        for f in man['files']:
            if f['original_path']==orig: f['removed_from_repo']=True
    print('OK',s,'->',it['dest'])
man['files'].sort(key=lambda f:f['archive_path']);json.dump(man,open(mp,'w'),indent=1)
open(os.path.join(ARC,'SHA256SUMS.txt'),'w').write(''.join(f"{f['sha256']}  {f['archive_path']}\n" for f in man['files']))
print('files in manifest',len(man['files']),'failures',bad);sys.exit(1 if bad else 0)
