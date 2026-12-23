#!/usr/bin/env python3
"""fix35 full Unicode differential: Python impl vs Node impl vs
Unicode 15.0.0 oracle, over every code point and context class.

Fail-closed oracle: if unicodedata is not exactly 15.0.0 this
exits 2 with a FAIL line BEFORE any comparison -- it never
silently skips the oracle (GPT fix34 blocker). The
--simulate-oracle-version flag exists only so probe35 can prove
the fail-closed path; simulating 15.0.0 cannot bypass a real
version mismatch (both must be 15.0.0).

Categories (identical generation in unicode-full-test.cjs):
singles-nfc / singles-casefold (1112064 each), casefold-mappings
(1530), decomp-strings (2061), comp-pairs (941), hangul (11172),
ccc-order, nfc-qc-entries (1231), nfc-qc-m-contexts (M=111:
alone / composing / noncomposing / equal-CCC blocked),
path-vector-dupkeys. Per category the SHA-256 over
"inHex>outHex" lines must match Python impl == Node impl, and
every Python output must equal the 15.0.0 oracle (NFC via
unicodedata.normalize, casefold via str.casefold)."""
import hashlib, json, os, pathlib, subprocess, sys, unicodedata
W = pathlib.Path(__file__).resolve().parent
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
ns = {}
exec(src.split('root = pathlib.Path')[0], ns)
casefold, nfc = ns['casefold'], ns['nfc']
CASEFOLD, DECOMP, CCC, COMP = (ns['CASEFOLD'], ns['DECOMP'],
                               ns['CCC'], ns['COMP'])

def qc_map():
    qc = {}
    for raw in (W / 'unicode-official/DerivedNormalizationProps.txt'
                ).read_text().splitlines():
        f = [x.strip() for x in raw.split('#')[0].split(';')]
        if len(f) >= 3 and f[1] == 'NFC_QC':
            lo, _, hi = f[0].partition('..')
            for cp in range(int(lo, 16), int(hi or lo, 16) + 1):
                qc[cp] = f[2]
    return qc

def m_contexts(qc):
    seconds = {}
    for k, v in COMP.items():
        seconds.setdefault(k % 0x110000, []).append(
            (k // 0x110000, v[0]))
    for lst in seconds.values():
        lst.sort()
    m_list = sorted(cp for cp, v in qc.items() if v == 'M')
    cases = []
    sem = {'m': len(m_list), 'aloneUnchanged': 0,
           'composingChanged': 0, 'noncomposingUnchanged': 0,
           'blocked': 0, 'blockedNotComposed': 0}
    for cp in m_list:
        alone = [ord(c) for c in nfc(chr(cp))]
        cases.append(([cp], alone))
        if alone == [cp]:
            sem['aloneUnchanged'] += 1
        if cp in seconds:
            starter, composed = seconds[cp][0]
        elif 0x1161 <= cp <= 0x1175:
            starter, composed = 0x1100, 0xAC00 + (cp - 0x1161) * 28
        elif 0x11A8 <= cp <= 0x11C2:
            starter, composed = 0xAC00, 0xAC00 + (cp - 0x11A7)
        else:
            raise SystemExit('no composing starter for M %x' % cp)
        comp_out = [ord(c) for c in nfc(chr(starter) + chr(cp))]
        cases.append(([starter, cp], comp_out))
        if comp_out != [starter, cp]:
            sem['composingChanged'] += 1
        noncomp = None
        for cand in (0x62, 0x20, 0x61, 0x3B2, 0x4E2D):
            out = [ord(c) for c in nfc(chr(cand) + chr(cp))]
            if out == [cand, cp]:
                noncomp = (cand, out)
                break
        if noncomp is None:
            raise SystemExit('no noncomposing ctx %x' % cp)
        cases.append(([noncomp[0], cp], noncomp[1]))
        sem['noncomposingUnchanged'] += 1
        cc = CCC.get(cp, 0)
        if cc > 0 and cp in seconds:
            blockers = [o for o, c in CCC.items()
                        if c == cc and o != cp]
            if blockers:
                blocker = min(blockers)
                inp = [starter, blocker, cp]
                out = [ord(c) for c in
                       nfc(''.join(map(chr, inp)))]
                cases.append((inp, out))
                sem['blocked'] += 1
                if out != [composed] and cp in out:
                    sem['blockedNotComposed'] += 1
    return cases, sem

def categories():
    qc = qc_map()
    singles = [cp for cp in range(0x110000)
               if not 0xD800 <= cp <= 0xDFFF]
    yield 'singles-nfc', 'nfc', (
        ([cp], [ord(c) for c in nfc(chr(cp))]) for cp in singles)
    yield 'singles-casefold', 'casefold', (
        ([cp], [ord(c) for c in casefold(chr(cp))])
        for cp in singles)
    yield 'casefold-mappings', 'casefold', (
        ([cp], [ord(c) for c in casefold(chr(cp))])
        for cp in sorted(CASEFOLD))
    yield 'decomp-strings', 'nfc', (
        (DECOMP[cp], [ord(c) for c in
                      nfc(''.join(map(chr, DECOMP[cp])))])
        for cp in sorted(DECOMP))
    yield 'comp-pairs', 'nfc', (
        ([k // 0x110000, k % 0x110000],
         [ord(c) for c in nfc(chr(k // 0x110000) +
                              chr(k % 0x110000))])
        for k in sorted(COMP))
    yield 'hangul', 'nfc', (
        ([cp], [ord(c) for c in nfc(chr(cp))])
        for cp in range(0xAC00, 0xAC00 + 11172))
    marks = {}
    for cp, cc in CCC.items():
        marks.setdefault(cc, cp)
    vals = sorted(marks)
    yield 'ccc-order', 'nfc', (
        ([0x61, marks[a], marks[b]],
         [ord(c) for c in nfc('a' + chr(marks[a]) + chr(marks[b]))])
        for a in vals for b in vals if a != b)
    yield 'nfc-qc-entries', 'nfc', (
        ([cp], [ord(c) for c in nfc(chr(cp))]) for cp in sorted(qc))
    cases, sem = m_contexts(qc)
    yield 'nfc-qc-m-contexts', 'nfc', iter(cases)
    vec = json.loads((W / 'unicode-path-vectors.json')
                     .read_text(encoding='utf-8'))
    yield 'path-vector-dupkeys', 'dupkey', (
        ([ord(c) for c in p],
         [ord(c) for c in nfc(casefold(p))])
        for c in vec['cases'] for p in c['paths'])
    return sem

py_results = {}
oracle_bad = 0
sem_holder = []
gen = categories()
while True:
    try:
        name, kind, cases = next(gen)
    except StopIteration as stop:
        sem_holder.append(stop.value)
        break
    h = hashlib.sha256()
    count = 0
    for inp, out in cases:
        h.update((','.join('%x' % x for x in inp) + '>' +
                  ','.join('%x' % x for x in out) + '\n').encode())
        count += 1
        s = ''.join(map(chr, inp))
        if kind == 'nfc':
            want = unicodedata.normalize('NFC', s)
        elif kind == 'casefold':
            want = s.casefold()
        else:
            want = unicodedata.normalize('NFC', s.casefold())
        if [ord(c) for c in want] != out:
            oracle_bad += 1
            if oracle_bad < 5:
                print('ORACLE-MISMATCH', name,
                      ','.join('%x' % x for x in inp))
    py_results[name] = (count, h.hexdigest())
    print('py', name, count, h.hexdigest())
sem = sem_holder[0]
print('py nfc-qc-m-semantics', json.dumps(sem, sort_keys=True))
print('oracle mismatches', oracle_bad)

node = os.environ.get('DSCJ_NODE') or 'node'
r = subprocess.run([node, str(W / 'unicode-full-test.cjs')],
                   capture_output=True, text=True)
sys.stdout.write(r.stdout)
if r.returncode != 0:
    print('FAIL node helper exit', r.returncode)
    sys.stdout.write(r.stderr)
    sys.exit(1)
node_results = {}
node_sem = None
for line in r.stdout.splitlines():
    obj = json.loads(line)
    if 'sha256' in obj:
        node_results[obj['category']] = (obj['count'], obj['sha256'])
    elif obj.get('category') == 'nfc-qc-m-semantics':
        node_sem = {k: obj[k] for k in sem}
bad = 0
for name, want in py_results.items():
    got = node_results.get(name)
    ok = got == want
    print('diff', name, 'count', want[0],
          'py=node' if ok else 'MISMATCH node=%r' % (got,))
    if not ok:
        bad += 1
if node_sem != sem:
    print('MISMATCH m-semantics node=%r py=%r' % (node_sem, sem))
    bad += 1
want_sem = {'m': 111, 'aloneUnchanged': 111,
            'composingChanged': 111, 'noncomposingUnchanged': 111,
            'blocked': 37, 'blockedNotComposed': 37}
if sem != want_sem:
    print('MISMATCH m-semantics expected', want_sem)
    bad += 1
bad += oracle_bad
print('UNICODE-DIFFERENTIAL', 'PASS' if bad == 0 else 'FAIL',
      'categories', len(py_results))
sys.exit(0 if bad == 0 else 1)
