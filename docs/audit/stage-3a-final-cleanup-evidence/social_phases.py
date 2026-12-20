# Resource phases for one route: initial load (before 'load'), idle (to +6 s), after scrolling top to bottom, after clicking visible buttons. usage: social_phases.py BASE ROUTE OUT.json
import sys,json
from playwright.sync_api import sync_playwright
B,R,OUT=sys.argv[1:4]
res={}
def run(br,label,opts,warm=False):
    ctx=br.new_context(extra_http_headers={'X-Forwarded-Proto':'https'},**opts);pg=ctx.new_page();phase=['load'];log=[]
    pg.on('response',lambda r:log.append((phase[0],r.url.replace(B,''),r.status,r.headers.get('content-length'),r.request.resource_type)))
    if warm:
        pg.goto(B+R,wait_until='load');pg.wait_for_timeout(5000);log.clear()
    pg.goto(B+R,wait_until='load');load_n=len(log);pg.wait_for_timeout(6000);phase[0]='idle'
    # entries appended after load are "idle"; relabel load-phase ones
    for i in range(len(log)):
        if i>=load_n and log[i][0]=='load': log[i]=('idle',)+log[i][1:]
    phase[0]='scroll';h=pg.evaluate('document.documentElement.scrollHeight')
    for y in range(0,h,500): pg.evaluate(f'window.scrollTo(0,{y})');pg.wait_for_timeout(250)
    pg.wait_for_timeout(1500);phase[0]='interaction'
    for sel in ['button','summary']:
        for el in pg.query_selector_all(sel)[:12]:
            try:
                if el.is_visible(): el.click(timeout=800);pg.wait_for_timeout(120)
            except Exception: pass
    pg.wait_for_timeout(1500)
    entries=pg.evaluate("performance.getEntriesByType('resource').map(e=>({u:new URL(e.name).pathname,b:e.encodedBodySize,t:e.initiatorType,s:Math.round(e.startTime)}))")
    nav=pg.evaluate("(()=>{const n=performance.getEntriesByType('navigation')[0];return {html:n.encodedBodySize}})()")
    size={e['u']:(e['b'],e['s'],e['t']) for e in entries}
    rows=[]
    seen=set()
    for ph,u,st,cl,rt in log:
        p='/'+u.split('//',1)[-1].split('/',1)[-1] if u.startswith('http') else u
        if p in seen: continue
        seen.add(p);b=size.get(p,(int(cl) if cl else 0,0,''))[0]
        rows.append(dict(phase=ph,url=p,bytes=b,type=rt,status=st,start=size.get(p,(0,0,''))[1]))
    ctx.close();return rows
with sync_playwright() as pw:
    br=pw.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
    for vp,opts in (('desktop',dict(viewport={'width':1440,'height':900})),('mobile',dict(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True))):
        for warm in (False,True):
            rows=run(br,vp,opts,warm);k=f"{vp}-{'warm' if warm else 'cold'}";res[k]=rows
            agg={}
            for r in rows: agg.setdefault(r['phase'],{}).setdefault(r['url'].rsplit('.',1)[-1] if '.' in r['url'].rsplit('/',1)[-1] else 'html',0);agg[r['phase']][r['url'].rsplit('.',1)[-1] if '.' in r['url'].rsplit('/',1)[-1] else 'html']+=r['bytes']
            print(k,{p:{e:round(v/1024) for e,v in d.items()} for p,d in agg.items()},flush=True)
    br.close()
json.dump(res,open(OUT,'w'),indent=0)
