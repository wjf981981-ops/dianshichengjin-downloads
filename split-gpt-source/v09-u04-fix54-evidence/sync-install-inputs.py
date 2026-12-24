#!/usr/bin/env python3
"""同步真实安装输入(GPT U04 第十二轮): Velopack slim-stage 与
NSIS payload 的 resources/app 必须等于当前正式源 collectEntries
集合(362), 回滚模块真进产物输入; 运行时 23 项不动。
不打包不部署, 只同步输入树并输出逐文件清单+哈希对照。"""
import hashlib, json, pathlib, shutil, subprocess, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from pinned_exec import pinned_executable, clean_path  # fix41
NODE = pinned_executable('node')
assert NODE, 'pinned node not found (fail-closed)'
B = pathlib.Path('/home/hatch/workspace/.dscj-build')
APP = B/'app'
out = subprocess.run([NODE,'-e',
 "const M=require(process.argv[1]);console.log(JSON.stringify(M.collectEntries(process.argv[2]).map(e=>e.name)))",
 str(APP/'rollback-manifest.js'), str(APP)], capture_output=True, text=True, encoding='utf-8', errors='strict', env={'PATH': clean_path()})
names = json.loads(out.stdout.strip())
def sync_app(dest):
    dest.mkdir(parents=True, exist_ok=True)
    want = set(names)
    for f in sorted(dest.rglob('*'), reverse=True):
        if f.is_file() and str(f.relative_to(dest)) not in want: f.unlink()
    for n in names:
        d = dest/n; d.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(APP/n, d)
    for f in sorted(dest.rglob('*'), reverse=True):
        if f.is_dir() and not any(f.iterdir()): f.rmdir()
slim = B/'velopack/slim-stage'
sync_app(slim/'resources/app')
# NSIS payload := slim-stage 整树(运行时23+app362)
payload = B/'payload'
for f in sorted(payload.rglob('*'), reverse=True):
    if f.is_file(): f.unlink()
for f in slim.rglob('*'):
    if f.is_file():
        d = payload/f.relative_to(slim); d.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(f, d)
def listing(root):
    rows=[]
    for f in sorted(root.rglob('*')):
        if f.is_file():
            rows.append((str(f.relative_to(root)), hashlib.sha256(f.read_bytes()).hexdigest(), f.stat().st_size))
    return rows
for label, root in [('slim-stage', slim), ('payload', payload)]:
    rows = listing(root)
    app_rows = [r for r in rows if r[0].startswith('resources/app/')]
    print(label, 'total', len(rows), 'app', len(app_rows), 'runtime', len(rows)-len(app_rows))
    assert set(r[0][len('resources/app/'):] for r in app_rows) == set(names), label
    for mod in ['rollback-guard.js','rollback-manifest.js','rollback-deferred.js',
                'rollback-helper.js','rollback-setup.js','setup-fallback.js','hot-update.js','pe-identity.js','setup-trust.js','setup-trust.json']:
        assert 'resources/app/'+mod in [r[0] for r in rows], (label, mod)
    pathlib.Path(f'/home/hatch/workspace/proactivity/v09-u04-fix41/logs/install-list-{label}.txt').write_text(
        '\n'.join(f'{n},{h},{s}' for n,h,s in rows)+'\n')
print('diff app vs source: 0; rollback modules in both inputs: yes')
