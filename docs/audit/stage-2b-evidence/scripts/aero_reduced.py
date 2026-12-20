import sys
from playwright.sync_api import sync_playwright
JS=open(__file__.replace('aero_reduced.py','instrument.js')).read()
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome'); pg=b.new_context(viewport={'width':1440,'height':900},reduced_motion='reduce').new_page(); pg.add_init_script(JS); pg.goto(sys.argv[1]+'/'); pg.wait_for_timeout(9000)
    a=pg.evaluate('window.__d.snap()'); pg.wait_for_timeout(3000); c=pg.evaluate('window.__d.snap()')
    print({k[-34:]:[round((v-a['raf'].get(k,0))/3,1),round((c['rafTime'][k]-a['rafTime'].get(k,0))/3,2)] for k,v in c['raf'].items() if v-a['raf'].get(k,0)>0}, 'webgpu canvases', sum(1 for x in c['ctx'] if x['type']=='webgpu'))
    b.close()
