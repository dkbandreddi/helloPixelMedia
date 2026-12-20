# Consistent size method: sum of file sizes in bytes (apparent size, not disk blocks), skipping .DS_Store. Same function for every number, before and after.
import os, sys, json, subprocess
def tree(path, skip=()):
    n = b = 0
    for r, ds, fs in os.walk(path):
        ds[:] = [d for d in ds if os.path.join(r, d) not in skip]
        for f in fs:
            if f == '.DS_Store': continue
            p = os.path.join(r, f)
            if os.path.islink(p): continue
            n += 1; b += os.path.getsize(p)
    return dict(files=n, bytes=b, mb=round(b / 1048576, 2))
skip_wd = {'./.git', './node_modules'}
tracked = subprocess.check_output(['git', 'ls-files'], text=True).splitlines()
tb = sum(os.path.getsize(f) for f in tracked if os.path.isfile(f))
out = dict(
  working_dir_excl_git_and_node_modules=tree('.', skip_wd),
  working_dir_excl_git_node_modules_and_generated=tree('.', skip_wd | {'./dist', './shots', './graphify-out'}),
  tracked_files=dict(files=len(tracked), bytes=tb, mb=round(tb / 1048576, 2)),
  dist=tree('dist') if os.path.isdir('dist') else None,
  public=tree('public'),
  generated_dirs={d: tree(d) for d in ('dist', 'shots', 'graphify-out') if os.path.isdir(d)},
  top_level={d: tree(d) for d in sorted(os.listdir('.')) if os.path.isdir(d) and d not in ('.git', 'node_modules')},
)
if os.path.isdir('dist'):
    html = [os.path.join(r, f) for r, _, fs in os.walk('dist') for f in fs if f.endswith('.html')]
    out['dist_html_pages'] = sorted(p[5:] for p in html)
json.dump(out, open(sys.argv[1], 'w'), indent=1)
print(json.dumps({k: v for k, v in out.items() if k not in ('top_level', 'dist_html_pages', 'generated_dirs')}, indent=1)); print({k: v['mb'] for k, v in out['top_level'].items()}); print(out.get('dist_html_pages'))
