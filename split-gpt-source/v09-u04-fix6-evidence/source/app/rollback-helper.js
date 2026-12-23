'use strict';
/* V09 U04 外部回滚 helper:
   运行于 userData 中复制的 Electron runtime, 不加载安装树 exe/dll,
   避免 helper 自己锁住待交换目录。main 退出后执行整树交换。
   commit 失败时先验证原稳定树并尝试重启; 新树启动失败时使用
   已固定 SHA-256 的可信 Setup 兜底, 安装后再复验整树并重启。
   ready 仅表示 helper 已加载; 最终恢复结果由 helper 自己负责。
   用法: rollback-helper.js <userDataRoot> <waitPid> <exePath>
         <readyFile> <previousVersion> [relaunchArgsJSON] */
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const D = require('./rollback-deferred.js');
const M = require('./rollback-manifest.js');
const S = require('./rollback-setup.js');

const root = process.argv[2];
const waitPid = parseInt(process.argv[3], 10);
const exePath = process.argv[4] || '';
const readyFile = process.argv[5] || '';
const previousVersion = process.argv[6] || '';
let relaunchArgs = [];
try {
  relaunchArgs = process.argv[7] ? JSON.parse(process.argv[7]) : [];
  if (!Array.isArray(relaunchArgs) || relaunchArgs.length > 16 ||
      !relaunchArgs.every(v => typeof v === 'string')) throw new Error('bad_args');
} catch (e) { process.exit(8); }

function alive(pid) {
  if (!pid || pid === process.pid) return false;
  try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; }
}
function log(msg) {
  try { fs.appendFileSync(path.join(root, 'rollback-helper.log'),
    new Date().toISOString() + ' ' + msg + '\n'); } catch (e) {}
}
function sleep(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }
const expectedTargetDir = exePath ? path.dirname(path.resolve(exePath)) : '';
let readyAt = Date.now();

if (!root || !path.isAbsolute(root) || !Number.isInteger(waitPid) || waitPid <= 0 ||
    !exePath || !path.isAbsolute(exePath) ||
    path.basename(exePath).toLowerCase() !== 'dianshichengjin.exe' ||
    !readyFile || !path.isAbsolute(readyFile) ||
    path.resolve(readyFile) !== path.join(path.resolve(root), 'rollback-helper', 'ready.json') ||
    !/^\d+\.\d+\.\d+$/.test(previousVersion) ||
    !expectedTargetDir) {
  process.exit(6);
}

/* ready 只是进程已启动的握手, 不是回滚成功证明。 */
if (readyFile) {
  try {
    const tmp = readyFile + '.tmp-' + process.pid;
    readyAt = Date.now();
    fs.writeFileSync(tmp, JSON.stringify({ pid: process.pid, at: readyAt }));
    fs.renameSync(tmp, readyFile);
  } catch (e) { log('ready-write-failed ' + (e && e.message)); process.exit(7); }
}
log('helper-ready pid=' + process.pid + ' waitPid=' + waitPid);

function verifyStableTree(journal) {
  try {
    if (!journal || !Array.isArray(journal.files)) return { ok: false, error: 'no_stable_manifest' };
    return M.verifyManifest(journal.files, expectedTargetDir);
  } catch (e) { return { ok: false, error: String(e && e.message || e) }; }
}

async function launchStable(journal) {
  const target = path.resolve(expectedTargetDir);
  const exe = path.resolve(exePath);
  let valid = path.dirname(exe) === target &&
    path.basename(exe).toLowerCase() === 'dianshichengjin.exe';
  try {
    const st = fs.lstatSync(exe);
    valid = valid && st.isFile() && !st.isSymbolicLink();
  } catch (e) { valid = false; }
  if (!valid) return { ok: false, error: 'stable_exe_invalid' };

  const verifiedFile = readyFile ? path.join(path.dirname(readyFile), 'verified.json') : '';
  try { if (verifiedFile) fs.rmSync(verifiedFile, { force: true }); } catch (e) {}
  let child;
  try {
    const appEnv = { ...process.env };
    delete appEnv.ELECTRON_RUN_AS_NODE;
    delete appEnv.NODE_OPTIONS;
    child = spawn(exe, relaunchArgs, { detached: true, stdio: 'ignore', cwd: target, env: appEnv });
  } catch (e) { return { ok: false, error: 'spawn:' + (e && e.message) }; }

  let exitResult = null;
  child.on('error', e => { exitResult = { ok: false, error: 'spawn:' + (e && e.message) }; });
  child.on('exit', (code, signal) => { exitResult = { ok: false, error: 'exit:' + code + ':' + signal }; });
  const expectedDigest = journal && journal.digest;
  const deadline = Date.now() + 60000;
  while (Date.now() < deadline) {
    if (exitResult) return exitResult;
    try {
      const marker = JSON.parse(fs.readFileSync(verifiedFile, 'utf8'));
      if (marker && marker.pid === child.pid && marker.helperPid === process.pid &&
          marker.version === previousVersion && marker.digest === expectedDigest &&
          Number.isFinite(marker.at) && marker.at >= readyAt &&
          marker.at <= Date.now() + 5000 && Date.now() - marker.at <= 60000) {
        child.unref();
        try { fs.rmSync(verifiedFile, { force: true }); } catch (e) {}
        try { fs.rmSync(readyFile, { force: true }); } catch (e) {}
        return { ok: true, pid: child.pid };
      }
    } catch (e) {}
    await sleep(100);
  }
  try { child.kill(); } catch (e) {}
  return { ok: false, error: 'boot_verification_timeout' };
}

function runSetup(setupPath) {
  return new Promise(resolve => {
    let child;
    try {
      const setupEnv = { ...process.env };
      delete setupEnv.ELECTRON_RUN_AS_NODE;
      delete setupEnv.NODE_OPTIONS;
      if (process.platform === 'win32') {
        /* Setup 可能需要写 Program Files; 用 ShellExecute RunAs 等待 UAC/安装结果。 */
        const quoted = setupPath.replace(/'/g, "''");
        const ps = "$ErrorActionPreference='Stop';$p=Start-Process -FilePath '" +
          quoted + "' -Verb RunAs -Wait -PassThru;exit $p.ExitCode";
        const encoded = Buffer.from(ps, 'utf16le').toString('base64');
        child = spawn('powershell.exe',
          ['-NoProfile', '-NonInteractive', '-EncodedCommand', encoded],
          { detached: false, stdio: 'ignore', cwd: path.dirname(setupPath), env: setupEnv });
      } else {
        child = spawn(setupPath, [], { detached: false, stdio: 'ignore',
          cwd: path.dirname(setupPath), env: setupEnv });
      }
    } catch (e) { return resolve({ ok: false, error: 'spawn:' + (e && e.message) }); }
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      try { child.kill(); } catch (e) {}
      resolve({ ok: false, error: 'setup_timeout' });
    }, 15 * 60 * 1000);
    child.on('error', e => {
      if (settled) return;
      settled = true; clearTimeout(timer);
      resolve({ ok: false, error: 'error:' + (e && e.message) });
    });
    child.on('exit', code => {
      if (settled) return;
      settled = true; clearTimeout(timer);
      resolve({ ok: code === 0, error: code === 0 ? '' : 'exit:' + code });
    });
  });
}

async function trySetupFallback(journal) {
  const setup = S.verifyPreviousSetup(root, previousVersion);
  if (!setup.ok) {
    log('setup-fallback-unavailable ' + setup.error);
    return false;
  }
  log('setup-fallback-start ' + setup.version);
  const installed = await runSetup(setup.path);
  if (!installed.ok) {
    log('setup-fallback-failed ' + installed.error);
    return false;
  }
  const verify = verifyStableTree(journal);
  if (!verify.ok) {
    log('setup-fallback-tree-verify-failed ' +
      (verify.mismatches || []).join(','));
    return false;
  }
  const launched = await launchStable(journal);
  if (!launched.ok) {
    log('setup-fallback-relaunch-failed ' + launched.error);
    return false;
  }
  log('setup-fallback-relaunch-ok pid=' + launched.pid);
  return true;
}

async function run() {
  const deadline = Date.now() + 120000;
  while (alive(waitPid) && Date.now() < deadline) await sleep(250);
  if (alive(waitPid)) {
    log('wait-timeout pid=' + waitPid);
    return 2;
  }

  const before = D.readJournal(root, expectedTargetDir);
  if (!before.ok || !before.journal) {
    log('journal-invalid ' + (before.error || 'missing'));
    return 4;
  }

  let result;
  try {
    result = D.commitDeferredRollback(root, { expectedTargetDir });
  } catch (e) {
    log('commit-throw ' + (e && e.message));
    result = { ok: false, error: 'commit_throw' };
  }
  const journal = result.journal || before.journal;

  if (!result.ok) {
    log('commit-failed ' + result.error);
    const intact = verifyStableTree(journal);
    if (intact.ok) {
      const launched = await launchStable(journal);
      if (launched.ok) {
        log('original-stable-relaunch-ok pid=' + launched.pid);
        return 0;
      }
      log('original-stable-relaunch-failed ' + launched.error);
    } else {
      log('original-stable-tree-invalid ' +
        (intact.mismatches || []).join(','));
    }
    return await trySetupFallback(journal) ? 0 : 4;
  }

  log('commit-ok target=' + journal.targetDir);
  const launched = await launchStable(journal);
  if (launched.ok) {
    log('relaunch-ok pid=' + launched.pid);
    return 0;
  }
  log('relaunch-failed ' + launched.error);
  return await trySetupFallback(journal) ? 0 : 5;
}

run().then(code => process.exit(code)).catch(e => {
  log('helper-fatal ' + (e && e.stack || e));
  process.exit(9);
});
