# Targeted runtime-work probe (Chromium, software GL): rAF rate, live timers, observers, listeners, canvases/contexts and playing videos at each step of an SPA tour.
import sys,json
from playwright.sync_api import sync_playwright
B=sys.argv[1]
INIT="""(()=>{const S=window.__p={raf:0,rafLive:0,iv:new Set(),ob:new Set(),ctx:0,lis:{},fetch:0};
const r=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>r(t=>{S.raf++;f(t)});
const si=window.setInterval.bind(window),ci=window.clearInterval.bind(window);window.setInterval=(f,m,...a)=>{const id=si(f,m,...a);S.iv.add(id);return id};window.clearInterval=id=>{S.iv.delete(id);ci(id)};
for(const n of['IntersectionObserver','ResizeObserver','MutationObserver']){const O=window[n];window[n]=class extends O{constructor(...a){super(...a);S.ob.add(this);S[n]=(S[n]||0)+1}disconnect(){S.ob.delete(this);super.disconnect()}}}
const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){if(/webgl|webgpu/.test(t))S.ctx++;return g.call(this,t,...a)};
const ae=EventTarget.prototype.addEventListener,re=EventTarget.prototype.removeEventListener;const L=new Map();
EventTarget.prototype.addEventListener=function(t,f,o){if(this===window||this===document){const k=t;L.set(k,(L.get(k)||0)+1)}return ae.call(this,t,f,o)};
EventTarget.prototype.removeEventListener=function(t,f,o){if(this===window||this===document){const k=t;L.set(k,Math.max(0,(L.get(k)||0)-1))}return re.call(this,t,f,o)};S.L=L})()"""
SNAP="""()=>{const S=window.__p;const vids=[...document.querySelectorAll('video')].map(v=>({playing:!v.paused&&!v.ended,visible:v.getBoundingClientRect().height>0&&getComputedStyle(v).visibility!=='hidden'}));
return {rafPer3s:0,intervals:S.iv.size,liveObservers:S.ob.size,observersEver:{IO:S.IntersectionObserver||0,RO:S.ResizeObserver||0,MO:S.MutationObserver||0},glContextsCreated:S.ctx,canvases:document.querySelectorAll('canvas').length,videos:vids,winDocListeners:Object.fromEntries([...S.L].filter(([k,v])=>v>0)),dom:document.getElementsByTagName('*').length,heap:performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):null}}"""
out=[]
def snap(pg,label):
    a=pg.evaluate('window.__p.raf');pg.wait_for_timeout(3000);b=pg.evaluate('window.__p.raf');s=pg.evaluate(SNAP);s['raf_callbacks_per_s']=round((b-a)/3,1);s['step']=label;out.append(s);print(json.dumps(s)[:330],flush=True)
with sync_playwright() as pw:
    for vp,opts in (('desktop',dict(viewport={'width':1440,'height':900})),('desktop-reduced',dict(viewport={'width':1440,'height':900},reduced_motion='reduce'))):
        br=pw.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--enable-precise-memory-info'])
        ctx=br.new_context(extra_http_headers={'X-Forwarded-Proto':'https'},**opts);ctx.add_init_script(INIT);pg=ctx.new_page()
        pg.goto(B+'/',wait_until='load');pg.wait_for_timeout(6500);snap(pg,vp+': home hero')
        pg.evaluate('window.scrollTo(0,document.documentElement.scrollHeight*0.45)');pg.wait_for_timeout(1500);snap(pg,vp+': home mid-scroll')
        for path in ['/services/seo','/services/social-media-marketing','/blog','/']:
            pg.evaluate("p=>{history.pushState({},'',p);dispatchEvent(new PopStateEvent('popstate'))}",path);pg.wait_for_timeout(3500);snap(pg,vp+': route '+path)
        pg.evaluate("document.querySelector('.links a[href=\"/about\"]')?.click()");pg.wait_for_timeout(3000);snap(pg,vp+': /about via nav')
        pg.evaluate("window.dispatchEvent(new Event('blur'));Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))");pg.wait_for_timeout(500);snap(pg,vp+': tab hidden (simulated)')
        br.close()
json.dump(out,open(sys.argv[2],'w'),indent=0)
