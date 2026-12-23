'use strict';
/* V09 U04 外部回滚 helper: 由 main.js 复制到 userData 后以
   ELECTRON_RUN_AS_NODE 启动(不在安装树内, 交换时不被占用)。
   等主进程退出(exe/dll 释放) -> 整目录交换 -> 复验 ->
   重启稳定版 exe。交换失败不重启失败版, 退出码非零,
   journal 留给下次启动 recover/fail-closed。
   用法: rollback-helper.js <userDataRoot> <waitPid> <exePath> */
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const D = require('./rollback-deferred.js');
const root = process.argv[2];
const waitPid = parseInt(process.argv[3], 10);
const exePath = process.argv[4] || '';\nconst targetDir = process.argv[5] || (exePath ? path.dirname(exePath) : '');
function alive(pid) {
  if (!pid || pid === process.pid) return false;
  try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; }
}
function log(msg) {
  try { fs.appendFileSync(path.join(root, 'rollback-helper.log'),
    new Date().toISOString() + ' ' + msg + '\n'); } catch (e) {}
}
const deadline = Date.now() + 120000;\nif (!targetDir || !path.isAbsolute(targetDir)) { log('missing-trusted-target'); process.exit(6); }
(function waitExit() {
  if (alive(waitPid) && Date.now() < deadline) {
    setTimeout(waitExit, 250); return;
  }
  if (alive(waitPid)) { log('wait-timeout pid=' + waitPid); process.exit(2); }
  let r;
  try { r = D.commitDeferredRollback(root, { installTargetDir: targetDir }); }
  catch (e) { log('commit-throw ' + (e && e.message)); process.exit(3); }
  if (!r.ok) { log('commit-failed ' + r.error); process.exit(4); }
  log('commit-ok target=' + r.journal.targetDir);
  if (exePath && fs.existsSync(exePath)) {
    try {
      const child = spawn(exePath, [], { detached: true, stdio: 'ignore',
        cwd: path.dirname(exePath) });
      child.unref();
    } catch (e) { log('relaunch-failed ' + (e && e.message)); process.exit(5); }
  }
  process.exit(0);
})();
