'use strict';
/* U04 fix24 probe: defects found auditing fix23 evidence.
   1) Installed workflow copy was not byte-bound to the evidence
      workflow (only the changed path was pinned); rename-into-
      place and merge install commits could hide changes.
   2) verify-hashes.py/.cjs parity holes: BOM manifest (Node
      TextDecoder stripped it, Python rejected), full case-fold
      duplicates (ss/sharp-s, final sigma, ligatures), and a
      case/NFC-alias file passed with its bytes never hashed
      under the listed name. Windows-illegal chars and
      CONIN$/CONOUT$ were allowed by both.
   3) run-probes wrapper never asserted the verifiers' checked
      count against HASHES.csv rows on the runner.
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

/* --- 1) workflow install binding --- */
t('W01 workflow pins installed blob == evidence blob, single parent, no-renames',
  /INSTALLED_BLOB="\$\(git rev-parse "HEAD:\.github\/workflows\/v09-u04-fix63\.yml"\)"/.test(wf) &&
  /EVIDENCE_BLOB="\$\(git rev-parse "\$\{FIXED_SHA\}:split-gpt-source\/v09-u04-fix63-evidence\/workflow-u04-fix63\.yml"\)"/.test(wf) &&
  /test "\$INSTALLED_BLOB" = "\$EVIDENCE_BLOB"/.test(wf) &&
  /git rev-list --parents -n 1 HEAD/.test(wf) &&
  /git diff --name-only --no-renames HEAD\^ HEAD/.test(wf));
t('W02 install doc states blob byte-binding',
  /blob/.test(inst) && /逐字节一致/.test(inst) && /audit\/v09-u04-fix63-rerun/.test(inst));

/* Simulate the resolve logic in a real temp git repo. */
function gitSim(mode) {
  /* fix63: resolve logic in JS (no bash dependency on Windows),
     every git step diagnosed: cmd/status/stdout/stderr. */
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'u04f24git-'));
  const g = (...a) => {
    const r = spawnSync('git', a, { cwd: d, encoding: 'utf8' });
    if (r.status !== 0) console.log('  git-diag ' + a.join(' ') +
      ' status=' + r.status + ' stdout=' + JSON.stringify(r.stdout) +
      ' stderr=' + JSON.stringify(r.stderr));
    return r;
  };
  g('init', '-q'); g('config', 'user.email', 't@t');
  g('config', 'user.name', 't'); g('config', 'core.autocrlf', 'false');
  const ev = 'split-gpt-source/v09-u04-fix63-evidence';
  fs.mkdirSync(path.join(d, ev), { recursive: true });
  fs.writeFileSync(path.join(d, ev, 'workflow-u04-fix63.yml'), 'name: x\n');
  if (mode === 'rename') fs.writeFileSync(path.join(d, 'evil.yml'), 'name: x\n');
  g('add', '-A'); g('commit', '-qm', 'fixed');
  const fixed = g('rev-parse', 'HEAD').stdout.trim();
  fs.mkdirSync(path.join(d, '.github/workflows'), { recursive: true });
  if (mode === 'rename') {
    g('mv', 'evil.yml', '.github/workflows/v09-u04-fix63.yml');
  } else {
    fs.writeFileSync(path.join(d, '.github/workflows/v09-u04-fix63.yml'),
      mode === 'tamper' ? 'name: evil\n' : 'name: x\n');
  }
  g('add', '-A'); g('commit', '-qm', 'install workflow');
  const fixedSha = g('rev-parse', 'HEAD^').stdout.trim();
  const changed = g('diff', '--name-only', '--no-renames', 'HEAD^', 'HEAD')
    .stdout.trim().split(/\r?\n/).filter(Boolean);
  if (changed.length !== 1 ||
      changed[0] !== '.github/workflows/v09-u04-fix63.yml') return 1;
  const parents = g('rev-list', '--parents', '-n', '1', 'HEAD')
    .stdout.trim().split(/\s+/).filter(Boolean);
  if (parents.length !== 2) return 1;
  const installed = g('rev-parse',
    'HEAD:.github/workflows/v09-u04-fix63.yml').stdout.trim();
  const evidence = g('rev-parse',
    fixedSha + ':' + ev + '/workflow-u04-fix63.yml').stdout.trim();
  if (!installed || installed !== evidence) return 1;
  if (g('checkout', '-q', '--detach', fixedSha).status !== 0) return 1;
  return g('rev-parse', 'HEAD').stdout.trim() === fixed ? 0 : 1;
}
t('W03 git sim: exact workflow copy install derives fixed SHA', gitSim('exact') === 0);
t('W04 git sim: tampered workflow copy rejected by blob binding', gitSim('tamper') !== 0);
t('W05 git sim: rename into workflow path rejected (--no-renames)', gitSim('rename') !== 0);

/* --- 2) verifier parity + alias hole --- */
const shaX = crypto.createHash('sha256').update('x').digest('hex');
function caseDir(rows, files, rawManifest) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'u04f24vh-'));
  for (const [rel, content] of Object.entries(files || { 'a.txt': 'x' })) {
    /* fix28: Windows cannot create DOS-reserved names (CON.txt,
       CONIN$.txt); the listed row must still be rejected by both
       verifiers, so skip only the file creation on win32. */
    if (process.platform === 'win32' &&
        (/^(con|prn|aux|nul|conin\$|conout\$|com[1-9]|lpt[1-9]|com[\u00b9\u00b2\u00b3]|lpt[\u00b9\u00b2\u00b3])(\.|$)/i
          .test(path.basename(rel)) ||
         /[<>:"|?*]/.test(path.basename(rel)))) continue;
    /* fix29: a<b.txt also cannot be created on Windows
       (fix27 Actions W06 ENOENT); listed row still rejected. */
    const p = path.join(d, rel);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, content);
  }
  fs.writeFileSync(path.join(d, 'HASHES.csv'),
    rawManifest !== undefined ? rawManifest : rows.join('\n') + '\n');
  return d;
}
function both(dir) {
  const a = spawnSync(py, [path.join(ROOT, 'verify-hashes.py'), dir], { encoding: 'utf8' });
  const b = spawnSync(process.execPath, [path.join(ROOT, 'verify-hashes.cjs'), dir], { encoding: 'utf8' });
  const grab = (r) => {
    const m = (r.stdout + r.stderr).match(/checked=([0-9]+) mismatch=([0-9]+)/);
    return m ? m[1] + '/' + m[2] : 'none';
  };
  return { py: a.status, cjs: b.status, counts: grab(a) + '|' + grab(b) };
}
const good = ['./a.txt,' + shaX + ',1', './HASHES.csv,,0'];
const nfd = 'cafe\u0301.txt', nfc = 'caf\u00e9.txt';
const cases = [
  ['good', caseDir(good), 0],
  ['bom-manifest', caseDir(null, null,
    Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]),
      Buffer.from(good.join('\n') + '\n')])), 1],
  ['case-alias-wrong-content', caseDir(
    ['./A.txt,' + shaX + ',1', './HASHES.csv,,0'],
    { 'a.txt': 'WRONG-CONTENT' }), 1],
  ['case-alias-right-content', caseDir(
    ['./A.txt,' + shaX + ',1', './HASHES.csv,,0'],
    { 'a.txt': 'x' }), 1],
  ['nfc-alias', caseDir(
    ['./' + nfc + ',' + shaX + ',1', './HASHES.csv,,0'],
    { [nfd]: 'x' }), 1],
  ['sharp-s-duplicate', caseDir(
    ['./\u00df.txt,' + shaX + ',1', './ss.txt,' + shaX + ',1',
     './HASHES.csv,,0'],
    { '\u00df.txt': 'x', 'ss.txt': 'x' }), 1],
  ['final-sigma-duplicate', caseDir(
    ['./\u03c2.txt,' + shaX + ',1', './\u03c3.txt,' + shaX + ',1',
     './HASHES.csv,,0'],
    { '\u03c2.txt': 'x', '\u03c3.txt': 'x' }), 1],
  ['ligature-duplicate', caseDir(
    ['./\ufb00.txt,' + shaX + ',1', './ff.txt,' + shaX + ',1',
     './HASHES.csv,,0'],
    { '\ufb00.txt': 'x', 'ff.txt': 'x' }), 1],
  ['windows-illegal-char', caseDir(
    ['./a<b.txt,' + shaX + ',1', './HASHES.csv,,0'],
    { 'a<b.txt': 'x' }), 1],
  ['conin-reserved', caseDir(
    ['./CONIN$.txt,' + shaX + ',1', './HASHES.csv,,0'],
    { 'CONIN$.txt': 'x' }), 1],
  ['conout-reserved', caseDir(
    ['./conout$,' + shaX + ',1', './HASHES.csv,,0'],
    { 'conout$': 'x' }), 1],
];
let parityOk = true; const detail = [];
for (const [name, dir, want] of cases) {
  const r = both(dir);
  const okCase = (want === 0 ? r.py === 0 && r.cjs === 0
    : r.py !== 0 && r.cjs !== 0) &&
    r.counts.split('|')[0] === r.counts.split('|')[1];
  if (!okCase) { parityOk = false; detail.push(name + ':' + r.py + '/' + r.cjs + ' ' + r.counts); }
}
t('W06 verifier parity verdict+counts on ' + cases.length + ' fix24 cases', parityOk);
if (!parityOk) console.log('  detail ' + detail.join(' '));

/* --- 3) wrapper hashes-count assertion, functional --- */
function fakeEvidence(stubCjs) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'u04f24ev-'));
  fs.mkdirSync(path.join(d, 'source/app'), { recursive: true });
  fs.mkdirSync(path.join(d, 'probes'), { recursive: true });
  fs.writeFileSync(path.join(d, 'source/app/x.js'), 'x');
  fs.writeFileSync(path.join(d, 'a.txt'), 'x');
  fs.copyFileSync(path.join(ROOT, 'verify-hashes.py'), path.join(d, 'verify-hashes.py'));
  if (stubCjs) {
    fs.writeFileSync(path.join(d, 'verify-hashes.cjs'),
      "console.log('checked=999 mismatch=0');\n");
  } else {
    fs.copyFileSync(path.join(ROOT, 'verify-hashes.cjs'), path.join(d, 'verify-hashes.cjs'));
  }
  fs.writeFileSync(path.join(d, 'probes/probe-fake.cjs'),
    "console.log('PASS fake');\n");
  const rows = ['a.txt', 'probes/probe-fake.cjs', 'source/app/x.js',
    'verify-hashes.cjs', 'verify-hashes.py'].map(rel => {
    const buf = fs.readFileSync(path.join(d, rel));
    return './' + rel + ',' +
      crypto.createHash('sha256').update(buf).digest('hex') + ',' + buf.length;
  });
  rows.push('./HASHES.csv,,0');
  fs.writeFileSync(path.join(d, 'HASHES.csv'), rows.join('\n') + '\n');
  return d;
}
function runWrapper(evidenceDir) {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'u04f24out-'));
  const r = spawnSync(process.execPath,
    [path.join(ROOT, 'run-probes.cjs'), evidenceDir, 'probe-fake'],
    { encoding: 'utf8',
      env: Object.assign({}, process.env, { DSCJ_RUNNER_OUT: out }) });
  return { status: r.status, out: (r.stdout || '') + (r.stderr || '') };
}
{
  const okRun = runWrapper(fakeEvidence(false));
  t('W07 wrapper hashes-count PASS on consistent evidence',
    okRun.status === 0 && /PASS hashes-count checked=5/.test(okRun.out));
  const stubRun = runWrapper(fakeEvidence(true));
  t('W08 wrapper rejects verifier lying about checked count',
    stubRun.status !== 0 && /FAIL hashes-count/.test(stubRun.out));
}
console.log('SUMMARY pass=' + pass + ' fail=' + fail);
process.exit(fail ? 1 : 0);
