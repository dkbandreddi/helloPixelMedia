# Restoration after reload at 0.9 progress, direct anchor navigation, mobile and reduced-motion (flat) behaviour for the phone stills.
import io,json
from PIL import Image,ImageChops
from playwright.sync_api import sync_playwright
A,B='http://localhost:4411','http://localhost:4412';R='/services/social-media-marketing?living=off';out={}
def cnt(log): return sum(1 for u in log if 'social-video/phone' in u)
with sync_playwright() as pw:
  for eng in ('chromium','firefox','webkit'):
    br=getattr(pw,eng).launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'] if eng=='chromium' else [])
    for tag,base in (('old',A),('new',B)):
      # flat modes
      for name,opts in (('mobile390',dict(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True)),('desktop-reduced',dict(viewport={'width':1440,'height':900},reduced_motion='reduce'))):
        c=br.new_context(**opts);c.add_init_script("sessionStorage.setItem('hpm-seen','1')");pg=c.new_page();log=[];pg.on('response',lambda r:log.append(r.url))
        pg.goto(base+R,wait_until='load');pg.wait_for_timeout(4000);n0=cnt(log)
        vis=pg.evaluate("[...document.querySelectorAll('.ig-grid img')].map(i=>i.complete&&i.naturalWidth>0)")
        out[f'{eng}-{tag}-{name}']=dict(phone_requests_at_load=n0,grid_imgs_loaded=sum(vis),of=len(vis));c.close()
      # reload at 0.9 progress (restoration)
      c=br.new_context(viewport={'width':1440,'height':900});c.add_init_script("sessionStorage.setItem('hpm-seen','1')");pg=c.new_page();pg.goto(base+R,wait_until='load');pg.wait_for_timeout(6000)
      pg.evaluate("window.scrollTo(0,document.querySelector('.smh').offsetTop+document.querySelector('.smh-track').offsetHeight*0.9)");pg.wait_for_timeout(2500)
      log=[];pg.on('response',lambda r:log.append(r.url));pg.reload(wait_until='load');pg.wait_for_timeout(9000)
      out[f'{eng}-{tag}-reload@0.9']=dict(phone_requests=cnt(log),scrollY=pg.evaluate('Math.round(scrollY)'),shot=None)
      img=Image.open(io.BytesIO(pg.screenshot())).convert('RGB');out.setdefault('_shots',{})[f'{eng}-{tag}']=img
      c.close()
    a,b=out['_shots'][f'{eng}-old'],out['_shots'][f'{eng}-new'];d=ImageChops.difference(a,b)
    out[f'{eng}-reload@0.9-pixels-over-24']=sum(1 for p in d.getdata() if max(p)>24)
    br.close()
out.pop('_shots');json.dump(out,open('docs/audit/stage-3a2-evidence/phone-defer-extra.json','w'),indent=0)
for k,v in out.items(): print(k,v)
