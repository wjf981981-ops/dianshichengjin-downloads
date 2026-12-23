#!/usr/bin/env python3
"""Fetch the 14 published 22MB Setup shards and independently recalc them.

Default mode downloads the exact HTTPS URLs in setup-sources.json.  Every
shard must match setup-digest-manifest.json by size and SHA-256; shards are
then concatenated in order and the whole file is checked by Python hashlib,
Node crypto, and the strict PE identity parser shipped in source/app.
Any mismatch exits non-zero.  Downloaded binaries are working files only and
are not evidence artifacts.

Offline maintainer check:
  fetch-recalc-setup-shards.py --offline-root <root> --out <dir>
where <root>/<version>/setup1..7/<shard-name> already exists.
"""
import argparse
import hashlib
import json
import os
import pathlib
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.request

HERE = pathlib.Path(__file__).resolve().parent
CHUNK = 1024 * 1024


def fail(message):
    print('FAIL ' + message, flush=True)
    raise SystemExit(1)


def sha256_file(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        while True:
            chunk = f.read(CHUNK)
            if not chunk:
                break
            h.update(chunk)
    return h.hexdigest()


def download(url, dest, expected_size):
    if not url.startswith('https://'):
        fail('non-https shard url ' + url)
    tmp = dest.with_name(dest.name + '.tmp')
    last = None
    for attempt in range(1, 4):
        try:
            req = urllib.request.Request(
                url, headers={'User-Agent': 'v09-u04-fix18-independent-rerun'})
            total = 0
            with urllib.request.urlopen(req, timeout=180) as res, open(tmp, 'wb') as out:
                if getattr(res, 'status', 200) != 200:
                    raise OSError('HTTP %s' % res.status)
                while True:
                    chunk = res.read(CHUNK)
                    if not chunk:
                        break
                    total += len(chunk)
                    if total > expected_size:
                        raise OSError('shard larger than manifest')
                    out.write(chunk)
                out.flush()
                os.fsync(out.fileno())
            if total != expected_size:
                raise OSError('shard size %s != %s' % (total, expected_size))
            os.replace(tmp, dest)
            return
        except Exception as e:  # retry transient network failures only
            last = e
            try:
                tmp.unlink()
            except FileNotFoundError:
                pass
            print('retry %s attempt=%s error=%s' % (url, attempt, e), flush=True)
            if attempt < 3:
                time.sleep(attempt * 2)
    fail('download failed %s: %s' % (url, last))


def node_recalc(version, setup):
    node = os.environ.get('DSCJ_NODE') or shutil.which('node')
    if not node:
        fail('node executable not found')
    out = subprocess.check_output(
        [node, str(HERE / 'recalc-setup-digests.cjs'), version, str(setup)],
        text=True)
    return json.loads(out)[0]


def pe_identity(setup):
    node = os.environ.get('DSCJ_NODE') or shutil.which('node')
    parser = pathlib.Path(os.environ.get(
        'DSCJ_PE_IDENTITY', HERE / 'source' / 'app' / 'pe-identity.js'))
    if not node or not parser.is_file():
        fail('node or PE parser missing: %s' % parser)
    code = (
        "const fs=require('fs');"
        "const {parsePeIdentity}=require(process.argv[1]);"
        "const b=fs.readFileSync(process.argv[2]);"
        "console.log(JSON.stringify(parsePeIdentity(b)))")
    out = subprocess.check_output([node, '-e', code, str(parser), str(setup)],
                                  text=True)
    return json.loads(out)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default='setup-recalc-out')
    ap.add_argument('--offline-root')
    ap.add_argument('--sources', default=str(HERE / 'setup-sources.json'))
    ap.add_argument('--manifest', default=str(HERE / 'setup-digest-manifest.json'))
    args = ap.parse_args()

    sources = json.loads(pathlib.Path(args.sources).read_text(encoding='utf-8'))
    manifest = json.loads(pathlib.Path(args.manifest).read_text(encoding='utf-8'))
    expected = {s['version']: s for s in manifest['setups']}
    out_root = pathlib.Path(args.out).resolve()
    out_root.mkdir(parents=True, exist_ok=True)
    checked_shards = 0

    for source in sources['setups']:
        version = source['version']
        exp = expected.get(version)
        if not exp or len(source['shards']) != len(exp['parts']):
            fail('source/manifest shard count mismatch ' + version)
        work = out_root / version
        work.mkdir(parents=True, exist_ok=True)
        shard_paths = []
        for shard, part in zip(source['shards'], exp['parts']):
            dest = work / shard['name']
            if args.offline_root:
                src = (pathlib.Path(args.offline_root) / version /
                       ('setup%s' % shard['index']) / shard['name'])
                if not src.is_file():
                    fail('offline shard missing ' + str(src))
                if src.resolve() != dest.resolve():
                    shutil.copyfile(src, dest)
            else:
                download(shard['url'], dest, part['size'])
            size = dest.stat().st_size
            digest = sha256_file(dest)
            if size != part['size'] or digest != part['sha256']:
                fail('shard mismatch %s %s size=%s sha256=%s' %
                     (version, shard['name'], size, digest))
            checked_shards += 1
            shard_paths.append(dest)
            print('PASS shard %s %s size=%s sha256=%s' %
                  (version, shard['name'], size, digest), flush=True)

        setup = work / exp['filename']
        tmp = setup.with_name(setup.name + '.tmp')
        h256, h512, total = hashlib.sha256(), hashlib.sha512(), 0
        with open(tmp, 'wb') as out:
            for shard_path in shard_paths:
                with open(shard_path, 'rb') as f:
                    while True:
                        chunk = f.read(CHUNK)
                        if not chunk:
                            break
                        out.write(chunk)
                        h256.update(chunk)
                        h512.update(chunk)
                        total += len(chunk)
            out.flush()
            os.fsync(out.fileno())
        os.replace(tmp, setup)
        if total != exp['size'] or h256.hexdigest() != exp['sha256'] or \
                h512.hexdigest() != exp['sha512']:
            fail('whole setup python recalc mismatch ' + version)
        print('PASS whole-python %s size=%s sha256=%s sha512=%s' %
              (version, total, h256.hexdigest(), h512.hexdigest()), flush=True)

        node = node_recalc(version, setup)
        if node['size'] != exp['size'] or node['sha256'] != exp['sha256'] or \
                node['sha512'] != exp['sha512'] or node['parts'] != exp['parts']:
            fail('whole setup node recalc mismatch ' + version)
        print('PASS whole-node %s sha256=%s' % (version, node['sha256']),
              flush=True)

        pe = pe_identity(setup)
        got = {k: pe.get(k) for k in ('fileVersion', 'productName', 'signed')}
        if got != exp['pe']:
            fail('PE identity mismatch %s %r != %r' % (version, got, exp['pe']))
        print('PASS pe %s %s' % (version, json.dumps(got, ensure_ascii=False)),
              flush=True)

    if checked_shards != 14:
        fail('checked shard count %s != 14' % checked_shards)
    print('SUMMARY setup-shards PASS=%s FAIL=0' % checked_shards)
    return 0


if __name__ == '__main__':
    sys.exit(main())
