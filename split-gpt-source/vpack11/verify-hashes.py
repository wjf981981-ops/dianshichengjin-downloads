#!/usr/bin/env python3
"""Independent hash recalc: vpack9 + vpack10 manifests, and (when run from
a checkout containing it) vpack11 LOG-SHA256.
Usage: python3 split-gpt-source/vpack11/verify-hashes.py [repoRoot]
Read-only. Exit 1 on any mismatch."""
import csv, hashlib, pathlib, sys
root = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parents[2]
def check(manifest, base):
    if not manifest.exists():
        print(f"manifest={manifest} MISSING")
        return 1
    rows = list(csv.DictReader(open(manifest)))
    bad = 0
    for r in rows:
        p = base / r['path']
        data = p.read_bytes() if p.exists() else b''
        h = hashlib.sha256(data).hexdigest()
        ok = p.exists() and len(data) == int(r['bytes']) and h == r['sha256']
        print(f"HASH {'OK' if ok else 'MISMATCH'} {base.name}/{r['path']} bytes={len(data)} sha256={h}")
        bad += not ok
    try:
        rel = manifest.relative_to(root)
    except ValueError:
        rel = manifest
    print(f"manifest={rel} ok={len(rows)-bad}/{len(rows)} mismatch={bad}")
    return bad
bad = 0
for v in ('vpack9', 'vpack10'):
    bad += check(root/f'split-gpt-source/{v}/HASHES.csv', root/f'split-gpt-source/{v}')
    bad += check(root/f'split-gpt-source/{v}/LOG-SHA256.csv', root/f'split-gpt-source/{v}')
# vpack11 own log manifest: beside this script if present, else in repo
here = pathlib.Path(__file__).resolve().parent
for cand in (here/'LOG-SHA256.csv', root/'split-gpt-source/vpack11/LOG-SHA256.csv'):
    if cand.exists():
        bad += check(cand, cand.parent)
        break
print('RESULT ' + ('PASS' if bad == 0 else f'FAIL mismatch={bad}'))
sys.exit(1 if bad else 0)
