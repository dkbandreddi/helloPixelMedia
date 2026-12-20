import sys,json
from playwright.sync_api import sync_playwright
BR,B=sys.argv[1],sys.argv[2];AX=open('/private/tmp/claude-501/s/683153136661/scratchpad/axe/package/axe.min.js').read()
RUN="async()=>{const a=await axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']});return a.violations.map(v=>({id:v.id,n:v.nodes.length}))}"
R={}
with sync_playwright() as pw:
    br=getattr(pw,BR).launch(**({'args':['--use-gl=swiftshader','--enable-unsafe-swiftshader']} if BR=='chromium' else {}))
    for w in (1440,390):
        ctx=br.new_context(viewport={'width':w,'height':900},reduced_motion='reduce');pg=ctx.new_page();errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)[:90]));pg.on('console',lambda m:errs.append('c:'+m.text[:90]) if m.type=='error' else None);pg.on('requestfailed',lambda q:errs.append('rf:'+q.url[-50:]))
        pg.goto(B+'/',wait_until='load');pg.wait_for_timeout(3500);pg.add_script_tag(content=AX)
        R[f'axe{w}']=pg.evaluate(RUN)
        if BR=='chromium':
            cdp=ctx.new_cdp_session(pg);cdp.send('Accessibility.enable');doc=cdp.send('DOM.getDocument',{'depth':0});names={}
            for sel in ['.svc-card[role=button]','.rv-hit','.ct-card']:
                ids=cdp.send('DOM.querySelectorAll',{'nodeId':doc['root']['nodeId'],'selector':sel})['nodeIds'];L=[]
                for nid in ids:
                    n=cdp.send('Accessibility.getPartialAXTree',{'nodeId':nid,'fetchRelatives':False})['nodes'][0];L.append((n['role']['value'],n.get('name',{}).get('value','')))
                names[sel]=L
            R[f'names{w}']=names; R[f'empty_names{w}']=sum(1 for v in names.values() for r,nm in v if not nm.strip())
        # keyboard behaviour
        k={}
        c=pg.locator('.rv-hit').nth(3);c.scroll_into_view_if_needed();c.focus();pg.keyboard.press('Enter');pg.wait_for_timeout(1500)
        k['review_dialog_open_enter']=pg.evaluate("!!document.querySelector('[role=dialog]:not([hidden])')");pg.keyboard.press('Escape');pg.wait_for_timeout(1200);k['review_focus_back']=pg.evaluate("document.activeElement&&document.activeElement.classList.contains('rv-hit')")
        c.focus();pg.keyboard.press('Space');pg.wait_for_timeout(1500);k['review_dialog_open_space']=pg.evaluate("!!document.querySelector('[role=dialog]:not([hidden])')");pg.keyboard.press('Escape');pg.wait_for_timeout(1200)
        s=pg.locator('.svc-card[role=button]').first;s.scroll_into_view_if_needed();pg.wait_for_timeout(600);s.focus();pg.keyboard.press('Enter');pg.wait_for_timeout(1800)
        k['service_preview_open_enter']=pg.evaluate("!!document.querySelector('[role=dialog]:not([hidden]), .svc-pop[aria-hidden=false]')");pg.keyboard.press('Escape');pg.wait_for_timeout(1500)
        ct=pg.locator('button.ct-card');ct.scroll_into_view_if_needed();ct.focus();pg.keyboard.press('Space');pg.wait_for_timeout(500);k['call_expanded_space']=ct.get_attribute('aria-expanded');pg.keyboard.press('Escape');pg.wait_for_timeout(400);k['call_collapsed_esc']=ct.get_attribute('aria-expanded');k['call_focus_back']=pg.evaluate("document.activeElement.classList.contains('ct-card')")
        em=pg.locator('a.ct-card[data-id=email]');k['email_href']=em.get_attribute('href');k['wa_target']=pg.locator('a.ct-card[data-id=whatsapp]').get_attribute('target');k['ig_href']=pg.locator('a.ct-card[data-id=instagram]').get_attribute('href')
        R[f'keys{w}']=k;R[f'errors{w}']=errs[:3];ctx.close()
    br.close()
print(BR,json.dumps({k:v for k,v in R.items() if not k.startswith('names')}));json.dump(R,open(f'fixverify-{BR}.json','w'),indent=1)
