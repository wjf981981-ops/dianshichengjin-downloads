'use strict';
/* fix39 independent-runner recalculation: HASHES.csv (strict
   parse + both verifiers, exact checked count) and ALL shared
   path vectors (strict loaders in both implementations +
   functional exact counts through both verifiers), recomputed
   on the runner itself -- maintainer logs are not evidence.
   Every subprocess has a hard timeout; timeout/spawn error is
   FAIL (fail-closed), never a skip. */
const fs = require('fs'), os = require('os'), path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const E = path.resolve(process.argv[2] || __dirname);

/* fix39: PATH-independent pinned python + fixed child PATH.
   Inherited PATH is dropped: a writable PATH entry must not
   shadow python/node. Candidates are fixed system/toolcache
   dirs only; not found => fail closed (null). */
function pinnedPython() {
  const cands = [];
  if (process.platform === 'win32') {
    for (const base of ['C:\\hostedtoolcache\\windows\\Python'])
      try { for (const v of fs.readdirSync(base).sort().reverse())
        cands.push(path.join(base, v, 'x64', 'python.exe')); } catch (e) {}
    cands.push('C:\\Program Files\\Python312\\python.exe',
               'C:\\Windows\\System32\\python.exe');
  } else {
    try { for (const v of fs.readdirSync('/opt/hostedtoolcache/Python').sort().reverse())
      cands.push('/opt/hostedtoolcache/Python/' + v + '/x64/bin/python3'); } catch (e) {}
    cands.push('/usr/local/bin/python3', '/usr/bin/python3', '/bin/python3');
  }
  /* fix39: realpath must not land under cwd/evidence/home/tmp
     (a symlink in a fixed dir pointing into a writable tree is
     refused, same口径 as pinned_exec.py); must be executable. */
  const forbidden = [process.cwd(), __dirname, os.homedir(), os.tmpdir()]
    .map((r) => { try { return fs.realpathSync(r); } catch (e) {
      return path.resolve(r); } });
  for (const c of cands) {
    try { const real = fs.realpathSync(c);
      if (!fs.statSync(real).isFile()) continue;
      if (process.platform !== 'win32')
        fs.accessSync(real, fs.constants.X_OK);
      if (forbidden.some((r) => real === r ||
          real.startsWith(r + path.sep))) continue;
      return real; } catch (e) {}
  }
  return null;
}
function fixedPath() {
  if (process.platform === 'win32') {
    const parts = ['C:\\Windows\\System32', 'C:\\Windows',
      'C:\\Program Files\\nodejs', 'C:\\Program Files\\Git\\cmd',
      'C:\\Program Files\\Git\\usr\\bin'];
    for (const [base, sub] of [['C:\\hostedtoolcache\\windows\\node', 'x64'],
                               ['C:\\hostedtoolcache\\windows\\Python', 'x64']])
      try { for (const v of fs.readdirSync(base).sort().reverse())
        parts.push(path.join(base, v, sub)); } catch (e) {}
    return parts.join(';');
  }
  const parts = [];
  for (const tool of ['node', 'Python'])
    try { for (const v of fs.readdirSync('/opt/hostedtoolcache/' + tool).sort().reverse())
      parts.push('/opt/hostedtoolcache/' + tool + '/' + v + '/x64/bin'); } catch (e) {}
  parts.push('/usr/local/bin', '/usr/bin', '/bin');
  return parts.join(':');
}

const py = pinnedPython();
if (!py) { console.log('FAIL pinned python not found'); process.exit(1); }
/* fix39: child env allow-list; inherited DSCJ_* cannot inject
   an executable, vector file or loader into recalculation. */
function childEnv() {
  const env = {};
  for (const k of ['SystemRoot', 'WINDIR', 'TEMP', 'TMP',
                   'HOME', 'USERPROFILE', 'LANG', 'LC_ALL'])
    if (process.env[k]) env[k] = process.env[k];
  env.PATH = fixedPath();
  env.PYTHONDONTWRITEBYTECODE = '1';
  return env;
}
let pass = 0, fail = 0;
const t = (n, c, detail) => {
  c ? pass++ : fail++;
  console.log((c ? 'PASS ' : 'FAIL ') + n + (detail ? ' ' + detail : ''));
};
function run(cmd, args, timeoutMs) {
  const r = spawnSync(cmd, args, { encoding: 'utf8',
    timeout: timeoutMs || 120000, maxBuffer: 64 * 1024 * 1024,
    env: childEnv() });
  const out = (r.stdout || '') + (r.stderr || '');
  if (r.error) return { status: null, out: out +
    '\nFAIL subprocess-' + (r.error.code || r.error.message) };
  return { status: r.status, out };
}

/* HASHES.csv strict parse: unique, sorted, self row last */
let rows = [];
{
  const raw = fs.readFileSync(path.join(E, 'HASHES.csv'));
  let text = null, ok = true, detail = '';
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(raw);
  } catch (e) { ok = false; detail = 'invalid-utf8'; }
  if (ok) {
    if (raw[0] === 0xEF && raw[1] === 0xBB && raw[2] === 0xBF)
      { ok = false; detail = 'bom'; }
    for (const ch of text) {
      const o = ch.codePointAt(0);
      if ((o >= 0x7F && o <= 0x9F) ||
          (o < 0x20 && ch !== '\n')) { ok = false; detail = 'control-or-c1'; }
    }
    if (text.includes('\r') || !text.endsWith('\n') ||
        text.endsWith('\n\n')) { ok = false; detail = 'line-endings'; }
    const lines = text.slice(0, -1).split('\n');
    if (lines[lines.length - 1] !== './HASHES.csv,,0') {
      ok = false; detail = 'self-row-not-last';
    }
    rows = lines.slice(0, -1);
    const seen = new Set();
    for (const ln of rows) {
      const m = ln.match(/^(\.\/.+),([0-9a-f]{64}),(0|[1-9]\d{0,14})$/);
      if (!m) { ok = false; detail = 'row-format:' + ln.slice(0, 60); break; }
      if (m[1].includes('\\') || m[1].split('/').includes('..') ||
          !Number.isSafeInteger(Number(m[3])))
        { ok = false; detail = 'unsafe-path-or-size:' + m[1]; break; }
      if (seen.has(m[1])) { ok = false; detail = 'dup:' + m[1]; break; }
      seen.add(m[1]);
    }
    const sorted = [...rows].sort();
    if (ok && JSON.stringify(rows) !== JSON.stringify(sorted)) {
      /* rows sort by full line; paths are unique so this is
         path order unless a path is a prefix with comma edge */
      const paths = rows.map((r) => r.slice(0, r.lastIndexOf(',', r.length - 70)));
      const sp = [...paths].sort();
      if (JSON.stringify(paths) !== JSON.stringify(sp)) {
        ok = false; detail = 'not-sorted';
      }
    }
  }
  t('recalc-hashes-strict-parse rows=' + rows.length, ok, detail);
}
/* both verifiers exact checked count on this runner */
{
  const want = 'checked=' + rows.length + ' mismatch=0';
  const a = run(py, [path.join(E, 'verify-hashes.py'), E]);
  const b = run(process.execPath, [path.join(E, 'verify-hashes.cjs'), E]);
  t('recalc-hashes-dual ' + want,
    a.status === 0 && b.status === 0 &&
    a.out.trim() === want && b.out.trim() === want,
    'py=' + a.out.trim() + ' cjs=' + b.out.trim());
}
/* strict vector loaders, both implementations */
{
  const a = run(py, [path.join(E, 'unicode-full-differential.py'),
    '--validate-vectors-only']);
  const b = run(process.execPath,
    [path.join(E, 'unicode-full-test.cjs'), '--validate-vectors-only']);
  t('recalc-vectors-strict-loaders cases=26 paths=45',
    a.status === 0 && b.status === 0 &&
    /vectors ok cases=26 paths=45/.test(a.out) &&
    /vectors ok cases=26 paths=45/.test(b.out),
    (a.out + b.out).trim().split('\n').join(' | '));
}
/* all vectors functionally through both verifiers, exact counts */
{
  const dump = run(py, [path.join(E,
    'unicode-full-differential.py'), '--dump-vectors']);
  let vec = null;
  try {
    const lines = dump.out.trim().split('\n');
    vec = { cases: JSON.parse(lines[lines.length - 1]) };
  } catch (e) { vec = null; }
  if (dump.status !== 0 || !vec || !Array.isArray(vec.cases) ||
      vec.cases.length !== 26 ||
      vec.cases.reduce((a, c) => a + c.paths.length, 0) !== 45)
    vec = { cases: [] };
  const shaX = crypto.createHash('sha256').update('x').digest('hex');
  let ok = vec.cases.length === 26; const detail = [];
  for (const c of vec.cases) {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), 'u04recalc-'));
    for (const rel of c.files) {
      if (process.platform === 'win32' &&
          /^(con|prn|aux|nul|conin\$|conout\$|com[1-9]|lpt[1-9])(\.|$)/i
            .test(path.basename(rel))) continue;
      const p = path.join(d, rel);
      fs.mkdirSync(path.dirname(p), { recursive: true });
      fs.writeFileSync(p, 'x');
    }
    const manifest = c.paths.map((p) => './' + p + ',' + shaX + ',1')
      .concat('./HASHES.csv,,0').join('\n') + '\n';
    fs.writeFileSync(path.join(d, 'HASHES.csv'), manifest);
    const a = run(py, [path.join(E, 'verify-hashes.py'), d], 60000);
    const b = run(process.execPath,
      [path.join(E, 'verify-hashes.cjs'), d], 60000);
    const grab = (r) => {
      const m = r.out.match(/checked=(\d+) mismatch=(\d+)/);
      return m ? m[1] + '/' + m[2] : 'none';
    };
    const wantMismatch = process.platform === 'win32' &&
      Number.isInteger(c.expectMismatchWin32)
      ? c.expectMismatchWin32 : c.expectMismatch;
    const want = c.expectChecked + '/' + wantMismatch;
    const wantPass = c.expect === 'pass';
    const caseOk = (wantPass ? a.status === 0 && b.status === 0
      : a.status !== 0 && a.status !== null &&
        b.status !== 0 && b.status !== null) &&
      grab(a) === want && grab(b) === want;
    if (!caseOk) {
      ok = false;
      detail.push(c.name + ':' + a.status + '/' + b.status + ' ' +
        grab(a) + '|' + grab(b) + ' want ' + want);
    }
    fs.rmSync(d, { recursive: true, force: true });
  }
  t('recalc-vectors-functional all-26 both-impls exact', ok,
    detail.join(' '));
}
{ /* fix39 independent preparation: oracle + parser selftest
     recomputed on this runner, exact counts, not maintainer log */
  const a = run(py, ['-c',
    'import unicodedata,sys;print(unicodedata.unidata_version)']);
  const b = run(py, [path.join(E,
    'unicode-full-differential.py'), '--self-test-node-parser']);
  const ok = a.status === 0 && a.out.trim() === '15.0.0' &&
    b.status === 0 &&
    /node-parser-selftest valid=1 rejected=42\/42 vectors-rejected=17\/17/
      .test(b.out) && !/ACCEPTED-BAD/.test(b.out);
  t('recalc-oracle15+parser-selftest rejected=42/42 vectors=17/17',
    ok, 'oracle=' + a.out.trim());
  console.log('recalc-env platform=' + process.platform +
    ' node=' + process.version + ' python-pinned=' + py +
    ' hashes-rows=' + rows.length);
}
console.log('SUMMARY pass=' + pass + ' fail=' + fail);
process.exit(fail ? 1 : 0);
