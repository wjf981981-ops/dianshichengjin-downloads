'use strict';
/* V09 U04 升级崩溃自动回滚(状态机版, 纯逻辑可单测)。
   升级状态: PREPARED -> MIGRATING -> VERIFIED -> COMMITTED;
   任一未 COMMITTED 阶段崩溃/反复未健康启动 -> ROLLBACK。
   GPT U04 四项整改(第二轮):
   1) 完整恢复/复验接入 main.js 真实回滚链(见 rbBootCheck):
      启动发现回滚先 restoreStableFiles+completeRollback,
      已回稳定版先完整集合复验才放行, 失败 fail-closed;
   2) VERIFIED 不可绕过: 只能 markVerified(绑定清单摘要)
      进入, markGood 只接受 VERIFIED 且摘要一致, MIGRATING
      直达 COMMITTED 拒绝; markPhase 不许跳 VERIFIED/COMMITTED;
   3) 稳定清单为程序目录递归完整集合(rollback-manifest.js
      collectEntries), 不是只挑核心文件;
   4) 证据 HASHES 校验递归全目录(含 source/)。
   前轮五项保留: 无清单+备份阻止升级/完整集合校验删独有
   文件/严格 Schema fail-closed/main.js 产品源接线。
   状态原子写+fsync+目录fsync。 */
const fs = require('fs');
const path = require('path');
const M = require('./rollback-manifest.js');
const { validName, validManifest, manifestDigest, cleanFiles,
  walkFiles, isExcluded, buildManifest, verifyManifest } = M;
const MAX_ATTEMPTS = 3;
const PHASES = ['PREPARED', 'MIGRATING', 'VERIFIED', 'COMMITTED', 'ROLLBACK'];
const TRANSITIONS = {
  PREPARED: ['MIGRATING', 'ROLLBACK'],
  MIGRATING: ['VERIFIED', 'ROLLBACK'],
  VERIFIED: ['COMMITTED', 'ROLLBACK'],
  COMMITTED: ['PREPARED', 'ROLLBACK'],
  ROLLBACK: ['COMMITTED', 'ROLLBACK']
};
function isVer(v) { return /^\d+\.\d+\.\d+$/.test(String(v || '')); }
function stateFile(root) { return path.join(root, 'version-health.json'); }
/* V09 S06: 已 COMMITTED 健康版崩溃循环回退。上一稳定锚点与
   崩溃计数放独立文件, 不改 version-health.json schema:
   回退到旧版后旧代码读状态文件不会因新字段判损坏。
   旧版无此二文件=无标记兼容, 不回退、不报错。 */
const CRASH_LOOP_MAX = 3;
const CRASH_LOOP_WINDOW_MS = 30 * 60 * 1000;
function prevStableFile(root) { return path.join(root, 'version-prev-stable.json'); }
function crashLoopFile(root) { return path.join(root, 'version-crash-loop.json'); }
function writeJsonAtomic(file, obj) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = file + '.tmp-' + process.pid;
  const fd = fs.openSync(tmp, 'w');
  try { fs.writeSync(fd, JSON.stringify(obj)); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
  fs.renameSync(tmp, file);
  try { const dfd = fs.openSync(path.dirname(file), 'r'); try { fs.fsyncSync(dfd); } finally { fs.closeSync(dfd); } } catch (e) {}
}
function readPrevStable(root) {
  try {
    const p = JSON.parse(fs.readFileSync(prevStableFile(root), 'utf8'));
    if (!p || !isVer(p.version) || !validManifest(p.files)) return null;
    if (p.digest !== manifestDigest(p.files)) return null;
    if (p.backup !== undefined && !validName(p.backup)) return null;
    const out = { version: p.version, at: isNum(p.at) ? p.at : 0,
      files: cleanFiles(p.files), digest: p.digest };
    if (p.backup !== undefined) out.backup = p.backup;
    return out;
  } catch (e) { return null; }
}
function readCrashLoop(root) {
  try {
    const c = JSON.parse(fs.readFileSync(crashLoopFile(root), 'utf8'));
    if (!c || !isVer(c.version) || !Array.isArray(c.crashes) ||
        !c.crashes.every(isNum)) return null;
    return { version: c.version, crashes: c.crashes.slice(-20) };
  } catch (e) { return null; }
}
function clearCrashLoop(root, current) {
  try {
    const c = readCrashLoop(root);
    if (c && (!current || c.version === current)) {
      fs.rmSync(crashLoopFile(root), { force: true });
    }
  } catch (e) {}
}
/* S06 fix2: 有效回退锚点判定(自动/手动共用)。锚点须版本
   不同、带备份路径、备份目录存在且与锚点清单完整集合
   复验一致; 锚点损坏(readPrevStable 返 null)/备份缺失/
   备份内容不符一律无效, 不许拿它进 ROLLBACK 事务。 */
function validAnchor(root, anchor, current) {
  if (!anchor || !isVer(anchor.version) || anchor.version === current) return null;
  if (!anchor.backup || !validName(anchor.backup)) return null;
  const dir = path.join(root, anchor.backup);
  try { if (!fs.statSync(dir).isDirectory()) return null; } catch (e) { return null; }
  if (!verifyManifest(anchor.files, dir).ok) return null;
  return anchor;
}
function prevAnchor(root, current) {
  return validAnchor(root, readPrevStable(root), current);
}
/* 手动回退按钮先查锚点: 有有效上一锚点才显示/启用回退,
   无则明确无可回退版本, 不启动回滚事务。 */
function rollbackTarget(root, current) {
  const r = readStateRaw(root);
  if (!r.ok) return { ok: false, reason: r.error, previous: '' };
  const s = r.state;
  const stablePrev = validAnchor(root, s.stable, current);
  if (s.pending && isVer(s.pending.from) && s.pending.from !== current &&
      stablePrev && stablePrev.version === s.pending.from) {
    return { ok: true, previous: s.pending.from, anchor: stablePrev };
  }
  if (s.lastGood !== current && stablePrev &&
      stablePrev.version === s.lastGood) {
    return { ok: true, previous: s.lastGood, anchor: stablePrev };
  }
  const prev = prevAnchor(root, current);
  if (prev) return { ok: true, previous: prev.version, anchor: prev };
  return { ok: false, reason: 'no_rollback_target', previous: '' };
}
/* S06 fix2: 崩溃循环监控(纯逻辑, 计时器可注入供行为级探针)。
   渲染崩溃: 取消健康计时(持续健康中断) -> 计数 -> 达阈值
   立即调用自动回退判定 checkRollback, 不等手动按钮。
   健康计时: 只有持续健康满 healthyMs 才清计数; 崩溃取消后
   须重新安排满时长; 计时结束先复位 timer 再清计数, 之后
   可再次安排。deps: noteCrash/crashCount/clearCrashLoop/
   checkRollback(异步返 blocked 布尔)/onTimer(同步外部句柄)。 */
function createCrashLoopMonitor(deps) {
  const d = deps || {};
  const healthyMs = isNum(d.healthyMs) && d.healthyMs > 0 ? d.healthyMs : 10 * 60 * 1000;
  const max = Number.isInteger(d.max) && d.max > 0 ? d.max : CRASH_LOOP_MAX;
  const setT = d.setTimeout || setTimeout;
  const clearT = d.clearTimeout || clearTimeout;
  let timer = null;
  function syncTimer() { if (d.onTimer) { try { d.onTimer(timer); } catch (e) {} } }
  function scheduleHealthy() {
    if (timer) return false;
    timer = setT(() => {
      timer = null; syncTimer();
      try { if (d.clearCrashLoop) d.clearCrashLoop(); } catch (e) {}
    }, healthyMs);
    if (timer && timer.unref) timer.unref();
    syncTimer();
    return true;
  }
  function cancelHealthy() {
    if (!timer) return false;
    clearT(timer); timer = null; syncTimer();
    return true;
  }
  async function noteRenderCrash() {
    cancelHealthy();
    if (d.noteCrash) d.noteCrash();
    const count = d.crashCount ? d.crashCount() : 0;
    if (count >= max) {
      const blocked = d.checkRollback ? await d.checkRollback() : false;
      return { count, checked: true, blocked: !!blocked };
    }
    return { count, checked: false, blocked: false };
  }
  /* 弹框选「重新打开」也先走自动回退判定, 判定要回退/
     阻止时不许直接 reload 绕过。 */
  async function checkBeforeReopen() {
    const blocked = d.checkRollback ? await d.checkRollback() : false;
    return { checked: true, blocked: !!blocked };
  }
  return { scheduleHealthy, cancelHealthy, noteRenderCrash,
    checkBeforeReopen, healthyTimerActive: () => !!timer };
}
function emptyState() {
  return { schema: 2, phase: 'COMMITTED', lastGood: '', stable: null,
    pending: null, failed: [], rollback: null };
}
function bad() { throw new Error('state_corrupt'); }
function isNum(v) { return typeof v === 'number' && Number.isFinite(v) && v >= 0; }
function isCount(v) { return Number.isInteger(v) && v >= 0 && v <= 1000000; }
function keysOnly(obj, allowed) {
  return Object.keys(obj).every(k => allowed.includes(k));
}
/* 严格 Schema: 任何非法字段/类型/交叉不一致都抛 state_corrupt,
   不静默丢弃 stable/pending/failed(丢弃=丢回滚锚点)。 */
function parseState(s) {
  if (!s || typeof s !== 'object' || Array.isArray(s)) bad();
  if (s.schema === undefined) return parseLegacy(s);
  if (s.schema !== 2) bad();
  if (!keysOnly(s, ['schema', 'phase', 'lastGood', 'stable', 'pending', 'failed', 'rollback'])) bad();
  for (const k of ['phase', 'lastGood', 'stable', 'pending', 'failed', 'rollback']) {
    if (!(k in s)) bad();
  }
  if (!PHASES.includes(s.phase)) bad();
  if (!(s.lastGood === '' || isVer(s.lastGood))) bad();
  const out = emptyState();
  out.phase = s.phase; out.lastGood = s.lastGood;
  if (s.stable !== null) {
    const st = s.stable;
    if (!st || typeof st !== 'object' || Array.isArray(st)) bad();
    if (!keysOnly(st, ['version', 'at', 'files', 'digest', 'backup'])) bad();
    if (!isVer(st.version) || !isNum(st.at) || !validManifest(st.files)) bad();
    if (st.digest !== undefined &&
        st.digest !== manifestDigest(st.files)) bad();
    if (st.backup !== undefined && !validName(st.backup)) bad();
    if (out.lastGood !== st.version) bad();
    out.stable = { version: st.version, at: st.at, files: cleanFiles(st.files),
      digest: manifestDigest(st.files) };
    if (st.backup !== undefined) out.stable.backup = st.backup;
  }
  if (s.pending !== null) {
    const p = s.pending;
    if (!p || typeof p !== 'object' || Array.isArray(p)) bad();
    if (!keysOnly(p, ['from', 'to', 'attempts', 'crashes', 'at', 'phase', 'verifiedDigest'])) bad();
    if (!(p.from === '' || isVer(p.from)) || !isVer(p.to)) bad();
    if (!isCount(p.attempts) || !isCount(p.crashes) || !isNum(p.at)) bad();
    if (!['PREPARED', 'MIGRATING', 'VERIFIED', 'ROLLBACK'].includes(p.phase)) bad();
    if (p.verifiedDigest !== undefined &&
        !/^[0-9a-f]{64}$/.test(String(p.verifiedDigest))) bad();
    /* VERIFIED 必须绑过清单摘要; 无摘要的 VERIFIED 是绕过痕迹,
       只允许旧版遗留状态在 markVerified 时补绑(见 markVerified),
       故此处不判损坏, 但 markGood 会拒绝无摘要提交。 */
    out.pending = { from: p.from, to: p.to, attempts: p.attempts,
      crashes: p.crashes, at: p.at, phase: p.phase };
    if (p.verifiedDigest !== undefined) out.pending.verifiedDigest = p.verifiedDigest;
  }
  if (!Array.isArray(s.failed) || s.failed.length > 10 ||
      !s.failed.every(isVer) || new Set(s.failed).size !== s.failed.length) bad();
  out.failed = s.failed.slice();
  if (s.rollback !== null) {
    const r = s.rollback;
    if (!r || typeof r !== 'object' || Array.isArray(r)) bad();
    if (!keysOnly(r, ['failed', 'previous', 'at', 'reason', 'verified'])) bad();
    if (!isVer(r.failed) || !(r.previous === '' || isVer(r.previous))) bad();
    if (!isNum(r.at) || typeof r.reason !== 'string' ||
        typeof r.verified !== 'boolean') bad();
    out.rollback = { failed: r.failed, previous: r.previous, at: r.at,
      reason: r.reason, verified: r.verified };
  }
  /* 交叉一致: 阶段与 pending/rollback 必须对得上 */
  if (['PREPARED', 'MIGRATING', 'VERIFIED'].includes(out.phase)) {
    if (!out.pending || out.pending.phase !== out.phase) bad();
  }
  if (out.phase === 'COMMITTED' && out.pending) bad();
  if (out.phase === 'ROLLBACK' && !out.rollback) bad();
  return out;
}
/* 旧格式(无 schema): 只认 lastGood/pending/failed, 类型同样严格,
   非法值不丢弃而是判损坏。 */
function parseLegacy(s) {
  if (!keysOnly(s, ['lastGood', 'pending', 'failed'])) bad();
  const out = emptyState();
  if (s.lastGood !== undefined) {
    if (!(s.lastGood === '' || isVer(s.lastGood))) bad();
    out.lastGood = s.lastGood;
  }
  if (s.pending !== undefined && s.pending !== null) {
    const p = s.pending;
    if (!p || typeof p !== 'object' || Array.isArray(p)) bad();
    if (!keysOnly(p, ['from', 'to', 'attempts', 'crashes', 'at'])) bad();
    if (!(p.from === '' || isVer(p.from)) || !isVer(p.to)) bad();
    if (!isCount(p.attempts || 0) || !isCount(p.crashes || 0) ||
        !isNum(p.at || 0)) bad();
    out.pending = { from: p.from || '', to: p.to, attempts: p.attempts || 0,
      crashes: p.crashes || 0, at: p.at || 0, phase: 'MIGRATING' };
    out.phase = 'MIGRATING';
  }
  if (s.failed !== undefined) {
    if (!Array.isArray(s.failed) || !s.failed.every(isVer) ||
        new Set(s.failed).size !== s.failed.length) bad();
    out.failed = s.failed.slice(-10);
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
    return { ok: true, state: parseState(JSON.parse(raw)) };
  } catch (e) { return { ok: false, error: 'state_corrupt', state: emptyState() }; }
}
function readState(root) { return readStateRaw(root).state; }
function writeState(root, s) {
  parseState(s); /* 写前自检, 不写出自己都读不回的状态 */
  fs.mkdirSync(root, { recursive: true });
  const f = stateFile(root), tmp = f + '.tmp-' + process.pid;
  const fd = fs.openSync(tmp, 'w');
  try { fs.writeSync(fd, JSON.stringify(s)); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
  fs.renameSync(tmp, f);
  try { const dfd = fs.openSync(root, 'r'); try { fs.fsyncSync(dfd); } finally { fs.closeSync(dfd); } } catch (e) {}
  return s;
}
function verifyStable(root, baseDir, opts) {
  const r = readStateRaw(root);
  if (!r.ok) return { ok: false, error: r.error, mismatches: [] };
  if (!r.state.stable) return { ok: false, error: 'no_stable_manifest', mismatches: [] };
  const v = verifyManifest(r.state.stable.files, baseDir, opts);
  return { ok: v.ok, version: r.state.stable.version, mismatches: v.mismatches };
}
/* 稳定版备份: 复制清单文件到 root/stable-backup/<version>,
   临时目录写完+完整集合复验后原子换入; 任一步失败抛错。 */
function prepareStableBackup(root, version, entries) {
  if (!isVer(version)) throw new Error('invalid_version');
  const files = buildManifest(entries);
  const rel = 'stable-backup/' + version;
  const dest = path.join(root, 'stable-backup', version);
  const tmp = dest + '.tmp-' + process.pid;
  fs.rmSync(tmp, { recursive: true, force: true });
  fs.mkdirSync(tmp, { recursive: true });
  try {
    for (const e of entries) {
      const dst = path.join(tmp, e.name);
      fs.mkdirSync(path.dirname(dst), { recursive: true });
      fs.copyFileSync(e.path, dst);
      const fd = fs.openSync(dst, 'r+'); /* fix29: win32 fsync 须可写 fd, 'r' 为 EPERM */
      try { fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
    }
    const v = verifyManifest(files, tmp);
    if (!v.ok) throw new Error('backup_verify_failed:' + v.mismatches.join(','));
    const old = dest + '.old-' + process.pid;
    fs.rmSync(old, { recursive: true, force: true });
    if (fs.existsSync(dest)) fs.renameSync(dest, old);
    fs.renameSync(tmp, dest);
    fs.rmSync(old, { recursive: true, force: true });
  } catch (e) {
    fs.rmSync(tmp, { recursive: true, force: true });
    throw e;
  }
  return { dir: dest, rel, files, digest: manifestDigest(files) };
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
/* markPhase 只许推进 MIGRATING/ROLLBACK。VERIFIED 只能经
   markVerified 绑清单摘要进入, COMMITTED 只能经 markGood/
   completeRollback 复验后进入, 不留跳步入口。 */
function markPhase(root, phase) {
  if (!['MIGRATING', 'ROLLBACK'].includes(phase)) {
    throw new Error('invalid_transition:markPhase->' + phase);
  }
  const r = readStateRaw(root);
  if (!r.ok) throw new Error(r.error);
  return writeState(root, setPhase(r.state, phase));
}
/* 升级前: 必须有稳定版完整清单+备份, 否则抛错阻止升级。
   opts.stableEntries=[{name,path}] 现算清单并落备份;
   或 opts.stableFiles+opts.backupDir 提供现成备份并复验。 */
function recordPending(root, from, to, opts) {
  if (!isVer(to)) throw new Error('invalid_version');
  const r = readStateRaw(root);
  if (!r.ok) throw new Error(r.error);
  const s = r.state;
  const stableVer = isVer(from) ? from : s.lastGood;
  if (!isVer(stableVer)) throw new Error('no_stable_version');
  let stable;
  if (opts && opts.stableEntries) {
    const b = prepareStableBackup(root, stableVer, opts.stableEntries);
    stable = { version: stableVer, at: Date.now(), files: b.files,
      digest: b.digest, backup: b.rel };
  } else if (opts && opts.stableFiles && opts.backupDir) {
    if (!validManifest(opts.stableFiles)) throw new Error('invalid_manifest');
    const v = verifyManifest(opts.stableFiles, opts.backupDir);
    if (!v.ok) throw new Error('backup_verify_failed:' + v.mismatches.join(','));
    stable = { version: stableVer, at: Date.now(),
      files: cleanFiles(opts.stableFiles),
      digest: manifestDigest(opts.stableFiles) };
    if (opts.backupRel && validName(opts.backupRel)) stable.backup = opts.backupRel;
  } else {
    throw new Error('no_stable_manifest');
  }
  s.stable = stable;
  s.lastGood = stableVer;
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
  /* 当前版本读不出/非法=程序文件可能混合或损坏, fail-closed,
     不当正常版放行(GPT U04 第三轮)。 */
  if (!isVer(current)) return { action: 'fail-closed', reason: 'invalid_current_version', phase: s.phase, state: s };
  if (s.phase === 'ROLLBACK' && s.rollback && !s.rollback.verified) {
    return { action: 'rollback', failed: s.rollback.failed, previous: s.rollback.previous,
      phase: 'ROLLBACK', resume: true, state: s };
  }
  if (s.pending && current === s.pending.from && current === s.lastGood) {
    if (s.phase === 'VERIFIED') {
      /* 已验证新版却启动旧版=混合状态, 不猜, fail-closed */
      return { action: 'fail-closed', reason: 'mixed_version', phase: s.phase, state: s };
    }
    const interrupted = s.pending.to;
    s.pending = null; s.phase = 'COMMITTED';
    writeState(root, s);
    return { action: 'recovered-stable', interrupted, phase: 'COMMITTED', state: s };
  }
  /* S06: 已提交健康版在窗口内崩溃达阈值且有上一稳定锚点
     (版本不同+备份目录存在) -> 恢复上一锚点进真实回滚链。
     无锚点/锚点同版/备份缺失: 不回退、不丢数据, 照常启动
     (商家仍可手动回滚入口/售后处理), 计数保留待锚点补齐。 */
  if (s.phase === 'COMMITTED' && s.lastGood === current && !s.pending) {
    const loop = readCrashLoop(root);
    const now = Date.now();
    if (loop && loop.version === current &&
        loop.crashes.filter(t => now - t <= CRASH_LOOP_WINDOW_MS).length >= CRASH_LOOP_MAX) {
      const prev = prevAnchor(root, current);
      if (prev) {
        s.stable = prev;
        s.lastGood = prev.version;
        clearCrashLoop(root, current);
        return enterRollback(root, s, current, prev.version, 'crash-loop-committed');
      }
    }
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
function noteCrash(root, current, now) {
  const r = readStateRaw(root);
  if (!r.ok) return r.state;
  const s = r.state;
  if (s.pending && s.pending.to === current) {
    s.pending.crashes += 1;
    s.pending.attempts = Math.max(s.pending.attempts, s.pending.crashes);
    writeState(root, s);
    return s;
  }
  /* S06: 已提交健康版崩溃也计数(窗口内), 单次不回退,
     达阈值由下次 checkBoot 判定回退; 本函数不改版本状态,
     不碰商家数据。计数文件损坏=重新计数, 不判状态损坏。 */
  if (s.phase === 'COMMITTED' && s.lastGood === current && isVer(current)) {
    try {
      const t = isNum(now) ? now : Date.now();
      const prevLoop = readCrashLoop(root);
      const crashes = (prevLoop && prevLoop.version === current
        ? prevLoop.crashes : [])
        .filter(x => t - x <= CRASH_LOOP_WINDOW_MS);
      crashes.push(t);
      writeJsonAtomic(crashLoopFile(root), { version: current, crashes });
    } catch (e) {}
  }
  return s;
}
function manifestFromOpts(opts) {
  let files = opts && opts.files;
  if (!files && opts && opts.entries) files = buildManifest(opts.entries);
  if (!validManifest(files)) throw new Error('no_manifest');
  return cleanFiles(files);
}
/* 新版健康验证: MIGRATING -> VERIFIED, 绑定当前版完整清单
   摘要。没有这一步, markGood 一律拒绝(防绕过 VERIFIED)。
   旧版遗留的无摘要 VERIFIED 可在此补绑。 */
function markVerified(root, current, opts) {
  if (!isVer(current)) throw new Error('invalid_version');
  const r = readStateRaw(root);
  if (!r.ok) throw new Error(r.error);
  const s = r.state;
  const files = manifestFromOpts(opts);
  if (!s.pending) throw new Error('no_pending');
  if (s.pending.to !== current) throw new Error('pending_other_version');
  if (s.phase === 'VERIFIED' && s.pending.verifiedDigest) {
    if (s.pending.verifiedDigest !== manifestDigest(files)) {
      throw new Error('verified_digest_mismatch');
    }
    return { files, digest: s.pending.verifiedDigest, state: s };
  }
  if (!['MIGRATING', 'VERIFIED'].includes(s.phase)) {
    throw new Error('invalid_transition:' + s.phase + '->VERIFIED');
  }
  s.pending.verifiedDigest = manifestDigest(files);
  setPhase(s, 'VERIFIED');
  writeState(root, s);
  return { files, digest: s.pending.verifiedDigest, state: s };
}
/* 提交新版为稳定版: 只接受已 VERIFIED 且清单摘要与验证时
   一致的提交; MIGRATING/PREPARED 直达 COMMITTED 拒绝。
   无 pending 的 COMMITTED 刷新锚点仍须带完整清单。 */
function markGood(root, current, opts) {
  if (!isVer(current)) throw new Error('invalid_version');
  const r = readStateRaw(root);
  if (!r.ok) throw new Error(r.error);
  const s = r.state;
  const files = manifestFromOpts(opts);
  if (s.pending) {
    if (s.pending.to !== current) throw new Error('pending_other_version');
    if (s.phase !== 'VERIFIED' || !s.pending.verifiedDigest) {
      throw new Error('not_verified:' + s.phase + '->COMMITTED');
    }
    if (s.pending.verifiedDigest !== manifestDigest(files)) {
      throw new Error('verified_digest_mismatch');
    }
  } else if (s.phase !== 'COMMITTED') {
    throw new Error('invalid_transition:' + s.phase + '->COMMITTED');
  }
  /* S06: 提交新版前保留上一稳定锚点(含备份路径), 并给新版
     落稳定备份; 否则健康版日后崩溃循环无上一版可回。
     保留/备份失败不阻断提交(健康确认优先), 但无锚点时
     崩溃循环只计数不回退, 不猜目标版本。 */
  try {
    if (s.stable && s.stable.version !== current) {
      writeJsonAtomic(prevStableFile(root), s.stable);
    }
  } catch (e) {}
  let backupRel;
  try {
    if (opts && opts.entries) {
      backupRel = prepareStableBackup(root, current, opts.entries).rel;
    }
  } catch (e) {}
  s.stable = { version: current, at: Date.now(), files,
    digest: manifestDigest(files) };
  if (backupRel) s.stable.backup = backupRel;
  s.lastGood = current;
  s.pending = null;
  s.failed = s.failed.filter(v => v !== current);
  s.rollback = null;
  s.phase = 'COMMITTED';
  return writeState(root, s);
}
function forceRollback(root, current) {
  const r = readStateRaw(root);
  if (!r.ok) return { action: 'fail-closed', reason: r.error, state: r.state };
  const s = r.state;
  /* S06 fix2: 无有效上一锚点/备份(无锚点、锚点损坏、备份
     缺失或内容不符)明确返回无可回退版本, 保持原状态
     (COMMITTED 不变), 不启动回滚事务、不清崩溃计数、
     不写 rollback-request。按钮侧亦先查 rollbackTarget。 */
  const target = rollbackTarget(root, current);
  if (!target.ok) {
    return { action: 'no-rollback-target', reason: target.reason,
      previous: '', phase: s.phase, state: s };
  }
  /* 已提交健康版手动回退: 上一锚点恢复为 stable 再进回滚链;
     pending/lastGood 锚点已是 stable 时不覆盖。 */
  if (!s.stable || s.stable.version !== target.previous) {
    s.stable = target.anchor;
    s.lastGood = target.previous;
  }
  clearCrashLoop(root, current);
  return enterRollback(root, s, current, target.previous, 'crash-loop');
}
/* 从稳定版备份目录恢复到目标版本目录并完整集合复验:
   逐文件原子替换 + 删除新版独有文件(清单外非排除文件)。
   单文件失败(被占用等)收集后整体报失败, 不抛错中断,
   调用方据此走 Setup 兜底或 fail-closed, 绝不启动混合版。
   目标须是专用版本目录; 拒绝根目录/与备份同目录。 */
function restoreStableFiles(root, backupDir, targetDir) {
  const r = readStateRaw(root);
  if (!r.ok) return { ok: false, error: r.error, mismatches: [] };
  const s = r.state;
  if (!s.stable) return { ok: false, error: 'no_stable_manifest', mismatches: [] };
  const tgt = path.resolve(targetDir), bak = path.resolve(backupDir);
  if (tgt === path.parse(tgt).root || tgt === bak) {
    return { ok: false, error: 'unsafe_target', mismatches: [] };
  }
  const pre = verifyManifest(s.stable.files, backupDir);
  if (!pre.ok) return { ok: false, error: 'backup_verify_failed', mismatches: pre.mismatches };
  const failures = [];
  try { fs.mkdirSync(targetDir, { recursive: true }); } catch (e) { failures.push('<mkdir>'); }
  for (const f of s.stable.files) {
    const dst = path.join(targetDir, f.name);
    const tmp = dst + '.tmp-' + process.pid;
    try {
      fs.mkdirSync(path.dirname(dst), { recursive: true });
      fs.copyFileSync(path.join(backupDir, f.name), tmp);
      const fd = fs.openSync(tmp, 'r+'); try { fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
      fs.renameSync(tmp, dst);
    } catch (e) {
      failures.push(f.name);
      try { fs.rmSync(tmp, { force: true }); } catch (_) {}
    }
  }
  const want = new Set(s.stable.files.map(f => f.name));
  const removed = [];
  try {
    for (const rel of walkFiles(targetDir)) {
      if (!want.has(rel) && !isExcluded(rel)) {
        try { fs.rmSync(path.join(targetDir, rel), { force: true }); removed.push(rel); }
        catch (e) { failures.push('extra:' + rel); }
      }
    }
  } catch (e) { failures.push('<walk>'); }
  if (failures.length) {
    return { ok: false, error: 'restore_failed', mismatches: failures, removed };
  }
  const post = verifyManifest(s.stable.files, targetDir);
  if (!post.ok) return { ok: false, error: 'restore_verify_failed', mismatches: post.mismatches, removed };
  return { ok: true, version: s.stable.version, files: s.stable.files.length, removed };
}
function finishRollback(root, s, v) {
  if (!v.ok) {
    if (!s.rollback) {
      /* 无回滚记录却复验不符: 不写坏状态, 直接 fail-closed */
      return { ok: false, action: 'fail-closed', reason: 'rollback_verify_failed', mismatches: v.mismatches };
    }
    s.phase = 'ROLLBACK';
    s.rollback.verified = false;
    if (s.pending) s.pending.phase = 'ROLLBACK';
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
/* 回滚完成确认(目录版): 目标目录与稳定清单完整集合一致
   才 COMMITTED; 多一个新版独有文件也算不一致。 */
function completeRollback(root, targetDir) {
  const r = readStateRaw(root);
  if (!r.ok) return { ok: false, action: 'fail-closed', reason: r.error };
  const s = r.state;
  if (!s.stable) return { ok: false, action: 'fail-closed', reason: 'no_stable_manifest' };
  return finishRollback(root, s, verifyManifest(s.stable.files, targetDir));
}
/* 回滚完成确认(entries 版): 热版文件不在程序目录时按
   entries 映射做同样的完整集合复验, 标准不降。 */
function completeRollbackEntries(root, entries) {
  const r = readStateRaw(root);
  if (!r.ok) return { ok: false, action: 'fail-closed', reason: r.error };
  const s = r.state;
  if (!s.stable) return { ok: false, action: 'fail-closed', reason: 'no_stable_manifest' };
  return finishRollback(root, s, M.verifyEntries(s.stable.files, entries));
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
module.exports = { MAX_ATTEMPTS, CRASH_LOOP_MAX, CRASH_LOOP_WINDOW_MS,
  PHASES, REQUIRED_CORE: M.REQUIRED_CORE, REQUIRED_RUNTIME: M.REQUIRED_RUNTIME,
  isVer, sha256: M.sha256, isExcluded, collectEntries: M.collectEntries,
  installRootOf: M.installRootOf, collectInstallEntries: M.collectInstallEntries,
  installScopeInfo: M.installScopeInfo, validName: M.validName,
  readState, readStateRaw, writeState, buildManifest, manifestDigest,
  verifyManifest, verifyEntries: M.verifyEntries, verifyStable,
  prepareStableBackup, markPhase, recordPending, checkBoot, noteCrash,
  readPrevStable, readCrashLoop, clearCrashLoop,
  prevAnchor, rollbackTarget, createCrashLoopMonitor,
  markVerified, markGood, forceRollback, restoreStableFiles,
  completeRollback, completeRollbackEntries, isFailed, findPreviousSetup };
