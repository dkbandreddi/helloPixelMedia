# Raw HTTP matrix (no JavaScript): status, redirect target, X-Robots-Tag, and what a non-rendering crawler sees in the HTML.
# Usage: python3 http_matrix.py http://127.0.0.1:8089  (server must send/accept X-Forwarded-Proto: https to avoid the HTTPS redirect)
import sys, re, json, http.client, urllib.parse
base = urllib.parse.urlparse(sys.argv[1]); out = sys.argv[2] if len(sys.argv) > 2 else None
slugs = ['seo','social-media-marketing','web-development','google-ads','meta-ads','google-business-profile-management','mobile-app-development','video-production','tv-commercials-digital-ads']
art = ['osj-aesthetic-solutions-social-media-marketing','steel-group-corporate-video-storytelling','future-kart-solutions-ecommerce-brand-storytelling','why-social-media-marketing-is-important-2027']
paths = ['/','/index.html','/about','/about/','/about.html','/services','/services/','/services//','/blog','/blog/','/blog.html']
paths += [f'/services/{s}' for s in slugs] + [f'/services/{slugs[0]}/', f'/services/{slugs[0]}.html', '/services/Seo', '/services/nonexistent', '/services/nonexistent/']
paths += [f'/blog/{a}' for a in art] + [f'/blog/{art[0]}/', '/blog/nonexistent', '/contact', '/privacy', '/privacy-policy', '/terms', '/legal', '/404', '/404.html', '/robots.txt', '/sitemap.xml', '/?utm_source=x', '/services?x=1', '/brand/hpm-logo.png', '/nope.png', '/assets/', '/.htaccess', '/index.html/extra']
def get(path, headers):
    c = http.client.HTTPConnection(base.hostname, base.port, timeout=15)
    c.request('GET', path, headers=headers); r = c.getresponse(); body = r.read().decode('utf8', 'replace'); h = dict((k.lower(), v) for k, v in r.getheaders()); c.close(); return r.status, h, body
def facts(body):
    g = lambda p: (re.search(p, body, re.S) or [None, None])[1]
    m = re.search(r'<div id="root"[^>]*>', body); root = body[m.end():].split('<script type="module"', 1)[0] if m else ''
    txt = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', re.sub(r'<(script|style|noscript)[\s\S]*?</\1>', '', root))).strip()
    return dict(title=g(r'<title>(.*?)</title>'), canonical=g(r'rel="canonical" href="(.*?)"'), meta_robots=g(r'name="robots" content="(.*?)"'), h1=len(re.findall(r'<h1[ >]', root)), root_words=len(txt.split()))
rows = []
for p in paths:
    st, h, b = get(p, {'X-Forwarded-Proto': 'https', 'Host': 'hellopixelmedia.com'})
    ct = h.get('content-type', '')
    rows.append(dict(path=p, status=st, location=h.get('location'), xrobots=h.get('x-robots-tag'), ctype=ct, bytes=len(b), **(facts(b) if 'html' in ct else {})))
extra = []
for label, path, hd in [('http (no forwarded proto)', '/services/seo', {}), ('www host', '/', {'X-Forwarded-Proto': 'https', 'Host': 'www.hellopixelmedia.com'}), ('http index', '/', {})]:
    st, h, b = get(path, hd); extra.append(dict(case=label, path=path, status=st, location=h.get('location')))
res = dict(rows=rows, extra=extra)
if out: open(out, 'w').write(json.dumps(res, indent=1))
for r in rows: print(f"{r['status']} {r['path']:<62} loc={r['location'] or '-':<8} xr={r['xrobots'] or '-':<8} h1={r.get('h1','-')} words={r.get('root_words','-')} robots={r.get('meta_robots')} canon={(r.get('canonical') or '-').replace('https://hellopixelmedia.com','')}")
print(extra)
