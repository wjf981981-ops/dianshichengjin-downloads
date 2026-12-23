#!/usr/bin/env python3
"""fix38 full Unicode differential: Python impl vs Node impl vs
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
import hashlib, json, os, pathlib, re, shutil, subprocess, sys, unicodedata
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from pinned_exec import pinned_executable, clean_path
W = pathlib.Path(__file__).resolve().parent

# --- fix38 strict Node-output parser (order/unique/total/category) ---
EXPECTED_CATEGORIES = [
    ('singles-nfc', 1112064), ('singles-casefold', 1112064),
    ('casefold-mappings', 1530), ('decomp-strings', 2061),
    ('comp-pairs', 941), ('hangul', 11172), ('ccc-order', 2970),
    ('nfc-qc-entries', 1231), ('nfc-qc-m-contexts', 370),
    ('path-vector-dupkeys', 45)]
EXPECTED_TOTAL = sum(c for _, c in EXPECTED_CATEGORIES)
EXPECTED_SEM = {'m': 111, 'aloneUnchanged': 111,
    'composingChanged': 111, 'noncomposingUnchanged': 111,
    'blocked': 37, 'blockedNotComposed': 37}

def _strict_obj(pairs):
    return ('__obj__', pairs)

def _bad_const(x):
    raise ValueError('non-finite-number:' + x)

def _parse_line(line):
    return json.loads(line, object_pairs_hook=_strict_obj,
        parse_constant=_bad_const,
        parse_int=lambda x: ('__int__', x),
        parse_float=lambda x: ('__float__', x))

def _obj_pairs(v, want_keys, what):
    if not (isinstance(v, tuple) and len(v) == 2 and v[0] == '__obj__'):
        raise ValueError(what + ':not-object')
    keys = [k for k, _ in v[1]]
    if keys != want_keys:
        raise ValueError(what + ':keys-order-or-set:' + ','.join(keys))
    return dict(v[1])

def _check_str(v, what):
    if not isinstance(v, str) or not v:
        raise ValueError(what + ':not-nonempty-string')
    for ch in v:
        o = ord(ch)
        if 0xD800 <= o <= 0xDFFF or o > 0x10FFFF or o < 0x20 or 0x7F <= o <= 0x9F:
            raise ValueError(what + ':illegal-scalar')
    return v

def _check_int(v, what, want=None):
    # fix38 number-lexeme boundary: only the exact canonical
    # lexeme captured by parse_int is accepted -- no -0, no
    # leading zero/plus/exponent/float, at most 15 digits
    # (inside JS safe-integer range), never a bare int/float.
    if not (isinstance(v, tuple) and len(v) == 2
            and v[0] == '__int__' and isinstance(v[1], str)
            and re.fullmatch(r'0|[1-9][0-9]{0,14}', v[1])):
        raise ValueError(what + ':bad-integer-lexeme %r' % (v,))
    iv = int(v[1])
    if want is not None and iv != want:
        raise ValueError(what + ':value %r want %r' % (iv, want))
    return iv

def parse_node_output(data):
    """Exact wire format: header, 9 categories, semantics,
    final category; 12 LF lines, no extras/duplicates/reorder."""
    if not isinstance(data, (bytes, bytearray)):
        raise ValueError('not-bytes')
    data = bytes(data)
    if len(data) > 1048576:
        raise ValueError('oversize')
    if data.startswith(b'\xef\xbb\xbf'):
        raise ValueError('bom')
    try:
        text = data.decode('utf-8', 'strict')
    except UnicodeDecodeError as e:
        raise ValueError('invalid-utf8:' + str(e))
    if '\r' in text or '\x00' in text:
        raise ValueError('cr-or-nul')
    for ch in text:
        o = ord(ch)
        if 0xD800 <= o <= 0xDFFF:
            raise ValueError('lone-surrogate')
        if (o < 0x20 and ch != '\n') or 0x7F <= o <= 0x9F:
            raise ValueError('control-char')
    if not text.endswith('\n') or text.endswith('\n\n'):
        raise ValueError('final-newline')
    lines = text[:-1].split('\n')
    if len(lines) != 12:
        raise ValueError('line-count %d want 12' % len(lines))
    if any(not ln.strip() for ln in lines):
        raise ValueError('blank-line')
    objs = [_parse_line(ln) for ln in lines]
    head = _obj_pairs(objs[0], ['node', 'nodeUnicode'], 'header')
    _check_str(head['node'], 'header.node')
    _check_str(head['nodeUnicode'], 'header.nodeUnicode')
    if not re.fullmatch(r'v[0-9]+\.[0-9]+\.[0-9]+.*', head['node']):
        raise ValueError('header.node-format')
    results = {}
    order = [name for name, _ in EXPECTED_CATEGORIES]
    # positions: 1..9 first nine categories, 10 semantics, 11 last
    positions = [(i + 1, EXPECTED_CATEGORIES[i]) for i in range(9)]
    positions.append((11, EXPECTED_CATEGORIES[9]))
    for pos, (name, want_count) in positions:
        o = _obj_pairs(objs[pos], ['category', 'count', 'sha256'], name)
        if o['category'] != name:
            raise ValueError('order:pos%d got %r want %r'
                             % (pos, o['category'], name))
        o['count'] = _check_int(o['count'], name + '.count', want_count)
        if not isinstance(o['sha256'], str) or not re.fullmatch(
                r'[0-9a-f]{64}', o['sha256']):
            raise ValueError(name + '.sha256-format')
        if name in results:
            raise ValueError('duplicate-category:' + name)
        results[name] = (o['count'], o['sha256'])
    sem_keys = ['category'] + list(EXPECTED_SEM)
    sem_o = _obj_pairs(objs[10], sem_keys, 'semantics')
    if sem_o['category'] != 'nfc-qc-m-semantics':
        raise ValueError('order:semantics-position')
    sem = {}
    for k, want in EXPECTED_SEM.items():
        sem[k] = _check_int(sem_o[k], 'semantics.' + k, want)
    if list(results) != order:
        raise ValueError('category-order-or-unique')
    total = sum(c for c, _ in results.values())
    if total != EXPECTED_TOTAL:
        raise ValueError('total %d want %d' % (total, EXPECTED_TOTAL))
    return results, sem, total

def load_vectors_bytes(data):
    """Strict shared-vector loader: UTF-8, dup keys, key order,
    scalar/surrogate, number types, exact case/path totals."""
    if data.startswith(b'\xef\xbb\xbf'):
        raise ValueError('vectors:bom')
    try:
        text = data.decode('utf-8', 'strict')
    except UnicodeDecodeError as e:
        raise ValueError('vectors:invalid-utf8')
    for ch in text:
        o = ord(ch)
        if 0xD800 <= o <= 0xDFFF or 0x7F <= o <= 0x9F or \
                (o < 0x20 and ch not in '\t\n\r'):
            raise ValueError('vectors:control-or-c1')
    top = _obj_pairs(_parse_line(text), ['cases', 'note', 'spec'], 'vectors')
    _check_str(top['note'], 'vectors.note'); _check_str(top['spec'], 'vectors.spec')
    cases = top['cases']
    if not isinstance(cases, list) or len(cases) != 26:
        raise ValueError('vectors:case-count')
    names = set(); total_paths = 0
    out = []
    for i, raw in enumerate(cases):
        if not (isinstance(raw, tuple) and raw[0] == '__obj__'):
            raise ValueError('vectors:case-not-object')
        keys = [k for k, _ in raw[1]]
        base = ['expect', 'files', 'name', 'paths',
                'expectChecked', 'expectMismatch']
        if keys not in (base, base + ['expectMismatchWin32']):
            raise ValueError('vectors:case-keys-order-or-set:' +
                             ','.join(keys))
        c = dict(raw[1])
        if c['expect'] not in ('pass', 'reject'):
            raise ValueError('vectors:expect')
        _check_str(c['name'], 'vectors.name')
        if c['name'] in names:
            raise ValueError('vectors:duplicate-name')
        names.add(c['name'])
        for field in ('files', 'paths'):
            if not isinstance(c[field], list) or not c[field]:
                raise ValueError('vectors:' + field)
            for v in c[field]:
                _check_str(v, 'vectors.' + field)
        total_paths += len(c['paths'])
        for field in ('expectChecked', 'expectMismatch',
                      'expectMismatchWin32'):
            if field in c:
                c[field] = _check_int(c[field], 'vectors.' + field)
                if c[field] < 0:
                    raise ValueError('vectors:negative-' + field)
        out.append(c)
    if total_paths != 45:
        raise ValueError('vectors:path-total %d want 45' % total_paths)
    return {'cases': out}

def load_vectors():
    # fix38: pinned path only; no environment override can
    # redirect the vector file (subprocess/input injection).
    return load_vectors_bytes(
        (W / 'unicode-path-vectors.json').read_bytes())

def _synthetic_node_output():
    lines = [json.dumps({'node': 'v22.0.0', 'nodeUnicode': '15.1'},
                        separators=(',', ':'))]
    for name, count in EXPECTED_CATEGORIES[:9]:
        lines.append(json.dumps({'category': name, 'count': count,
            'sha256': 'a' * 64}, separators=(',', ':')))
    sem = {'category': 'nfc-qc-m-semantics'}
    sem.update(EXPECTED_SEM)
    lines.append(json.dumps(sem, separators=(',', ':')))
    name, count = EXPECTED_CATEGORIES[9]
    lines.append(json.dumps({'category': name, 'count': count,
        'sha256': 'b' * 64}, separators=(',', ':')))
    return ('\n'.join(lines) + '\n').encode()

def node_parser_selftest():
    valid = _synthetic_node_output()
    parse_node_output(valid)  # must accept
    lines = valid.decode().rstrip('\n').split('\n')
    def join(ls): return ('\n'.join(ls) + '\n').encode()
    def mut(idx, fn):
        ls = list(lines); ls[idx] = fn(ls[idx]); return join(ls)
    cases = []
    ls = list(lines); ls[1], ls[2] = ls[2], ls[1]
    cases.append(('category-reorder', join(ls)))
    ls = list(lines); ls[2] = ls[1]
    cases.append(('duplicate-category', join(ls)))
    cases.append(('missing-line', join(lines[:-1])))
    cases.append(('extra-line', join(lines + [lines[1]])))
    cases.append(('extra-category', join(lines[:11] + [lines[11].replace(
        'path-vector-dupkeys', 'extra-cat')])))
    cases.append(('semantics-reorder', join(
        lines[:10] + [lines[11], lines[10]])))
    cases.append(('header-missing', join(lines[1:])))
    cases.append(('count-float', mut(1, lambda x: x.replace(
        '"count":1112064', '"count":1112064.0'))))
    cases.append(('count-string', mut(1, lambda x: x.replace(
        '"count":1112064', '"count":"1112064"'))))
    cases.append(('count-bool', mut(1, lambda x: x.replace(
        '"count":1112064', '"count":true'))))
    cases.append(('count-negative', mut(1, lambda x: x.replace(
        '"count":1112064', '"count":-1'))))
    cases.append(('count-wrong-total', mut(1, lambda x: x.replace(
        '"count":1112064', '"count":1112063'))))
    cases.append(('count-nan', mut(1, lambda x: x.replace(
        '"count":1112064', '"count":NaN'))))
    cases.append(('count-infinity', mut(1, lambda x: x.replace(
        '"count":1112064', '"count":Infinity'))))
    cases.append(('count-leading-zero', mut(1, lambda x: x.replace(
        '"count":1112064', '"count":01112064'))))
    cases.append(('duplicate-json-key', mut(1, lambda x: x.replace(
        '"count":', '"count":1,"count":'))))
    cases.append(('key-order', mut(1, lambda x:
        '{"count":1112064,"category":"singles-nfc","sha256":"'
        + 'a' * 64 + '"}')))
    cases.append(('extra-key', mut(1, lambda x: x[:-1] + ',"x":1}')))
    cases.append(('missing-key', mut(1, lambda x:
        '{"category":"singles-nfc","count":1112064}')))
    cases.append(('sha-uppercase', mut(1, lambda x: x.replace(
        'a' * 64, 'A' * 64))))
    cases.append(('sha-short', mut(1, lambda x: x.replace(
        'a' * 64, 'a' * 63))))
    cases.append(('sha-nonhex', mut(1, lambda x: x.replace(
        'a' * 64, 'g' * 64))))
    cases.append(('surrogate-escape', mut(1, lambda x: x.replace(
        'singles-nfc', 'singles-\\ud800nfc'))))
    cases.append(('illegal-scalar-escape', mut(0, lambda x: x.replace(
        'v22.0.0', '\\udfff'))))
    cases.append(('invalid-utf8', valid.replace(b'singles', b'sing\xffles', 1)))
    cases.append(('utf8-surrogate-bytes', valid.replace(
        b'singles', b'sing\xed\xa0\x80les', 1)))
    cases.append(('bom', b'\xef\xbb\xbf' + valid))
    cases.append(('crlf', valid.replace(b'\n', b'\r\n')))
    cases.append(('no-final-newline', valid.rstrip(b'\n')))
    cases.append(('blank-line', valid + b'\n'))
    cases.append(('semantics-wrong', mut(10, lambda x: x.replace(
        '"blocked":37', '"blocked":36'))))
    cases.append(('semantics-float', mut(10, lambda x: x.replace(
        '"m":111', '"m":111.0'))))
    cases.append(('count-exponent', mut(1, lambda x: x.replace(
        '"count":1112064', '"count":1112064e0'))))
    cases.append(('count-plus', mut(1, lambda x: x.replace(
        '"count":1112064', '"count":+1112064'))))
    cases.append(('count-minus-zero', mut(10, lambda x: x.replace(
        '"m":111', '"m":-0'))))
    cases.append(('count-huge-lexeme', mut(1, lambda x: x.replace(
        '"count":1112064', '"count":9007199254740993'))))
    cases.append(('count-16-digit', mut(1, lambda x: x.replace(
        '"count":1112064', '"count":1112064000000000'))))
    cases.append(('count-dot-boundary', mut(1, lambda x: x.replace(
        '"count":1112064', '"count":1112064.'))))
    cases.append(('count-hex-boundary', mut(1, lambda x: x.replace(
        '"count":1112064', '"count":0x1112064'))))
    cases.append(('c1-raw-utf8', valid.replace(
        b'singles', b'sing\xc2\x85les', 1)))
    cases.append(('c1-escape', mut(1, lambda x: x.replace(
        'singles-nfc', 'singles\\u0085nfc'))))
    cases.append(('del-escape', mut(1, lambda x: x.replace(
        'singles-nfc', 'singles\\u007fnfc'))))
    rejected = 0
    for name, data in cases:
        try:
            parse_node_output(data)
        except Exception as e:
            rejected += 1
            print('reject', name, str(e)[:80])
        else:
            print('ACCEPTED-BAD', name)
    # vector fault injection (same strict rules, both loaders)
    vec_raw = (W / 'unicode-path-vectors.json').read_bytes()
    load_vectors_bytes(vec_raw)
    vec_cases = [
        ('vec-duplicate-key', vec_raw.replace(b'"cases":',
            b'"cases":[],"cases":', 1)),
        ('vec-invalid-utf8', vec_raw.replace(b'good-ascii',
            b'good-\xffascii', 1)),
        ('vec-surrogate-escape', vec_raw.replace(b'good-ascii',
            b'good-\\ud800ascii', 1)),
        ('vec-count-float', vec_raw.replace(b'"expectChecked":1',
            b'"expectChecked":1.0', 1)),
        ('vec-count-string', vec_raw.replace(b'"expectChecked":1',
            b'"expectChecked":"1"', 1)),
        ('vec-count-bool', vec_raw.replace(b'"expectChecked":1',
            b'"expectChecked":true', 1)),
        ('vec-count-negative', vec_raw.replace(b'"expectChecked":1',
            b'"expectChecked":-1', 1)),
        ('vec-key-order', vec_raw.replace(
            b'{"expect":"pass","files":', b'{"files":[],"expect":"pass","x":', 1)),
        ('vec-extra-key', vec_raw.replace(b'"expectMismatch":0}',
            b'"expectMismatch":0,"x":1}', 1)),
        ('vec-count-minus-zero', vec_raw.replace(
            b'"expectChecked":1', b'"expectChecked":-0', 1)),
        ('vec-count-exponent', vec_raw.replace(
            b'"expectChecked":1', b'"expectChecked":1e0', 1)),
        ('vec-count-huge', vec_raw.replace(
            b'"expectChecked":1',
            b'"expectChecked":9007199254740993', 1)),
        ('vec-count-plus', vec_raw.replace(
            b'"expectChecked":1', b'"expectChecked":+1', 1)),
        ('vec-count-leading-zero', vec_raw.replace(
            b'"expectChecked":1', b'"expectChecked":01', 1)),
        ('vec-c1-raw-utf8', vec_raw.replace(
            b'good-ascii', b'good-\xc2\x9fascii', 1)),
        ('vec-c1-escape', vec_raw.replace(
            b'good-ascii', b'good-\\u009fascii', 1)),
        ('vec-surrogate-utf8', vec_raw.replace(
            b'good-ascii', b'good-\xed\xa0\x80ascii', 1)),
    ]
    vec_rejected = 0
    for name, data in vec_cases:
        try:
            load_vectors_bytes(data)
        except Exception as e:
            vec_rejected += 1
            print('reject', name, str(e)[:80])
        else:
            print('ACCEPTED-BAD', name)
    ok = rejected == len(cases) and vec_rejected == len(vec_cases)
    print('node-parser-selftest valid=1 rejected=%d/%d '
          'vectors-rejected=%d/%d' % (rejected, len(cases),
          vec_rejected, len(vec_cases)))
    return 0 if ok else 1

def run_node_helper(cmd, timeout_s):
    """Subprocess with hard timeout, fail-closed (fix38)."""
    # fix38: child gets an allow-listed environment only; no
    # inherited DSCJ_* / loader variables can inject code.
    env = {k: os.environ[k] for k in
           ('SystemRoot', 'WINDIR', 'TEMP', 'TMP', 'HOME',
            'USERPROFILE', 'LANG', 'LC_ALL') if k in os.environ}
    env['PATH'] = clean_path()  # fix38: inherited PATH dropped
    env['PYTHONDONTWRITEBYTECODE'] = '1'
    try:
        r = subprocess.run(cmd, capture_output=True,
                           timeout=timeout_s, env=env)
    except subprocess.TimeoutExpired:
        print('FAIL node-timeout after %ss cmd=%s' % (timeout_s, cmd[0]))
        return None
    except OSError as e:
        print('FAIL node-spawn', e)
        return None
    if r.stderr:
        print('FAIL node-stderr-nonempty',
              r.stderr[:500].decode('utf-8', 'replace'))
        return None
    if r.returncode != 0:
        print('FAIL node helper exit', r.returncode)
        sys.stdout.write(r.stdout.decode('utf-8', 'replace'))
        return None
    return r.stdout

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
if '--self-test-node-parser' in sys.argv:
    sys.exit(node_parser_selftest())
if '--validate-vectors-only' in sys.argv:
    try:
        _v = load_vectors()
    except Exception as e:
        print('FAIL vectors', e); sys.exit(1)
    print('vectors ok cases=%d paths=%d' % (len(_v['cases']),
        sum(len(c['paths']) for c in _v['cases'])))
    sys.exit(0)
if '--validate-vectors-stdin' in sys.argv:
    try:
        _v = load_vectors_bytes(sys.stdin.buffer.read())
    except Exception as e:
        print('FAIL vectors', e); sys.exit(1)
    print('vectors ok cases=%d paths=%d' % (len(_v['cases']),
        sum(len(c['paths']) for c in _v['cases'])))
    sys.exit(0)
if '--dump-vectors' in sys.argv:
    # Strict-loader output for independent-recalc: callers must
    # not re-parse the raw vector file with a loose parser.
    try:
        _v = load_vectors()
    except Exception as e:
        print('FAIL vectors', e); sys.exit(1)
    print(json.dumps(_v['cases'], ensure_ascii=True,
                     separators=(',', ':')))
    sys.exit(0)
if '--self-test-node-timeout' in sys.argv:
    _out = run_node_helper([sys.executable, '-c',
        'import time; time.sleep(30)'], 1)
    print('node-timeout-selftest', 'PASS' if _out is None else 'FAIL')
    sys.exit(0 if _out is None else 1)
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
    vec = load_vectors()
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

# fix38: exactly one Node execution, strict-parsed. The
# duplicated loose re-run (second Node spawn, json.loads per
# line, no timeout) is deleted; comparison below uses only
# the strict results above.
node = pinned_executable('node')
if not node:
    print('FAIL node executable not found'); sys.exit(1)
node_bytes = run_node_helper(
    [node, str(W / 'unicode-full-test.cjs')], 600)
if node_bytes is None:
    sys.exit(1)
sys.stdout.write(node_bytes.decode('utf-8', 'replace'))
try:
    node_results, node_sem, node_total = parse_node_output(node_bytes)
except Exception as e:
    print('FAIL node-output-strict', e); sys.exit(1)
print('node-output strict ok lines=12 categories=%d total=%d'
      % (len(node_results), node_total))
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
