import sys,os,glob,json
from PIL import Image,ImageChops
def diff(a,b,dest=None):
    A,B=Image.open(a).convert('RGB'),Image.open(b).convert('RGB')
    if A.size!=B.size: return dict(size=(A.size,B.size))
    d=ImageChops.difference(A,B).convert('L').point(lambda v:255 if v>24 else 0)
    n=sum(1 for v in d.getdata() if v); bb=d.getbbox()
    if dest and n: d.save(dest)
    return dict(pct=round(100*n/(A.size[0]*A.size[1]),3),bbox=bb)
out={}
for f in sorted(glob.glob('vr-baseA/*.png')):
    k=os.path.basename(f)
    out[k]=dict(noise=diff(f,'vr-baseB/'+k),after=diff(f,'vr-after/'+k,'vr-after/diff-'+k))
    print(k,out[k])
json.dump(out,open('vr-summary.json','w'),indent=1)
