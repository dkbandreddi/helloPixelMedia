# Compares what a non-rendering crawler gets (raw HTML) with the rendered DOM, with JavaScript disabled, and after client-side navigation.
import sys, re, json, urllib.request
from playwright.sync_api import sync_playwright
BASE = sys.argv[1]; OUT = sys.argv[2]
slugs = ['seo','social-media-marketing','web-development','google-ads','meta-ads','google-business-profile-management','mobile-app-development','video-production','tv-commercials-digital-ads']
art = ['osj-aesthetic-solutions-social-media-marketing','steel-group-corporate-video-storytelling','future-kart-solutions-ecommerce-brand-storytelling','why-social-media-marketing-is-important-2027']
routes = ['/','/about','/services','/blog'] + [f'/services/{s}' for s in slugs] + [f'/blog/{a}' for a in art] + ['/services/nonexistent', '/nope']
HDR = {'X-Forwarded-Proto': 'https'}
JS = """() => { const q=(s,a)=>document.querySelector(s)?.getAttribute(a)??null;
 const hs=[...document.querySelectorAll('h1,h2,h3')].map(h=>h.tagName+':'+h.textContent.trim().replace(/\\s+/g,' ').slice(0,60));
 return {title:document.title,desc:q('meta[name=description]','content'),canonical:q('link[rel=canonical]','href'),robots:q('meta[name=robots]','content'),ogTitle:q('meta[property="og:title"]','content'),ogUrl:q('meta[property="og:url"]','content'),ogType:q('meta[property="og:type"]','content'),ogImage:q('meta[property="og:image"]','content'),
 ld:[...document.querySelectorAll('script[type="application/ld+json"]')].map(s=>{try{const j=JSON.parse(s.textContent);return (j['@graph']||[j]).map(x=>x['@type']).join('+')}catch(e){return 'INVALID'}}),
 h1:document.querySelectorAll('h1').length,h2:document.querySelectorAll('h2').length,h1Text:document.querySelector('h1')?.textContent.trim().slice(0,80)??null,
 words:document.getElementById('root')?document.getElementById('root').innerText.split(/\\s+/).filter(Boolean).length:0, outline:hs.slice(0,40)}; }"""
def raw(path):
    req = urllib.request.Request(BASE + path, headers=HDR)
    try: r = urllib.request.urlopen(req); st, b = r.status, r.read().decode('utf8','replace')
    except urllib.error.HTTPError as e: st, b = e.code, e.read().decode('utf8','replace')
    g = lambda p: (re.search(p, b, re.S) or [None, None])[1]
    return dict(status=st, title=g(r'<title>(.*?)</title>'), canonical=g(r'rel="canonical" href="(.*?)"'), robots=g(r'name="robots" content="(.*?)"'), ogUrl=g(r'og:url" content="(.*?)"'), ogType=g(r'og:type" content="(.*?)"'), ldBlocks=len(re.findall('ld\\+json', b)))
res = {}
with sync_playwright() as p:
    br = p.chromium.launch()
    for path in routes:
        ctx = br.new_context(viewport={'width':1440,'height':900}, extra_http_headers=HDR, reduced_motion='reduce'); pg = ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:120])); pg.on('console', lambda m: errs.append(m.text[:120]) if m.type=='error' else None)
        pg.goto(BASE + path, wait_until='load'); pg.wait_for_timeout(3500)
        rendered = pg.evaluate(JS); ctx.close()
        ctx = br.new_context(viewport={'width':1440,'height':900}, extra_http_headers=HDR, java_script_enabled=False); pg = ctx.new_page(); pg.goto(BASE + path, wait_until='load')
        nojs = pg.evaluate("() => ({words:(document.getElementById('root')?.innerText||'').split(/\\s+/).filter(Boolean).length, h1:document.querySelectorAll('h1').length, bodyVisible:getComputedStyle(document.getElementById('preloader')||document.body).display})"); ctx.close()
        res[path] = dict(raw=raw(path), rendered=rendered, nojs=nojs, console_errors=errs[:5]); print(path, res[path]['raw']['status'], 'raw.title==rendered.title:', res[path]['raw']['title'] and res[path]['raw']['title'].replace('&amp;','&')==rendered['title'], '| nojs words', nojs['words'], '| rendered words', rendered['words'], '| ld', rendered['ld'], '| errs', len(errs))
    # client-side navigation: start on /, click real links, read head after each navigation
    nav = {}
    ctx = br.new_context(viewport={'width':1440,'height':900}, extra_http_headers=HDR, reduced_motion='reduce'); pg = ctx.new_page(); pg.goto(BASE + '/', wait_until='load'); pg.wait_for_timeout(2500)
    for path in ['/services'] + [f'/services/{s}' for s in slugs[:3]] + ['/about','/blog', f'/blog/{art[0]}','/nope']:
        sel = f'a[href="{path}"]'
        try:
            if pg.locator(sel).count(): pg.locator(sel).first.evaluate('e=>e.click()'); how = 'link click'
            else: pg.evaluate("p=>{history.pushState({},'',p);dispatchEvent(new PopStateEvent('popstate'))}", path); how = 'pushState'
            pg.wait_for_timeout(1800); nav[path] = dict(how=how, url=pg.url.replace(BASE,''), **{k: v for k, v in pg.evaluate(JS).items() if k in ('title','canonical','robots','ogUrl','ogType','h1','ld')})
        except Exception as e: nav[path] = dict(error=str(e)[:100])
    ctx.close(); br.close()
    res['_clientNav'] = nav
json.dump(res, open(OUT, 'w'), indent=1)
