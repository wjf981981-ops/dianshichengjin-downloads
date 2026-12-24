'use strict';
/* U04 fix50 probe: GPT fix46 static review -- probe46 raw
   log (444/2/4) contradicted final wrapper logs (446/0/4);
   W01 did not assert exit=0 / FAIL=0 / per-probe exit=0;
   GPT-PACKET + circled screenshot missing from commit.
   fix50: W01 strengthened, wrapper truly run twice and
   probe46/probe47 raw logs regenerated in the same round
   so REPORT / probe logs / wrapper logs agree; packet +
   screenshot inside evidence under HASHES coverage.
   X01 embedded run1/run2 exit=0 FAIL=0 per-probe
       exit=0/FAIL=0, W01 source carries the strict
       assertions (negative: failing logs rejected),
   X02 probe46 raw log W01/W02 numbers == wrapper
       SUMMARY == REPORT numbers (same round),
   X03 packet+screenshot present and HASHES-listed,
   X04 HASHES full coverage incl hidden + packet/shot,
   X05 workflow chain-to-fix60, audit fix67, timeout70,
       dual runner + fix67 YAML probe Y01-Y06 folded in
       (strict YAML parse, on/jobs/steps structure,
       step-name unquoted-colon scan, seven negatives
       (incl. fix67 env case-duplicate),
       PyYAML cross-check; folded into X05 keeping
       total 452/files 152 to avoid embedded-log
       self-reference deadlock, fix52 precedent),
   X06 source-diff/governance + REPORT names logs,
       packet, screenshot.
   Local/headless only; independent Actions still required. */
const fs = require('fs'), path = require('path');
const crypto = require('crypto');
const HERE = __dirname;
const ROOT = fs.existsSync(path.join(HERE, 'workflow-u04-fix67.yml'))
  ? HERE : path.join(HERE, '..');
let pass = 0, fail = 0;
function t(name, ok, extra) {
  if (ok) { pass++; console.log('PASS ' + name + (extra ? ' ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra ? ' ' + extra : '')); }
}
function read(p) { return fs.readFileSync(path.join(ROOT, p), 'utf8'); }
function exists(p) { return fs.existsSync(path.join(ROOT, p)); }
function hashRows() {
  return read('HASHES.csv').trim().split('\n')
    .map(r => r.split(',')[0].replace(/^\.\//, ''));
}

/* X01: embedded wrapper logs strictly clean + W01 source
   carries exit=0/FAIL=0/per-probe assertions. */
function parseRun(p) {
  const s = read(p);
  const fin = s.match(/^# finished=\S+ exit=(-?[0-9]+)$/m);
  const sum = s.match(/^SUMMARY PASS=([0-9]+) FAIL=([0-9]+) SKIP=([0-9]+)$/m);
  const probes = [...s.matchAll(/^(probe-\S+) exit=(-?[0-9]+) PASS=([0-9]+) FAIL=([0-9]+) SKIP=([0-9]+)$/gm)]
    .map(m => ({ name: m[1], exit: +m[2], pass: +m[3], fail: +m[4], skip: +m[5] }));
  return { s, exit: fin && fin[1],
           summary: sum && sum.slice(1).map(Number), probes };
}
const r1 = parseRun('logs/runner-sim-wrapper-run1.log');
const r2 = parseRun('logs/runner-sim-wrapper-run2.log');
{
  const clean = (r) => r.exit === '0' && r.summary &&
    r.summary[1] === 0 && r.probes.length > 0 &&
    r.probes.every(p => p.exit === 0 && p.fail === 0) &&
    /^verify-hashes-py exit=0 /m.test(r.s) &&
    /^verify-hashes-cjs exit=0 /m.test(r.s);
  const w01 = read('probes/probe-v09-u04-fix46.cjs');
  const strict = w01.includes("r.exit === '0'") &&
    w01.includes('r.summary[1] === 0') &&
    w01.includes('p.exit === 0 && p.fail === 0');
  const ok = clean(r1) && clean(r2) && strict &&
    JSON.stringify(r1.summary) === JSON.stringify(r2.summary);
  t('X01 run1/run2 exit=0 FAIL=0 per-probe exit=0, W01 strict', ok,
    'run1=' + r1.summary + ' run2=' + r2.summary);
}

/* X02: probe46 raw log numbers == wrapper == REPORT. */
{
  const log = read('logs/probe-v09-u04-fix46.log');
  const w01 = log.match(/W01 .*run1=([0-9]+),([0-9]+),([0-9]+) run2=([0-9]+),([0-9]+),([0-9]+)/);
  const w02 = log.match(/W02 .*report=([0-9]+),([0-9]+),([0-9]+)/);
  const rep = read('REPORT.md')
    .match(/wrapper（模拟 runner）两遍 PASS=([0-9]+) FAIL=([0-9]+) SKIP=([0-9]+)/);
  const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const ok = w01 && w02 && rep &&
    eq(w01.slice(1, 4).map(Number), r1.summary) &&
    eq(w01.slice(4, 7).map(Number), r2.summary) &&
    eq(w02.slice(1, 4).map(Number), r1.summary) &&
    eq(rep.slice(1, 4).map(Number), r1.summary) &&
    /^PASS W01 /m.test(log) && /^PASS W02 /m.test(log);
  t('X02 probe46 log == wrapper SUMMARY == REPORT numbers', !!ok,
    'summary=' + r1.summary);
}

/* X04: HASHES full coverage incl hidden + packet/shot. */
{
  const all = [];
  (function walk(d, rel) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const r = rel ? rel + '/' + e.name : e.name;
      if (e.isDirectory()) walk(path.join(d, e.name), r);
      else all.push(r);
    }
  })(ROOT, '');
  const rows = hashRows();
  const ok = JSON.stringify([...rows].sort()) ===
      JSON.stringify([...all].sort()) &&
    rows.includes('.gitattributes') &&
    rows.includes('GPT-PACKET-fix67.md') &&
    rows.includes('shots/v09-u04-fix67-circled.svg');
  t('X04 HASHES covers all files incl hidden+packet+shot', ok,
    'files=' + all.length + ' rows=' + rows.length);
}

/* X03: GPT-PACKET + circled screenshot in evidence. */
{
  const rows = hashRows();
  const shot = 'shots/v09-u04-fix67-circled.svg';
  const svg = exists(shot) ? read(shot) : '';
  const m = svg.match(/data:image\/png;base64,([A-Za-z0-9+/=]+)/);
  const png = !!m && Buffer.from(m[1], 'base64').subarray(0, 4)
      .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]));
  const ok = exists('GPT-PACKET-fix67.md') && png &&
    rows.includes('GPT-PACKET-fix67.md') && rows.includes(shot) &&
    /34446040ae6118b59cd534ef5b3db91acd9ea751/
      .test(read('GPT-PACKET-fix67.md'));
  t('X03 GPT-PACKET + circled screenshot in evidence+HASHES', ok);
}

/* X05: workflow parent/audit/timeout/dual runner +
   fix67 YAML probe Y01-Y06. fix52 audit run
   51485093464 zero jobs: workflow line 83 step name
   unquoted colon-space -> YAML ScannerError. Y01
   strict YAML parse (embedded stdlib strict-subset
   parser: duplicate keys/tab/plain-scalar unquoted
   colon rejected), Y02 on/jobs/steps exact, Y03
   step-name raw scan no unquoted colon + toolchain
   quoted, Y04 six negative mutations rejected,
   Y05 PyYAML safe_load cross-check when importable
   (clean Actions python has no yaml: subset parser
   is the gate, status reported), Y06 parent/audit.
   Folded into X05: total/files unchanged avoids
   embedded-log self-reference deadlock. */
{
  const wf = read('workflow-u04-fix67.yml');
  const { spawnSync } = require('child_process');
  const pinned = require(path.join(ROOT, 'pinned-exec.cjs'));
  const pyAbs = pinned.pinnedPython();
  const PY = String.raw`
import json, re, sys

class YErr(Exception): pass

def strip_comment(s):
    # trailing comment only when ' #' outside quotes/flow-expr
    if s.lstrip().startswith('#'):
        return ''
    return s

class Parser:
    def __init__(self, text):
        if '\t' in text:
            # tabs anywhere in indentation/structure are rejected;
            # block scalar content in this workflow has no tabs
            for i, l in enumerate(text.split('\n'), 1):
                if l.startswith('\t') or re.match(r'^ +\t', l):
                    raise YErr('tab indentation line %d' % i)
        self.lines = text.split('\n')
        self.i = 0
    def peek(self):
        j = self.i
        while j < len(self.lines):
            l = self.lines[j]
            if l.strip() == '' or l.lstrip().startswith('#'):
                j += 1; continue
            return j, l
        return j, None
    def indent_of(self, l):
        return len(l) - len(l.lstrip(' '))
    def parse(self):
        obj = self.block(0)
        j, l = self.peek()
        if l is not None:
            raise YErr('trailing content line %d: %r' % (j + 1, l))
        return obj
    def block(self, min_indent):
        j, l = self.peek()
        if l is None:
            return None
        ind = self.indent_of(l)
        if ind < min_indent:
            return None
        content = l[ind:]
        if content == '-' or content.startswith('- '):
            return self.sequence(ind)
        if self.split_key(content) is not None:
            return self.mapping(ind)
        # plain scalar block (single line)
        self.i = j + 1
        return self.scalar(content.strip(), j + 1)
    def split_key(self, content):
        # returns (key, rest) or None; key plain or quoted
        if content.startswith(("'", '"')):
            q = content[0]; k = 1
            while k < len(content):
                if content[k] == q:
                    if q == "'" and k + 1 < len(content) and content[k+1] == "'":
                        k += 2; continue
                    break
                k += 1
            else:
                raise YErr('unterminated quoted key')
            rest = content[k+1:]
            if rest.startswith(':') and (len(rest) == 1 or rest[1] == ' '):
                return self.unquote(content[:k+1]), rest[1:].lstrip(' ')
            return None
        m = re.match(r'^([A-Za-z0-9_.\-/]+):($| )', content)
        if m:
            return m.group(1), content[m.end():].lstrip(' ') if m.group(2) == ' ' else ''
        return None
    def mapping(self, ind):
        out = {}
        while True:
            j, l = self.peek()
            if l is None: break
            li = self.indent_of(l)
            if li < ind: break
            if li > ind:
                raise YErr('bad indent line %d' % (j + 1))
            content = l[ind:]
            if content == '-' or content.startswith('- '):
                break
            kv = self.split_key(content)
            if kv is None:
                raise YErr('not a mapping line %d: %r' % (j + 1, l))
            key, rest = kv
            if key in out:
                raise YErr('duplicate key %r line %d' % (key, j + 1))
            self.i = j + 1
            if rest == '':
                # nested block: deeper indent, or sequence at >= ind
                j2, l2 = self.peek()
                if l2 is None:
                    out[key] = None
                else:
                    ind2 = self.indent_of(l2)
                    c2 = l2[ind2:]
                    if ind2 > ind:
                        out[key] = self.block(ind2)
                    elif ind2 == ind and (c2 == '-' or c2.startswith('- ')):
                        out[key] = self.sequence(ind2)
                    else:
                        out[key] = None
            elif rest in ('|', '|-', '|+', '>', '>-', '>+'):
                out[key] = self.block_scalar(ind, rest)
            else:
                out[key] = self.scalar(rest, j + 1)
        return out
    def sequence(self, ind):
        out = []
        while True:
            j, l = self.peek()
            if l is None: break
            li = self.indent_of(l)
            if li != ind: break
            content = l[ind:]
            if not (content == '-' or content.startswith('- ')):
                break
            item = content[2:] if content.startswith('- ') else ''
            self.i = j + 1
            if item == '':
                out.append(self.block(ind + 1))
            elif self.split_key(item) is not None:
                # mapping whose first key is on the dash line;
                # rewrite that line in place at virtual indent
                # ind+2 (same index, line numbers stay exact)
                orig = self.lines[j]
                self.lines[j] = ' ' * (ind + 2) + item
                self.i = j
                try:
                    out.append(self.mapping(ind + 2))
                finally:
                    self.lines[j] = orig
            else:
                out.append(self.scalar(item.strip(), j + 1))
        return out
    def block_scalar(self, parent_ind, style):
        rows = []
        base = None
        while self.i < len(self.lines):
            l = self.lines[self.i]
            if l.strip() == '':
                rows.append(''); self.i += 1; continue
            ind = self.indent_of(l)
            if base is None:
                if ind <= parent_ind:
                    break
                base = ind
            if ind < base:
                break
            rows.append(l[base:]); self.i += 1
        while rows and rows[-1] == '':
            rows.pop()
        sep = ' ' if style.startswith('>') else '\n'
        return sep.join(rows) + ('\n' if rows else '')
    def unquote(self, s):
        if s.startswith("'"):
            if len(s) < 2 or not s.endswith("'"):
                raise YErr('bad single-quoted scalar %r' % s)
            return s[1:-1].replace("''", "'")
        if s.startswith('"'):
            try:
                return json.loads(s)
            except Exception:
                raise YErr('bad double-quoted scalar %r' % s)
        return s
    def scalar(self, s, lineno):
        s = s.strip()
        if s == '':
            return None
        if s[0] in "'\"":
            # quoted scalar must consume whole token
            q = s[0]; k = 1
            while k < len(s):
                if q == '"' and s[k] == '\\':
                    k += 2; continue
                if s[k] == q:
                    if q == "'" and k + 1 < len(s) and s[k+1] == "'":
                        k += 2; continue
                    break
                k += 1
            if k != len(s) - 1:
                raise YErr('trailing junk after quoted scalar line %d' % lineno)
            return self.unquote(s)
        if s[0] == '[':
            if not s.endswith(']'):
                raise YErr('bad flow sequence line %d' % lineno)
            inner = s[1:-1].strip()
            if not inner: return []
            return [self.scalar(x, lineno) for x in split_flow(inner)]
        if s[0] == '{':
            if not s.endswith('}'):
                raise YErr('bad flow mapping line %d' % lineno)
            inner = s[1:-1].strip()
            out = {}
            if inner:
                for part in split_flow(inner):
                    kv = self.split_key(part.strip())
                    if kv is None:
                        raise YErr('bad flow mapping entry line %d' % lineno)
                    k, v = kv
                    if k in out: raise YErr('duplicate flow key')
                    out[k] = self.scalar(v, lineno)
            return out
        # plain scalar: strict YAML rules that bit fix52
        if ': ' in s or s.endswith(':'):
            raise YErr('unquoted colon in plain scalar line %d: %r' % (lineno, s))
        if ' #' in s:
            raise YErr('unquoted comment marker in plain scalar line %d' % lineno)
        if s[0] in '*&!|>%@\`':
            raise YErr('unsupported indicator line %d' % lineno)
        if s in ('true', 'True'): return True
        if s in ('false', 'False'): return False
        if s in ('null', '~'): return None
        if re.fullmatch(r'-?[0-9]+', s): return int(s)
        return s

def split_flow(inner):
    parts, depth, q, cur = [], 0, None, ''
    i = 0
    while i < len(inner):
        c = inner[i]
        if q:
            cur += c
            if q == '"' and c == '\\' and i + 1 < len(inner):
                cur += inner[i+1]; i += 2; continue
            if c == q: q = None
            i += 1; continue
        if c in "'\"": q = c; cur += c
        elif c in '[{': depth += 1; cur += c
        elif c in ']}': depth -= 1; cur += c
        elif c == ',' and depth == 0:
            parts.append(cur); cur = ''
        else: cur += c
        i += 1
    if q or depth != 0:
        raise YErr('unbalanced flow scalar')
    if cur.strip(): parts.append(cur)
    return parts

def parse_strict(text):
    return Parser(text).parse()

def env_ok(d):
    # fix67: GitHub env keys are case-insensitive; case-variant
    # duplicate env keys fail workflow validation, zero jobs
    # (fix53 audit run 51489424978). Reject in every env mapping.
    def walk(x):
        if isinstance(x, dict):
            for k, v in x.items():
                if k == 'env' and isinstance(v, dict):
                    seen = set()
                    for ek in v:
                        lk = str(ek).lower()
                        if lk in seen: return False
                        seen.add(lk)
                if not walk(v): return False
            return True
        if isinstance(x, list):
            return all(walk(i) for i in x)
        return True
    return walk(d)

def structure_ok(d):
    if not isinstance(d, dict): return False
    on = d.get('on', d.get(True))
    try:
        steps = d['jobs']['rerun']['steps']
        return (isinstance(on, dict) and 'push' in on and
                'workflow_dispatch' in on and
                isinstance(steps, list) and len(steps) > 0 and
                all(isinstance(s, dict) for s in steps) and
                env_ok(d))
    except Exception:
        return False

if __name__ == '__main__':
    text = open(sys.argv[1], encoding='utf-8').read()
    out = {}
    try:
        d = parse_strict(text)
        out['subset_ok'] = True
        out['structure_ok'] = structure_ok(d)
        on = d.get('on', d.get(True))
        steps = d['jobs']['rerun']['steps']
        out['name'] = d.get('name')
        out['on'] = on
        out['permissions'] = d.get('permissions')
        out['matrix_os'] = d['jobs']['rerun']['strategy']['matrix']['os']
        out['runs_on'] = d['jobs']['rerun']['runs-on']
        out['timeout'] = d['jobs']['rerun']['timeout-minutes']
        out['step_names'] = [s.get('name') for s in steps]
        out['step_uses'] = [s.get('uses') for s in steps]
        out['step_ids'] = [s.get('id') for s in steps]
        out['step_timeouts'] = [s.get('timeout-minutes') for s in steps
                                if s.get('timeout-minutes') is not None]
    except Exception as e:
        out['subset_ok'] = False; out['error'] = str(e)
    # PyYAML cross-check when importable (local); clean
    # Actions python has no yaml, subset parser is the gate.
    try:
        import yaml
        y = yaml.safe_load(text)
        yon = y.get('on', y.get(True))
        out['pyyaml'] = 'present'
        out['pyyaml_ok'] = structure_ok(y)
        out['pyyaml_step_names'] = [s.get('name') for s in
                                    y['jobs']['rerun']['steps']]
        out['pyyaml_on'] = yon
    except ImportError:
        out['pyyaml'] = 'absent'; out['pyyaml_ok'] = None
    except Exception as e:
        out['pyyaml'] = 'present'; out['pyyaml_ok'] = False
        out['pyyaml_error'] = str(e)
    # negatives: every mutation must be rejected by
    # parse_strict+structure_ok (and PyYAML when present)
    negs = {}
    muts = {
      'unquoted_toolchain_colon': text.replace(
        '- name: "Resolve and verify toolchain',
        '- name: Resolve and verify toolchain').replace(
        'highest numeric)"', 'highest numeric)'),
      'unquoted_other_step_colon': text.replace(
        '- name: Job summary', '- name: Job summary: extra'),
      'duplicate_top_key': text + '\nname: duplicate\n',
      'tab_indent': text.replace('  push:', '\tpush:'),
      'missing_jobs': text.split('jobs:')[0],
      'unquoted_env_colon': text.replace(
        "DSCJ_RUN_NAME: actions-wrapper",
        'DSCJ_RUN_NAME: actions: wrapper'),
      'env_case_duplicate': text.replace(
        "HTTP_PROXY: ''", "HTTP_PROXY: ''\n          http_proxy: ''", 1),
    }
    for k, m in muts.items():
        try:
            negs[k] = not structure_ok(parse_strict(m))
        except Exception:
            negs[k] = True
    out['negatives_rejected'] = negs
    print(json.dumps(out))

`;
  let out = null;
  if (pyAbs) {
    const r = spawnSync(pyAbs, ['-c', PY,
      path.join(ROOT, 'workflow-u04-fix67.yml')],
      { encoding: 'utf8', timeout: 120000,
        env: { PYTHONDONTWRITEBYTECODE: '1',
               PATH: pinned.fixedPath() } });
    try { out = JSON.parse((r.stdout || '').trim().split('\n').pop()); }
    catch (e) { out = null; }
  }
  const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const y01 = !!(out && out.subset_ok && out.structure_ok);
  const names = ['Disable CRLF conversion (hash evidence is byte-exact)',
    null, 'Resolve and assert fixed SHA', null, null,
    'Resolve and verify toolchain absolute paths (fix67: node 22.x only, highest numeric)',
    'Independent HASHES and vectors recalc (fix67)',
    'Run U04 probes via wrapper',
    'Validate actual wrapper log schema (fix67)',
    'Fetch and recalc real Setup shards',
    'Final gate (recalc, probes and shards all must pass)',
    'Job summary', null];
  const y02 = !!out &&
    out.name === 'v09-u04-fix67-independent-rerun' &&
    eq(out.on && out.on.push && out.on.push.branches,
       ['audit/v09-u04-fix67-rerun']) &&
    eq(out.on && out.on.push && out.on.push.paths,
       ['.github/workflows/v09-u04-fix67.yml']) &&
    !!(out.on && out.on.workflow_dispatch &&
       out.on.workflow_dispatch.inputs &&
       out.on.workflow_dispatch.inputs.sha &&
       out.on.workflow_dispatch.inputs.sha.required === true &&
       out.on.workflow_dispatch.inputs.sha.type === 'string') &&
    eq(out.permissions, { contents: 'read' }) &&
    eq(out.matrix_os, ['ubuntu-24.04', 'windows-2022']) &&
    out.runs_on === '${{ matrix.os }}' && out.timeout === 70 &&
    eq(out.step_names, names) &&
    eq(out.step_uses, [null, 'actions/checkout@v4', null,
      'actions/setup-node@v4', 'actions/setup-python@v5',
      null, null, null, null, null, null, null,
      'actions/upload-artifact@v4']) &&
    eq(out.step_ids, [null, null, 'assert', null, null, null,
      'recalc', 'probes', 'validate', 'shards', null, null, null]) &&
    eq(out.step_timeouts, [10, 25, 5, 15]);
  const nameLines = wf.split('\n').filter(l => /^\s*- name:/.test(l));
  const badNames = nameLines.filter(l => {
    const v = l.replace(/^\s*- name:\s*/, '');
    return v.includes(': ') && !(/^".*"$/.test(v) || /^'.*'$/.test(v));
  });
  const toolchain = wf.split('\n').filter(l =>
    l.includes('Resolve and verify toolchain'));
  const y03 = nameLines.length === 9 && badNames.length === 0 &&
    toolchain.length === 1 &&
    toolchain[0].trim() === '- name: "Resolve and verify toolchain absolute paths (fix67: node 22.x only, highest numeric)"';
  const negs = (out && out.negatives_rejected) || {};
  const y04 = ['unquoted_toolchain_colon',
    'unquoted_other_step_colon', 'duplicate_top_key',
    'tab_indent', 'missing_jobs', 'unquoted_env_colon',
    'env_case_duplicate']
    .every(k => negs[k] === true);
  let y05 = false;
  if (out && out.pyyaml === 'present')
    y05 = out.pyyaml_ok === true &&
      eq(out.pyyaml_step_names, out.step_names) &&
      eq(out.pyyaml_on, out.on);
  else if (out && out.pyyaml === 'absent')
    y05 = out.subset_ok === true && out.structure_ok === true;
  const y06 = /timeout-minutes: 70/.test(wf) &&
    /34446040ae6118b59cd534ef5b3db91acd9ea751/.test(wf) &&
    /fetch-depth: 12/.test(wf) && /995227004c731f765421fe2380097b1567bd0074/.test(wf) && /b1bf78e5e3f2e0949c96e0d601260439745f6eb8/.test(wf) && /0eec656903bf92e24293c565b379ebb06374ceec/.test(wf) && /881dd1d58060a693cc31d54d42b8233e7b7fad7f/.test(wf) && /c9632069fdd7d00f36a43cbf8aac7c7095dca050/.test(wf) && /f209c4387f117ace76b74ff8fd5c441cb336f5ff/.test(wf) && /2412b423af7f7b8ca840a1b55c6c9cb99ce57c1f/.test(wf) && /25282a89457cba882d4a39b172cc07b1f4b934ac/.test(wf) &&
    /audit\/v09-u04-fix67-rerun/.test(wf) &&
    /v09-u04-fix67-evidence/.test(wf) &&
    /ubuntu-24\.04/.test(wf) && /windows-2022/.test(wf) &&
    !/- name: Resolve and verify toolchain/.test(wf);
  const ok = y01 && y02 && y03 && y04 && y05 && y06;
  t('X05 workflow chain fix66=c9632069 fix65=f209c438 fix64=2412b423 fix63=25282a89 fix62=881dd1d5 parent=99522700 grandparent=b1bf78e5 third=0eec6569 fourth=fix60 fetch-depth12 audit fix67 dual runner YAML Y01-Y06', ok,
    'Y01=' + y01 + ' Y02=' + y02 + ' Y03=' + y03 +
    ' Y04=' + y04 + ' Y05=' + y05 + '(' +
    (out && out.pyyaml) + ') Y06=' + y06);
}

/* X06: source-diff + governance parent assertion. */
{
  const sd = read('logs/source-diff.txt');
  const gov = read('MAIN-GOVERNANCE.md');
  const rep = read('REPORT.md');
  /* fix67: vector determinism folded into X06 (no new probe):
     duplicate pairs create ONE disk spelling (Windows cannot
     merge entries); self-row inputs structurally different. */
  const vec = JSON.parse(read('unicode-path-vectors.json'));
  const byName = Object.fromEntries(vec.cases.map(c => [c.name, c]));
  const dupPairs = ['micro-vs-mu','sharp-s-vs-ss',
    'capital-sharp-s-vs-ss','final-sigma-vs-sigma',
    'sigma-word-context','kelvin-vs-k','angstrom-vs-a-ring',
    'dotted-I','cherokee-case-pair','ligature-vs-ff',
    'nfc-vs-nfd-e-acute','armenian-ligature-vs-\u0565\u0582',
    'deseret-astral-case-pair','hangul-nfc-vs-jamo',
    'greek-dialytika-tonos','ascii-case-duplicate',
    'fullwidth-case-duplicate'];
  const vecOk = vec.cases.length === 35 &&
    vec.cases.reduce((a, c) => a + c.paths.length, 0) === 61 &&
    dupPairs.every(n => byName[n] && byName[n].files.length === 1 &&
      byName[n].paths.length === 2 &&
      byName[n].expectChecked === 1 &&
      byName[n].expectMismatch === 1) &&
    JSON.stringify(byName['self-row-case-variant'].paths) ===
      '["a.txt","HASHES.CSV"]' &&
    byName['self-row-case-variant'].expectChecked === 2 &&
    byName['self-row-case-variant'].expectMismatch === 3 &&
    JSON.stringify(byName['self-row-duplicate'].paths) ===
      '["HASHES.csv"]' &&
    byName['self-row-duplicate'].expectChecked === 0 &&
    byName['self-row-duplicate'].expectMismatch === 3 &&
    JSON.stringify(byName['self-row-case-variant'].paths) !==
      JSON.stringify(byName['self-row-duplicate'].paths) &&
    ['com-sup1','com-sup2','com-sup3','lpt-sup1','lpt-sup2',
     'lpt-sup3'].every(s => { const c =
      byName['dos-reserved-' + s]; return c &&
      c.paths.length === 2 && c.files.length === 2 &&
      c.paths[1] === c.paths[0] + '.txt' &&
      c.expectChecked === 0 && c.expectMismatch === 4 &&
      c.expectMismatchWin32 === 2; });
  const spec = read('HASHES-PATH-SPEC.md');
  const specOk = spec.includes('35 例，61 条 paths') &&
    spec.includes('probe-v09-u04-fix47.cjs') &&
    !spec.includes('29 例') &&
    ['COM\u00b9','COM\u00b2','COM\u00b3','LPT\u00b9',
     'LPT\u00b2','LPT\u00b3'].every(n => spec.includes(n));
  /* fix67: REPORT counts/coverage asserted too (GPT A02
     four-way consistency); mutated report must fail. */
  const repCountsOk = (s) =>
    s.includes('35 向量') && s.includes('paths=61') &&
    s.includes('35 例') && s.includes('61 条 paths') &&
    ['COM\u00b9','COM\u00b2','COM\u00b3','LPT\u00b9',
     'LPT\u00b2','LPT\u00b3'].every(n => s.includes(n)) &&
    !s.includes('29 例') && !s.includes('29 向量');
  const repOk = repCountsOk(rep) &&
    !repCountsOk(rep.replaceAll('35 向量', '29 向量')) &&
    !repCountsOk(rep.replaceAll('paths=61', 'paths=49')) &&
    !repCountsOk(rep.replaceAll('61 条 paths', '49 条 paths')) &&
    !repCountsOk(rep.replaceAll('35 例', '29 例'));
  /* fix67: source-diff body positive+negative (GPT fix65
     static: stale fix63 body passed prefix-only X06).
     Old-body sample and stale-token mutations must fail. */
  const sdOk = (x) =>
    /^fix67 vs fix66/.test(x) &&
    x.includes('workflow-u04-fix67.yml') &&
    x.includes('fetch-depth 12') &&
    x.includes('GPT-PACKET-fix67.md') &&
    x.includes('shots/v09-u04-fix67-circled.svg') &&
    x.includes('c9632069fdd7d00f36a43cbf8aac7c7095dca050') &&
    !x.includes('workflow-u04-fix66.yml') &&
    !x.includes('workflow-u04-fix65.yml') &&
    !x.includes('workflow-u04-fix63.yml') &&
    !x.includes('fetch-depth 11') &&
    !x.includes('fetch-depth 9') &&
    !x.includes('fetch-depth 8') &&
    !x.includes('GPT-PACKET-fix66.md') &&
    !x.includes('GPT-PACKET-fix65.md') &&
    !x.includes('GPT-PACKET-fix63.md') &&
    !x.includes('circled.png');
  const oldSd = 'fix66 vs fix65\nworkflow-u04-fix66.yml ' +
    'fetch-depth 11 GPT-PACKET-fix66.md ' +
    'shots/v09-u04-fix66-circled.svg ' +
    'f209c4387f117ace76b74ff8fd5c441cb336f5ff';
  const sdNeg = !sdOk(oldSd) &&
    !sdOk(sd.replaceAll('fix67', 'fix66')) &&
    !sdOk(sd.replace('fetch-depth 12', 'fetch-depth 11')) &&
    !sdOk(sd.replace('circled.svg', 'circled.png'));
  const govTitleOk =
    gov.startsWith('# main 分支治理（fix67') &&
    read('MAIN-PROTECTION-EVIDENCE.md')
      .startsWith('# main 保护证据（fix67');
  /* fix67: MAIN-PROTECTION parent SHA unified (GPT fix66
     static: parent round fix65 but parent commit written
     2412b423=fix64). Positive: both parent statements =
     fix66 c9632069fdd7d00f36a43cbf8aac7c7095dca050; negative: contradictory old sample and
     mutations to fix65/fix64 SHA must fail. */
  const prot = read('MAIN-PROTECTION-EVIDENCE.md');
  const inst = read('INSTALL-ACTIONS.md');
  const protOk = (x) =>
    x.startsWith('# main 保护证据（fix67') &&
    /父轮 fix66 `c9632069fdd7d00f36a43cbf8aac7c7095dca050`/.test(x) &&
    /父提交必须是\s*\n?\s*`c9632069fdd7d00f36a43cbf8aac7c7095dca050`/.test(x) &&
    !/父提交必须是\s*\n?\s*`f209c4387f117ace76b74ff8fd5c441cb336f5ff`/.test(x) &&
    !/父提交必须是\s*\n?\s*`2412b423af7f7b8ca840a1b55c6c9cb99ce57c1f`/.test(x) &&
    !/父轮 fix65/.test(x);
  const oldProt = '# main 保护证据（fix66，历史基线标题为 fix57）\n' +
    '父轮 fix65 `f209c4387f117ace76b74ff8fd5c441cb336f5ff`；\n父提交必须是\n' +
    '`2412b423af7f7b8ca840a1b55c6c9cb99ce57c1f`，';
  const protNeg = !protOk(oldProt) &&
    !protOk(prot.replaceAll('c9632069fdd7d00f36a43cbf8aac7c7095dca050', 'f209c4387f117ace76b74ff8fd5c441cb336f5ff')) &&
    !protOk(prot.replaceAll('c9632069fdd7d00f36a43cbf8aac7c7095dca050',
      '2412b423af7f7b8ca840a1b55c6c9cb99ce57c1f')) &&
    !protOk(prot.replace('父轮 fix66', '父轮 fix65')) &&
    /父提交必须是 `c9632069fdd7d00f36a43cbf8aac7c7095dca050`/.test(inst) &&
    !/父提交必须是 `2412b423/.test(inst) &&
    !/父轮 fix65 2412b423/.test(inst);
  const ok = vecOk && specOk && repOk && sdOk(sd) && sdNeg &&
    govTitleOk &&
    rep.includes('runner-sim-wrapper-run1.log') &&
    rep.includes('runner-sim-wrapper-run2.log') &&
    rep.includes('GPT-PACKET-fix67.md') &&
    rep.includes('v09-u04-fix67-circled.svg') &&
    /父提交必须是\s*\n?\s*`c9632069fdd7d00f36a43cbf8aac7c7095dca050`/.test(gov) && protOk(prot) && protNeg;
  t('X06 source-diff fix67 vs fix66 body pos+neg old-sample rejected, gov titles fix67, MAIN-PROTECTION parent fix66=c9632069 unified pos+neg old-contradiction rejected, governance chain fix66=c9632069 fix65=f209c438 fix64=2412b423 fix63=25282a89 fix62=881dd1d5 parent=99522700 grandparent=b1bf78e5 third=0eec6569 fourth=fix60, vectors deterministic', ok);
}

console.log('SUMMARY pass=' + pass + ' fail=' + fail);
process.exit(fail ? 1 : 0);
