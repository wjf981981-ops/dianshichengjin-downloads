'use strict';
/* V09 U04/S06 版本健康标记与自动回退决策(纯逻辑, 可单测)。
   升级前 recordPending(from,to); 新版每次启动 checkBoot 记尝试,
   主脚本真跑起来后 markGood 才算健康。未确认健康就崩溃/反复启动
   达到阈值 -> 决策 rollback: 热版回退上一热版, 基础版回退缓存的
   上一版 Setup; 都没有时写 rollback-request 并拉黑失败版, 不再
   自动提示重升同版, 避免崩溃-升级死循环。状态原子写+fsync。 */
const fs = require('fs');
const path = require('path');
const MAX_ATTEMPTS = 3;
function isVer(v) { return /^\d+\.\d+\.\d+$/.test(String(v || '')); }
function stateFile(root) { return path.join(root, 'version-health.json'); }
function readState(root) {
  try {
    const s = JSON.parse(fs.readFileSync(stateFile(root), 'utf8'));
    if (s && typeof s === 'object') return {
      lastGood: isVer(s.lastGood) ? s.lastGood : '',
      pending: (s.pending && isVer(s.pending.to)) ? {
        from: isVer(s.pending.from) ? s.pending.from : '',
        to: s.pending.to,
        attempts: Math.max(0, s.pending.attempts | 0),
        crashes: Math.max(0, s.pending.crashes | 0),
        at: +s.pending.at || 0
      } : null,
      failed: Array.isArray(s.failed) ? s.failed.filter(isVer).slice(-10) : []
    };
  } catch (e) {}
  return { lastGood: '', pending: null, failed: [] };
}
function writeState(root, s) {
  fs.mkdirSync(root, { recursive: true });
  const f = stateFile(root), tmp = f + '.tmp-' + process.pid;
  const fd = fs.openSync(tmp, 'w');
  try { fs.writeSync(fd, JSON.stringify(s)); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
  fs.renameSync(tmp, f);
  return s;
}
function recordPending(root, from, to) {
  if (!isVer(to)) return readState(root);
  const s = readState(root);
  if (isVer(from) && from !== to && !s.lastGood) s.lastGood = from;
  s.pending = { from: isVer(from) ? from : s.lastGood, to, attempts: 0, crashes: 0, at: Date.now() };
  s.failed = s.failed.filter(v => v !== to);
  return writeState(root, s);
}
/* 启动检查: 返回 {action:'ok'|'watch'|'rollback', ...}。
   当前版==lastGood 或无 pending -> ok; 当前版==pending.to 未健康
   尝试+1, 达阈值 -> rollback 并拉黑; 当前版是没记录的新版(手动
   覆盖安装) -> 建 pending(from=lastGood) watch。 */
function checkBoot(root, current) {
  const s = readState(root);
  if (!isVer(current)) return { action: 'ok', state: s };
  if (s.lastGood === current && (!s.pending || s.pending.to !== current)) {
    if (s.pending && s.pending.to !== current) { s.pending = null; writeState(root, s); }
    return { action: 'ok', state: s };
  }
  if (!s.pending || s.pending.to !== current) {
    s.pending = { from: s.lastGood, to: current, attempts: 1, crashes: 0, at: Date.now() };
    writeState(root, s);
    return { action: 'watch', attempts: 1, state: s };
  }
  s.pending.attempts += 1;
  if (s.pending.attempts >= MAX_ATTEMPTS) {
    const failed = s.pending.to, previous = s.pending.from || s.lastGood;
    if (!s.failed.includes(failed)) s.failed.push(failed);
    s.pending = null;
    writeState(root, s);
    try {
      fs.writeFileSync(path.join(root, 'rollback-request.json'),
        JSON.stringify({ failed, previous, at: Date.now(), reason: 'unconfirmed-boot-loop' }), 'utf8');
    } catch (e) {}
    return { action: 'rollback', failed, previous, state: s };
  }
  writeState(root, s);
  return { action: 'watch', attempts: s.pending.attempts, state: s };
}
function noteCrash(root, current) {
  const s = readState(root);
  if (s.pending && s.pending.to === current) {
    s.pending.crashes += 1;
    /* 崩溃计入尝试: 崩一次等于一次未健康启动, 加速触发回退 */
    s.pending.attempts = Math.max(s.pending.attempts, s.pending.crashes);
    writeState(root, s);
  }
  return s;
}
function markGood(root, current) {
  if (!isVer(current)) return readState(root);
  const s = readState(root);
  s.lastGood = current;
  if (s.pending && s.pending.to === current) s.pending = null;
  s.failed = s.failed.filter(v => v !== current);
  return writeState(root, s);
}
function forceRollback(root, current) {
  const s = readState(root);
  const previous = (s.pending && s.pending.from) || (s.lastGood !== current ? s.lastGood : '');
  if (isVer(current) && !s.failed.includes(current)) s.failed.push(current);
  s.pending = null; writeState(root, s);
  try { fs.writeFileSync(path.join(root, 'rollback-request.json'),
    JSON.stringify({ failed: current, previous, at: Date.now(), reason: 'crash-loop' }), 'utf8'); } catch (e) {}
  return { action: 'rollback', failed: current, previous, state: s };
}
function isFailed(root, version) { return readState(root).failed.includes(version); }
/* 找缓存的上一版 Setup: <root>/setup-download/<prev>/*.exe(分片下载
   落盘处), 只认版本目录精确匹配, 不拿新版冒充回退包。 */
function findPreviousSetup(root, previous) {
  if (!isVer(previous)) return null;
  const dir = path.join(root, 'setup-download', previous);
  try {
    for (const n of fs.readdirSync(dir)) {
      if (/\.exe$/i.test(n)) {
        const p = path.join(dir, n);
        if (fs.statSync(p).size > 1024 * 1024) return p;
      }
    }
  } catch (e) {}
  return null;
}
module.exports = { MAX_ATTEMPTS, isVer, readState, writeState, recordPending,
  checkBoot, noteCrash, markGood, forceRollback, isFailed, findPreviousSetup };
