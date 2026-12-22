#!/usr/bin/env python3
"""Fail-closed hash verification for vpack18 exact manifest sets."""
import csv, hashlib, os, sys
PACK = os.path.dirname(os.path.abspath(__file__))
SPEC = {
    'HASHES.csv': ['README.md','REPORT.md','SUMMARY.json','gate-v18.cjs','neg-test.cjs','verify-hashes.py','834-RERUN.csv','domain-pathset.csv'],
    'LOG-SHA256.csv': ['logs/cleanclone-raw.log','logs/gate.stderr.log','logs/gate.stdout.log','logs/neg.stderr.log','logs/neg.stdout.log','logs/verify-hashes.stderr.log','logs/verify-hashes.stdout.log'],
}
bad = []
total = 0
for name, expected in SPEC.items():
    fp = os.path.join(PACK, name)
    if not os.path.exists(fp):
        bad.append(f'{name}:missing'); continue
    rows = list(csv.reader(open(fp, newline='', encoding='utf-8')))
    if not rows or rows[0] != ['path','bytes','sha256']:
        bad.append(f'{name}:bad-header'); continue
    data = rows[1:]
    if len(data) != len(expected):
        bad.append(f'{name}:row-count={len(data)} expected={len(expected)}')
    seen = set()
    for r in data:
        total += 1
        if len(r) != 3:
            bad.append(f'{name}:malformed:{r}'); continue
        rel, bytes_s, sha = r
        if rel in seen: bad.append(f'{name}:duplicate:{rel}')
        seen.add(rel)
        if rel not in expected: bad.append(f'{name}:unexpected-path:{rel}')
        f = os.path.join(PACK, rel)
        if not os.path.exists(f):
            bad.append(f'{name}:missing-file:{rel}'); continue
        content = open(f,'rb').read()
        if str(len(content)) != bytes_s or hashlib.sha256(content).hexdigest() != sha:
            bad.append(f'{name}:content-mismatch:{rel}')
    for rel in expected:
        if rel not in seen: bad.append(f'{name}:missing-record:{rel}')
print(f'VERIFY total={total} mismatch={len(bad)}')
for b in bad: print('FAIL', b)
print('RESULT ' + ('FAIL' if bad else 'PASS'))
sys.exit(1 if bad else 0)
