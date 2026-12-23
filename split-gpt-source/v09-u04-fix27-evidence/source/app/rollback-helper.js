'use strict';
/* V09 U04 外部回滚 helper(第六轮): 由 main.js 把 helper 脚本
   与稳定版运行时 23 项一起复制到 userData/rollback-helper/
   后, 用复制出的 exe 以 ELECTRON_RUN_AS_NODE 启动——helper
   进程加载的是 userData 里的 exe/dll, 不占用安装树, 整目录
   rename 交换时不会被自己锁住(原 spawn(process.execPath)
   加载安装树 exe, 交换目标树必被自身占用)。
   启动即写 ready 文件供 main 握手: main 等不到 ready/进程
   异常退出就不退出主进程, 落 Setup 兜底/fail-closed。
   等主进程退出 -> 整目录交换 -> 复验 -> 重启稳定版 exe
   (spawn 异步错误/快速退出都记日志非零退出, journal DONE
   保留给稳定版启动复验)。交换失败不重启失败版。
   用法: rollback-helper.js <userDataRoot> <waitPid> <exePath>
         [readyFile] */
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const D = require('./rollback-deferred.js');
const root = process.argv[2];
const waitPid = parseInt(process.argv[3], 10);
const exePath = process.argv[4] || '';
const readyFile = process.argv[5] || '';
function alive(pid) {
  if (!pid || pid === process.pid) return false;
  try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; }
}
function log(msg) {
  try { fs.appendFileSync(path.join(root, 'rollback-helper.log'),
    new Date().toISOString() + ' ' + msg + '\n'); } catch (e) {}
}
if (!root || !path.isAbsolute(root) || !Number.isInteger(waitPid) || waitPid <= 0) {
  process.exit(6);
}
/* 就绪握手: 脚本已加载、参数合法才写 ready; main 据此确认
   helper 真起来了, 不是 spawn 完就假定成功。 */
if (readyFile) {
  try {
    const tmp = readyFile + '.tmp-' + process.pid;
    fs.writeFileSync(tmp, JSON.stringify({ pid: process.pid, at: Date.now() }));
    fs.renameSync(tmp, readyFile);
  } catch (e) { log('ready-write-failed ' + (e && e.message)); process.exit(7); }
}
log('helper-ready pid=' + process.pid + ' waitPid=' + waitPid);
const deadline = Date.now() + 120000;
function waitExit() {
  if (alive(waitPid) && Date.now() < deadline) {
    setTimeout(waitExit, 250); return;
  }
  if (alive(waitPid)) { log('wait-timeout pid=' + waitPid); process.exit(2); }
  /* 生命周期闭环(GPT U04 第八轮): ready 只证明 helper 起来,
     不证明事务成功。交换遇占用/权限/杀毒瞬时锁(target_busy/
     staging_busy/swap_resume_failed)退避重试; 重试耗尽 journal
     停 STAGED, 下次启动 main 检出 STAGED 强制续跑回滚链,
     不留无人处理事务。expectedTargetDir 由 exe 路径推导,
     journal 指向别处一律拒绝执行。 */
  const expectedTargetDir = exePath ? path.dirname(path.resolve(exePath)) : '';
  const retryMs = parseInt(process.env.DSCJ_RB_RETRY_MS || '3000', 10);
  const retryMax = parseInt(process.env.DSCJ_RB_RETRY_MAX || '40', 10);
  let r = null, attempt = 0;
  (function tryCommit() {
    attempt++;
    try { r = D.commitDeferredRollback(root, { expectedTargetDir }); }
    catch (e) { log('commit-throw ' + (e && e.message)); process.exit(3); }
    if (!r.ok && ['target_busy', 'staging_busy', 'swap_resume_failed']
        .includes(r.error) && attempt < retryMax) {
      log('commit-retry ' + attempt + ' ' + r.error);
      setTimeout(tryCommit, retryMs); return;
    }
    if (!r.ok) { log('commit-failed ' + r.error); process.exit(4); }
    relaunch(r);
  })();
}
function relaunch(r) {
  log('commit-ok target=' + r.journal.targetDir);
  if (!exePath) { log('relaunch-skipped no-exe'); process.exit(0); }
  /* 稳定版 exe 必须在交换后的目标树内、非符号链接, 不启动
     journal/参数指向的任意程序。 */
  const target = path.resolve(r.journal.targetDir);
  const exe = path.resolve(exePath);
  let exeOk = path.dirname(exe) === target &&
    path.basename(exe).toLowerCase() === 'dianshichengjin.exe';
  try {
    const st = fs.lstatSync(exe);
    exeOk = exeOk && st.isFile() && !st.isSymbolicLink();
  } catch (e) { exeOk = false; }
  if (!exeOk) { log('relaunch-rejected exe=' + exePath); process.exit(5); }
  /* relaunch 前清不匹配标记(GPT U04 第十轮纵深防御): stage
     已清过, 但 stage 后被塞入的 stale 标记在此再清; 与本
     事务三项全一致的标记保留(helper 重启时 main 已写好)。
     清除失败不放行——poll 仍按三项全一致 fail-closed。 */
  try {
    const m = JSON.parse(fs.readFileSync(D.verifiedMarkerFile(root), 'utf8'));
    const match = m && m.transactionId === r.journal.transactionId &&
      m.version === r.journal.stableVersion &&
      m.digest === r.journal.digest;
    if (!match) {
      D.clearVerifiedMarker(root);
      log('stale-verified-marker-cleared transactionId=' +
        r.journal.transactionId);
    }
  } catch (e) {
    if (e && e.code !== 'ENOENT') {
      try { D.clearVerifiedMarker(root); }
      catch (_) { log('stale-verified-marker-clear-failed'); }
    }
  }
  let child;
  try {
    child = spawn(exe, [], { detached: true, stdio: 'ignore',
      cwd: target });
  } catch (e) { log('relaunch-throw ' + (e && e.message)); process.exit(5); }
  let settled = false;
  child.on('error', e => {
    if (settled) return; settled = true;
    log('relaunch-error ' + (e && e.message)); process.exit(5);
  });
  child.on('exit', (code, signal) => {
    if (settled) return; settled = true;
    log('relaunch-exited-early code=' + code + ' signal=' + signal);
    process.exit(5);
  });
  /* 稳定版成功证明(GPT U04 第八/十轮): 活过观察窗不够。
     main 在 cur===previous 完整集合复验通过后写 rollback-
     verified.json(transactionId+版本+清单摘要); helper
     要求标记与 journal 的 transactionId/stableVersion/
     digest 三项全一致才报成功——同版本同摘要的上一事务
     stale 标记、缺/空/篡改 transactionId 一律不接受。
     超时/标记不符非零退出, journal DONE 保留待下次启动
     复验, 不假报成功。 */
  const verifyMs = parseInt(process.env.DSCJ_RB_VERIFY_MS || '60000', 10);
  const t0 = Date.now();
  (function pollVerified() {
    if (settled) return;
    try {
      const m = JSON.parse(fs.readFileSync(
        D.verifiedMarkerFile(root), 'utf8'));
      if (m && D.validTransactionId(r.journal.transactionId) &&
          m.transactionId === r.journal.transactionId &&
          !!r.journal.stableVersion &&
          m.version === r.journal.stableVersion &&
          m.digest === r.journal.digest) {
        settled = true;
        log('relaunch-verified pid=' + child.pid + ' version=' + m.version +
          ' transactionId=' + m.transactionId);
        child.unref();
        process.exit(0);
      }
    } catch (e) {}
    if (Date.now() - t0 > verifyMs) {
      settled = true;
      log('relaunch-verify-timeout pid=' + child.pid);
      child.unref();
      process.exit(5);
    }
    setTimeout(pollVerified, 250);
  })();
}
(function waitExitMain() { waitExit(); })();
