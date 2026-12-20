# Cold/warm page loads of the production build: request list, bytes (raw and gzip-estimated), lab paint metrics. usage: waterfall.py BASE OUT.json [runs]
import sys,json,os,gzip,statistics
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
B,OUT=sys.argv[1],sys.argv[2];RUNS=int(sys.argv[3]) if len(sys.argv)>3 else 3
ROUTES={'home':'/','services':'/services','seo':'/services/seo','social(media-heavy)':'/services/social-media-marketing','about':'/about','blog':'/blog','article':'/blog/steel-group-corporate-video-storytelling'}
INIT="""window.__m={cls:0,lcp:0,fcp:0,lt:[]};new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)__m.cls+=e.value}).observe({type:'layout-shift',buffered:true});new PerformanceObserver(l=>{for(const e of l.getEntries())__m.lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(l=>{for(const e of l.getEntries())if(e.name==='first-contentful-paint')__m.fcp=e.startTime}).observe({type:'paint',buffered:true});new PerformanceObserver(l=>{for(const e of l.getEntries())__m.lt.push([e.startTime,e.duration])}).observe({type:'longtask',buffered:true})"""
def gz(path):
    p='dist'+path
    if os.path.isfile(p) and p.rsplit('.',1)[-1] in('js','css','html','json','svg','xml','txt'): return len(gzip.compress(open(p,'rb').read(),6))
    return None
def one(br,opts,route,ctx=None):
    own=ctx is None
    if own: ctx=br.new_context(extra_http_headers={'X-Forwarded-Proto':'https'},**opts); ctx.add_init_script(INIT)
    pg=ctx.new_page(); pg.goto(B+route,wait_until='load'); pg.wait_for_timeout(7000)
    m=pg.evaluate('window.__m'); 
    res=pg.evaluate("performance.getEntriesByType('resource').map(e=>({u:new URL(e.name).pathname,t:e.initiatorType,tx:e.transferSize,b:e.encodedBodySize,d:Math.round(e.duration),s:Math.round(e.startTime)}))")
    nav=pg.evaluate("(()=>{const n=performance.getEntriesByType('navigation')[0];return {ttfb:Math.round(n.responseStart),dcl:Math.round(n.domContentLoadedEventEnd),load:Math.round(n.loadEventEnd),html:n.encodedBodySize}})()")
    dom=pg.evaluate("document.getElementsByTagName('*').length"); 
    tbt=sum(max(0,d-50) for s,d in m['lt'] if s>=m['fcp'])
    pg.close()
    if own: ctx.close()
    byt={};
    for r in res:
        k=r['u'].rsplit('.',1)[-1] if '.' in r['u'].rsplit('/',1)[-1] else 'other'; byt[k]=byt.get(k,0)+(r['b'] or 0)
    return dict(fcp=round(m['fcp']),lcp=round(m['lcp']),cls=round(m['cls'],4),tbt=round(tbt),longtasks=len(m['lt']),ttfb=nav['ttfb'],load=nav['load'],dom=dom,requests=len(res)+1,encoded_body_bytes=sum((r['b'] or 0) for r in res)+nav['html'],bytes_by_ext=byt,res=res)
import os
if os.environ.get('ROUTES'): ROUTES={k:v for k,v in ROUTES.items() if k in os.environ['ROUTES'].split(',')}
out={}
with sync_playwright() as pw:
    br=pw.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
    for vp,opts in (('desktop',dict(viewport={'width':1440,'height':900})),('mobile',dict(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True))):
        for name,route in ROUTES.items():
            runs=[one(br,opts,route) for _ in range(RUNS)]
            med=lambda k:statistics.median(r[k] for r in runs)
            # warm: second load in same context
            ctx=br.new_context(extra_http_headers={'X-Forwarded-Proto':'https'},**opts);ctx.add_init_script(INIT);one(br,opts,route,ctx);warm=one(br,opts,route,ctx);ctx.close()
            out[f'{vp}:{name}']=dict(route=route,runs=RUNS,median={k:med(k) for k in('fcp','lcp','cls','tbt','longtasks','load','dom','requests','encoded_body_bytes')},spread_lcp=[r['lcp'] for r in runs],bytes_by_ext=runs[0]['bytes_by_ext'],requests_list=[(r['u'],r['b'],r['t']) for r in runs[0]['res']],warm=dict(requests=warm['requests'],encoded_body_bytes=warm['encoded_body_bytes'],transfer=sum((x['tx'] or 0) for x in warm['res'])))
            m=out[f'{vp}:{name}']['median'];print(vp,name,'req',m['requests'],'encoded KB',round(m['encoded_body_bytes']/1024),'FCP',m['fcp'],'LCP',m['lcp'],'CLS',m['cls'],'TBT',m['tbt'],flush=True)
    br.close()
json.dump(out,open(OUT,'w'),indent=0)
