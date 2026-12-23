#!/usr/bin/env python3
"""Generate setup-digest-manifest.json from real published Setup files.
Paths resolve relative to this script or explicit env overrides, never a
maintainer workstation. Usage: gen-digest-manifest.py <ver>=<setup.exe> [...]
Downloaded 8MB shards must be under <setup-dir>/setup-parts/setup1..18/.
Python/Node/sha256sum three implementations must agree; sha256sum
missing or mismatch exits non-zero without writing (no 2-impl manifest).
"""
import hashlib, json, os, pathlib, shutil, subprocess, sys
HERE = pathlib.Path(__file__).resolve().parent

def sha256_file(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        while True:
            chunk = f.read(1024 * 1024)
            if not chunk: break
            h.update(chunk)
    return h.hexdigest()

def main():
    if len(sys.argv) < 2:
        print('usage: gen-digest-manifest.py <ver>=<setup.exe> [...]'); return 2
    node = os.environ.get('DSCJ_NODE') or shutil.which('node')
    if not node:
        print('node executable not found'); return 2
    parser = pathlib.Path(os.environ.get(
        'DSCJ_PE_IDENTITY', HERE / 'source' / 'app' / 'pe-identity.js'))
    if not parser.is_file():
        alt = HERE.parent.parent / '.dscj-build' / 'app' / 'pe-identity.js'
        if alt.is_file(): parser = alt
    if not parser.is_file():
        print('PE parser not found:', parser); return 2
    entries = []
    for arg in sys.argv[1:]:
        ver, p = arg.split('=', 1)
        setup = pathlib.Path(p).expanduser().resolve()
        py = json.loads(subprocess.check_output(
            [sys.executable, str(HERE / 'recalc-setup-digests.py'), ver, str(setup)],
            text=True, encoding='utf-8'))[0]
        nd = json.loads(subprocess.check_output(
            [node, str(HERE / 'recalc-setup-digests.cjs'), ver, str(setup)],
            text=True, encoding='utf-8'))[0]
        assert py == nd, ver
        implementations = ['python-hashlib', 'node-crypto']
        sha256sum = shutil.which('sha256sum')
        assert sha256sum, 'sha256sum required: three implementations must agree'
        core = subprocess.check_output([sha256sum, str(setup)], text=True, encoding='utf-8').split()[0]
        assert core == py['sha256'], ver
        implementations.append('coreutils-sha256sum')
        parts_dir = setup.parent / 'setup-parts'
        for i, part in enumerate(py['parts'], 1):
            cands = list((parts_dir / ('setup%s' % i)).glob('*.part*'))
            assert len(cands) == 1, (ver, i, cands)
            pf = cands[0]
            assert sha256_file(pf) == part['sha256'] and pf.stat().st_size == part['size'], (ver, i)
        pe = json.loads(subprocess.check_output([node, '-e',
            "const {parsePeIdentity}=require(process.argv[1]);"
            "console.log(JSON.stringify(parsePeIdentity(require('fs').readFileSync(process.argv[2]))))",
            str(parser), str(setup)], text=True, encoding='utf-8'))
        py['pe'] = {k: pe.get(k) for k in ('fileVersion', 'productName', 'signed')}
        py['implementations'] = implementations
        entries.append(py)
        print(ver, py['size'], py['sha256'], 'parts', len(py['parts']),
              py['pe'], implementations, 'agree, parts match')
    manifest = {'generatedBy': 'recalc-setup-digests.py + recalc-setup-digests.cjs + sha256sum (three implementations agree)',
        'note': '真实已发布豪华版 Setup 原始文件复算; 分片与下载 setup-parts 逐片一致; signed=false 如实, 无 Authenticode 发布方验证',
        'setups': entries}
    out = pathlib.Path(os.environ.get('DSCJ_DIGEST_MANIFEST_OUT',
                                      HERE / 'setup-digest-manifest.json'))
    out.write_text(json.dumps(manifest, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print('manifest written setups=', len(entries), 'path=', out)
    return 0

if __name__ == '__main__':
    sys.exit(main())
