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
         [readyFile] [previousVersion] [expectedTargetDir] */
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const D = require('./rollback-deferred.js');
const S = require('./rollback-setup.js');
const root = process.argv[2];
const waitPid = parseInt(process.argv[3], 10);
const exePath = process.argv[4] || '';
const readyFile = process.argv[5] || '';
const previousVersion = process.argv[6] || '';\nconst expectedTargetDir = process.argv[7] || '';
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
(function waitExit() {
  if (alive(waitPid) && Date.now() < deadline) {
    setTimeout(waitExit, 250); return;
  }
  if (alive(waitPid)) { log('wait-timeout pid=' + waitPid); process.exit(2); }
  function setupFallback(reason) {
    log('commit-failed ' + reason);
    if (!previousVersion) { log('setup-fallback-no-version'); process.exit(8); return; }
    const prepared = S.prepareSetupFallback(root, previousVersion);
    if (!prepared.ok) { log('setup-fallback-rejected ' + prepared.error); process.exit(8); return; }
    let installer;
    try {
      installer = spawn(prepared.path, [], { detached: true, stdio: 'ignore',
        cwd: path.dirname(prepared.path), windowsHide: false });
    } catch (e) { log('setup-fallback-spawn-throw ' + (e && e.message)); process.exit(9); return; }
    let settled = false;
    installer.once('error', e => {
      if (settled) return; settled = true;
      log('setup-fallback-spawn-error ' + (e && e.message)); process.exit(9);
    });
    installer.once('spawn', () => {
      if (settled) return; settled = true;
      log('setup-fallback-started version=' + previousVersion + ' attempts=' + prepared.attempts);
      installer.unref(); process.exit(0);
    });
  }
  let r;
  try { r = D.commitDeferredRollback(root, { expectedTargetDir }); }
  catch (e) { setupFallback('throw:' + (e && e.message)); return; }
  if (!r.ok) { setupFallback(r.error); return; }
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
  /* 稳定版活过观察窗才算启动证明; journal DONE 不清, 由
     稳定版启动完整集合复验后清。 */
  setTimeout(() => {
    if (settled) return; settled = true;
    log('relaunch-ok pid=' + child.pid);
    child.unref();
    process.exit(0);
  }, 3000);
})();
