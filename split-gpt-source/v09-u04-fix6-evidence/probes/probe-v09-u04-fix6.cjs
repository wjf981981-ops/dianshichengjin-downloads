'use strict';
/* V09 U04 GPT 阻塞探针(第六轮): helper 自锁/就绪握手/异步错误
   /稳定版启动证明、真实安装清单 23 运行时逐项必需、journal
   信任边界、Windows 路径语义补。隔离临时目录真文件, Linux
   headless, 非 Windows 真机。 */
const fs = require('fs'); const os = require('os'); const path = require('path');
const { execFileSync, spawn } = require('child_process');
const APP = process.env.DSCJ_APP || path.join(__dirname, '..', '..', '.dscj-build', 'app');
const U04COPY = require(path.join(__dirname, '..', '..', 'copy-u04-modules.cjs'));
const guard = require(path.join(APP, 'rollback-guard.js'));
const M = require(path.join(APP, 'rollback-manifest.js'));
const D = require(path.join(APP, 'rollback-deferred.js'));
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('PASS', name); }
  else { fail++; console.log('FAIL', name, extra || ''); }
}
const CORE = guard.REQUIRED_CORE, RUNTIME = guard.REQUIRED_RUNTIME;
function mkInstall(stableExeContent) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'v09u04fix6-'));
  const inst = path.join(root, 'current');
  const app = path.join(inst, 'resources', 'app');
  fs.mkdirSync(path.join(inst, 'locales'), { recursive: true });
  fs.mkdirSync(app, { recursive: true });
  for (const n of CORE) fs.writeFileSync(path.join(app, n), '// ' + n + ' v88');
  fs.writeFileSync(path.join(app, 'index.html'), '<html>v88</html>');
  for (const n of RUNTIME) fs.writeFileSync(path.join(inst, n), 'runtime88:' + n);
  fs.writeFileSync(path.join(root, 'Update.exe'), 'velopack-update');
  const data = path.join(root, 'userData'); fs.mkdirSync(data);
  return { root, inst, app, data,
    backup: path.join(data, 'stable-backup', '1.0.88') };
}
function stagedInstall(stableExeContent) {
  const t = mkInstall(stableExeContent);
  guard.recordPending(t.data, '1.0.88', '1.0.90',
    { stableEntries: guard.collectInstallEntries(t.app) });
  fs.writeFileSync(path.join(t.inst, 'ffmpeg.dll'), 'runtime90:ffmpeg.dll');
  fs.writeFileSync(path.join(t.app, 'index.html'), '<html>v90</html>');
  const st = guard.readState(t.data);
  const staged = D.stageDeferredRollback(t.data, t.backup, t.inst, st.stable.files);
  return { t, staged };
}

/* 项: 运行时 23 项逐项必需 */
ok('R01 REQUIRED_RUNTIME=23项', RUNTIME.length === 23, RUNTIME.length);
{
  let allRejected = true; const missed = [];
  for (const n of RUNTIME) {
    const t = mkInstall();
    fs.rmSync(path.join(t.inst, n));
    try { guard.collectInstallEntries(t.app); allRejected = false; missed.push(n); }
    catch (e) {
      if (!String(e.message).includes('missing_runtime_file:' + n)) {
        allRejected = false; missed.push(n + ':' + e.message);
      }
    }
  }
  ok('R02 23项逐项缺失都阻止收集', allRejected, missed.join(','));
}
{
  const t = mkInstall();
  const names = guard.collectInstallEntries(t.app).map(e => e.name);
  ok('R03 清单含全部23运行时+核心', RUNTIME.every(n => names.includes(n)) &&
    CORE.every(n => names.includes('resources/app/' + n)));
  /* 真实舞台对照: slim-stage 运行时与 REQUIRED_RUNTIME 逐项一致 */
  const stage = path.join(APP, '..', 'velopack', 'slim-stage');
  if (fs.existsSync(stage)) {
    const all = M.walkFiles(stage).filter(n => !M.isExcluded(n));
    const rt = all.filter(n => !n.startsWith('resources/app/')).sort();
    ok('R04 真实slim-stage运行时=23项逐项一致',
      JSON.stringify(rt) === JSON.stringify(RUNTIME.slice().sort()),
      rt.join(','));
    console.log('INFO slim-stage tree=' + all.length + ' runtime=' + rt.length +
      ' app=' + (all.length - rt.length));
  } else console.log('SKIP R04 slim-stage 不存在');
}

/* 项: journal 信任边界 */
{
  const { t, staged } = stagedInstall();
  ok('J01 合法journal可读', staged.ok && D.readJournal(t.data, t.inst).ok);
  const jf = path.join(t.data, 'rollback-deferred.json');
  const orig = JSON.parse(fs.readFileSync(jf, 'utf8'));
  const cases = {
    'J02 target指向任意目录并伪造配套路径仍拒绝': j => {
      j.targetDir = path.join(t.root, 'victim');
      j.stagingDir = j.targetDir + '.rb-staging-' + j.digest.slice(0, 8);
      j.failedDir = j.targetDir + '.rb-failed-' + j.digest.slice(0, 8);
    },
    'J03 staging命名不精确拒绝': j => { j.stagingDir = j.targetDir + '.rb-staging-00000000'; },
    'J04 failed指向别处拒绝': j => { j.failedDir = path.join(t.root, 'elsewhere'); },
    'J05 backup不在stable-backup拒绝': j => { j.backupDir = path.join(t.root, 'evil'); },
    'J06 backup深层嵌套拒绝': j => { j.backupDir = path.join(t.data, 'stable-backup', 'a', 'b'); },
    'J07 target吞userData拒绝': j => {
      j.targetDir = t.root;
      j.stagingDir = t.root + '.rb-staging-' + j.digest.slice(0, 8);
      j.failedDir = t.root + '.rb-failed-' + j.digest.slice(0, 8);
    },
  };
  for (const [name, mutate] of Object.entries(cases)) {
    const j = JSON.parse(JSON.stringify(orig)); mutate(j);
    fs.writeFileSync(jf, JSON.stringify(j));
    const r = D.readJournal(t.data, t.inst);
    const rec = D.recoverDeferredRollback(t.data, { expectedTargetDir: t.inst });
    ok(name, !r.ok && !rec.ok && rec.action === 'fail-closed');
  }
  fs.writeFileSync(jf, JSON.stringify(orig));
  ok('J08 恢复合法journal仍可读', D.readJournal(t.data, t.inst).ok);
  /* stage 入口同样约束: backup 在 root 外拒绝且不碰目标 */
  const bad = D.stageDeferredRollback(t.data, path.join(t.root, 'outside'),
    t.inst, orig.files);
  ok('J09 stage backup越界拒绝', !bad.ok && bad.error === 'unsafe_target');
}

/* 项: helper ready 握手 + 交换 + 重启证明 */
async function helperRun(exeContent, exeName, chmodExe, relaunchArgs, breakStage, stableExeContent) {
  const { t, staged } = stagedInstall(stableExeContent);
  const helperDir = path.join(t.data, 'rollback-helper');
  fs.mkdirSync(path.join(helperDir, 'runtime', 'locales'), { recursive: true });
  for (const n of ['rollback-helper.js', 'rollback-deferred.js', 'rollback-manifest.js', 'rollback-setup.js']) {
    fs.copyFileSync(path.join(APP, n), path.join(helperDir, n));
  }
  for (const n of RUNTIME) {
    fs.copyFileSync(path.join(t.backup, n), path.join(helperDir, 'runtime', n));
  }
  if (exeContent !== null) {
    fs.writeFileSync(path.join(t.backup, 'Dianshichengjin.exe'), exeContent);
    /* 备份 exe 改成脚本后清单哈希不符, 直接放进 staging 目标树:
       helper 交换后启动的是 staging 里的 exe */
    fs.writeFileSync(path.join(staged.journal.stagingDir, 'Dianshichengjin.exe'),
      exeContent);
    /* 同步修正 journal 清单哈希使复验通过 */
    const jf = path.join(t.data, 'rollback-deferred.json');
    const j = JSON.parse(fs.readFileSync(jf, 'utf8'));
    const crypto = require('crypto');
    for (const f of j.files) if (f.name === 'Dianshichengjin.exe') {
      f.sha256 = crypto.createHash('sha256').update(exeContent).digest('hex');
      f.size = Buffer.isBuffer(exeContent) ? exeContent.length : Buffer.byteLength(exeContent);
    }
    j.digest = M.manifestDigest(j.files);
    /* staging/failed 名含 digest 前8, 改名同步 */
    const ns = t.inst + '.rb-staging-' + j.digest.slice(0, 8);
    const nf = t.inst + '.rb-failed-' + j.digest.slice(0, 8);
    fs.renameSync(j.stagingDir, ns); j.stagingDir = ns; j.failedDir = nf;
    fs.writeFileSync(jf, JSON.stringify(j));
    if (chmodExe && process.platform !== 'win32') fs.chmodSync(path.join(ns, 'Dianshichengjin.exe'), 0o755);
  }
  if (breakStage) fs.rmSync(staged.journal.stagingDir, { recursive: true, force: true });
  const readyFile = path.join(helperDir, 'ready.json');
  const exe = path.join(t.inst, exeName || 'Dianshichengjin.exe');
  const child = spawn(process.execPath,
    [path.join(helperDir, 'rollback-helper.js'), t.data, '999999', exe, readyFile,
      '1.0.88', JSON.stringify(typeof relaunchArgs === 'function' ? relaunchArgs({ t, staged, helperDir, readyFile }) : (relaunchArgs || []))],
    { stdio: 'pipe', env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' } });
  const exitP = new Promise(r => child.on('exit', r));
  let readyPid = null;
  for (let i = 0; i < 100 && !readyPid; i++) {
    try { readyPid = JSON.parse(fs.readFileSync(readyFile, 'utf8')).pid; }
    catch (e) { await new Promise(r => setTimeout(r, 50)); }
  }
  const code = await exitP;
  const log = fs.existsSync(path.join(t.data, 'rollback-helper.log'))
    ? fs.readFileSync(path.join(t.data, 'rollback-helper.log'), 'utf8') : '';
  return { t, code, readyPid, childPid: child.pid, log };
}
(async () => {
  {
    const r = await helperRun(null);
    ok('H01 helper写ready且pid一致', r.readyPid === r.childPid);
    ok('H02 无可执行稳定版时重启被拒并报告Setup不可用',
      r.code === 5 && /relaunch-failed/.test(r.log) && /setup-fallback-unavailable sidecar_missing/.test(r.log), 'code=' + r.code + ' ' + r.log);
    ok('H03 交换已完成整树v88', fs.readFileSync(
      path.join(r.t.inst, 'ffmpeg.dll'), 'utf8') === 'runtime88:ffmpeg.dll' &&
      D.readJournal(r.t.data, r.t.inst).journal.phase === 'DONE');
  }
  {
    const script = '#!/bin/sh\nsleep 10\n';
    const r = await helperRun(script);
    /* exe 无执行位 -> spawn error 或快速退出, 都必须非零+日志 */
    ok('H04 稳定版启动失败异步错误非零退出且尝试Setup兜底', r.code === 5 &&
      /relaunch-failed/.test(r.log) && /setup-fallback-unavailable sidecar_missing/.test(r.log),
      'code=' + r.code + ' ' + r.log);
  }
  {
    const nativeExe = fs.readFileSync(process.execPath);
    const r = await helperRun(nativeExe, null, process.platform !== 'win32',
      ({ staged, helperDir }) => {
        const ready = path.join(helperDir, 'ready.json');
        const verified = path.join(helperDir, 'verified.json');
        const code = "if(process.env.ELECTRON_RUN_AS_NODE)process.exit(11);const fs=require('fs');const ready=JSON.parse(fs.readFileSync(" +
          JSON.stringify(ready) + ",'utf8'));fs.writeFileSync(" + JSON.stringify(verified) +
          ",JSON.stringify({pid:process.pid,helperPid:ready.pid,version:'1.0.88',digest:" +
          JSON.stringify(staged.journal.digest) + ",at:Date.now()}));setTimeout(()=>{},10000);";
        return ['-e', code];
      });
    ok('H04b 稳定版真启动并回传应用侧boot验证标记', r.code === 0 &&
      /relaunch-ok pid=/.test(r.log), 'code=' + r.code + ' ' + r.log);
  }
  {
    const { t } = stagedInstall();
    const helperDir = path.join(t.data, 'rollback-helper');
    fs.mkdirSync(helperDir);
    for (const n of ['rollback-helper.js', 'rollback-deferred.js', 'rollback-manifest.js', 'rollback-setup.js']) {
      fs.copyFileSync(path.join(APP, n), path.join(helperDir, n));
    }
    let code = 0;
    try {
      execFileSync(process.execPath,
        [path.join(helperDir, 'rollback-helper.js'), t.data, '999999',
         '/etc/passwd', path.join(helperDir, 'ready.json'), '1.0.88'], { stdio: 'pipe' });
    } catch (e) { code = e.status; }
    ok('H05 exe指向树外任意程序在helper参数校验阶段拒绝', code === 6, 'code=' + code);
  }
  {
    const nativeExe = fs.readFileSync(process.execPath);
    const r = await helperRun(null, null, false,
      ({ staged, helperDir }) => {
        const ready = path.join(helperDir, 'ready.json');
        const verified = path.join(helperDir, 'verified.json');
        const code = "if(process.env.ELECTRON_RUN_AS_NODE)process.exit(11);const fs=require('fs');const ready=JSON.parse(fs.readFileSync(" +
          JSON.stringify(ready) + ",'utf8'));fs.writeFileSync(" + JSON.stringify(verified) +
          ",JSON.stringify({pid:process.pid,helperPid:ready.pid,version:'1.0.88',digest:" +
          JSON.stringify(staged.journal.digest) + ",at:Date.now()}));setTimeout(()=>{},10000);";
        return ['-e', code];
      }, true, nativeExe);
    ok('H06 commit失败但原稳定整树复验通过后仍能重启',
      r.code === 0 && /commit-failed/.test(r.log) &&
      /original-stable-relaunch-ok pid=/.test(r.log), 'code=' + r.code + ' ' + r.log);
  }
  /* main/helper 接线静态核验 */
  const main = fs.readFileSync(path.join(APP, 'main.js'), 'utf8');
  const block = main.slice(main.indexOf('helper 自锁整改'),
    main.indexOf('旧版遗留 app 范围清单'));
  ok('H07 main不用process.execPath跑helper', block.length > 0 &&
    !block.includes('spawn(process.execPath'));
  ok('H08 main复制运行时23项并核哈希', block.includes('REQUIRED_RUNTIME') &&
    block.includes('helper_runtime_hash_mismatch'));
  ok('H09 main等ready握手+error/exit监听', block.includes('readyFile') &&
    block.includes("child.on('error'") && block.includes('helper_not_ready'));
  ok('H10 main把Setup模块和previous版本传给helper',
    block.includes("'rollback-setup.js'") && block.includes('String(r.previous)'));
  const helper = fs.readFileSync(path.join(APP, 'rollback-helper.js'), 'utf8');
  ok('H11 helper在ready后自行处理交换/启动失败和提权Setup兜底',
    helper.includes('trySetupFallback') && helper.includes('original-stable-relaunch-ok') &&
    helper.includes('setup-fallback-relaunch-ok') &&
    helper.includes('Start-Process -FilePath') && helper.includes('-Verb RunAs'));
  ok('H12 main仅在启动门禁通过后写verified握手',
    main.includes('function rbMarkHelperVerified') &&
    main.includes("path.join(dir, 'verified.json')") &&
    main.includes('if (await rbBootCheck()) return;'));
  ok('H13 helper重启应用时清除ELECTRON_RUN_AS_NODE环境变量',
    helper.includes('delete appEnv.ELECTRON_RUN_AS_NODE'));
  ok('H14 helper绑定ready路径并核对子进程pid/marker时效',
    helper.includes("path.join(path.resolve(root), 'rollback-helper', 'ready.json')") &&
    helper.includes('marker.pid === child.pid') && helper.includes('marker.helperPid === process.pid'));
  ok('H15 main清理过期或已退出helper的握手文件',
    main.includes('Date.now() - ready.at > 300000') && main.includes('process.kill(ready.pid, 0)'));
  /* build-gpt 每次会删除并重建 app; U04 canonical modules 必须完整恢复。 */
  {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'u04-build-copy-'));
    const source = path.join(root, 'u04'), target = path.join(root, 'app');
    fs.mkdirSync(source); fs.mkdirSync(target);
    for (const name of U04COPY.REQUIRED) fs.writeFileSync(path.join(source, name), 'canonical:' + name);
    const copied = U04COPY.copyU04Modules(source, target);
    ok('B01 rebuild helper copies all six canonical U04 modules',
      copied.length === 6 && U04COPY.REQUIRED.every(n =>
        fs.readFileSync(path.join(target, n), 'utf8') === 'canonical:' + n));
    fs.writeFileSync(path.join(target, U04COPY.REQUIRED[0]), 'tampered');
    U04COPY.copyU04Modules(source, target);
    ok('B02 rebuild helper overwrites drift and verifies SHA-256',
      fs.readFileSync(path.join(target, U04COPY.REQUIRED[0]), 'utf8') ===
        'canonical:' + U04COPY.REQUIRED[0]);
    fs.rmSync(path.join(source, U04COPY.REQUIRED[2]));
    const empty = path.join(root, 'empty-app'); fs.mkdirSync(empty);
    let rejected = false;
    try { U04COPY.copyU04Modules(source, empty); } catch (e) {
      rejected = /missing_or_unsafe_u04_module/.test(String(e.message));
    }
    ok('B03 missing canonical module fails before partial copy',
      rejected && fs.readdirSync(empty).length === 0);
    const build = fs.readFileSync(path.join(__dirname, '..', '..', 'build-gpt.cjs'), 'utf8');
    ok('B04 build-gpt restores canonical U04 after app rebuild',
      build.includes('copyU04Modules(U04,APP)'));
    const project = path.join(__dirname, '..', '..');
    ok('B05 canonical U04, product app and evidence mirror are byte-identical',
      U04COPY.REQUIRED.every(n =>
        fs.readFileSync(path.join(project, 'u04', n)).equals(fs.readFileSync(path.join(project, 'app', n))) &&
        fs.readFileSync(path.join(project, 'u04', n)).equals(fs.readFileSync(path.join(__dirname, '..', 'source', 'app', n)))));
    fs.rmSync(root, { recursive: true, force: true });
  }
  /* Windows 路径语义补: UNC/盘符/ADS 已在 validName 拒绝 */
  ok('W01 validName拒绝UNC/盘符/ADS',
    ['//server/share/x', 'C:x', 'a.txt:ads', '\\\\server\\x']
      .every(n => !M.validName(n)));
  console.log('TOTAL ' + pass + '/' + (pass + fail) + (fail ? ' FAIL' : ' PASS'));
  process.exit(fail ? 1 : 0);
})();
