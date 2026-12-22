#!/usr/bin/env python3
"""Fail-closed hash manifest verifier: missing/empty/reduced/duplicate/
malformed/extra/content-tamper all exit 1. Exact count + path set forced."""
import hashlib, os, re, sys
P = os.path.dirname(os.path.abspath(__file__))
SPEC = {
 'HASHES.csv': ['README.md','REPORT-V04.md','SUMMARY.json','gate-v04.cjs','neg-test.cjs','verify-hashes.py'],
 'LOG-SHA256.csv': ['logs/cleanclone-raw.log','logs/gate.stderr.log','logs/gate.stdout.log','logs/neg.stderr.log','logs/neg.stdout.log','logs/verify-hashes.stderr.log','logs/verify-hashes.stdout.log'],
}
bad = 0; total = 0
for name, expected in SPEC.items():
    fp = os.path.join(P, name)
    if not os.path.exists(fp):
        print('MISMATCH ' + name + ' missing'); bad += 1; continue
    raw = open(fp, encoding='utf-8').read()
    if not raw.strip():
        print('MISMATCH ' + name + ' empty'); bad += 1; continue
    lines = raw.replace('\r\n', '\n').rstrip('\n').split('\n')
    if lines[0] != 'path,bytes,sha256':
        print('MISMATCH ' + name + ' bad-header'); bad += 1
    rows = lines[1:]
    if len(rows) != len(expected):
        print(f'MISMATCH {name} row-count={len(rows)} expected={len(expected)}'); bad += 1
    seen = set()
    for line in rows:
        total += 1
        parts = line.split(',')
        if len(parts) != 3:
            print('MISMATCH malformed:' + line[:60]); bad += 1; continue
        rel, bytes_s, sha = parts
        if rel in seen:
            print('MISMATCH duplicate:' + rel); bad += 1
        seen.add(rel)
        if rel not in expected:
            print('MISMATCH unexpected-path:' + rel); bad += 1; continue
        if not re.fullmatch(r'0|[1-9][0-9]*', bytes_s):
            print('MISMATCH bad-bytes:' + rel); bad += 1; continue
        if not re.fullmatch(r'[0-9a-f]{64}', sha):
            print('MISMATCH bad-sha256:' + rel); bad += 1; continue
        f = os.path.join(P, rel)
        ok = os.path.exists(f) and os.path.getsize(f) == int(bytes_s) and \
            hashlib.sha256(open(f, 'rb').read()).hexdigest() == sha
        print(('OK ' if ok else 'MISMATCH ') + rel)
        if not ok: bad += 1
    for rel in expected:
        if rel not in seen:
            print('MISMATCH missing-record:' + rel); bad += 1
print(f'verify total={total} mismatch={bad}')
sys.exit(1 if bad else 0)
