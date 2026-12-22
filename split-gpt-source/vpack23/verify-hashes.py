#!/usr/bin/env python3
"""Fail-closed hash verification for vpack23 HASHES.csv + LOG-SHA256.csv."""
import csv, hashlib, os, sys
here = os.path.dirname(os.path.abspath(__file__))
total = mismatch = 0
for name in ('HASHES.csv', 'LOG-SHA256.csv'):
    p = os.path.join(here, name)
    if not os.path.isfile(p) or os.path.getsize(p) == 0:
        print(f'FAIL missing_or_empty {name}'); sys.exit(1)
    rows = list(csv.DictReader(open(p, encoding='utf-8')))
    if not rows:
        print(f'FAIL header_only {name}'); sys.exit(1)
    seen = set()
    for r in rows:
        total += 1
        rel = r['path']
        if rel in seen:
            mismatch += 1; print('FAIL duplicate', rel); continue
        seen.add(rel)
        fp = os.path.join(here, rel)
        if not os.path.isfile(fp):
            mismatch += 1; print('FAIL missing', rel); continue
        data = open(fp, 'rb').read()
        if len(data) != int(r['bytes']) or hashlib.sha256(data).hexdigest() != r['sha256']:
            mismatch += 1; print('FAIL mismatch', rel)
print(f'VERIFY total={total} mismatch={mismatch}')
sys.exit(0 if mismatch == 0 else 1)
