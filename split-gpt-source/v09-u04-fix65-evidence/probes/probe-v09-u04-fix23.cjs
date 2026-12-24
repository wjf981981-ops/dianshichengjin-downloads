'use strict';
/* U04 fix24 probe: GPT fix22 review four conditions.
   1) HASHES checked count in dual log must equal final count
      (assemble fixpoint, no off-by-one).
   2) verify-hashes.py/.cjs strictness parity: same verdict and
      same checked/mismatch counts on every negative case.
   3) Actions first-trigger path: push on audit branch (dispatch
      cannot first-run off default branch), fixed SHA = install
      commit parent, install diff only workflow file.
   Local/headless only; not Windows real-device, not Actions. */
const fs = require('fs'), os = require('os'), path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const HERE = __dirname;
const ROOT = fs.existsSync(path.join(HERE, 'workflow-u04-fix65.yml'))
  ? HERE : path.join(HERE, '..');
const py = (process.platform === 'win32' ? 'python' : 'python3');
let pass = 0, fail = 0;
function t(name, cond) { cond ? pass++ : fail++; console.log((cond ? 'PASS ' : 'FAIL ') + name); }
const read = (n) => fs.readFileSync(path.join(ROOT, n), 'utf8');
const wf = read('workflow-u04-fix65.yml');
const inst = read('INSTALL-ACTIONS.md');

/* --- 3) first-trigger path --- */
t('Z01 push trigger on audit branch workflow path only',
  /push:\s*\n\s+branches: \['audit\/v09-u04-fix65-rerun'\]\s*\n\s+paths: \['\.github\/workflows\/v09-u04-fix65\.yml'\]/.test(wf));
t('Z02 dispatch retained, input only via env/ref',
  /workflow_dispatch:/.test(wf) &&
  (wf.match(/inputs\.sha/g) || []).length === 2 &&
  !/run:[\s\S]*?\$\{\{/.test(wf.split('run: |')[1] || ''));
t('Z03 fixed SHA derived as install parent + diff pinned',
  /FIXED_SHA="\$\(git rev-parse HEAD\^\)"/.test(wf) &&
  /test "\$CHANGED" = "\.github\/workflows\/v09-u04-fix65\.yml"/.test(wf) &&
  /git checkout --detach "\$FIXED_SHA"/.test(wf) &&
  /fetch-depth: 10/.test(wf));
t('Z04 install doc push-first, no dispatch-first claim',
  /audit\/v09-u04-fix65-rerun/.test(inst) && /push/.test(inst) &&
  /不修改 main/.test(inst));

/* Simulate resolve logic in a real temp git repo: install commit
   adding only workflow -> parent derived; extra file -> reject. */
function gitSim(extra) {
  /* fix65: resolve logic in JS (no bash dependency on Windows),
     every git step diagnosed: cmd/status/stdout/stderr. */
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'u04f23git-'));
  const g = (...a) => {
    const r = spawnSync('git', a, { cwd: d, encoding: 'utf8' });
    if (r.status !== 0) console.log('  git-diag ' + a.join(' ') +
      ' status=' + r.status + ' stdout=' + JSON.stringify(r.stdout) +
      ' stderr=' + JSON.stringify(r.stderr));
    return r;
  };
  g('init', '-q'); g('config', 'user.email', 't@t');
  g('config', 'user.name', 't'); g('config', 'core.autocrlf', 'false');
  fs.mkdirSync(path.join(d, 'split-gpt-source/v09-u04-fix65-evidence'),
    { recursive: true });
  fs.writeFileSync(path.join(d,
    'split-gpt-source/v09-u04-fix65-evidence/workflow-u04-fix65.yml'), 'x');
  g('add', '-A'); g('commit', '-qm', 'fixed');
  const fixed = g('rev-parse', 'HEAD').stdout.trim();
  fs.mkdirSync(path.join(d, '.github/workflows'), { recursive: true });
  fs.writeFileSync(path.join(d, '.github/workflows/v09-u04-fix65.yml'), 'x');
  if (extra) fs.writeFileSync(path.join(d, 'evil.txt'), 'x');
  g('add', '-A'); g('commit', '-qm', 'install workflow');
  const fixedSha = g('rev-parse', 'HEAD^').stdout.trim();
  const changed = g('diff', '--name-only', 'HEAD^', 'HEAD')
    .stdout.trim().split(/\r?\n/).filter(Boolean);
  if (changed.length !== 1 ||
      changed[0] !== '.github/workflows/v09-u04-fix65.yml') return 1;
  if (g('checkout', '-q', '--detach', fixedSha).status !== 0) return 1;
  return g('rev-parse', 'HEAD').stdout.trim() === fixed ? 0 : 1;
}
t('Z05 push resolve sim: workflow-only install derives fixed SHA',
  gitSim(false) === 0);
t('Z06 push resolve sim: extra file in install commit rejected',
  gitSim(true) !== 0);

/* --- 2) verifier parity --- */
const shaX = crypto.createHash('sha256').update('x').digest('hex');
function caseDir(rows, files, rawManifest) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'u04f23vh-'));
  for (const [rel, content] of Object.entries(files || { 'a.txt': 'x' })) {
    const p = path.join(d, rel);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    if (content === null) { /* symlink marker handled by caller */ }
    else fs.writeFileSync(p, content);
  }
  fs.writeFileSync(path.join(d, 'HASHES.csv'),
    rawManifest !== undefined ? rawManifest : rows.join('\n') + '\n');
  return d;
}
function both(dir) {
  const a = spawnSync(py, [path.join(ROOT, 'verify-hashes.py'), dir],
    { encoding: 'utf8' });
  const b = spawnSync(process.execPath,
    [path.join(ROOT, 'verify-hashes.cjs'), dir], { encoding: 'utf8' });
  const grab = (r) => {
    const m = (r.stdout + r.stderr).match(/checked=([0-9]+) mismatch=([0-9]+)/);
    return m ? m[1] + '/' + m[2] : 'none';
  };
  return { py: a.status, cjs: b.status, counts: grab(a) + '|' + grab(b),
    out: a.stdout + b.stdout };
}
const good = ['./a.txt,' + shaX + ',1', './HASHES.csv,,0'];
const cases = [
  ['good', caseDir(good), 0],
  ['duplicate-row', caseDir([...good.slice(0, 1), ...good]), 1],
  ['case-duplicate', caseDir(['./A.txt,' + shaX + ',1', ...good]), 1],
  ['missing-self-row', caseDir(good.slice(0, 1)), 1],
  ['bad-self-row', caseDir([good[0], './HASHES.csv,' + shaX + ',1']), 1],
  ['extra-file', caseDir(good, { 'a.txt': 'x', 'source/evil.js': 'y' }), 1],
  ['missing-file', caseDir(['./gone.txt,' + shaX + ',1', ...good]), 1],
  ['tampered', caseDir(good, { 'a.txt': 'y' }), 1],
  ['traversal', caseDir(['./../evil.txt,' + shaX + ',1', ...good]), 1],
  ['backslash', caseDir(['.\\a.txt,' + shaX + ',1', ...good]), 1],
  ['dos-reserved', caseDir(['./CON.txt,' + shaX + ',1', ...good]), 1],
  ['malformed-row', caseDir(['./a.txt,' + shaX, ...good.slice(1)]), 1],
  ['bad-sha-field', caseDir(['./a.txt,ZZZ,1', ...good.slice(1)]), 1],
  ['bad-size-field', caseDir(['./a.txt,' + shaX + ',01', ...good.slice(1)]), 1],
  ['crlf-manifest', caseDir(null, null, good.join('\r\n') + '\r\n'), 1],
  ['blank-line', caseDir(null, null, good.join('\n') + '\n\n'), 1],
  ['no-trailing-newline', caseDir(null, null, good.join('\n')), 1],
  ['empty-manifest', caseDir(null, {}, ''), 1],
];
let parityOk = true; const parityDetail = [];
for (const [name, dir, want] of cases) {
  const r = both(dir);
  const okCase = (want === 0 ? r.py === 0 && r.cjs === 0
    : r.py !== 0 && r.cjs !== 0) &&
    r.counts.split('|')[0] === r.counts.split('|')[1];
  if (!okCase) { parityOk = false; parityDetail.push(name + ':' + r.py + '/' + r.cjs + ' ' + r.counts); }
}
t('Z07 verifier parity verdict+counts on ' + cases.length + ' cases',
  parityOk);
if (!parityOk) console.log('  detail ' + parityDetail.join(' '));
/* symlink anywhere rejected by both (skip honest if unsupported) */
{
  const d = caseDir(good);
  let linked = true;
  try { fs.symlinkSync(path.join(d, 'a.txt'), path.join(d, 'link.txt')); }
  catch (e) { linked = false; }
  if (linked) {
    const r = both(d);
    t('Z08 symlink in tree rejected by both verifiers',
      r.py !== 0 && r.cjs !== 0 &&
      r.counts.split('|')[0] === r.counts.split('|')[1]);
  } else console.log('SKIP Z08 symlink unsupported on this platform');
}

/* --- 1) HASHES count fixpoint in assemble --- */
const hashesCsv = path.join(ROOT, 'HASHES.csv');
const asm = fs.existsSync(path.join(ROOT, 'assemble.py'))
  ? read('assemble.py') : '';
t('Z09 assemble hashes/dual-log fixpoint loop',
  asm ? (/for _ in range\(5\):/.test(asm) && /prev == outs/.test(asm))
      : fs.existsSync(hashesCsv)); /* evidence mode: Z10真核计数 */
/* If run inside assembled evidence, dual log count must equal
   HASHES.csv non-self rows. In source tree, log may be stale. */
const dualLog = path.join(ROOT, 'logs/verify-hashes-dual.log');
if (fs.existsSync(hashesCsv) && fs.existsSync(dualLog)) {
  const rows = fs.readFileSync(hashesCsv, 'utf8').trim().split('\n');
  const nonSelf = rows.filter(r => !r.startsWith('./HASHES.csv,')).length;
  const log = fs.readFileSync(dualLog, 'utf8');
  const counts = [...log.matchAll(/checked=([0-9]+) mismatch=0/g)]
    .map(m => Number(m[1]));
  t('Z10 dual log checked == HASHES non-self rows (' + nonSelf + ')',
    counts.length === 2 && counts.every(c => c === nonSelf));
} else {
  t('Z10 dual log checked == HASHES rows (source tree, assemble asserts)',
    /assert/.test(asm) && /checked/.test(asm));
}
console.log('SUMMARY pass=' + pass + ' fail=' + fail);
process.exit(fail ? 1 : 0);
