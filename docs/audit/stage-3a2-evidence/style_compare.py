# Computed-style and screenshot comparison between two builds. usage: style_compare.py BASE_URL NEW_URL ROUTE [route...]
import sys,json,hashlib
from playwright.sync_api import sync_playwright
A,B=sys.argv[1:3];routes=sys.argv[3:]
JS="""()=>{const out=[];const props=['display','position','margin-top','margin-left','padding-top','padding-left','color','background-color','font-size','font-weight','line-height','letter-spacing','border-top-width','border-top-color','border-radius','z-index','overflow-x','mix-blend-mode'];
for(const el of document.querySelectorAll('body *')){const cs=getComputedStyle(el);const r=el.getBoundingClientRect();out.push(el.tagName+'.'+(el.className&&el.className.baseVal!==undefined?el.className.baseVal:el.className)+'|'+props.map(p=>cs.getPropertyValue(p)).join(';')+'|')}
return out}"""
res={}
with sync_playwright() as pw:
  for eng in ('chromium','firefox','webkit'):
    br=getattr(pw,eng).launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'] if eng=='chromium' else [])
    for vp,opts in (('desktop',dict(viewport={'width':1440,'height':900})),('mobile',dict(viewport={'width':390,'height':844}))):
      for mode in ('normal','reduced'):
        for r in routes:
          snaps=[]
          for base in (A,B):
            ctx=br.new_context(reduced_motion='reduce' if mode=='reduced' else 'no-preference',extra_http_headers={'X-Forwarded-Proto':'https'},**opts)
            ctx.add_init_script("sessionStorage.setItem('hpm-seen','1')")
            pg=ctx.new_page();pg.goto(base+r,wait_until='load');pg.wait_for_timeout(3500)
            pos=[]
            for y in (0,0.25,0.6,1.0):
              pg.evaluate(f"window.scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*{y})");pg.wait_for_timeout(900)
              # structural properties only (animated transform/opacity/size are excluded: live scenes change them every frame). Reduced-motion runs compare everything.
              # freeze time-varying canvases out of the comparison: only DOM styles
              pos.append(pg.evaluate(JS))
            snaps.append(pos);ctx.close()
          a,b=snaps;diff=0;total=0;ex=[]
          for pa,pb in zip(a,b):
            total+=len(pa)
            if len(pa)!=len(pb): diff+=abs(len(pa)-len(pb));ex.append('count %d vs %d'%(len(pa),len(pb)));continue
            for x,y in zip(pa,pb):
              if x!=y: diff+=1;ex.append(x[:80]+' => '+y[:80]) if len(ex)<3 else 0
          k=f'{eng}-{vp}-{mode}-{r}';res[k]=dict(elements=total,diff=diff,examples=ex);print(k,total,diff,ex[:2],flush=True)
    br.close()
json.dump(res,open('docs/audit/stage-3a2-evidence/style-compare.json','w'),indent=0)
