# Which prerendered homepage text is absent from the live DOM in motion mode, where does it live, and when does it appear?
import sys, json, re
from playwright.sync_api import sync_playwright
BASE = sys.argv[1]; OUT = sys.argv[2]
JS = """()=>{const w=[],t=document.createTreeWalker(document.getElementById('root'),NodeFilter.SHOW_TEXT);let n;while(n=t.nextNode()){const p=n.parentElement;if(p&&/^(SCRIPT|STYLE)$/.test(p.tagName))continue;const s=n.textContent.trim();if(s)w.push(s)}return w}"""
def raw_texts(p):
    html = p.request.get(BASE + '/').text()
    body = html.split('<div id="root"', 1)[1]; body = re.sub(r'<(script|style)[^>]*>.*?</(script|style)>', '', body, flags=re.S)
    return [re.sub(r'\s+', ' ', t.replace('&amp;', '&').replace('&#39;', "'").replace('&quot;', '"')).strip() for t in re.findall(r'>([^<]+)<', body) if t.strip()]
out = {}
with sync_playwright() as pw:
    br = pw.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    for mode in ('no-preference', 'reduce'):
        for width in (1440, 390):
            ctx = br.new_context(viewport={'width': width, 'height': 900}, reduced_motion=mode, extra_http_headers={'X-Forwarded-Proto': 'https'}); pg = ctx.new_page()
            pg.goto(BASE + '/', wait_until='load'); pg.wait_for_timeout(9000)
            raw = raw_texts(pg); live = ' '.join(pg.evaluate(JS))
            missing = sorted({t for t in raw if t not in live and len(t) > 3})
            # where do the missing strings live in the live DOM, if anywhere (textContent includes hidden nodes)
            full = pg.evaluate("()=>document.getElementById('root').textContent")
            hidden = [t for t in missing if re.sub(r'\s+', ' ', full).find(t) >= 0]
            out[f'{mode}-{width}'] = dict(raw_text_nodes=len(raw), missing_text_nodes=missing, in_dom_textContent_only=hidden)
            ctx.close()
    br.close()
json.dump(out, open(OUT, 'w'), indent=1)
for k, v in out.items(): print(k, 'raw nodes', v['raw_text_nodes'], 'missing', len(v['missing_text_nodes']), v['missing_text_nodes'][:12])
