# Limited real-GPU comparison (system Google Chrome, ANGLE Metal expected). Verifies the renderer, then measures rAF rate, frame interval p95 and long tasks per scenario.
import sys,json
from playwright.sync_api import sync_playwright
B=sys.argv[1];out={}
INIT="window.__lt=[];new PerformanceObserver(l=>l.getEntries().forEach(e=>__lt.push(e.duration))).observe({type:'longtask',buffered:true});window.__fr=[];let l=0;(function t(n){if(l)__fr.push(n-l);l=n;requestAnimationFrame(t)})(performance.now())"
def win(pg,label,ms=5000):
    pg.evaluate('window.__fr.length=0;window.__lt.length=0');pg.wait_for_timeout(ms)
    fr=pg.evaluate('window.__fr');lt=pg.evaluate('window.__lt');fr=sorted(fr) or [0]
    r=dict(fps=round(len(fr)/(sum(fr)/1000),1) if sum(fr) else 0,p95_ms=round(fr[int(len(fr)*.95)-1],1),over33=sum(1 for x in fr if x>33.4),longtasks=len(lt),lt_total_ms=round(sum(lt)))
    out[label]=r;print(label,r,flush=True)
with sync_playwright() as pw:
    br=pw.chromium.launch(channel='chrome',headless=False,args=['--enable-unsafe-webgpu','--use-angle=metal'])
    ctx=br.new_context(viewport={'width':1440,'height':900});ctx.add_init_script(INIT);pg=ctx.new_page()
    pg.goto(B+'/',wait_until='load');pg.wait_for_timeout(6500)
    info=pg.evaluate("""async()=>{const c=document.createElement('canvas').getContext('webgl2');const d=c.getExtension('WEBGL_debug_renderer_info');let w=null;try{const a=await navigator.gpu.requestAdapter();w=a?(a.info?a.info.vendor+'/'+a.info.architecture:'adapter'):'no-adapter'}catch(e){w='webgpu-unavailable'};return {gl:c.getParameter(d.UNMASKED_RENDERER_WEBGL),webgpu:w,ua:navigator.userAgent.match(/Chrome\\/[\\d.]+/)[0]}}""")
    out['renderer']=info;print(info,flush=True)
    sw='swiftshader' in info['gl'].lower() or 'llvmpipe' in info['gl'].lower()
    out['hardware_verified']=not sw;print('hardware accelerated:',not sw)
    win(pg,'home hero idle');pg.evaluate('window.scrollTo(0,document.documentElement.scrollHeight*0.4)');win(pg,'home mid-scroll')
    pg.evaluate("p=>{history.pushState({},'',p);dispatchEvent(new PopStateEvent('popstate'))}",'/services/social-media-marketing');pg.wait_for_timeout(3500);win(pg,'social route')
    pg.evaluate('window.scrollTo(0,1500)');win(pg,'social scrolling (static)')
    for i in range(0,8000,400):
        pg.evaluate(f'window.scrollTo(0,{i})');pg.wait_for_timeout(60)
    pg.evaluate('window.__fr.length=0;window.__lt.length=0')
    pg.evaluate("p=>{history.pushState({},'',p);dispatchEvent(new PopStateEvent('popstate'))}",'/');pg.wait_for_timeout(1000);win(pg,'route transition social to home (first 4s)',4000)
    pg.evaluate("document.querySelector('#reviews')?.scrollIntoView()");pg.wait_for_timeout(1500)
    pg.evaluate("document.querySelector('.rv-hit')?.click()");pg.wait_for_timeout(1500);win(pg,'review gallery open')
    br.close()
json.dump(out,open(sys.argv[2],'w'),indent=0)
