'use strict';
/* U04 fix8 探针: journal 目标身份绑定(破坏性负测)+helper
   生命周期(复制 exe 启动/重试/STAGED 续跑/复验标记)+安装
   输入范围。Linux headless, 非 Windows 真机。 */
const fs = require('fs'), os = require('os'), path = require('path');
const { spawnSync } = require('child_process');
const APP = process.env.DSCJ_APP || '/home/hatch/workspace/.dscj-build/app';
const D = require(path.join(APP, 'rollback-deferred.js'));
const M = require(path.join(APP, 'rollback-manifest.js'));
let pass = 0, fail = 0;
function t(name, cond) { cond ? pass++ : fail++; console.log((cond ? 'PASS ' : 'FAIL ') + name); }
function tree(dir, exeBody) {
  fs.mkdirSync(path.join(dir, 'resources/app'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'Dianshichengjin.exe'), exeBody);
  fs.writeFileSync(path.join(dir, 'resources/app/main.js'), '//main');
  fs.writeFileSync(path.join(dir, 'resources/app/rollback-guard.js'), '//guard');
}
function manifestOf(dir) {
  return M.buildManifest(['Dianshichengjin.exe', 'resources/app/main.js',
    'resources/app/rollback-guard.js'].map(n => ({ name: n, path: path.join(dir, n) })));
}
const base = fs.mkdtempSync(path.join(os.tmpdir(), 'u04f8-'));
const root = path.join(base, 'userData'); fs.mkdirSync(root, { recursive: true });
const target = path.join(base, 'install'); tree(target, 'FAILED-EXE');
fs.writeFileSync(path.join(target, 'resources/app/failed-only.js'), 'x');
const backup = path.join(root, 'stable-backup', '1.0.88'); tree(backup, 'STABLE-EXE');
const files = manifestOf(backup);
const victim = path.join(base, 'victim'); fs.mkdirSync(victim);
fs.writeFileSync(path.join(victim, 'keep.txt'), 'keep');

/* 1 journal 目标身份 */
let r = D.stageDeferredRollback(root, backup, victim, files, '1.0.88');
t('stage to non-install dir refused', !r.ok);
r = D.stageDeferredRollback(root, backup, target, files, '1.0.88');
t('stage to real install tree ok', r.ok && r.journal.stableVersion === '1.0.88');
let c = D.commitDeferredRollback(root, {});
t('commit without expected target refused', !c.ok && c.error === 'expected_target_required');
c = D.commitDeferredRollback(root, { expectedTargetDir: victim });
t('commit expected mismatch refused', !c.ok);
t('target untouched after refusals',
  fs.readFileSync(path.join(target, 'Dianshichengjin.exe'), 'utf8') === 'FAILED-EXE');
/* 伪造 journal 指向 victim(命名/摘要自洽) */
const jf = D.journalFile(root);
const j = JSON.parse(fs.readFileSync(jf, 'utf8'));
const forged = Object.assign({}, j, { targetDir: victim,
  stagingDir: victim + '.rb-staging-' + j.digest.slice(0, 8),
  failedDir: victim + '.rb-failed-' + j.digest.slice(0, 8) });
fs.writeFileSync(jf, JSON.stringify(forged));
c = D.commitDeferredRollback(root, { expectedTargetDir: target });
t('forged journal target refused', !c.ok);
t('victim intact after forged journal',
  fs.readFileSync(path.join(victim, 'keep.txt'), 'utf8') === 'keep' &&
  fs.existsSync(victim));
const recF = D.recoverDeferredRollback(root, { expectedTargetDir: target });
t('forged journal recover fail-closed', !recF.ok && recF.action === 'fail-closed');
/* 系统目录伪造 */
const sys = Object.assign({}, j, { targetDir: '/windows/system32',
  stagingDir: '/windows/system32.rb-staging-' + j.digest.slice(0, 8),
  failedDir: '/windows/system32.rb-failed-' + j.digest.slice(0, 8) });
fs.writeFileSync(jf, JSON.stringify(sys));
t('system dir journal refused',
  !D.commitDeferredRollback(root, { expectedTargetDir: '/windows/system32' }).ok);
/* 恢复真 journal: busy 注入 -> STAGED 保留 -> 续跑成功 */
fs.writeFileSync(jf, JSON.stringify(j));
c = D.commitDeferredRollback(root, { expectedTargetDir: target,
  renameSync: () => { const e = new Error('busy'); e.code = 'EPERM'; throw e; } });
t('busy commit leaves STAGED', !c.ok && c.error === 'target_busy' &&
  JSON.parse(fs.readFileSync(jf, 'utf8')).phase === 'STAGED');
const rec = D.recoverDeferredRollback(root, { expectedTargetDir: target });
t('recover reports staged for resume', rec.ok && rec.action === 'staged');
c = D.commitDeferredRollback(root, { expectedTargetDir: target });
t('resume commit ok + stable tree', c.ok &&
  fs.readFileSync(path.join(target, 'Dianshichengjin.exe'), 'utf8') === 'STABLE-EXE' &&
  !fs.existsSync(path.join(target, 'resources/app/failed-only.js')));

/* 2 helper 生命周期: 复制 exe 启动(非 process.execPath 直跑) */
function helperRun(markerBody, verifyMs) {
  const b2 = fs.mkdtempSync(path.join(os.tmpdir(), 'u04f8h-'));
  const root2 = path.join(b2, 'userData'); fs.mkdirSync(root2, { recursive: true });
  const target2 = path.join(b2, 'install'); tree(target2, 'FAILED');
  const backup2 = path.join(root2, 'stable-backup', '1.0.88');
  tree(backup2, markerBody);
  fs.chmodSync(path.join(backup2, 'Dianshichengjin.exe'), 0o755);
  const files2 = manifestOf(backup2);
  const st = D.stageDeferredRollback(root2, backup2, target2, files2, '1.0.88');
  if (!st.ok) return { status: -1, log: 'stage fail ' + st.error, root2, target2 };
  const helperDir = path.join(root2, 'rollback-helper');
  fs.mkdirSync(path.join(helperDir, 'runtime'), { recursive: true });
  for (const n of ['rollback-helper.js', 'rollback-deferred.js', 'rollback-manifest.js'])
    fs.copyFileSync(path.join(APP, n), path.join(helperDir, n));
  const runtimeExe = path.join(helperDir, 'runtime', 'Dianshichengjin.exe');
  if (!(fs.existsSync(runtimeExe) && fs.statSync(runtimeExe).size === fs.statSync(process.execPath).size)) { try { fs.linkSync(process.execPath, runtimeExe); } catch (e) { fs.writeFileSync(runtimeExe, fs.readFileSync(process.execPath)); } fs.chmodSync(runtimeExe, 0o755); } /* fix32: 已存在复用, 不覆盖运行中 runtime (ETXTBSY/EBUSY) */
  const env = Object.assign({}, process.env, { ELECTRON_RUN_AS_NODE: '1',
    DSCJ_RB_RETRY_MS: '100', DSCJ_RB_RETRY_MAX: '5',
    DSCJ_RB_VERIFY_MS: String(verifyMs),
    DSCJ_MARKER: path.join(root2, 'rollback-verified.json'),
    DSCJ_DIGEST: st.journal.digest,
    DSCJ_TX: st.journal.transactionId }); /* fix10适配: 标记绑事务 */
  const run = spawnSync(runtimeExe, [path.join(helperDir, 'rollback-helper.js'),
    root2, '999999', path.join(target2, 'Dianshichengjin.exe'),
    path.join(helperDir, 'ready.json')], { env, timeout: 30000, encoding: 'utf8' });
  let log = ''; try { log = fs.readFileSync(path.join(root2, 'rollback-helper.log'), 'utf8'); } catch (e) {}
  return { status: run.status, log, root2, target2, journal: st.journal };
}
const goodExe = '#!/bin/sh\nprintf \'{"transactionId":"%s","version":"1.0.88","digest":"%s"}\' "$DSCJ_TX" "$DSCJ_DIGEST" > "$DSCJ_MARKER"\nsleep 2\n'; /* fix10适配 */
let h = helperRun(goodExe, 8000);
t('copied-exe helper swap+verified exit0', h.status === 0 &&
  h.log.includes('relaunch-verified'));
const badExe = '#!/bin/sh\nsleep 2\n';
h = helperRun(badExe, 800);
t('no verified marker -> helper nonzero, DONE kept', h.status === 5 &&
  h.log.includes('relaunch-verify-timeout') &&
  JSON.parse(fs.readFileSync(D.journalFile(h.root2), 'utf8')).phase === 'DONE');

/* 3 main 接线静态 */
const main = fs.readFileSync(path.join(APP, 'main.js'), 'utf8');
t('main recover binds expected install root',
  main.includes('expectedTargetDir: rbInstallDir()'));
t('main staged journal force resume', main.includes('rbStagedJournal'));
/* fix11 适配: 标记写入封装进 finalizeVerifiedRollback,
   main 不再直写 rollback-verified.json 文件名。 */
t('main writes verified marker', main.includes('finalizeVerifiedRollback'));
t('main helper uses copied runtime exe', main.includes("runtimeExe") &&
  !main.includes('spawn(process.execPath'));
const helper = fs.readFileSync(path.join(APP, 'rollback-helper.js'), 'utf8');
t('helper retry busy + verified marker poll',
  helper.includes('commit-retry') && helper.includes('relaunch-verified'));

/* 4 安装输入范围(本地有 stage/payload 才验, runner 上 SKIP) */
const slim = '/home/hatch/workspace/.dscj-build/velopack/slim-stage';
const payload = '/home/hatch/workspace/.dscj-build/payload';
if (fs.existsSync(slim) && fs.existsSync(payload)) {
  for (const [label, dir] of [['slim-stage', slim], ['payload', payload]]) {
    const all = M.walkFiles(dir);
    const app = all.filter(n => n.startsWith('resources/app/'));
    t(label + ' total385 app362(fix9+3模块) runtime23',
      all.length === 385 && app.length === 362 && all.length - app.length === 23);
    t(label + ' rollback modules present',
      ['rollback-guard.js', 'rollback-deferred.js', 'rollback-helper.js',
       'rollback-manifest.js', 'rollback-setup.js'].every(m =>
        all.includes('resources/app/' + m)));
  }
  const cur = M.collectEntries(APP).map(e => e.name).sort();
  const slimApp = M.walkFiles(path.join(slim, 'resources/app')).sort();
  t('slim app == current source collectEntries (diff0)',
    JSON.stringify(cur) === JSON.stringify(slimApp));
} else console.log('SKIP install scope (no local stage/payload)');

console.log('TOTAL ' + pass + '/' + (pass + fail));
process.exit(fail ? 1 : 0);
