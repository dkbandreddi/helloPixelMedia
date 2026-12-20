# axe-core (affected areas) and keyboard focus-order parity, old vs new build, three engines. usage: a11y_keyboard.py NEW OLD AXEJS
import sys,json
from playwright.sync_api import sync_playwright
NEW,OLD,AXE=sys.argv[1:4];axe=open(AXE).read();out={}
TABS="""()=>{const o=[];return o}"""
with sync_playwright() as pw:
  for eng in ('chromium','firefox','webkit'):
    br=getattr(pw,eng).launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'] if eng=='chromium' else [])
    for vp,opts in (('desktop',dict(viewport={'width':1440,'height':900})),('mobile',dict(viewport={'width':390,'height':844}))):
      for r in ('/','/services/social-media-marketing','/about'):
        stops={}
        for tag,base in (('new',NEW),('old',OLD)):
          c=br.new_context(**opts);c.add_init_script("sessionStorage.setItem('hpm-seen','1')");pg=c.new_page();pg.goto(base+r,wait_until='load');pg.wait_for_timeout(3000)
          if tag=='new':
            if r=='/':
              pg.evaluate("document.querySelector('#reviews')?.scrollIntoView()");pg.wait_for_timeout(800)
            pg.add_script_tag(content=axe);v=pg.evaluate("axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}).then(r=>r.violations.map(v=>v.id+':'+v.nodes.length))")
            out[f'{eng}-{vp}-{r}-axe']=v
          seq=[]
          for i in range(18):
            pg.keyboard.press('Tab');pg.wait_for_timeout(60)
            seq.append(pg.evaluate("(()=>{const e=document.activeElement;return e?e.tagName+'.'+(typeof e.className==='string'?e.className.split(' ')[0]:'')+'|'+(e.getAttribute('aria-label')||e.textContent||'').trim().slice(0,24):''})()"))
          stops[tag]=seq;c.close()
        out[f'{eng}-{vp}-{r}-tab-order-identical']=stops['new']==stops['old']
        print(eng,vp,r,'axe',out[f'{eng}-{vp}-{r}-axe'],'tab-order-identical',stops['new']==stops['old'],flush=True)
    br.close()
json.dump(out,open('docs/audit/stage-3a2-evidence/a11y-keyboard.json','w'),indent=0)
