'use strict';
/* V09 U04 升级崩溃自动回滚(状态机版, 纯逻辑可单测)。
   升级状态: PREPARED -> MIGRATING -> VERIFIED -> COMMITTED;
   任一未 COMMITTED 阶段崩溃/反复未健康启动 -> ROLLBACK。
   升级前保存稳定版标识+文件清单+SHA-256; 回滚后逐文件复验,
   复验不过 fail-closed(禁止启动不一致版本)。状态文件损坏同样
   fail-closed, 不再静默当空状态。状态原子写+fsync+目录fsync。 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const MAX_ATTEMPTS = 3;
const PHASES = ['PREPARED', 'MIGRATING', 'VERIFIED', 'COMMITTED', 'ROLLBACK'];
const TRANSITIONS = {
  PREPARED: ['MIGRATING', 'VERIFIED', 'ROLLBACK', 'COMMITTED'],
  MIGRATING: ['VERIFIED', 'ROLLBACK'],
  VERIFIED: ['COMMITTED', 'ROLLBACK'],
  COMMITTED: ['PREPARED', 'ROLLBACK'],
  ROLLBACK: ['COMMITTED', 'ROLLBACK']
};
function isVer(v) { return /^\d+\.\d+\.\d+$/.test(String(v || '')); }
function sha256(buf) { return crypto.createHash('sha256').update(buf).digest('hex'); }
function stateFile(root) { return path.join(root, 'version-health.json'); }
function emptyState() {
  return { schema: 2, phase: 'COMMITTED', lastGood: '', stable: null,
    pending: null, failed: [], rollback: null };
}
function validManifest(files) {
  if (!Array.isArray(files) || !files.length) return false;
  const seen = new Set();
  for (const f of files) {
    if (!f || typeof f.name !== 'string' || !f.name || f.name.includes('..') ||
        path.isAbsolute(f.name) || seen.has(f.name)) return false;
    seen.add(f.name);
    if (!/^[0-9a-f]{64}$/.test(String(f.sha256 || ''))) return false;
    if (!Number.isInteger(f.size) || f.size < 0) return false;
  }
  return true;
}
function normalize(s) {
  const out = emptyState();
  out.lastGood = isVer(s.lastGood) ? s.lastGood : '';
  out.phase = PHASES.includes(s.phase) ? s.phase : (s.pending ? 'MIGRATING' : 'COMMITTED');
  if (s.stable && isVer(s.stable.version) && validManifest(s.stable.files)) {
    out.stable = { version: s.stable.version, at: +s.stable.at || 0,
      files: s.stable.files.map(f => ({ name: f.name, sha256: f.sha256, size: f.size })) };
    if (!out.lastGood) out.lastGood = out.stable.version;
  }
  if (s.pending && isVer(s.pending.to)) {
    out.pending = { from: isVer(s.pending.from) ? s.pending.from : out.lastGood,
      to: s.pending.to, attempts: Math.max(0, s.pending.attempts | 0),
      crashes: Math.max(0, s.pending.crashes | 0), at: +s.pending.at || 0,
      phase: PHASES.includes(s.pending.phase) ? s.pending.phase : out.phase };
  }
  out.failed = Array.isArray(s.failed) ? s.failed.filter(isVer).slice(-10) : [];
  if (s.rollback && isVer(s.rollback.failed)) {
    out.rollback = { failed: s.rollback.failed,
      previous: isVer(s.rollback.previous) ? s.rollback.previous : '',
      at: +s.rollback.at || 0, reason: String(s.rollback.reason || ''),
      verified: !!s.rollback.verified };
  }
  return out;
}
/* 状态文件不存在=全新; 存在但损坏/结构非法=fail-closed 信号,
   绝不静默清空(清空会丢回滚锚点, 半成品被当正式版启动)。 */
function readStateRaw(root) {
  let raw;
  try { raw = fs.readFileSync(stateFile(root), 'utf8'); }
  catch (e) { if (e && e.code === 'ENOENT') return { ok: true, state: emptyState() };
    return { ok: false, error: 'state_unreadable', state: emptyState() }; }
  try {
    const s = JSON.parse(raw);
    if (!s || typeof s !== 'object' || Array.isArray(s)) throw new Error('bad');
    if (s.schema != null && s.schema !== 2) throw new Error('bad-schema');
    if (s.phase != null && !PHASES.includes(s.phase)) throw new Error('bad-phase');
    return { ok: true, state: normalize(s) };
  } catch (e) { return { ok: false, error: 'state_corrupt', state: emptyState() }; }
}
function readState(root) { return readStateRaw(root).state; }
function writeState(root, s) {
  fs.mkdirSync(root, { recursive: true });
  const f = stateFile(root), tmp = f + '.tmp-' + process.pid;
  const fd = fs.openSync(tmp, 'w');
  try { fs.writeSync(fd, JSON.stringify(s)); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
  fs.renameSync(tmp, f);
  try { const dfd = fs.openSync(root, 'r'); try { fs.fsyncSync(dfd); } finally { fs.closeSync(dfd); } } catch (e) {}
  return s;
}
/* 稳定版文件清单: entries=[{name,path}] -> [{name,sha256,size}] */
function buildManifest(entries) {
  const files = [];
  for (const e of entries || []) {
    const buf = fs.readFileSync(e.path);
    files.push({ name: e.name, sha256: sha256(buf), size: buf.length });
  }
  if (!validManifest(files)) throw new Error('invalid_manifest');
  return files;
}
function verifyManifest(files, baseDir) {
  const mismatches = [];
  if (!validManifest(files)) return { ok: false, mismatches: ['<invalid-manifest>'] };
  for (const f of files) {
    try {
      const p = path.join(baseDir, f.name);
      const st = fs.lstatSync(p);
      if (!st.isFile() || st.isSymbolicLink() || st.size !== f.size) { mismatches.push(f.name); continue; }
      if (sha256(fs.readFileSync(p)) !== f.sha256) mismatches.push(f.name);
    } catch (e) { mismatches.push(f.name); }
  }
  return { ok: mismatches.length === 0, mismatches };
}
function verifyStable(root, baseDir) {
  const r = readStateRaw(root);
  if (!r.ok) return { ok: false, error: r.error, mismatches: [] };
  if (!r.state.stable) return { ok: false, error: 'no_stable_manifest', mismatches: [] };
  const v = verifyManifest(r.state.stable.files, baseDir);
  return { ok: v.ok, version: r.state.stable.version, mismatches: v.mismatches };
}
function setPhase(s, phase) {
  const from = s.phase;
  if (from !== phase && !(TRANSITIONS[from] || []).includes(phase)) {
    throw new Error('invalid_transition:' + from + '->' + phase);
  }
  s.phase = phase;
  if (s.pending) s.pending.phase = phase;
  return s;
}
function markPhase(root, phase) {
  const r = readStateRaw(root);
  if (!r.ok) throw new Error(r.error);
  return writeState(root, setPhase(r.state, phase));
}
/* 升级前: 记 PREPARED + 稳定版清单(opts.stableFiles 或
   opts.stableEntries=[{name,path}] 现算哈希)。 */
function recordPending(root, from, to, opts) {
  if (!isVer(to)) return readState(root);
  const r = readStateRaw(root);
  if (!r.ok) throw new Error(r.error);
  const s = r.state;
  if (isVer(from) && from !== to && !s.lastGood) s.lastGood = from;
  const stableVer = isVer(from) ? from : s.lastGood;
  let files = opts && opts.stableFiles;
  if (!files && opts && opts.stableEntries) files = buildManifest(opts.stableEntries);
  if (stableVer && validManifest(files)) {
    s.stable = { version: stableVer, at: Date.now(),
      files: files.map(f => ({ name: f.name, sha256: f.sha256, size: f.size })) };
    s.lastGood = stableVer;
  }
  s.pending = { from: stableVer, to, attempts: 0, crashes: 0, at: Date.now(), phase: 'PREPARED' };
  s.failed = s.failed.filter(v => v !== to);
  s.rollback = null;
  s.phase = 'PREPARED';
  return writeState(root, s);
}
function writeRollbackRequest(root, failed, previous, reason) {
  try { fs.writeFileSync(path.join(root, 'rollback-request.json'),
    JSON.stringify({ failed, previous, at: Date.now(), reason }), 'utf8'); } catch (e) {}
}
function enterRollback(root, s, failed, previous, reason) {
  if (isVer(failed) && !s.failed.includes(failed)) s.failed.push(failed);
  s.rollback = { failed, previous: previous || '', at: Date.now(), reason, verified: false };
  s.phase = 'ROLLBACK';
  if (s.pending) s.pending.phase = 'ROLLBACK';
  writeState(root, s);
  writeRollbackRequest(root, failed, previous, reason);
  return { action: 'rollback', failed, previous: previous || '', phase: 'ROLLBACK', state: s };
}
/* 启动检查。返回 action:
   ok / watch / rollback / recovered-stable / fail-closed。
   未 COMMITTED 且当前仍是稳定版=升级在替换前中断, 稳定版继续;
   当前是新版=记尝试, 达阈值进 ROLLBACK; ROLLBACK 未完成时
   重启继续回滚(幂等); 状态损坏=fail-closed 禁止启动。 */
function checkBoot(root, current) {
  const r = readStateRaw(root);
  if (!r.ok) return { action: 'fail-closed', reason: r.error, phase: 'ROLLBACK', state: r.state };
  const s = r.state;
  if (!isVer(current)) return { action: 'ok', phase: s.phase, state: s };
  if (s.phase === 'ROLLBACK' && s.rollback && !s.rollback.verified) {
    if (current === s.rollback.previous && s.rollback.previous) {
      return { action: 'rollback', failed: s.rollback.failed, previous: s.rollback.previous,
        phase: 'ROLLBACK', resume: true, state: s };
    }
    return { action: 'rollback', failed: s.rollback.failed, previous: s.rollback.previous,
      phase: 'ROLLBACK', resume: true, state: s };
  }
  if (s.pending && current === s.pending.from && current === s.lastGood) {
    const interrupted = s.pending.to;
    s.pending = null; s.phase = 'COMMITTED';
    writeState(root, s);
    return { action: 'recovered-stable', interrupted, phase: 'COMMITTED', state: s };
  }
  if (s.lastGood === current && (!s.pending || s.pending.to !== current)) {
    if (s.pending && s.pending.to !== current) { s.pending = null; s.phase = 'COMMITTED'; writeState(root, s); }
    return { action: 'ok', phase: s.phase, state: s };
  }
  if (!s.pending || s.pending.to !== current) {
    s.pending = { from: s.lastGood, to: current, attempts: 1, crashes: 0, at: Date.now(), phase: 'MIGRATING' };
    s.phase = 'MIGRATING';
    writeState(root, s);
    return { action: 'watch', attempts: 1, phase: s.phase, state: s };
  }
  s.pending.attempts += 1;
  if (s.phase === 'PREPARED') { s.phase = 'MIGRATING'; s.pending.phase = 'MIGRATING'; }
  if (s.pending.attempts >= MAX_ATTEMPTS) {
    return enterRollback(root, s, s.pending.to, s.pending.from || s.lastGood, 'unconfirmed-boot-loop');
  }
  writeState(root, s);
  return { action: 'watch', attempts: s.pending.attempts, phase: s.phase, state: s };
}
function noteCrash(root, current) {
  const r = readStateRaw(root);
  if (!r.ok) return r.state;
  const s = r.state;
  if (s.pending && s.pending.to === current) {
    s.pending.crashes += 1;
    s.pending.attempts = Math.max(s.pending.attempts, s.pending.crashes);
    writeState(root, s);
  }
  return s;
}
/* 主脚本真跑=VERIFIED 后 COMMITTED; opts.files/entries 更新稳定清单。 */
function markGood(root, current, opts) {
  if (!isVer(current)) return readState(root);
  const r = readStateRaw(root);
  if (!r.ok) throw new Error(r.error);
  const s = r.state;
  let files = opts && opts.files;
  if (!files && opts && opts.entries) files = buildManifest(opts.entries);
  if (validManifest(files)) {
    s.stable = { version: current, at: Date.now(),
      files: files.map(f => ({ name: f.name, sha256: f.sha256, size: f.size })) };
  }
  s.lastGood = current;
  if (s.pending && s.pending.to === current) s.pending = null;
  s.failed = s.failed.filter(v => v !== current);
  s.rollback = null;
  s.phase = 'COMMITTED';
  return writeState(root, s);
}
function forceRollback(root, current) {
  const r = readStateRaw(root);
  if (!r.ok) return { action: 'fail-closed', reason: r.error, state: r.state };
  const s = r.state;
  const previous = (s.pending && s.pending.from) || (s.lastGood !== current ? s.lastGood : '');
  return enterRollback(root, s, current, previous, 'crash-loop');
}
/* 从稳定版备份目录恢复文件到目标目录并逐文件复验。
   任一文件缺失/哈希不符 -> ok:false, 调用方必须 fail-closed。 */
function restoreStableFiles(root, backupDir, targetDir) {
  const r = readStateRaw(root);
  if (!r.ok) return { ok: false, error: r.error, mismatches: [] };
  const s = r.state;
  if (!s.stable) return { ok: false, error: 'no_stable_manifest', mismatches: [] };
  const pre = verifyManifest(s.stable.files, backupDir);
  if (!pre.ok) return { ok: false, error: 'backup_verify_failed', mismatches: pre.mismatches };
  for (const f of s.stable.files) {
    const dst = path.join(targetDir, f.name);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    const tmp = dst + '.tmp-' + process.pid;
    fs.copyFileSync(path.join(backupDir, f.name), tmp);
    const fd = fs.openSync(tmp, 'r'); try { fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
    fs.renameSync(tmp, dst);
  }
  const post = verifyManifest(s.stable.files, targetDir);
  if (!post.ok) return { ok: false, error: 'restore_verify_failed', mismatches: post.mismatches };
  return { ok: true, version: s.stable.version, files: s.stable.files.length };
}
/* 回滚完成确认: 复验目标目录与稳定清单一致才 COMMITTED;
   不一致保持 ROLLBACK 并返回 fail-closed。 */
function completeRollback(root, targetDir) {
  const r = readStateRaw(root);
  if (!r.ok) return { ok: false, action: 'fail-closed', reason: r.error };
  const s = r.state;
  if (!s.stable) return { ok: false, action: 'fail-closed', reason: 'no_stable_manifest' };
  const v = verifyManifest(s.stable.files, targetDir);
  if (!v.ok) {
    s.phase = 'ROLLBACK';
    if (s.rollback) s.rollback.verified = false;
    writeState(root, s);
    return { ok: false, action: 'fail-closed', reason: 'rollback_verify_failed', mismatches: v.mismatches };
  }
  const previous = s.stable.version;
  s.lastGood = previous;
  s.pending = null;
  if (s.rollback) s.rollback.verified = true;
  s.phase = 'COMMITTED';
  writeState(root, s);
  return { ok: true, action: 'committed', previous, phase: 'COMMITTED', state: s };
}
function isFailed(root, version) { return readState(root).failed.includes(version); }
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
module.exports = { MAX_ATTEMPTS, PHASES, isVer, sha256, readState, readStateRaw,
  writeState, buildManifest, verifyManifest, verifyStable, markPhase,
  recordPending, checkBoot, noteCrash, markGood, forceRollback,
  restoreStableFiles, completeRollback, isFailed, findPreviousSetup };
