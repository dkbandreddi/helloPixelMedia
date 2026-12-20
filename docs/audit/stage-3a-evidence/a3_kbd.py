import json
from playwright.sync_api import sync_playwright
B='http://localhost:4301'; AX=open('/private/tmp/claude-501/s/683153136661/scratchpad/axe/package/axe.min.js').read(); out={}
with sync_playwright() as pw:
    br=pw.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
    for r in ['/','/services/seo','/services/web-development','/about','/blog']:
        for vp in (1440,390):
            ctx=br.new_context(viewport={'width':vp,'height':900},reduced_motion='reduce',extra_http_headers={'X-Forwarded-Proto':'https'}); pg=ctx.new_page(); pg.goto(B+r,wait_until='load'); pg.wait_for_timeout(2500)
            stops=[];noring=[]
            for i in range(45):
                pg.keyboard.press('Tab'); pg.wait_for_timeout(40)
                d=pg.evaluate("(()=>{const e=document.activeElement;if(!e||e===document.body)return null;const cs=getComputedStyle(e);const r=e.getBoundingClientRect();return {t:e.tagName+(e.id?'#'+e.id:'')+'.'+String(e.className).slice(0,24),txt:(e.getAttribute('aria-label')||e.textContent||'').trim().slice(0,24),ring:(cs.outlineStyle!=='none'&&parseFloat(cs.outlineWidth)>0)||(cs.boxShadow!=='none'),vis:r.width>0&&r.height>0}})()")
                if d: stops.append(d)
                if d and not d['ring']: noring.append(d['t']+'|'+d['txt'])
            first=stops[0]['txt'] if stops else None
            res=pg.evaluate("async()=>{const a=await axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']});return a.violations.map(v=>({id:v.id,impact:v.impact,n:v.nodes.length,ex:v.nodes[0].target.join(' ').slice(0,80)}))}" ) if pg.evaluate("typeof axe")!='undefined' else None
            if res is None:
                pg.add_script_tag(content=AX); res=pg.evaluate("async()=>{const a=await axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']});return a.violations.map(v=>({id:v.id,impact:v.impact,n:v.nodes.length,ex:v.nodes[0].target.join(' ').slice(0,80)}))}")
            out[f'{r}@{vp}']=dict(stops=len(stops),first=first,noring=noring[:6],axe=res); print(r,vp,'stops',len(stops),'first',first,'noring',noring[:4],'axe',[(v['id'],v['impact'],v['n']) for v in res]);ctx.close()
    br.close()
json.dump(out,open('a3-kbd.json','w'),indent=1)
