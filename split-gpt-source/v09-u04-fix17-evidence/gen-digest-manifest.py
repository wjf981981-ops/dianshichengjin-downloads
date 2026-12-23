#!/usr/bin/env python3
"""生成 setup-digest-manifest.json: 对真实已发布 Setup 用
Python/Node/coreutils 三实现复算并逐片核对下载分片,
任一不一致退出非零不写清单。路径经 argv 传入:
  gen-digest-manifest.py <ver>=<setup.exe> [...]"""
import json, subprocess, pathlib, sys
entries = []
for arg in sys.argv[1:]:
    ver, p = arg.split('=', 1)
    py = json.loads(subprocess.check_output(
        ['python3', 'recalc-setup-digests.py', ver, p]))[0]
    nd = json.loads(subprocess.check_output(
        ['node', 'recalc-setup-digests.cjs', ver, p]))[0]
    core = subprocess.check_output(['sha256sum', p]).decode().split()[0]
    assert py == nd and core == py['sha256'], ver
    parts_dir = pathlib.Path(p).parent / 'setup-parts'
    for i, part in enumerate(py['parts'], 1):
        cands = list((parts_dir / f'setup{i}').glob('*.part*'))
        assert len(cands) == 1, (ver, i, cands)
        pf = cands[0]
        h = subprocess.check_output(['sha256sum', str(pf)]).decode().split()[0]
        assert h == part['sha256'] and pf.stat().st_size == part['size'], (ver, i)
    pe = json.loads(subprocess.check_output(['node', '-e',
        "const {parsePeIdentity}=require(process.argv[1]);"
        "console.log(JSON.stringify(parsePeIdentity(require('fs').readFileSync(process.argv[2]))))",
        '/home/hatch/workspace/.dscj-build/app/pe-identity.js', p]))
    py['pe'] = {k: pe.get(k) for k in ('fileVersion', 'productName', 'signed')}
    py['implementations'] = ['python-hashlib', 'node-crypto', 'coreutils-sha256sum']
    entries.append(py)
    print(ver, py['size'], py['sha256'], 'parts', len(py['parts']),
          py['pe'], 'three-impl agree, parts match')
manifest = {'generatedBy': 'recalc-setup-digests.py + recalc-setup-digests.cjs + sha256sum (three implementations agree)',
            'note': '真实已发布豪华版 Setup 原始文件复算; 分片与下载 setup-parts 逐片一致; signed=false 如实, 无 Authenticode 发布方验证',
            'setups': entries}
pathlib.Path('setup-digest-manifest.json').write_text(
    json.dumps(manifest, ensure_ascii=False, indent=1) + '\n')
print('manifest written setups=', len(entries))
