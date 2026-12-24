#!/usr/bin/env python3
"""Regenerate pinned Unicode 15.0.0 tables from official UCD files
in unicode-official/ and compare byte-for-byte with the strings
embedded in verify-hashes.py / verify-hashes.cjs (fix38, GPT
official-data blocker).

Sources (https://www.unicode.org/Public/15.0.0/ucd/):
  CaseFolding.txt            -> CASEFOLD (status C+F only)
  UnicodeData.txt            -> DECOMP (canonical, no <tag>),
                                CCC (combining class != 0)
  DerivedNormalizationProps.txt -> Full_Composition_Exclusion
COMP = primary composites: canonical decomposition of exactly 2
code points, not Full_Composition_Exclusion, and not a singleton
(1-code-point decompositions never compose). Hangul composition
is algorithmic in the verifiers, not tabled.
Exit 0 only if all four regenerated strings equal the embedded
strings in BOTH verifier implementations.
"""
import hashlib, pathlib, re, sys
W = pathlib.Path(__file__).resolve().parent
U = W / 'unicode-official'

def lines(name):
    for raw in (U / name).read_text(encoding='utf-8').splitlines():
        line = raw.split('#')[0].strip()
        if line:
            yield [p.strip() for p in line.split(';')]

casefold = {}
for cp, status, mapping, *_ in lines('CaseFolding.txt'):
    if status in ('C', 'F'):
        casefold[int(cp, 16)] = [int(x, 16) for x in mapping.split()]
decomp, ccc = {}, {}
for f in lines('UnicodeData.txt'):
    cp = int(f[0], 16)
    if f[5] and not f[5].startswith('<'):
        decomp[cp] = [int(x, 16) for x in f[5].split()]
    if int(f[3]) != 0:
        ccc[cp] = [int(f[3])]
excluded = set()
for f in lines('DerivedNormalizationProps.txt'):
    if f[1] == 'Full_Composition_Exclusion':
        lo, _, hi = f[0].partition('..')
        excluded.update(range(int(lo, 16), int(hi or lo, 16) + 1))
comp = {}
for cp, ds in decomp.items():
    if len(ds) == 2 and cp not in excluded:
        comp[ds[0] * 0x110000 + ds[1]] = [cp]

def encode(table):
    return ';'.join(f"{k:x}:" + ','.join(f"{v:x}" for v in table[k])
                    for k in sorted(table))

tables = {'CASEFOLD': casefold, 'DECOMP': decomp, 'CCC': ccc, 'COMP': comp}
regen = {n: encode(t) for n, t in tables.items()}
for n, t in tables.items():
    print(n, len(t), hashlib.sha256(regen[n].encode()).hexdigest())

def embedded(path, name):
    src = path.read_text(encoding='utf-8')
    m = re.search(r'(?m)^(?:const )?' + name + r'_DATA[ \t\r\n]*=[ \t\r\n]*\(?\n(.*?)(?:\n\)|;\n)',
                  src, re.S)
    assert m, (path, name)
    return ''.join(re.findall(r"'([^']*)'", m.group(1)))

ok = True
for impl in ('verify-hashes.py', 'verify-hashes.cjs'):
    for n in tables:
        got = embedded(W / impl, n)
        same = got == regen[n]
        ok &= same
        print(impl, n, 'MATCH' if same else f'MISMATCH emb={len(got)} regen={len(regen[n])}')
print('OFFICIAL-TABLES', 'PASS' if ok else 'FAIL')
sys.exit(0 if ok else 1)
