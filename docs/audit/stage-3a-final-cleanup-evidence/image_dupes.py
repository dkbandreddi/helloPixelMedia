# Temporary analysis: exact (sha1) and perceptual (dHash 16x16 + aHash 8x8) image grouping over all tracked images. No project dependency (Pillow only).
import os,subprocess,hashlib,json,collections,sys
from PIL import Image
files=[f for f in subprocess.check_output(['git','ls-files','-z']).decode().split('\0') if f.lower().endswith(('.png','.jpg','.jpeg','.webp')) and os.path.exists(f)]
def hashes(f):
    try:
        im=Image.open(f);im.draft('RGB',(64,64));im=im.convert('L')
        w,h=Image.open(f).size
        d=im.resize((17,16),Image.LANCZOS);px=list(d.getdata());dh=0
        for y in range(16):
            for x in range(16): dh=(dh<<1)|(px[y*17+x]>px[y*17+x+1])
        a=im.resize((8,8),Image.LANCZOS);ap=list(a.getdata());m=sum(ap)/64;ah=0
        for v in ap: ah=(ah<<1)|(v>m)
        return dict(w=w,h=h,dh=dh,ah=ah)
    except Exception as e: return None
rows=[]
for f in files:
    h=hashes(f)
    if h: h.update(path=f,size=os.path.getsize(f),sha=hashlib.sha1(open(f,'rb').read()).hexdigest());rows.append(h)
print('images analysed',len(rows),'of',len(files))
ex=collections.defaultdict(list)
for r in rows: ex[r['sha']].append(r)
exact=[v for v in ex.values() if len(v)>1]
print('EXACT groups',len(exact))
for g in exact: print(' ',[(r['path'],r['size']) for r in g])
ham=lambda a,b:bin(a^b).count('1')
# perceptual: union-find on dhash<=14/256 and ahash<=4/64 and aspect within 8% (or 1/aspect for rotated crops excluded)
n=len(rows);par=list(range(n))
def f(i):
    while par[i]!=i: par[i]=par[par[i]];i=par[i]
    return i
for i in range(n):
    for j in range(i+1,n):
        a,b=rows[i],rows[j]
        if a['sha']==b['sha']: continue
        ra,rb=a['w']/a['h'],b['w']/b['h']
        if abs(ra-rb)/ra>0.08: continue
        if ham(a['dh'],b['dh'])<=14 and ham(a['ah'],b['ah'])<=4: par[f(i)]=f(j)
gr=collections.defaultdict(list)
for i in range(n): gr[f(i)].append(rows[i])
sim=[g for g in gr.values() if len(g)>1]
print('PERCEPTUAL groups',len(sim))
out=[]
for g in sorted(sim,key=lambda g:g[0]['path']):
    out.append([dict(path=r['path'],dims=f"{r['w']}x{r['h']}",bytes=r['size']) for r in g])
    print(' ',' | '.join(f"{r['path']} {r['w']}x{r['h']} {r['size']}" for r in g))
json.dump(dict(exact=[[r['path'] for r in g] for g in exact],perceptual=out,analysed=len(rows)),open('docs/audit/stage-3a-final-cleanup-evidence/image-duplicates.json','w'),indent=0)
