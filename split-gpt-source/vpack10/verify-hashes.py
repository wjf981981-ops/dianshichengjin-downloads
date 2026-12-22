#!/usr/bin/env python3
"""Independent hash recalc for vpack9 manifests + vpack10 LOG-SHA256.
Usage (repo root): python3 split-gpt-source/vpack10/verify-hashes.py
Read-only. Exit 1 on any mismatch."""
import csv, hashlib, pathlib, sys
root = pathlib.Path(__file__).resolve().parents[2]
def check(manifest, base):
    rows = list(csv.DictReader(open(manifest)))
    bad = 0
    for r in rows:
        p = base / r['path']
        data = p.read_bytes() if p.exists() else b''
        h = hashlib.sha256(data).hexdigest()
        ok = p.exists() and len(data) == int(r['bytes']) and h == r['sha256']
        print(f"HASH {'OK' if ok else 'MISMATCH'} {r['path']} bytes={len(data)} sha256={h}")
        bad += not ok
    print(f"manifest={manifest.relative_to(root)} ok={len(rows)-bad}/{len(rows)} mismatch={bad}")
    return bad
bad = 0
bad += check(root/'split-gpt-source/vpack9/HASHES.csv', root/'split-gpt-source/vpack9')
bad += check(root/'split-gpt-source/vpack9/LOG-SHA256.csv', root/'split-gpt-source/vpack9')
bad += check(root/'split-gpt-source/vpack10/LOG-SHA256.csv', root/'split-gpt-source/vpack10')
print('RESULT ' + ('PASS' if bad == 0 else f'FAIL mismatch={bad}'))
sys.exit(1 if bad else 0)
