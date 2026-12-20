"""Heap snapshot after N SPA round-trips; for each 'Detached' DOM node, print the shortest retaining path from the GC roots (tallied by path signature)."""
import sys, json
from collections import Counter, deque
from playwright.sync_api import sync_playwright
BASE, N = sys.argv[1], int(sys.argv[2]); OUT = sys.argv[3]
chunks = []
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    ctx = b.new_context(viewport={'width': 1440, 'height': 900}); pg = ctx.new_page(); cdp = ctx.new_cdp_session(pg)
    pg.goto(BASE + '/'); pg.wait_for_timeout(10000)
    for i in range(N):
        pg.evaluate("document.querySelector('a[href=\"/about\"]')?.click()"); pg.wait_for_timeout(2500)
        pg.evaluate("document.querySelector('a[href=\"/\"]')?.click()"); pg.wait_for_timeout(4000)
    cdp.on('HeapProfiler.addHeapSnapshotChunk', lambda e: chunks.append(e['chunk']))
    cdp.send('HeapProfiler.collectGarbage'); cdp.send('HeapProfiler.takeHeapSnapshot', {'reportProgress': False})
    b.close()
snap = json.loads(''.join(chunks)); meta = snap['snapshot']['meta']
nf, ef = meta['node_fields'], meta['edge_fields']; NT, ET = meta['node_types'][0], meta['edge_types'][0]; S = snap['strings']; nodes, edges = snap['nodes'], snap['edges']
NS, ES = len(nf), len(ef); n_name, n_type, n_ec = nf.index('name'), nf.index('type'), nf.index('edge_count'); e_type, e_name, e_to = ef.index('type'), ef.index('name_or_index'), ef.index('to_node')
count = len(nodes) // NS; first = [0] * (count + 1); acc = 0
for i in range(count): first[i] = acc; acc += nodes[i * NS + n_ec]
first[count] = acc
par = [-1] * count; pedge = [None] * count; seen = [False] * count; seen[0] = True; q = deque([0])
while q:
    u = q.popleft()
    for k in range(first[u], first[u + 1]):
        t = ET[edges[k * ES + e_type]]
        if t in ('weak', 'shortcut'): continue
        v = edges[k * ES + e_to] // NS
        if not seen[v]: seen[v] = True; par[v] = u; pedge[v] = k; q.append(v)
def label(i): return f"{NT[nodes[i*NS+n_type]]}:{S[nodes[i*NS+n_name]][:40]}"
def ename(k):
    t = ET[edges[k * ES + e_type]]; nm = edges[k * ES + e_name]
    return t + ':' + (S[nm][:30] if t in ('property', 'context', 'internal', 'shortcut', 'hidden') else str(nm))
n_det = nf.index('detachedness')
det = [i for i in range(count) if nodes[i * NS + n_det] == 2]
print('detached nodes', len(det), 'of', count)
sig = Counter(); ex = {}
for d in det:
    path = []; v = d
    while par[v] != -1 and len(path) < 60: path.append((label(par[v]), ename(pedge[v]))); v = par[v]
    path.reverse()
    keep = [f"{a}-[{e}]" for a, e in path if not a.split(':')[1].startswith('Detached') and 'system /' not in a][-5:]
    s = ' > '.join(keep); sig[s] += 1; ex.setdefault(s, label(d))
res = [{'count': c, 'sample': ex[s], 'path_tail': s} for s, c in sig.most_common(8)]
json.dump(res, open(OUT, 'w'), indent=1)
for r in res: print(r['count'], r['sample'], '\n    ', r['path_tail'][:420])
probe = {k: sum(1 for i in range(count) if k in S[nodes[i * NS + n_name]]) for k in ('logoloop__item', 'rv-stars', 'masked-heading__word', 'logo-tile')}
dd = Counter(nodes[i * NS + n_det] for i in range(count) if NT[nodes[i * NS + n_type]] == 'native')
print('PROBE heap nodes by marker', probe, '| native nodes by detachedness (0 unknown,1 attached,2 detached)', dict(dd))
