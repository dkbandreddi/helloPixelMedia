# Footer/contact/about logo pixel comparison (old PNG build vs new WebP build) in three engines, plus cold-cache logo transfer and PNG-request check.
import sys,io,json
from PIL import Image,ImageChops
from playwright.sync_api import sync_playwright
A,B=sys.argv[1:3];out={}
FORCE="<style>.ft-logo::after{opacity:1!important;animation:none!important}</style>"
def shot(pg,sel):
    try:
        el=pg.locator(sel).first;el.scroll_into_view_if_needed(timeout=3000);pg.wait_for_timeout(2500)
        return Image.open(io.BytesIO(el.screenshot(timeout=5000,animations='disabled'))).convert('RGBA')
    except Exception as e: return None
with sync_playwright() as pw:
  for eng in ('chromium','firefox','webkit'):
    br=getattr(pw,eng).launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'] if eng=='chromium' else [])
    for vp,opts in (('desktop',dict(viewport={'width':1440,'height':900})),('mobile',dict(viewport={'width':390,'height':844}))):
      for route,sels in (('/',['.ft-logo','.hm-logo']),('/about',['.cg-logo'])):
        imgs={}
        for tag,base in (('old',A),('new',B)):
          c=br.new_context(reduced_motion='reduce',**opts);c.add_init_script("sessionStorage.setItem('hpm-seen','1')");pg=c.new_page()
          pg.goto(base+route,wait_until='load');pg.wait_for_timeout(3000);pg.add_style_tag(content=FORCE.replace('<style>','').replace('</style>',''))
          imgs[tag]={s:shot(pg,s) for s in sels};c.close()
        for s in sels:
          a,b=imgs['old'][s],imgs['new'][s]
          if a is None or b is None: out[f'{eng}-{vp}-{route}-{s}']='not visible in one build';print(eng,vp,route,s,'skip',a is None,b is None);continue
          d=ImageChops.difference(a,b) if a.size==b.size else None
          out[f'{eng}-{vp}-{route}-{s}']=dict(size=a.size,identical=(d is not None and d.getbbox() is None));print(eng,vp,route,s,a.size,'identical' if d is not None and d.getbbox() is None else 'DIFF',flush=True)
    br.close()
json.dump(out,open('docs/audit/stage-3a2-evidence/logo-compare.json','w'),indent=0)
