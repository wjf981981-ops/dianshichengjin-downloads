'use strict';
/* V09-S06 fix4 probe: behavior-level crash/reload/healthy-timer
   interleave via real source/app/rollback-guard.js monitor with
   injected fake timers, plus no-anchor manual rollback refusal.
   Linux/Windows runner simulation only; not Electron, not
   merchant Windows real-device. */
const fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const E = process.argv[2] ? path.resolve(process.argv[2]) : path.resolve(__dirname, '..');
let pass = 0, fail = 0, skip = 0;
const t = (name, cond, extra) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra ? ' :: ' + extra : '')); cond ? pass++ : fail++; };
const G = require(path.join(E, 'source', 'app', 'rollback-guard.js'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'v09-s06-fix4-'));
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
function entries(dir, tag) {
  fs.mkdirSync(dir, { recursive: true });
  return ['main.js', 'index.html'].map(n => {
    const p = path.join(dir, n);
    fs.writeFileSync(p, tag + ':' + n + '\n');
    return { name: n, path: p };
  });
}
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
function fakeTimers() {
  let id = 0; const pending = new Map();
  return {
    setTimeout: (fn, ms) => { const h = { id: ++id, ms, unref() {} }; pending.set(h, fn); return h; },
    clearTimeout: h => pending.delete(h),
    fireAll: () => { const fns = [...pending.values()]; pending.clear(); fns.forEach(f => f()); },
    pendingCount: () => pending.size,
    delays: () => [...pending.keys()].map(h => h.ms)
  };
}
/* Monitor wired exactly like main.js rbMonitor(): noteCrash /
   crashCount / clearCrashLoop / checkRollback=checkBoot判定. */
function monitorFor(r, timers, log) {
  return G.createCrashLoopMonitor({
    healthyMs: 10 * 60 * 1000, max: G.CRASH_LOOP_MAX,
    setTimeout: timers.setTimeout, clearTimeout: timers.clearTimeout,
    onTimer: h => { log.timer = h; },
    noteCrash: () => G.noteCrash(r, '1.0.89'),
    crashCount: () => {
      const loop = G.readCrashLoop(r);
      if (!loop || loop.version !== '1.0.89') return 0;
      const now = Date.now();
      return loop.crashes.filter(x => now - x <= G.CRASH_LOOP_WINDOW_MS).length;
    },
    clearCrashLoop: () => G.clearCrashLoop(r, '1.0.89'),
    checkRollback: async () => {
      const res = G.checkBoot(r, '1.0.89');
      log.checks.push(res.action);
      return res.action === 'rollback' || res.action === 'fail-closed';
    }
  });
}
const crashCount = r => (G.readCrashLoop(r) || { crashes: [] }).crashes.length;

(async () => {
// S01 healthy commit + anchor retained (fix1 retained)
{ const { r } = committed('s01');
  const st = G.readState(r), prev = G.readPrevStable(r);
  t('S01 healthy COMMITTED lastGood=1.0.89', st.phase === 'COMMITTED' && st.lastGood === '1.0.89' && !st.pending);
  t('S01 previous anchor retained 1.0.88 with backup', !!prev && prev.version === '1.0.88' && !!prev.backup &&
    fs.existsSync(path.join(r, prev.backup, 'main.js')));
  t('S01 normal boot ok', G.checkBoot(r, '1.0.89').action === 'ok'); }

// T01 S06-F1-01 continuous render crashes with reload between:
// each crash cancels healthy timer + counts; 3rd reaches
// threshold and monitor itself calls auto rollback判定.
{ const { r } = committed('t01');
  const timers = fakeTimers(), log = { checks: [], timer: null };
  const mon = monitorFor(r, timers, log);
  t('T01 healthy timer scheduled 10min', mon.scheduleHealthy() === true &&
    timers.delays()[0] === 10 * 60 * 1000 && !!log.timer);
  const c1 = await mon.noteRenderCrash();
  t('T01 crash1 cancels healthy timer, count=1, no判定 yet',
    c1.count === 1 && c1.checked === false && !mon.healthyTimerActive() &&
    log.timer === null && timers.pendingCount() === 0 && log.checks.length === 0);
  mon.scheduleHealthy(); // reload -> did-finish-load reschedules
  const c2 = await mon.noteRenderCrash();
  t('T01 crash2 after reload cancels timer again, count=2',
    c2.count === 2 && c2.checked === false && !mon.healthyTimerActive() && crashCount(r) === 2);
  mon.scheduleHealthy();
  const c3 = await mon.noteRenderCrash();
  t('T01 crash3 threshold auto判定 called, blocked=rollback',
    c3.count === 3 && c3.checked === true && c3.blocked === true &&
    log.checks.join(',') === 'rollback', log.checks.join(','));
  const st = G.readState(r);
  t('T01 state ROLLBACK to previous 1.0.88 without manual button',
    st.phase === 'ROLLBACK' && st.stable.version === '1.0.88' && st.rollback.previous === '1.0.88'); }

// T02 S06-F1-02 healthy timer: crash during timer does not
// clear; only continuous full 10min clears; timer resets and
// can be scheduled again after firing.
{ const { r } = committed('t02');
  const timers = fakeTimers(), log = { checks: [], timer: null };
  const mon = monitorFor(r, timers, log);
  G.noteCrash(r, '1.0.89');
  t('T02 schedule healthy', mon.scheduleHealthy() === true && mon.healthyTimerActive());
  t('T02 duplicate schedule refused while active', mon.scheduleHealthy() === false &&
    timers.pendingCount() === 1);
  const c = await mon.noteRenderCrash(); // crash during healthy window
  t('T02 crash during timer cancels it, count kept=2',
    c.count === 2 && !mon.healthyTimerActive() && log.timer === null);
  timers.fireAll(); // nothing pending: cancelled timer must not clear
  t('T02 cancelled timer does not clear count', crashCount(r) === 2);
  t('T02 reschedule after cancel', mon.scheduleHealthy() === true);
  timers.fireAll(); // continuous healthy full period
  t('T02 full healthy period clears count, timer reset',
    crashCount(r) === 0 && !mon.healthyTimerActive() && log.timer === null);
  t('T02 schedule again after timer fired', mon.scheduleHealthy() === true &&
    mon.healthyTimerActive());
  timers.fireAll();
  t('T02 second healthy period fires cleanly', !mon.healthyTimerActive() && crashCount(r) === 0); }

// T03 timer ends, then crashes start counting from zero
{ const { r } = committed('t03');
  const timers = fakeTimers(), log = { checks: [], timer: null };
  const mon = monitorFor(r, timers, log);
  G.noteCrash(r, '1.0.89'); G.noteCrash(r, '1.0.89');
  mon.scheduleHealthy(); timers.fireAll();
  t('T03 healthy clear before new crashes', crashCount(r) === 0);
  const c1 = await mon.noteRenderCrash();
  t('T03 crash after timer end count=1 no判定', c1.count === 1 && c1.checked === false);
  mon.scheduleHealthy(); // reload
  const c2 = await mon.noteRenderCrash();
  t('T03 second crash count=2 still no rollback', c2.count === 2 && c2.checked === false &&
    G.readState(r).phase === 'COMMITTED');
  mon.scheduleHealthy(); timers.fireAll();
  t('T03 healthy again clears, boot ok', crashCount(r) === 0 &&
    G.checkBoot(r, '1.0.89').action === 'ok'); }

// T04 reopen choice also goes through判定
{ const { r } = committed('t04');
  const timers = fakeTimers(), log = { checks: [], timer: null };
  const mon = monitorFor(r, timers, log);
  const okChk = await mon.checkBeforeReopen();
  t('T04 reopen判定 below threshold not blocked',
    okChk.checked === true && okChk.blocked === false && log.checks.join(',') === 'ok');
  for (let i = 0; i < 3; i++) G.noteCrash(r, '1.0.89');
  const rbChk = await mon.checkBeforeReopen();
  t('T04 reopen判定 at threshold blocks reload, rollback entered',
    rbChk.blocked === true && G.readState(r).phase === 'ROLLBACK'); }

// T05 S06-F1-03 no anchor: manual rollback refused, COMMITTED kept
{ const r = path.join(root, 't05');
  const e = entries(path.join(r, 'app'), 'v89');
  G.markGood(r, '1.0.89', { entries: e });
  G.noteCrash(r, '1.0.89'); G.noteCrash(r, '1.0.89');
  t('T05 no anchor rollbackTarget not ok', G.rollbackTarget(r, '1.0.89').ok === false);
  const res = G.forceRollback(r, '1.0.89');
  t('T05 forceRollback no-rollback-target explicit',
    res.action === 'no-rollback-target' && res.previous === '', res.action);
  const st = G.readState(r);
  t('T05 state stays COMMITTED, no rollback record/request',
    st.phase === 'COMMITTED' && st.lastGood === '1.0.89' && !st.rollback &&
    !fs.existsSync(path.join(r, 'rollback-request.json')));
  t('T05 crash count preserved, boot ok', crashCount(r) === 2 &&
    G.checkBoot(r, '1.0.89').action === 'ok'); }

// T06 anchor corrupt: refused, COMMITTED kept
{ const { r } = committed('t06');
  fs.writeFileSync(path.join(r, 'version-prev-stable.json'), '{broken');
  t('T06 corrupt anchor target not ok', G.rollbackTarget(r, '1.0.89').ok === false);
  const res = G.forceRollback(r, '1.0.89');
  t('T06 forceRollback refused, COMMITTED kept',
    res.action === 'no-rollback-target' && G.readState(r).phase === 'COMMITTED' &&
    !fs.existsSync(path.join(r, 'rollback-request.json'))); }

// T07 backup missing: refused, COMMITTED kept
{ const { r } = committed('t07');
  const prev = G.readPrevStable(r);
  fs.rmSync(path.join(r, prev.backup), { recursive: true, force: true });
  t('T07 missing backup target not ok', G.rollbackTarget(r, '1.0.89').ok === false);
  const res = G.forceRollback(r, '1.0.89');
  t('T07 forceRollback refused, COMMITTED kept',
    res.action === 'no-rollback-target' && G.readState(r).phase === 'COMMITTED'); }

// T08 backup content corrupt: refused; auto判定 also no rollback
{ const { r } = committed('t08');
  const prev = G.readPrevStable(r);
  fs.writeFileSync(path.join(r, prev.backup, 'main.js'), 'tampered\n');
  t('T08 corrupt backup target not ok', G.rollbackTarget(r, '1.0.89').ok === false);
  const res = G.forceRollback(r, '1.0.89');
  t('T08 forceRollback refused, COMMITTED kept',
    res.action === 'no-rollback-target' && G.readState(r).phase === 'COMMITTED');
  for (let i = 0; i < 3; i++) G.noteCrash(r, '1.0.89');
  t('T08 auto判定 with corrupt backup does not enter ROLLBACK',
    G.checkBoot(r, '1.0.89').action === 'ok' && G.readState(r).phase === 'COMMITTED'); }

// T09 valid anchor: target ok, manual rollback still works,
// restore preserves merchant data (fix1 S04/S08 retained)
{ const { r, e89 } = committed('t09');
  const dataFile = path.join(r, '点石成金.db');
  fs.writeFileSync(dataFile, 'merchant-bills-5522');
  const dataHash = sha(fs.readFileSync(dataFile));
  const tgt = G.rollbackTarget(r, '1.0.89');
  t('T09 valid anchor target ok previous=1.0.88', tgt.ok === true && tgt.previous === '1.0.88');
  const res = G.forceRollback(r, '1.0.89');
  t('T09 manual rollback previous=1.0.88',
    res.action === 'rollback' && res.previous === '1.0.88' && res.failed === '1.0.89');
  const target = path.join(r, 'target');
  fs.mkdirSync(target, { recursive: true });
  for (const e of e89) fs.copyFileSync(e.path, path.join(target, e.name));
  fs.writeFileSync(path.join(target, 'new-only.txt'), 'x');
  const prev = G.readState(r).stable;
  const rs = G.restoreStableFiles(r, path.join(r, prev.backup), target);
  t('T09 restore ok, previous content, merchant data untouched',
    rs.ok === true && fs.readFileSync(path.join(target, 'main.js'), 'utf8').startsWith('v88:') &&
    sha(fs.readFileSync(dataFile)) === dataHash, rs.error);
  const done = G.completeRollback(r, target);
  t('T09 completeRollback committed previous', done.ok === true && done.previous === '1.0.88'); }

// S09 corrupt crash-loop file recounts (retained)
{ const { r } = committed('s09');
  fs.writeFileSync(path.join(r, 'version-crash-loop.json'), '{broken');
  G.noteCrash(r, '1.0.89');
  t('S09 corrupt loop file recounts to 1, boot ok',
    crashCount(r) === 1 && G.checkBoot(r, '1.0.89').action === 'ok'); }

// S10 main.js wiring (behavior proven above via monitor; here
// only that main actually calls it on the render path)
{ const m = fs.readFileSync(path.join(E, 'source', 'app', 'main.js'), 'utf8');
  t('S10 render crash calls monitor noteRenderCrash auto判定',
    m.includes('await rbMonitor().noteRenderCrash()') &&
    m.includes('checkRollback: () => rbBootCheck(false)'));
  t('S10 reopen goes through checkBeforeReopen',
    m.includes('await rbMonitor().checkBeforeReopen()'));
  t('S10 healthy timer synced/reset via onTimer',
    m.includes('onTimer: t => { _rbHealthyTimer = t; }') &&
    m.includes('healthyMs: 10 * 60 * 1000'));
  t('S10 rollback button checks anchor first',
    m.includes('const target = rbRollbackTarget();') &&
    m.includes("target.ok") && m.includes('没有可回退的上一版本'));
  t('S10 no-rollback-target handled, stays committed',
    m.includes("r.action === 'no-rollback-target'"));
  t('S10 fatal crash cancels healthy timer + counts',
    m.includes('rbMonitor().cancelHealthy()')); }

// W01 workflow exact S06-fix3 own-SHA binding both runners +
// negatives (sibling: REAL same-parent sibling of fix3,
// branch v09-s06-fix3-sibling-probe
// 33d34f57550bb8a292ebfd312098f18007de37bb, parent fix2;
// old sibling c088a0b6 of fix2 kept as negative)
const wf = fs.readFileSync(path.join(E, 'workflow-s06-fix4.yml'), 'utf8');
const PARENT = '39ae26a30f3d6bb087313a45eaf610cb8fe9fc23';
const ANCESTORS = [
  ['s06fix2', '31fb9937ee08948ee0e90f2bbb5129774ab90d6f'],
  ['s06fix1', '12ba2edfe57534d5a2fe2863eb8ee97437488b04'],
  ['fix15', '3e271d76443d16a3f67d992bb1f29e77ac173530'],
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
    w.includes('fetch-depth: 20') &&
    w.includes('parent="$(git rev-parse HEAD^^)"') &&
    w.includes('test "$parent" = "' + PARENT + '"') &&
    ANCESTORS.every(([n, s]) => w.includes('test "$ancestor_' + n + '" = "' + s + '"')) &&
    w.includes('fixed="$(git rev-parse HEAD^)"') &&
    w.includes('test "$fixed" = "' + PARENT + '"') &&
    w.includes('test "$parent" = "31fb9937ee08948ee0e90f2bbb5129774ab90d6f"') &&
    w.includes('test "$(git rev-parse HEAD^^^)" = "12ba2edfe57534d5a2fe2863eb8ee97437488b04"') &&
    w.includes('test "$(git rev-parse HEAD^^^^)" = "3e271d76443d16a3f67d992bb1f29e77ac173530"') &&
    w.includes('test "$changed" = ".github/workflows/v09-s06-fix4.yml"') &&
    w.includes('test "$installed_blob" = "$evidence_blob"');
}
t('W01 workflow exact s06-fix3 own SHA 39ae26a3 binding both runners', wfOk(wf));
t('W01 negative: wrong s06-fix3 own SHA rejected',
  !wfOk(wf.split(PARENT).join('0000000000000000000000000000000000000000')));
t('W01 negative: real same-parent sibling SHA 33d34f57 replacing fix3 binding rejected',
  !wfOk(wf.split(PARENT).join('33d34f57550bb8a292ebfd312098f18007de37bb')));
t('W01 negative: real same-parent sibling SHA c088a0b6 replacing fix2 binding rejected',
  !wfOk(wf.split('31fb9937ee08948ee0e90f2bbb5129774ab90d6f').join('c088a0b683bb1ca5c9a334e7a1660223474420d4')));
t('W01 negative: real same-parent sibling SHA b8616def replacing fix13 binding rejected',
  !wfOk(wf.split('c42851712230e36cc4036dd576d684598f6f7fa1').join('b8616def8d04737095fc3fe8183804b63befddd4')));
for (const [n, s] of ANCESTORS) {
  t('W01 negative: ' + n + ' SHA as s06-fix3 own rejected',
    !wfOk(wf.split(PARENT).join(s)));
}
t('W01 negative: parent assertion deleted rejected',
  !wfOk(wf.replace('test "$parent" = "' + PARENT + '"', 'true')));
t('W01 negative: fixed assertion deleted rejected',
  !wfOk(wf.replace('test "$fixed" = "' + PARENT + '"', 'true')));
t('W01 negative: single runner rejected',
  !wfOk(wf.replace('os: [ubuntu-24.04, windows-2022]', 'os: [ubuntu-24.04]')));
t('W01 negative: shallow fetch rejected',
  !wfOk(wf.replace('fetch-depth: 20', 'fetch-depth: 2')));

console.log('SUMMARY PASS=' + pass + ' FAIL=' + fail + ' SKIP=' + skip);
process.exit(fail ? 1 : 0);
})().catch(e => { console.log('FAIL probe exception :: ' + (e && e.stack || e)); console.log('SUMMARY PASS=' + pass + ' FAIL=' + (fail + 1) + ' SKIP=' + skip); process.exit(1); });
