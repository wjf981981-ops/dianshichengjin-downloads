'use strict';
/* U04 fix28 probe: GPT fix24 review blocker.
   Python/Node full Unicode case folding is not equivalent
   (U+00B5 micro sign vs U+03BC mu fold together under Python
   casefold() but not Node toLowerCase(); final sigma is
   context-sensitive in toLowerCase(); NFC tables differ by
   Unicode version). Fix: listed HASHES paths must be printable
   ASCII only, rejected in both verifiers before duplicate
   detection; duplicates use only an explicit ASCII A-Z fold,
   byte-identical in both. Same-class parity sweep: blank-line
   and padding definitions, DOS-reserved check, size compare,
   EXTRA/MISSING sort order, unreadable file/directory counts.
   Local/headless only; not Windows real-device, not Actions. */
const fs = require('fs'), os = require('os'), path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const HERE = __dirname;
const ROOT = fs.existsSync(path.join(HERE, 'workflow-u04-fix63.yml'))
  ? HERE : path.join(HERE, '..');
const py = (process.platform === 'win32' ? 'python' : 'python3');
let pass = 0, fail = 0;
function t(name, cond) { cond ? pass++ : fail++; console.log((cond ? 'PASS ' : 'FAIL ') + name); }
const read = (n) => fs.readFileSync(path.join(ROOT, n), 'utf8');
const wf = read('workflow-u04-fix63.yml');
const inst = read('INSTALL-ACTIONS.md');
const vhPy = read('verify-hashes.py'), vhCjs = read('verify-hashes.cjs');

/* --- 1) workflow/install point at fix29 --- */
t('A01 workflow+install pin fix29 audit branch/blob binding',
  /audit\/v09-u04-fix63-rerun/.test(wf) &&
  /v09-u04-fix63-evidence\/workflow-u04-fix63\.yml/.test(wf) &&
  /audit\/v09-u04-fix63-rerun/.test(inst));

/* --- 2) no Unicode folding left in either verifier --- */
/* fix41 adaptation: ASCII-only superseded by complete casefold
   (GPT blocker); pinned tables, no runtime folding/normalize. */
t('A02 verifiers embed pinned complete-casefold+NFC tables, no runtime fold/normalize',
  /CASEFOLD_DATA/.test(vhPy) && /CASEFOLD_DATA/.test(vhCjs) &&
  /non-nfc/.test(vhPy) && /non-nfc/.test(vhCjs) &&
  !/\.casefold\(\)|\.lower\(\)|normalize\(/.test(vhPy) &&
  !/toLowerCase\(\)|toUpperCase\(\)|\.normalize\(/.test(vhCjs));

/* --- 3) verifier parity on fold counterexamples --- */
const shaX = crypto.createHash('sha256').update('x').digest('hex');
function caseDir(rows, files) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'u04f25vh-'));
  for (const [rel, content] of Object.entries(files || { 'a.txt': 'x' })) {
    /* fix28: Windows cannot create DOS-reserved names (CON.txt,
       CONIN$.txt); the listed row must still be rejected by both
       verifiers, so skip only the file creation on win32. */
    if (process.platform === 'win32' &&
        /^(con|prn|aux|nul|conin\$|conout\$|com[1-9]|lpt[1-9]|com[\u00b9\u00b2\u00b3]|lpt[\u00b9\u00b2\u00b3])(\.|$)/i
          .test(path.basename(rel))) continue;
    const p = path.join(d, rel);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, content);
  }
  fs.writeFileSync(path.join(d, 'HASHES.csv'), rows.join('\n') + '\n');
  return d;
}
function both(dir, drop) {
  /* fix63: root 下以 nobody(65534) 降权跑双验证器, chmod
     不可读才真实生效; 非 root/Ubuntu 直接跑。 */
  const opt = { encoding: 'utf8' };
  if (drop && process.getuid && process.getuid() === 0) {
    opt.uid = 65534; opt.gid = 65534;
  }
  let vroot = ROOT;
  if (opt.uid) { /* nobody 读不到证据树(家目录权限), 复制验证器到可读临时目录 */
    vroot = fs.mkdtempSync(path.join(os.tmpdir(), 'u04f25v-'));
    for (const n of ['verify-hashes.py', 'verify-hashes.cjs']) {
      fs.copyFileSync(path.join(ROOT, n), path.join(vroot, n));
      fs.chmodSync(path.join(vroot, n), 0o644);
    }
    fs.chmodSync(vroot, 0o755);
  }
  const a = spawnSync(py, [path.join(vroot, 'verify-hashes.py'), dir], opt);
  const b = spawnSync(process.execPath,
    [path.join(vroot, 'verify-hashes.cjs'), dir], opt);
  const grab = (r) => {
    const m = (r.stdout + r.stderr).match(/checked=([0-9]+) mismatch=([0-9]+)/);
    return m ? m[1] + '/' + m[2] : 'none';
  };
  return { py: a.status, cjs: b.status,
           counts: grab(a) + '|' + grab(b),
           out: (a.stdout || '') + '|' + (b.stdout || '') };
}
const self = './HASHES.csv,,0';
const pair = (x, y) => caseDir(
  ['./' + x + ',' + shaX + ',1', './' + y + ',' + shaX + ',1', self],
  { [x]: 'x', [y]: 'x' });
const cases = [
  ['good', caseDir(['./a.txt,' + shaX + ',1', self]), 0],
  /* GPT counterexample: micro sign vs mu */
  ['micro-vs-mu', pair('\u00b5.txt', '\u03bc.txt'), 1],
  ['sharp-s-vs-ss', pair('\u00df.txt', 'ss.txt'), 1],
  ['capital-sharp-s-vs-ss', pair('\u1e9e.txt', 'ss.txt'), 1],
  ['final-sigma-vs-sigma', pair('\u03c2.txt', '\u03c3.txt'), 1],
  ['sigma-word-context', pair('\u039f\u03a3.txt', '\u03bf\u03c2.txt'), 1],
  ['kelvin-vs-k', pair('\u212a.txt', 'k.txt'), 1],
  ['angstrom-vs-a-ring', pair('\u212b.txt', '\u00e5.txt'), 1],
  ['dotted-I', pair('\u0130.txt', 'i\u0307.txt'), 1],
  ['cherokee-case-pair', pair('\u13a0.txt', '\uab70.txt'), 1],
  ['fullwidth-vs-ascii', pair('\uff21.txt', 'a.txt'), 0], /* fix41: casefold gives fullwidth small a, not a duplicate */
  ['ligature-vs-ff', pair('\ufb00.txt', 'ff.txt'), 1],
  ['non-ascii-single', caseDir(
    ['./caf\u00e9.txt,' + shaX + ',1', self],
    { 'caf\u00e9.txt': 'x' }), 0], /* fix41: NFC non-ASCII allowed */
  ['non-ascii-unlisted-pair', caseDir(
    ['./a.txt,' + shaX + ',1', self],
    { 'a.txt': 'x', '\u00b5.txt': 'x', '\u03bc.txt': 'x' }), 1],
  ['ascii-case-duplicate', pair('A.txt', 'a.txt'), 1],
  ['ascii-exact-duplicate', caseDir(
    ['./a.txt,' + shaX + ',1', './a.txt,' + shaX + ',1', self]), 1],
  ['self-row-case-variant', caseDir(
    ['./HASHES.CSV,' + shaX + ',1', self]), 1],
  ['dos-reserved-mixed-case', caseDir(
    ['./CoN.txt,' + shaX + ',1', self], { 'CoN.txt': 'x' }), 1],
  ['blank-line-spaces', caseDir(
    ['./a.txt,' + shaX + ',1', '   ', self]), 1],
  ['huge-size-field', caseDir(
    ['./a.txt,' + shaX + ',999999999999999999', self]), 1],
];
let parityOk = true; const detail = [];
for (const [name, dir, want] of cases) {
  const r = both(dir);
  const okCase = (want === 0 ? r.py === 0 && r.cjs === 0
    : r.py !== 0 && r.cjs !== 0) &&
    r.counts.split('|')[0] === r.counts.split('|')[1] &&
    r.counts.split('|')[0] !== 'none';
  if (!okCase) {
    parityOk = false;
    detail.push(name + ':' + r.py + '/' + r.cjs + ' ' + r.counts);
  }
}
t('A03 verifier parity verdict+counts on ' + cases.length +
  ' fix29 fold/parity cases', parityOk);
if (!parityOk) console.log('  detail ' + detail.join(' '));

/* fix41: micro/mu fold together under complete casefold, so the
   second row is a DUPLICATE in both verifiers (not non-ascii). */
{
  const r = both(pair('\u00b5.txt', '\u03bc.txt'));
  t('A04 micro/mu duplicate under complete casefold by both verifiers',
    (r.out.match(/DUPLICATE/g) || []).length >= 2 &&
    r.py !== 0 && r.cjs !== 0);
}

/* --- 4) unreadable file/dir counted identically (not crash) --- */
const canChmod = process.platform !== 'win32'; /* fix63 root 降权 */
if (canChmod) {
  const d1 = caseDir(['./a.txt,' + shaX + ',1', self]);
  fs.chmodSync(path.join(d1, 'a.txt'), 0o000);
  fs.chmodSync(d1, 0o755); const r1 = both(d1, true);
  fs.chmodSync(path.join(d1, 'a.txt'), 0o644);
  t('A05 unreadable listed file: both MISMATCH, same counts',
    r1.py !== 0 && r1.cjs !== 0 &&
    r1.counts.split('|')[0] === r1.counts.split('|')[1] &&
    r1.counts.split('|')[0] !== 'none');
  const d2 = caseDir(['./a.txt,' + shaX + ',1', self],
    { 'a.txt': 'x', 'sub/b.txt': 'x' });
  fs.chmodSync(path.join(d2, 'sub'), 0o000);
  fs.chmodSync(d2, 0o755); const r2 = both(d2, true);
  fs.chmodSync(path.join(d2, 'sub'), 0o755);
  t('A06 unreadable directory: both UNREADABLE, same counts',
    r2.py !== 0 && r2.cjs !== 0 &&
    r2.counts.split('|')[0] === r2.counts.split('|')[1] &&
    r2.counts.split('|')[0] !== 'none');
} else {
  console.log('BLOCKED A05 unreadable-file parity (win32 chmod无法模拟)'); console.log('SKIP A05 unreadable-file parity (win32)');
  console.log('BLOCKED A06 unreadable-dir parity (win32 chmod无法模拟)'); console.log('SKIP A06 unreadable-dir parity (win32)');
}
console.log('SUMMARY pass=' + pass + ' fail=' + fail);
process.exit(fail ? 1 : 0);
