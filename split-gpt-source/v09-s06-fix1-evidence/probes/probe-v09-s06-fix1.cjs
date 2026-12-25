'use strict';
/* V09-S06 fix1 probe: real source/app/rollback-guard.js crash-loop
   fallback for COMMITTED healthy version. Linux/Windows runner
   simulation only; not Electron, not merchant Windows real-device. */
const fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const E = process.argv[2] ? path.resolve(process.argv[2]) : path.resolve(__dirname, '..');
let pass = 0, fail = 0, skip = 0;
const t = (name, cond, extra) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra ? ' :: ' + extra : '')); cond ? pass++ : fail++; };
const G = require(path.join(E, 'source', 'app', 'rollback-guard.js'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'v09-s06-fix1-'));
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
function entries(dir, tag) {
  fs.mkdirSync(dir, { recursive: true });
  return ['main.js', 'index.html'].map(n => {
    const p = path.join(dir, n);
    fs.writeFileSync(p, tag + ':' + n + '\n');
    return { name: n, path: p };
  });
}
/* 升级 1.0.88 -> 1.0.89 并健康提交, 返回 root */
function committed(name) {
  const r = path.join(root, name);
  const e88 = entries(path.join(r, 'app88'), 'v88');
  const e89 = entries(path.join(r, 'app89'), 'v89');
  G.recordPending(r, '1.0.88', '1.0.89', { stableEntries: e88 });
  G.checkBoot(r, '1.0.89');
  const v = G.markVerified(r, '1.0.89', { entries: e89 });
  G.markGood(r, '1.0.89', { entries: e89, files: v.files });
  return { r, e88, e89 };
}

// S01 healthy commit writes marker + retains previous anchor
{ const { r } = committed('s01');
  const st = G.readState(r), prev = G.readPrevStable(r);
  t('S01 healthy COMMITTED lastGood=1.0.89', st.phase === 'COMMITTED' && st.lastGood === '1.0.89' && !st.pending);
  t('S01 previous anchor retained 1.0.88 with backup', !!prev && prev.version === '1.0.88' && !!prev.backup &&
    fs.existsSync(path.join(r, prev.backup, 'main.js')));
  t('S01 new stable backup landed', !!st.stable.backup &&
    fs.existsSync(path.join(r, st.stable.backup, 'main.js')));
  t('S01 normal boot ok', G.checkBoot(r, '1.0.89').action === 'ok'); }

// S02 single crash does not roll back
{ const { r } = committed('s02');
  G.noteCrash(r, '1.0.89');
  t('S02 single crash counted', (G.readCrashLoop(r) || {}).crashes.length === 1);
  t('S02 single crash boot still ok', G.checkBoot(r, '1.0.89').action === 'ok'); }

// S03 crash loop triggers rollback to previous
{ const { r } = committed('s03');
  const now = Date.now();
  G.noteCrash(r, '1.0.89', now); G.noteCrash(r, '1.0.89', now + 1000);
  t('S03 two crashes boot still ok', G.checkBoot(r, '1.0.89').action === 'ok');
  G.noteCrash(r, '1.0.89', now + 2000);
  const res = G.checkBoot(r, '1.0.89');
  t('S03 loop rollback failed=1.0.89 previous=1.0.88',
    res.action === 'rollback' && res.failed === '1.0.89' && res.previous === '1.0.88', res.action);
  const st = G.readState(r);
  t('S03 state ROLLBACK stable restored to previous anchor',
    st.phase === 'ROLLBACK' && st.stable.version === '1.0.88' && st.failed.includes('1.0.89')); }

// S04 rollback restore preserves merchant data
{ const { r, e89 } = committed('s04');
  const dataFile = path.join(r, '点石成金.db');
  fs.writeFileSync(dataFile, 'merchant-bills-5522');
  const dataHash = sha(fs.readFileSync(dataFile));
  const now = Date.now();
  for (let i = 0; i < 3; i++) G.noteCrash(r, '1.0.89', now + i * 1000);
  const res = G.checkBoot(r, '1.0.89');
  const target = path.join(r, 'target');
  fs.mkdirSync(target, { recursive: true });
  for (const e of e89) fs.copyFileSync(e.path, path.join(target, e.name));
  fs.writeFileSync(path.join(target, 'new-only.txt'), 'x');
  const prev = G.readState(r).stable;
  const rs = G.restoreStableFiles(r, path.join(r, prev.backup), target);
  t('S04 restore ok, new-only file removed', rs.ok === true &&
    !fs.existsSync(path.join(target, 'new-only.txt')), rs.error);
  t('S04 restored content is previous version',
    fs.readFileSync(path.join(target, 'main.js'), 'utf8').startsWith('v88:'));
  const done = G.completeRollback(r, target);
  t('S04 completeRollback committed previous', done.ok === true && done.previous === '1.0.88');
  t('S04 merchant data untouched', sha(fs.readFileSync(dataFile)) === dataHash); }

// S05 legacy no markers: no anchor, loop counts but no rollback/fail-closed
{ const r = path.join(root, 's05');
  const e = entries(path.join(r, 'app'), 'v89');
  G.markGood(r, '1.0.89', { entries: e });
  t('S05 legacy no prev anchor', G.readPrevStable(r) === null);
  const now = Date.now();
  for (let i = 0; i < 3; i++) G.noteCrash(r, '1.0.89', now + i * 1000);
  t('S05 no anchor boot ok not fail-closed', G.checkBoot(r, '1.0.89').action === 'ok');
  const r2 = path.join(root, 's05b');
  t('S05 fresh no state files watch', G.checkBoot(r2, '1.0.89').action === 'watch'); }

// S06 crashes outside window do not roll back
{ const { r } = committed('s06');
  const old = Date.now() - G.CRASH_LOOP_WINDOW_MS - 60000;
  for (let i = 0; i < 3; i++) G.noteCrash(r, '1.0.89', old + i * 1000);
  G.noteCrash(r, '1.0.89');
  t('S06 expired crashes pruned on next note', (G.readCrashLoop(r) || { crashes: [] }).crashes.length === 1);
  t('S06 expired loop boot ok', G.checkBoot(r, '1.0.89').action === 'ok'); }

// S07 healthy clear resets loop
{ const { r } = committed('s07');
  const now = Date.now();
  G.noteCrash(r, '1.0.89', now); G.noteCrash(r, '1.0.89', now + 1000);
  G.clearCrashLoop(r, '1.0.89');
  G.noteCrash(r, '1.0.89', now + 2000);
  t('S07 clear resets count', (G.readCrashLoop(r) || {}).crashes.length === 1);
  t('S07 boot ok after clear', G.checkBoot(r, '1.0.89').action === 'ok'); }

// S08 manual forceRollback from committed version
{ const { r } = committed('s08');
  const res = G.forceRollback(r, '1.0.89');
  t('S08 manual rollback previous=1.0.88',
    res.action === 'rollback' && res.previous === '1.0.88' && res.failed === '1.0.89'); }

// S09 corrupt crash-loop file recounts, never fail-closed
{ const { r } = committed('s09');
  fs.writeFileSync(path.join(r, 'version-crash-loop.json'), '{broken');
  G.noteCrash(r, '1.0.89');
  t('S09 corrupt loop file recounts to 1', (G.readCrashLoop(r) || {}).crashes.length === 1);
  t('S09 boot ok', G.checkBoot(r, '1.0.89').action === 'ok'); }

// S10 main.js wiring: fatal + render loop count, healthy clear, manual entry
{ const m = fs.readFileSync(path.join(E, 'source', 'app', 'main.js'), 'utf8');
  t('S10 fatal crash notes crash loop', m.includes("try { rbNoteCrash(); } catch(e){} // V09 S06"));
  t('S10 render loop notes crash loop', m.includes('V09 S06 渲染崩溃循环计数'));
  t('S10 healthy 10min clear scheduled', m.includes('rbScheduleCrashLoopClear') &&
    m.includes('10 * 60 * 1000'));
  t('S10 manual rollback button kept', m.includes("'回退上一版'") && m.includes('rbBootCheck(true)')); }

// W01 workflow exact M03-fix15 own-SHA binding both runners + negatives
// (sibling negative: REAL same-parent sibling of fix13, branch
// v09-m03-sibling-probe b8616def8d04737095fc3fe8183804b63befddd4,
// parent fix12 2f1c5fa299700676fbc578c7ef0797ee6c066688)
const wf = fs.readFileSync(path.join(E, 'workflow-s06-fix1.yml'), 'utf8');
const ANCESTORS = [
  ['fix14', '55233f519b7eed22ce803e076ecafac9f3091214'],
  ['fix13', 'c42851712230e36cc4036dd576d684598f6f7fa1'],
  ['fix12', '2f1c5fa299700676fbc578c7ef0797ee6c066688'],
  ['fix11', '3cde49838e6db5c7dc0587a2b4390fc23d37ef83'],
  ['fix10', 'bec1addf6de13cb5b000ab1f59eec55e3551df4e'],
  ['fix9', 'fab3c50fac3c90179190c9199dbd872660ec8b19'],
  ['fix8', 'a3f1995386898acfe7ff88d5bfaa25f48d491745'],
  ['fix7', 'da3a2e74149a0685c53dde3d9712d77819843ef4'],
  ['fix6', '0c024dc8ebe7d52f5243b61ba3abca8989f7e6b7'],
  ['fix5', 'c87429c860a3f673359c8b4793de4e4c612437ce'],
  ['fix4', 'e50f45e52aa8b7cdae4fb41b9518c9a03d6d44cf'],
  ['fix3', 'e58bcf3eabf5bfb7e3549743ce724d3cd1dbb1ab'],
  ['fix2', '6c0e5466457d561a21ff7a0ec05e1e44a8c2d658'],
  ['fix1', '064bd2b59e790aeb51719d3546888ec38d2bfc9f']];
function wfOk(w) {
  return w.includes('os: [ubuntu-24.04, windows-2022]') &&
    w.includes('fetch-depth: 17') &&
    w.includes('parent="$(git rev-parse HEAD^^)"') &&
    w.includes('test "$parent" = "3e271d76443d16a3f67d992bb1f29e77ac173530"') &&
    ANCESTORS.every(([n, s]) => w.includes('test "$ancestor_' + n + '" = "' + s + '"')) &&
    w.includes('test "$(git rev-parse HEAD^)" = "3e271d76443d16a3f67d992bb1f29e77ac173530"') &&
    w.includes('test "$(git rev-parse HEAD^^)" = "55233f519b7eed22ce803e076ecafac9f3091214"') &&
    w.includes('test "$changed" = ".github/workflows/v09-s06-fix1.yml"') &&
    w.includes('test "$installed_blob" = "$evidence_blob"');
}
t('W01 workflow exact fix15 own SHA 3e271d76 binding both runners', wfOk(wf));
t('W01 negative: wrong fix15 own SHA rejected',
  !wfOk(wf.split('3e271d76443d16a3f67d992bb1f29e77ac173530').join('0000000000000000000000000000000000000000')));
t('W01 negative: real same-parent sibling SHA b8616def replacing fix13 binding rejected',
  !wfOk(wf.split('c42851712230e36cc4036dd576d684598f6f7fa1').join('b8616def8d04737095fc3fe8183804b63befddd4')));
for (const [n, s] of ANCESTORS) {
  t('W01 negative: ' + n + ' SHA as fix15 own rejected',
    !wfOk(wf.split('3e271d76443d16a3f67d992bb1f29e77ac173530').join(s)));
}
t('W01 negative: parent assertion deleted rejected',
  !wfOk(wf.replace('test "$parent" = "3e271d76443d16a3f67d992bb1f29e77ac173530"', 'true')));
t('W01 negative: single runner rejected',
  !wfOk(wf.replace('os: [ubuntu-24.04, windows-2022]', 'os: [ubuntu-24.04]')));
t('W01 negative: shallow fetch rejected',
  !wfOk(wf.replace('fetch-depth: 17', 'fetch-depth: 2')));

console.log('SUMMARY PASS=' + pass + ' FAIL=' + fail + ' SKIP=' + skip);
process.exit(fail ? 1 : 0);
