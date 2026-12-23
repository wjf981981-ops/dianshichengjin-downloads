#!/usr/bin/env python3
"""Full-codepoint reproducible NFC + casefold test (fix35).

Loads casefold()/nfc() from verify-hashes.py (pinned tables only)
and checks, against Python unicodedata pinned to Unicode 15.0.0
(asserted; other versions FAIL rather than silently compare):
  - every code point 0x00..0x10FFFF single-char NFC and casefold
  - every canonical decomposition string (2061) NFC round-trip
  - every Hangul syllable (11172) NFC
  - combining-mark ordering: all ordered pairs of distinct-CCC
    marks after 'a', NFC equality
Exit 0 only if all equal.
"""
import pathlib, sys, unicodedata
W = pathlib.Path(__file__).resolve().parent
# Fail-closed oracle (fix35, GPT fix34 blocker): a unicodedata
# version other than exactly 15.0.0 FAILS before any comparison;
# the oracle is never silently skipped. --simulate-oracle-version
# only proves the fail-closed path; it cannot bypass a mismatch.
simulate = None
if '--simulate-oracle-version' in sys.argv:
    simulate = sys.argv[sys.argv.index('--simulate-oracle-version') + 1]
actual = unicodedata.unidata_version
effective = simulate or actual
print('unicodedata', actual, 'effective', effective)
if actual != '15.0.0' or effective != '15.0.0':
    print('FAIL oracle-version actual=%s effective=%s want=15.0.0'
          % (actual, effective))
    sys.exit(2)
src = (W / 'verify-hashes.py').read_text(encoding='utf-8')
head = src.split('root = pathlib.Path')[0]
ns = {}
exec(head, ns)
casefold, nfc, DECOMP, CCC = ns['casefold'], ns['nfc'], ns['DECOMP'], ns['CCC']
bad = 0
for cp in range(0x110000):
    if 0xD800 <= cp <= 0xDFFF:
        continue
    s = chr(cp)
    if (nfc(s) != unicodedata.normalize('NFC', s) or casefold(s) != s.casefold()):
        bad += 1
        if bad < 5:
            print('MISMATCH single', hex(cp))
print('singles checked', 0x110000 - 0x800, 'bad', bad)
for cp, ds in DECOMP.items():
    s = ''.join(map(chr, ds))
    if nfc(s) != unicodedata.normalize('NFC', s):
        bad += 1; print('MISMATCH decomp', hex(cp))
print('decomp strings', len(DECOMP), 'bad', bad)
for cp in range(0xAC00, 0xAC00 + 11172):
    s = chr(cp)
    if nfc(s) != unicodedata.normalize('NFC', s):
        bad += 1; print('MISMATCH hangul', hex(cp))
print('hangul 11172 bad', bad)
marks = {}
for cp, cc in CCC.items():
    marks.setdefault(cc, cp)
vals = sorted(marks)
pairs = 0
for a in vals:
    for b in vals:
        if a == b:
            continue
        s = 'a' + chr(marks[a]) + chr(marks[b])
        pairs += 1
        if nfc(s) != unicodedata.normalize('NFC', s):
            bad += 1; print('MISMATCH order', a, b)
print('ccc-order pairs', pairs, 'bad', bad)

# --- official NFC_QC (DerivedNormalizationProps 15.0.0) ---
qc = {}
for raw in (W / 'unicode-official/DerivedNormalizationProps.txt').read_text().splitlines():
    line = raw.split('#')[0].strip()
    if not line:
        continue
    f = [x.strip() for x in line.split(';')]
    if len(f) >= 3 and f[1] == 'NFC_QC':
        lo, _, hi = f[0].partition('..')
        for cp in range(int(lo, 16), int(hi or lo, 16) + 1):
            qc[cp] = f[2]
qbad = 0
for cp in range(0x110000):
    if 0xD800 <= cp <= 0xDFFF:
        continue
    v = qc.get(cp, 'Y')
    s = chr(cp)
    if v == 'Y' and nfc(s) != s:
        qbad += 1
    if v == 'N' and nfc(s) == s:
        qbad += 1
    if nfc(nfc(s)) != nfc(s):
        qbad += 1
print('NFC_QC entries', len(qc), 'bad', qbad)
bad += qbad
print('UNICODE-FULL-OFFICIAL', 'PASS' if bad == 0 else 'FAIL')
sys.exit(0 if bad == 0 else 1)
