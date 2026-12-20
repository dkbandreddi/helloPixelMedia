# Lightweight smoke: every production route (+404) in three engines x desktop/mobile: HTTP status, console errors/warnings, failed requests, horizontal overflow, legacy/fps resources, meta parity with the baseline build.
import sys,json,re
from playwright.sync_api import sync_playwright
NEW=sys.argv[1];OLD=sys.argv[2]
ROUTES=['/','/services','/services/seo','/services/social-media-marketing','/services/web-development','/services/google-ads','/services/meta-ads','/services/google-business-profile-management','/services/mobile-app-development','/services/video-production','/services/tv-commercials-digital-ads','/about','/blog','/blog/osj-aesthetic-solutions-social-media-marketing','/blog/steel-group-corporate-video-storytelling','/blog/future-kart-solutions-ecommerce-brand-storytelling','/blog/why-social-media-marketing-is-important-2027','/nope']
META="""()=>({title:document.title,desc:document.querySelector('meta[name=description]')?.content,canon:document.querySelector('link[rel=canonical]')?.href,robots:document.querySelector('meta[name=robots]')?.content||null,og:document.querySelector('meta[property="og:image"]')?.content,ld:[...document.querySelectorAll('script[type="application/ld+json"]')].map(s=>s.textContent).join('|').length,ldhash:[...document.querySelectorAll('script[type="application/ld+json"]')].map(s=>s.textContent).join('|')})"""
res={'rows':[],'meta_mismatch':[]}
with sync_playwright() as pw:
  for eng in ('chromium','firefox','webkit'):
    br=getattr(pw,eng).launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'] if eng=='chromium' else [])
    for vp,opts in (('desktop',dict(viewport={'width':1440,'height':900})),('mobile',dict(viewport={'width':390,'height':844}))):
      for r in ROUTES:
        c=br.new_context(**opts);c.add_init_script("sessionStorage.setItem('hpm-seen','1')");pg=c.new_page();bad=[];msgs=[];reqs=[]
        pg.on('console',lambda m:msgs.append(m.type+':'+m.text[:110]) if m.type=='error' else None);pg.on('pageerror',lambda e:msgs.append('pageerror:'+str(e)[:110]))
        pg.on('requestfailed',lambda q:bad.append('FAILED '+q.url[-70:]));pg.on('response',lambda q:(bad.append(f'{q.status} '+q.url[-70:]) if q.status>=400 and '/nope' not in q.url else None,reqs.append(q.url)))
        resp=pg.goto(NEW+r,wait_until='load');pg.wait_for_timeout(2500)
        for y in range(0,3):pg.evaluate("window.scrollBy(0,innerHeight)");pg.wait_for_timeout(300)
        ov=pg.evaluate("document.documentElement.scrollWidth-innerWidth");meta=pg.evaluate(META)
        row=dict(engine=eng,vp=vp,route=r,status=resp.status,console_errors=msgs[:2],bad_requests=bad[:2],overflow_px=ov,legacy_or_fps=[u[-50:] for u in reqs if 'fpsMeter' in u or 'SocialHero' in u or '/images/social/' in u],png_logo=[u for u in reqs if u.endswith('hpm-logo.png')])
        res['rows'].append(row)
        if eng=='chromium' and vp=='desktop':
          c2=br.new_context(**opts);p2=c2.new_page();p2.goto(OLD+r,wait_until='load');m2=p2.evaluate(META);c2.close()
          if m2!=meta: res['meta_mismatch'].append(dict(route=r,new=meta,old=m2))
        c.close()
      print(eng,vp,'done',flush=True)
    br.close()
rows=res['rows'];bad=[x for x in rows if x['console_errors'] or x['bad_requests'] or x['overflow_px']>0 or x['legacy_or_fps'] or x['png_logo'] or (x['status']!=200 and x['route']!='/nope') or (x['route']=='/nope' and x['status']!=404)]
res['summary']=dict(runs=len(rows),problems=len(bad),meta_mismatches=len(res['meta_mismatch']))
json.dump(res,open('docs/audit/stage-3a2-evidence/smoke-all-routes.json','w'),indent=0)
print(res['summary']);
for b in bad[:12]: print(b)
