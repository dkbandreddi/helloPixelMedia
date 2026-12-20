import json,sys
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
B='http://localhost:4205'
R=['/','/services/seo','/services/web-development','/about','/blog','/blog/steel-group-corporate-video-storytelling']
out={}
with sync_playwright() as pw:
    br=pw.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);ctx=br.new_context(viewport={'width':1440,'height':900},extra_http_headers={'X-Forwarded-Proto':'https'})
    for r in R:
        pg=ctx.new_page();hosts={};hdr={};
        pg.on('request',lambda q:hosts.__setitem__(urlparse(q.url).netloc,hosts.get(urlparse(q.url).netloc,0)+1))
        pg.on('response',lambda s:hdr.update({'set-cookie':True}) if 'set-cookie' in s.headers else None)
        pg.goto(B+r,wait_until='load');pg.wait_for_timeout(5000);pg.mouse.wheel(0,2500);pg.wait_for_timeout(1500)
        if r=='/':
            for sel in ['.ft-mail','.nav-toggle']:pass
        st=pg.evaluate("""async()=>({ls:Object.fromEntries(Object.entries(localStorage)),ss:Object.fromEntries(Object.entries(sessionStorage).map(([k,v])=>[k,v.slice(0,80)])),cookie:document.cookie,idb:(indexedDB.databases?await indexedDB.databases():'n/a'),caches:await caches.keys(),sw:(await navigator.serviceWorker.getRegistrations()).length})""")
        st['hosts']=hosts;st['set_cookie_header']=bool(hdr);out[r]=st;pg.close()
    out['_context_cookies']=ctx.cookies()
    # interaction: click blog share copy, contact hub card hover; header logo pause toggle if exists
    pg=ctx.new_page();pg.goto(B+'/',wait_until='load');pg.wait_for_timeout(4000)
    btns=pg.evaluate("[...document.querySelectorAll('button')].map(b=>b.getAttribute('aria-label')||b.textContent.trim()).filter(t=>/pause|motion|play/i.test(t))")
    out['_pause_buttons']=btns
    if btns:
        pg.get_by_role('button',name=__import__('re').compile('pause|motion',__import__('re').I)).first.click();pg.wait_for_timeout(500)
        out['_after_pause_ls']=pg.evaluate("Object.fromEntries(Object.entries(localStorage))")
    out['_final_cookies']=ctx.cookies()
    br.close()
json.dump(out,open(sys.argv[1],'w'),indent=1)
for r,v in out.items(): print(r, json.dumps(v)[:400])
