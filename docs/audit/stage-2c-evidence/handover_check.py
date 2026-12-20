# Is the prerendered homepage the same content the app renders? Compares the raw HTML's #root with the live DOM after boot (headings, links, words), checks nothing is duplicated after boot,
# and screenshots the JavaScript-disabled view (noscript rule makes the prerendered content visible).
import sys, re, json, urllib.request
from html.parser import HTMLParser
from playwright.sync_api import sync_playwright
BASE, OUT, SHOT = sys.argv[1], sys.argv[2], sys.argv[3]; HDR = {'X-Forwarded-Proto': 'https'}
raw = urllib.request.urlopen(urllib.request.Request(BASE + '/', headers=HDR)).read().decode('utf8')
class P(HTMLParser):
    def __init__(s): super().__init__(); s.inroot = 0; s.depth = 0; s.skip = 0; s.words = []; s.heads = []; s.links = []; s.cur = None
    def handle_starttag(s, t, a):
        a = dict(a)
        if s.inroot == 0 and t == 'div' and a.get('id') == 'root': s.inroot = 1; s.depth = 1; return
        if not s.inroot: return
        if t == 'div': s.depth += 1
        if t in ('script', 'style'): s.skip += 1
        if t in ('h1', 'h2', 'h3'): s.cur = ''
        if t == 'a' and a.get('href'): s.links.append(a['href'])
    def handle_endtag(s, t):
        if not s.inroot: return
        if t == 'div':
            s.depth -= 1
            if s.depth == 0: s.inroot = 0
        if t in ('script', 'style'): s.skip -= 1
        if t in ('h1', 'h2', 'h3') and s.cur is not None: s.heads.append(re.sub(r'\s+', ' ', s.cur).strip()); s.cur = None
    def handle_data(s, d):
        if s.inroot and not s.skip:
            s.words += d.split()
            if s.cur is not None: s.cur += d
p = P(); p.feed(raw)
JS = "()=>({heads:[...document.querySelectorAll('#root h1,#root h2,#root h3')].map(h=>h.textContent.replace(/\\s+/g,' ').trim()), links:[...document.querySelectorAll('#root a[href]')].map(a=>a.getAttribute('href')), words:(()=>{const w=[],t=document.createTreeWalker(document.getElementById('root'),NodeFilter.SHOW_TEXT);let n;while(n=t.nextNode()){const p=n.parentElement;if(p&&/^(SCRIPT|STYLE)$/.test(p.tagName))continue;w.push(...n.textContent.split(/\\s+/).filter(Boolean))}return w})(), h1:document.querySelectorAll('h1').length, rootKids:document.getElementById('root').children.length, ld:document.querySelectorAll('script[type=\"application/ld+json\"]').length, flag:!!document.querySelector('[data-prerender]'), duplicatedIds:(()=>{const c={};document.querySelectorAll('[id]').forEach(e=>c[e.id]=(c[e.id]||0)+1);return Object.entries(c).filter(([k,v])=>v>1).map(([k])=>k)})()})"
with sync_playwright() as pw:
    br = pw.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']); out = dict(raw=dict(words=len(p.words), heads=p.heads, links=len(p.links), h1=sum(1 for h in p.heads if False)))
    for label, kw in (('live-reduced-motion', dict(reduced_motion='reduce')), ('live-default-motion', {})):
        ctx = br.new_context(viewport={'width': 1440, 'height': 900}, extra_http_headers=HDR, **kw); pg = ctx.new_page(); pg.goto(BASE + '/', wait_until='load'); pg.wait_for_timeout(9000 if not kw else 4000); live = pg.evaluate(JS); ctx.close()
        rs, ls = set(p.heads), set(live['heads']); rl, ll = set(p.links), set(live['links']); rw, lw = set(p.words), set(live['words'])
        out[label] = dict(words=len(live['words']), heads=len(live['heads']), links=len(live['links']), h1=live['h1'], rootChildren=live['rootKids'], jsonLdBlocks=live['ld'], prerenderFlagLeft=live['flag'], duplicateIds=live['duplicatedIds'],
            headings_only_in_raw=sorted(rs - ls)[:8], headings_only_live=sorted(ls - rs)[:8], links_only_in_raw=sorted(rl - ll)[:8], links_only_live=sorted(ll - rl)[:8], words_only_in_raw=sorted(rw - lw)[:80], words_only_live=sorted(lw - rw)[:80], word_count_delta=len(live['words']) - len(p.words))
    ctx = br.new_context(viewport={'width': 1440, 'height': 900}, java_script_enabled=False, extra_http_headers=HDR); pg = ctx.new_page(); pg.goto(BASE + '/', wait_until='load')
    out['no_js'] = pg.evaluate("()=>({rootVisibility:getComputedStyle(document.getElementById('root')).visibility, preloaderDisplay:getComputedStyle(document.getElementById('preloader')).display, words:document.getElementById('root').innerText.split(/\\s+/).filter(Boolean).length, h1:document.querySelector('h1')?.innerText})")
    pg.wait_for_timeout(3200); pg.screenshot(path=SHOT + '/home-no-js-1440.png')
    try: pg.screenshot(path=SHOT + '/home-no-js-1440-top.png', clip={'x': 0, 'y': 900, 'width': 1440, 'height': 1400}, full_page=True)   # the full-page capture of this very tall page fails in headless Chromium; a clipped second screen is enough
    except Exception as e: out['no_js_second_screen'] = 'failed: ' + str(e)[:60]
    ctx.close(); br.close()
json.dump(out, open(OUT, 'w'), indent=1); print(json.dumps(out, indent=1)[:5000])
