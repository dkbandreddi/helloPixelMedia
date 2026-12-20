# Instagram phone-image deferral: initial vs journey transfer, and visual parity at fixed scroll positions, old build vs new build.
import sys,io,json
from PIL import Image,ImageChops
from playwright.sync_api import sync_playwright
A,B=sys.argv[1:3];ROUTE='/services/social-media-marketing?living=off';res={}
def run(br,eng,base,opts,scenario,slow=False):
    c=br.new_context(extra_http_headers={'X-Forwarded-Proto':'https'},**opts);c.add_init_script("sessionStorage.setItem('hpm-seen','1')");pg=c.new_page();log=[]
    pg.on('response',lambda r:log.append((r.url.replace(base,''),r.status)))
    if slow and eng=='chromium':
        cdp=c.new_cdp_session(pg);cdp.send('Network.enable');cdp.send('Network.emulateNetworkConditions',{'offline':False,'latency':150,'downloadThroughput':int(1.6e6/8),'uploadThroughput':int(750e3/8)})
    pg.goto(base+ROUTE,wait_until='load');pg.wait_for_timeout(9000 if slow else 6500)
    isPhone=lambda: sum(1 for u,s in log if 'social-video/phone' in u)
    initial_phone=isPhone();H=pg.evaluate('document.documentElement.scrollHeight-innerHeight');shots={}
    def snap(tag,wait=2500):
        pg.wait_for_timeout(wait);shots[tag]=Image.open(io.BytesIO(pg.screenshot())).convert('RGB')
    if scenario=='normal':
        for f in (0.0,0.2,0.4,0.6,0.8,0.9,0.97):
            pg.evaluate(f"window.scrollTo(0,{f}*document.querySelector('.smh-track').offsetHeight*0.99+document.querySelector('.smh').offsetTop)");snap(f'p{f}',2200 if not slow else 4500)
        # reverse
        pg.evaluate("window.scrollTo(0,document.querySelector('.smh').offsetTop+document.querySelector('.smh-track').offsetHeight*0.4)");snap('rev0.4')
    elif scenario=='jump':
        pg.evaluate("window.scrollTo(0,document.querySelector('.smh').offsetTop+document.querySelector('.smh-track').offsetHeight*0.93)");snap('jump-1.5s',1500);snap('jump-6s',4500 if not slow else 9000)
    ph=isPhone();total=len(log)
    c.close();return dict(initial_phone_requests=initial_phone,phone_requests_after=ph),shots
with sync_playwright() as pw:
  for eng in ('chromium','firefox','webkit'):
    br=getattr(pw,eng).launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'] if eng=='chromium' else [])
    for scen,slow in (('normal',False),('jump',False),('jump',True),('normal',True)):
      if slow and eng!='chromium': continue
      m={};S={}
      for tag,base in (('old',A),('new',B)):
        m[tag],S[tag]=run(br,eng,base,dict(viewport={'width':1440,'height':900}),scen,slow)
      diffs={}
      for k in S['old']:
        a,b=S['old'][k],S['new'].get(k)
        if b is None: continue
        d=ImageChops.difference(a,b);bb=d.getbbox();ch=sum(1 for px in d.getdata() if max(px)>24) if bb else 0
        diffs[k]=ch
      key=f'{eng}-{scen}{"-slow" if slow else ""}';res[key]=dict(requests=m,pixels_differing_over_24=diffs);print(key,m,diffs,flush=True)
    br.close()
json.dump(res,open('docs/audit/stage-3a2-evidence/phone-defer-test.json','w'),indent=0)
