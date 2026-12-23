'use strict';
/* fix36 independent-runner recalculation: HASHES.csv (strict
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
const py = process.env.DSCJ_PYTHON || 'python3';
let pass = 0, fail = 0;
const t = (n, c, detail) => {
  c ? pass++ : fail++;
  console.log((c ? 'PASS ' : 'FAIL ') + n + (detail ? ' ' + detail : ''));
};
function run(cmd, args, timeoutMs) {
  const r = spawnSync(cmd, args, { encoding: 'utf8',
    timeout: timeoutMs || 120000, maxBuffer: 64 * 1024 * 1024,
    env: Object.assign({}, process.env,
      { DSCJ_NODE: process.execPath,
        PYTHONDONTWRITEBYTECODE: '1' }) });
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
    if (text.includes('\r') || !text.endsWith('\n') ||
        text.endsWith('\n\n')) { ok = false; detail = 'line-endings'; }
    const lines = text.slice(0, -1).split('\n');
    if (lines[lines.length - 1] !== './HASHES.csv,,0') {
      ok = false; detail = 'self-row-not-last';
    }
    rows = lines.slice(0, -1);
    const seen = new Set();
    for (const ln of rows) {
      const m = ln.match(/^(\.\/.+),([0-9a-f]{64}),(\d+)$/);
      if (!m) { ok = false; detail = 'row-format:' + ln.slice(0, 60); break; }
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
  const vec = JSON.parse(fs.readFileSync(
    path.join(E, 'unicode-path-vectors.json'), 'utf8'));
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
console.log('SUMMARY pass=' + pass + ' fail=' + fail);
process.exit(fail ? 1 : 0);
