'use strict';
/* V09 U04 升级崩溃自动回滚(状态机版, 纯逻辑可单测)。
   升级状态: PREPARED -> MIGRATING -> VERIFIED -> COMMITTED;
   任一未 COMMITTED 阶段崩溃/反复未健康启动 -> ROLLBACK。
   GPT U04 五项整改:
   1) 升级前必须有稳定版完整清单+备份并复验, 缺失抛错阻止升级;
   2) 清单带摘要, 目录校验为完整集合(exact): 额外/新版独有文件
      算不一致, 恢复时删除新版独有文件, 防混合版本误报成功;
   3) 禁 PREPARED 直达 COMMITTED; markGood 必须带完整清单且
      只能从 MIGRATING/VERIFIED 提交, lastGood 与清单版本一致;
   4) 状态文件严格 Schema 校验, 非法字段不静默丢弃, 一律
      state_corrupt fail-closed;
   5) main.js 真实调用链接线(见 main.js rbRecordPending 等)。
   状态原子写+fsync+目录fsync。 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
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
function sha256(buf) { return crypto.createHash('sha256').update(buf).digest('hex'); }
function stateFile(root) { return path.join(root, 'version-health.json'); }
function emptyState() {
  return { schema: 2, phase: 'COMMITTED', lastGood: '', stable: null,
    pending: null, failed: [], rollback: null };
}
function validName(n) {
  if (typeof n !== 'string' || !n || n.length > 512) return false;
  if (n.includes('\\') || n.includes('\0') || path.isAbsolute(n)) return false;
  return n.split('/').every(seg => seg && seg !== '.' && seg !== '..');
}
function validManifest(files) {
  if (!Array.isArray(files) || !files.length) return false;
  const seen = new Set();
  for (const f of files) {
    if (!f || typeof f !== 'object' || Array.isArray(f)) return false;
    if (!validName(f.name) || seen.has(f.name)) return false;
    seen.add(f.name);
    if (!/^[0-9a-f]{64}$/.test(String(f.sha256 || ''))) return false;
    if (!Number.isInteger(f.size) || f.size < 0) return false;
  }
  return true;
}
function manifestDigest(files) {
  const canon = files.map(f => [f.name, f.sha256, f.size])
    .sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  return sha256(Buffer.from(JSON.stringify(canon), 'utf8'));
}
function cleanFiles(files) {
  return files.map(f => ({ name: f.name, sha256: f.sha256, size: f.size }));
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
    if (!keysOnly(p, ['from', 'to', 'attempts', 'crashes', 'at', 'phase'])) bad();
    if (!(p.from === '' || isVer(p.from)) || !isVer(p.to)) bad();
    if (!isCount(p.attempts) || !isCount(p.crashes) || !isNum(p.at)) bad();
    if (!['PREPARED', 'MIGRATING', 'VERIFIED', 'ROLLBACK'].includes(p.phase)) bad();
    out.pending = { from: p.from, to: p.to, attempts: p.attempts,
      crashes: p.crashes, at: p.at, phase: p.phase };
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
/* 稳定版文件清单: entries=[{name,path}] -> [{name,sha256,size}] */
function buildManifest(entries) {
  if (!Array.isArray(entries) || !entries.length) throw new Error('invalid_manifest');
  const files = [];
  for (const e of entries) {
    if (!e || !validName(e.name) || typeof e.path !== 'string') {
      throw new Error('invalid_manifest');
    }
    const buf = fs.readFileSync(e.path);
    files.push({ name: e.name, sha256: sha256(buf), size: buf.length });
  }
  if (!validManifest(files)) throw new Error('invalid_manifest');
  return files;
}
function walkFiles(baseDir) {
  const out = [];
  const stack = [''];
  while (stack.length) {
    const rel = stack.pop();
    const dir = rel ? path.join(baseDir, rel) : baseDir;
    for (const name of fs.readdirSync(dir)) {
      const r = rel ? rel + '/' + name : name;
      const st = fs.lstatSync(path.join(baseDir, r));
      if (st.isDirectory() && !st.isSymbolicLink()) stack.push(r);
      else out.push(r);
    }
  }
  return out;
}
/* 完整集合校验: 清单内逐文件哈希 + 目录里不许有清单外文件
   (新版独有文件残留=混合版本, 不算回滚成功)。
   opts.allowExtra 仅供校验混杂目录(如程序目录)时显式放宽。 */
function verifyManifest(files, baseDir, opts) {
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
  if (!(opts && opts.allowExtra)) {
    try {
      const want = new Set(files.map(f => f.name));
      for (const rel of walkFiles(baseDir)) {
        if (!want.has(rel)) mismatches.push('extra:' + rel);
      }
    } catch (e) { mismatches.push('<unreadable-dir>'); }
  }
  return { ok: mismatches.length === 0, mismatches };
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
      const fd = fs.openSync(dst, 'r');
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
function markPhase(root, phase) {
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
  if (!isVer(current)) return { action: 'ok', phase: s.phase, state: s };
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
/* 主脚本真跑=健康确认: 必须带当前版完整清单(opts.entries/files),
   只能从 MIGRATING/VERIFIED 提交(或无 pending 的 COMMITTED 刷新
   稳定锚点); PREPARED 直达 COMMITTED 拒绝, 无清单拒绝,
   lastGood 与新稳定清单版本同步更新, 不出现不一致。 */
function markGood(root, current, opts) {
  if (!isVer(current)) throw new Error('invalid_version');
  const r = readStateRaw(root);
  if (!r.ok) throw new Error(r.error);
  const s = r.state;
  let files = opts && opts.files;
  if (!files && opts && opts.entries) files = buildManifest(opts.entries);
  if (!validManifest(files)) throw new Error('no_manifest');
  if (s.pending) {
    if (s.pending.to !== current) throw new Error('pending_other_version');
    if (!['MIGRATING', 'VERIFIED'].includes(s.phase)) {
      throw new Error('invalid_transition:' + s.phase + '->COMMITTED');
    }
  } else if (s.phase !== 'COMMITTED') {
    throw new Error('invalid_transition:' + s.phase + '->COMMITTED');
  }
  s.stable = { version: current, at: Date.now(), files: cleanFiles(files),
    digest: manifestDigest(files) };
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
  const previous = (s.pending && s.pending.from) || (s.lastGood !== current ? s.lastGood : '');
  return enterRollback(root, s, current, previous, 'crash-loop');
}
/* 从稳定版备份目录恢复到目标版本目录并完整集合复验:
   逐文件原子替换 + 删除新版独有文件(清单外文件)。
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
  fs.mkdirSync(targetDir, { recursive: true });
  for (const f of s.stable.files) {
    const dst = path.join(targetDir, f.name);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    const tmp = dst + '.tmp-' + process.pid;
    fs.copyFileSync(path.join(backupDir, f.name), tmp);
    const fd = fs.openSync(tmp, 'r'); try { fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
    fs.renameSync(tmp, dst);
  }
  const want = new Set(s.stable.files.map(f => f.name));
  const removed = [];
  for (const rel of walkFiles(targetDir)) {
    if (!want.has(rel)) {
      fs.rmSync(path.join(targetDir, rel), { force: true });
      removed.push(rel);
    }
  }
  const post = verifyManifest(s.stable.files, targetDir);
  if (!post.ok) return { ok: false, error: 'restore_verify_failed', mismatches: post.mismatches };
  return { ok: true, version: s.stable.version, files: s.stable.files.length, removed };
}
/* 回滚完成确认: 目标目录与稳定清单完整集合一致才 COMMITTED;
   多一个新版独有文件也算不一致, 保持 ROLLBACK fail-closed。 */
function completeRollback(root, targetDir) {
  const r = readStateRaw(root);
  if (!r.ok) return { ok: false, action: 'fail-closed', reason: r.error };
  const s = r.state;
  if (!s.stable) return { ok: false, action: 'fail-closed', reason: 'no_stable_manifest' };
  const v = verifyManifest(s.stable.files, targetDir);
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
  writeState, buildManifest, manifestDigest, verifyManifest, verifyStable,
  prepareStableBackup, markPhase, recordPending, checkBoot, noteCrash,
  markGood, forceRollback, restoreStableFiles, completeRollback,
  isFailed, findPreviousSetup };
