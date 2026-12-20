import sys,re,os,json,html
root=sys.argv[1]
routes=['/','/services','/services/seo','/services/social-media-marketing','/services/web-development','/services/google-ads','/services/meta-ads','/services/google-business-profile-management','/services/mobile-app-development','/services/video-production','/services/tv-commercials-digital-ads','/about','/blog','/blog/osj-aesthetic-solutions-social-media-marketing','/blog/steel-group-corporate-video-storytelling','/blog/future-kart-solutions-ecommerce-brand-storytelling','/blog/why-social-media-marketing-is-important-2027']
out={}
for r in routes:
    p=os.path.join(root,'index.html' if r=='/' else r.lstrip('/')+'.html')
    if not os.path.exists(p): out[r]='MISSING';continue
    h=open(p,encoding='utf8').read()
    body=re.search(r'<body.*?</body>',h,re.S).group(0)
    txt=re.sub(r'<(script|style)[^>]*>.*?</\1>','',body,flags=re.S); txt=html.unescape(re.sub(r'<[^>]+>',' ',txt))
    ld=re.findall(r'<script type="application/ld\+json"[^>]*>(.*?)</script>',h,re.S)
    refs=set(re.findall(r'(?:src|href)="(/[^"#?]*)',h)); missing=[x for x in refs if not x.startswith('//') and not os.path.exists(os.path.join(root,x.lstrip('/'))) and not os.path.exists(os.path.join(root,x.strip('/')+'.html')) and x!='/']
    out[r]=dict(h1=len(re.findall(r'<h1[\s>]',h)),words=len(txt.split()),title=(re.search(r'<title>(.*?)</title>',h) or [0,''])[1][:70],canon=(re.search(r'rel="canonical" href="([^"]*)"',h) or [0,None])[1],robots=(re.search(r'name="robots" content="([^"]*)"',h) or [0,None])[1],jsonld=len(ld),jsonld_dupe=len(ld)!=len(set(ld)),missing=missing[:5])
json.dump(out,open(sys.argv[2],'w'),indent=1)
for r,v in out.items(): print(r,v if isinstance(v,str) else {k:v[k] for k in('h1','words','canon','robots','jsonld','jsonld_dupe','missing')})
