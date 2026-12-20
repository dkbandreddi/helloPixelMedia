# Compare two style snapshots; print and write a summary. usage: style_diff.py before.json after.json out.json
import sys, json, re
HOST = re.compile(r'127\.0\.0\.1:\d+')  # the two builds are served on different ports; absolute url() values differ only by that
norm = lambda v: [HOST.sub('HOST', x) if isinstance(x, str) else x for x in v]
a, b = json.load(open(sys.argv[1])), json.load(open(sys.argv[2])); props = a['_props']; summ = {}; total = 0; changed = 0; examples = []
for k in a:
    if k.startswith('_'): continue
    A, B = a[k], b.get(k, {}); miss = [s for s in A if s not in B]; add = [s for s in B if s not in A]; d = 0
    for s, va in A.items():
        vb = B.get(s)
        if vb is None: continue
        total += 1
        if norm(va) != norm(vb):
            d += 1; changed += 1
            if len(examples) < 25: examples.append((k, s, [(props[i], va[i], vb[i]) for i in range(len(va)) if va[i] != vb[i]][:3]))
    summ[k] = dict(elements=len(A), missing=len(miss), added=len(add), changed=d)
out = dict(compared=total, changedElements=changed, perRoute=summ, examples=examples); json.dump(out, open(sys.argv[3], 'w'), indent=1)
print('compared', total, 'changed', changed, '| routes with any difference:', {k: v for k, v in summ.items() if v['missing'] or v['added'] or v['changed']})
for e in examples[:12]: print(e)
