'use strict';
/* V09 U04 第四轮: exe/dll 被占用时整树回滚一致性。
   运行中的 exe/dll 在 Windows 上不能原地覆盖, 逐文件恢复会
   一半成功一半失败留混合树。本模块改延迟整树交换:
   1) stage: 稳定备份复制到目标同级 staging 目录并完整集合
      复验, 全程不碰目标树; 任一步失败删 staging, 目标原样。
   2) commit(由外部 helper 在主进程退出后执行): journal 先
      落 SWAPPING, 再整目录 rename 目标->failed、staging->
      目标, 复验通过才 DONE 并删 failed; rename 失败(仍被
      占用)目标原样、journal 停 STAGED 可重试; 复验失败
      整目录换回 failed, 不启动混合版。
   3) recover: 交换中途崩溃/断电后, 按 journal+三目录存在性
      判定续完交换或换回, 判定不了 fail-closed 不猜。
   journal 在 userData(root), 原子写+fsync。 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const M = require('./rollback-manifest.js');
const PHASES = ['STAGED', 'SWAPPING', 'DONE', 'FAILED'];
/* 事务身份(GPT U04 第十轮): rollback-verified.json 只核
   version+digest 时, 上一事务的 stale 标记(同版本同摘要)
   会被新事务 helper 直接复用报成功。每事务 stage 时生成
   crypto 随机 transactionId(32 位小写 hex)写入 journal,
   main 写标记必须带同一 ID, helper 要求 ID+version+digest
   全一致; stage 前先清旧标记, 清除失败 fail-closed 不
   stage。STAGED 续跑同一事务复用原 ID(标记已清, 必须由
   本事务稳定版重新写入); 旧 journal 未终结(SWAPPING/
   DONE/FAILED/损坏/不一致)一律拒绝新 stage, 不覆盖旧
   事务证据(第十一轮)。 */
const TRANSACTION_ID_RE = /^[0-9a-f]{32}$/;
const STABLE_VERSION_RE = /^\d+(\.\d+){1,3}$/;
function validTransactionId(v) {
  return typeof v === 'string' && TRANSACTION_ID_RE.test(v);
}
function journalFile(root) { return path.join(root, 'rollback-deferred.json'); }
function verifiedMarkerFile(root) {
  return path.join(root, 'rollback-verified.json');
}
/* 清除旧复验标记; 清不掉抛错, 调用方 fail-closed。删除后
   复查不存在, 防 force 吞错/目录冒充标记蒙混。 */
function clearVerifiedMarker(root) {
  const f = verifiedMarkerFile(root);
  fs.rmSync(f, { force: true });
  if (fs.existsSync(f)) throw new Error('verified_marker_still_exists');
}
function writeAllSync(fd, text) {
  const buf = Buffer.from(text, 'utf8');
  let off = 0;
  while (off < buf.length) {
    const n = fs.writeSync(fd, buf, off, buf.length - off);
    if (!(n > 0)) throw new Error('short_write');
    off += n;
  }
}
function writeJournal(root, j) {
  fs.mkdirSync(root, { recursive: true });
  const f = journalFile(root), tmp = f + '.tmp-' + process.pid;
  const fd = fs.openSync(tmp, 'w');
  try { writeAllSync(fd, JSON.stringify(j)); fs.fsyncSync(fd); }
  finally { fs.closeSync(fd); }
  fs.renameSync(tmp, f);
  try { const d = fs.openSync(root, 'r'); try { fs.fsyncSync(d); } finally { fs.closeSync(d); } } catch (e) {}
  return j;
}
function readJournal(root, expectedTargetDir) {
  let raw;
  try {
    const lst = fs.lstatSync(journalFile(root));
    if (lst.isSymbolicLink() || !lst.isFile()) {
      return { ok: false, error: 'journal_corrupt' };
    }
    raw = fs.readFileSync(journalFile(root), 'utf8');
  } catch (e) {
    if (e && e.code === 'ENOENT') return { ok: true, journal: null };
    return { ok: false, error: 'journal_unreadable' };
  }
  try {
    const j = JSON.parse(raw);
    if (!j || typeof j !== 'object' || Array.isArray(j)) throw new Error('x');
    if (!PHASES.includes(j.phase)) throw new Error('x');
    /* transactionId/stableVersion 严格格式: 缺失/空/篡改
       一律 corrupt fail-closed, 旧版无 ID journal 不放行。 */
    if (!validTransactionId(j.transactionId)) throw new Error('x');
    if (typeof j.stableVersion !== 'string' ||
        !STABLE_VERSION_RE.test(j.stableVersion)) throw new Error('x');
    for (const k of ['targetDir', 'stagingDir', 'failedDir', 'backupDir']) {
      if (typeof j[k] !== 'string' || !path.isAbsolute(j[k])) throw new Error('x');
    }
    if (!M.validManifest(j.files)) throw new Error('x');
    if (j.digest !== M.manifestDigest(j.files)) throw new Error('x');
    if (!validJournalPaths(root, j, expectedTargetDir)) throw new Error('x');
    return { ok: true, journal: j };
  } catch (e) { return { ok: false, error: 'journal_corrupt' }; }
}
/* journal 信任边界(GPT U04 第六轮): journal 在 userData, 若被
   篡改指向任意目录, helper 会 rename/删除任意树。读 journal
   时逐项约束, 不满足一律 journal_corrupt fail-closed:
   - staging/failed 必须是 target 同级且命名精确
     <target>.rb-staging-<digest前8> / .rb-failed-<digest前8>;
   - backupDir 必须是 <root>/stable-backup/<版本> 一层;
   - target 不能是盘根/系统目录, 不能与 root 互为祖先
     (交换目标树不能吞掉 userData/journal 本身);
   - 已存在的三目录不能是符号链接。 */
function isInside(child, parent) {
  const rel = path.relative(path.resolve(parent), path.resolve(child));
  return !!rel && !rel.startsWith('..' + path.sep) && rel !== '..' &&
    !path.isAbsolute(rel);
}
function samePath(a, b) {
  return path.resolve(a).toLowerCase() === path.resolve(b).toLowerCase();
}
/* 目标身份锚(GPT U04 第八轮): journal 不能自己决定可被
   rename/删除的目录。调用方(main/helper)必须传入由自身
   __dirname/exe 路径推导的真实安装根 expectedTargetDir,
   journal.targetDir 与之不一致一律 corrupt; 且已存在的
   目标树必须带安装树标记(exe+resources/app/main.js),
   伪造指向普通目录/系统目录/其他应用目录全部拒绝。 */
function hasInstallMarkers(target) {
  try {
    return fs.lstatSync(path.join(target, 'Dianshichengjin.exe')).isFile() &&
      fs.lstatSync(path.join(target, 'resources', 'app', 'main.js')).isFile();
  } catch (e) { return false; }
}
function validJournalPaths(root, j, expectedTargetDir) {
  const target = path.resolve(j.targetDir);
  if (!expectedTargetDir || !samePath(target, expectedTargetDir)) return false;
  if (fs.existsSync(target) && !hasInstallMarkers(target)) return false;
  if (target === path.parse(target).root) return false;
  const segs = target.split(path.sep).filter(Boolean)
    .map(x => x.toLowerCase());
  if (segs.length < 2) return false;
  if (['windows', 'system32', 'syswow64'].includes(segs[0]) ||
      segs.includes('system32') || segs.includes('syswow64')) return false;
  if (!samePath(j.stagingDir, sibling(target, 'staging', j.digest))) return false;
  if (!samePath(j.failedDir, sibling(target, 'failed', j.digest))) return false;
  const backupBase = path.join(path.resolve(root), 'stable-backup');
  if (!isInside(j.backupDir, backupBase) ||
      path.dirname(path.resolve(j.backupDir)) !== backupBase) return false;
  const r = path.resolve(root);
  if (isInside(r, target) || isInside(target, r) || samePath(r, target)) return false;
  for (const d of [j.targetDir, j.stagingDir, j.failedDir, j.backupDir]) {
    try { if (fs.lstatSync(d).isSymbolicLink()) return false; }
    catch (e) { if (!e || e.code !== 'ENOENT') return false; }
  }
  return true;
}
/* 清 journal 必须确认真的没了(GPT U04 第十一轮): 删除失败
   抛错, 调用方不得假报事务已终结。 */
function clearJournal(root) {
  fs.rmSync(journalFile(root), { force: true });
  if (fs.existsSync(journalFile(root))) {
    throw new Error('journal_clear_failed');
  }
}
/* 复验标记可靠写入(GPT U04 第十一轮): 原子写+fsync 后
   回读逐字段核对, 任一步失败抛错。旧实现 main 空 catch
   吞掉写失败仍 clearJournal, helper 等不到标记且恢复
   证据(journal)被删, 事务无从重试。 */
function writeVerifiedMarker(root, marker) {
  if (!marker || typeof marker !== 'object' ||
      !(marker.transactionId === '' ||
        validTransactionId(marker.transactionId)) ||
      typeof marker.version !== 'string' ||
      !STABLE_VERSION_RE.test(marker.version) ||
      typeof marker.digest !== 'string' ||
      !(marker.digest === '' || /^[0-9a-f]{64}$/.test(marker.digest))) {
    throw new Error('verified_marker_invalid');
  }
  const body = { transactionId: marker.transactionId,
    version: marker.version, digest: marker.digest,
    at: typeof marker.at === 'number' ? marker.at : Date.now() };
  const f = verifiedMarkerFile(root), tmp = f + '.tmp-' + process.pid;
  try {
    const fd = fs.openSync(tmp, 'w');
    try { writeAllSync(fd, JSON.stringify(body)); fs.fsyncSync(fd); }
    finally { fs.closeSync(fd); }
    fs.renameSync(tmp, f);
    try {
      const d = fs.openSync(root, 'r');
      try { fs.fsyncSync(d); } finally { fs.closeSync(d); }
    } catch (e) {}
  } catch (e) {
    try { fs.rmSync(tmp, { force: true }); } catch (_) {}
    throw new Error('verified_marker_write_failed:' +
      String((e && e.message) || e));
  }
  let back;
  try { back = JSON.parse(fs.readFileSync(f, 'utf8')); }
  catch (e) { throw new Error('verified_marker_readback_failed'); }
  if (!back || typeof back !== 'object' || Array.isArray(back) ||
      Object.keys(back).sort().join(',') !==
        'at,digest,transactionId,version' ||
      back.transactionId !== body.transactionId ||
      back.version !== body.version || back.digest !== body.digest ||
      back.at !== body.at) {
    throw new Error('verified_marker_readback_mismatch');
  }
  return body;
}
/* 事务终结唯一入口: 标记与 journal 三项全一致才写标记,
   标记写入+回读核验成功后才清 journal; 任一步失败抛错
   且 journal 原样保留, 下次启动 DONE 终结流程可重试。
   无 journal(Setup 覆盖路径)标记 transactionId 必须为空,
   不许冒充延迟交换事务。
   阶段门禁(GPT U04 第十二轮 P0): 有 journal 时只许
   phase=DONE(整树交换已完成并复验)终结。STAGED 交换
   尚未执行、SWAPPING 交换未判定、FAILED 已判定失败,
   三者即使三项身份字段全匹配也不许写 verified 标记或
   清 journal, 否则未回滚/已失败事务会被误报成功且
   恢复证据被删。拒绝时不写标记、journal 字节原样。 */
function finalizeVerifiedRollback(root, expectedTargetDir, marker) {
  const r = readJournal(root, expectedTargetDir);
  if (!r.ok) throw new Error('journal_unresolved:' + r.error);
  const j = r.journal;
  if (j) {
    if (j.phase !== 'DONE') {
      throw new Error('journal_phase_not_done:' + j.phase);
    }
    if (!marker || marker.transactionId !== j.transactionId ||
        marker.version !== j.stableVersion ||
        marker.digest !== j.digest) {
      throw new Error('verified_marker_journal_mismatch');
    }
  } else if (!marker || marker.transactionId !== '') {
    throw new Error('verified_marker_journal_mismatch');
  }
  const written = writeVerifiedMarker(root, marker);
  if (j) clearJournal(root);
  return { ok: true, marker: written, journalCleared: !!j };
}
function sibling(targetDir, tag, digest) {
  return targetDir + '.rb-' + tag + '-' + String(digest || '').slice(0, 8);
}
/* stage: 备份->staging 同级目录+复验+journal STAGED。
   失败不碰目标树。files=稳定清单。 */
function stageDeferredRollback(root, backupDir, targetDir, files, stableVersion) {
  if (!M.validManifest(files)) return { ok: false, error: 'invalid_manifest' };
  if (typeof stableVersion !== 'string' ||
      !STABLE_VERSION_RE.test(stableVersion)) {
    return { ok: false, error: 'invalid_stable_version' };
  }
  const target = path.resolve(targetDir), backup = path.resolve(backupDir);
  const digest0 = M.manifestDigest(files);
  const probe = { targetDir: target, backupDir: backup, digest: digest0,
    stagingDir: sibling(target, 'staging', digest0),
    failedDir: sibling(target, 'failed', digest0) };
  if (target === backup || !hasInstallMarkers(target) ||
      !validJournalPaths(root, probe, target)) {
    return { ok: false, error: 'unsafe_target' };
  }
  /* 旧事务未终结拒绝新 stage(GPT U04 第十一轮 P0): 旧
     journal 为 SWAPPING/DONE/FAILED/损坏/目标不匹配/
     STAGED 但与本次不一致时, 旧实现生成新 ID 直接覆盖
     journal, 旧事务恢复证据丢失且 staging/failed 树成
     孤儿。一律拒绝新 stage 且不碰旧 journal/标记/staging,
     旧事务必须先经明确恢复/终结流程(SWAPPING 走
     recover 续完、DONE 走稳定版复验标记终结、FAILED/
     损坏 fail-closed 联系售后), 不许新事务顶掉。
     唯一例外: 合法 STAGED 且目标/备份/摘要/版本与本次
     全一致 = 同一事务续跑, 复用原 transactionId。 */
  let transactionId = crypto.randomBytes(16).toString('hex');
  const existing = readJournal(root, target);
  if (!existing.ok) {
    return { ok: false, error: 'existing_journal_unresolved',
      detail: existing.error };
  }
  if (existing.journal) {
    const j = existing.journal;
    const resume = j.phase === 'STAGED' && j.digest === digest0 &&
      j.stableVersion === stableVersion &&
      samePath(j.backupDir, backup) && samePath(j.targetDir, target);
    if (!resume) {
      return { ok: false, error: 'existing_journal_unresolved',
        phase: j.phase, transactionId: j.transactionId };
    }
    transactionId = j.transactionId;
  }
  /* stage 前清除旧复验标记(GPT U04 第十轮): 清除失败
     fail-closed, 不 stage、不写 journal、不碰目标树。 */
  try { clearVerifiedMarker(root); }
  catch (e) {
    return { ok: false, error: 'stale_verified_marker_clear_failed' };
  }
  const pre = M.verifyManifest(files, backup);
  if (!pre.ok) return { ok: false, error: 'backup_verify_failed', mismatches: pre.mismatches };
  const digest = M.manifestDigest(files);
  const staging = sibling(target, 'staging', digest);
  const failed = sibling(target, 'failed', digest);
  try {
    fs.rmSync(staging, { recursive: true, force: true });
    for (const f of files) {
      const dst = path.join(staging, f.name);
      fs.mkdirSync(path.dirname(dst), { recursive: true });
      fs.copyFileSync(path.join(backup, f.name), dst);
      const fd = fs.openSync(dst, 'r+'); /* fix29: win32 fsync 须可写 fd */
      try { fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
    }
    const post = M.verifyManifest(files, staging);
    if (!post.ok) throw new Error('staging_verify_failed:' + post.mismatches.join(','));
  } catch (e) {
    try { fs.rmSync(staging, { recursive: true, force: true }); } catch (_) {}
    return { ok: false, error: String(e.message || e) };
  }
  const journal = { phase: 'STAGED', transactionId,
    targetDir: target, stagingDir: staging,
    failedDir: failed, backupDir: backup, files: M.cleanFiles(files),
    digest, stableVersion, at: Date.now() };
  writeJournal(root, journal);
  return { ok: true, journal };
}
/* commit: 整目录交换。opts.renameSync 可注入(探针模拟占用)。
   任一 rename 失败: 已移走的目标先移回, journal 停 STAGED,
   目标树保持交换前原样, 不留混合树。 */
function commitDeferredRollback(root, opts) {
  const rename = (opts && opts.renameSync) || fs.renameSync;
  if (!opts || !opts.expectedTargetDir) {
    return { ok: false, error: 'expected_target_required' };
  }
  const r = readJournal(root, opts.expectedTargetDir);
  if (!r.ok) return { ok: false, error: r.error };
  const j = r.journal;
  if (!j) return { ok: false, error: 'no_journal' };
  if (j.phase === 'DONE') return { ok: true, already: true, journal: j };
  if (j.phase !== 'STAGED' && j.phase !== 'SWAPPING') {
    return { ok: false, error: 'journal_phase:' + j.phase };
  }
  const hasT = fs.existsSync(j.targetDir);
  const hasS = fs.existsSync(j.stagingDir);
  const hasF = fs.existsSync(j.failedDir);
  if (!hasS && hasT && hasF) return finishSwap(root, j, rename);
  if (!hasT && hasS && hasF) {
    /* 交换中途崩溃: 目标已移走, staging 未就位 -> 续完 */
    try { rename(j.stagingDir, j.targetDir); }
    catch (e) { return { ok: false, error: 'swap_resume_failed', journal: j }; }
    return finishSwap(root, j, rename);
  }
  if (!hasT || !hasS) return { ok: false, error: 'swap_state_unknown', journal: j };
  j.phase = 'SWAPPING'; writeJournal(root, j);
  try { fs.rmSync(j.failedDir, { recursive: true, force: true }); } catch (e) {}
  try { rename(j.targetDir, j.failedDir); }
  catch (e) {
    j.phase = 'STAGED'; writeJournal(root, j);
    return { ok: false, error: 'target_busy', journal: j };
  }
  try { rename(j.stagingDir, j.targetDir); }
  catch (e) {
    try { rename(j.failedDir, j.targetDir); } catch (_) {}
    j.phase = 'STAGED'; writeJournal(root, j);
    return { ok: false, error: 'staging_busy', journal: j };
  }
  return finishSwap(root, j, rename);
}
function finishSwap(root, j, rename) {
  const v = M.verifyManifest(j.files, j.targetDir);
  if (!v.ok) {
    /* 新树复验不过: 整目录换回旧树, 不启动混合版 */
    const bad = j.targetDir + '.rb-bad-' + j.digest.slice(0, 8);
    try {
      fs.rmSync(bad, { recursive: true, force: true });
      rename(j.targetDir, bad);
      rename(j.failedDir, j.targetDir);
      fs.rmSync(bad, { recursive: true, force: true });
    } catch (e) { /* 换回失败 journal 留 SWAPPING, 下次 recover */ }
    j.phase = 'FAILED'; writeJournal(root, j);
    return { ok: false, error: 'swap_verify_failed', mismatches: v.mismatches, journal: j };
  }
  j.phase = 'DONE'; writeJournal(root, j);
  try { fs.rmSync(j.failedDir, { recursive: true, force: true }); } catch (e) {}
  return { ok: true, journal: j };
}
/* 启动时恢复: 无 journal=无事; STAGED=未交换(目标原样, 待
   helper 或本次重试); SWAPPING=续完/换回; DONE=已交换待
   completeRollback 复验; FAILED/损坏=fail-closed。 */
function recoverDeferredRollback(root, opts) {
  if (!fs.existsSync(journalFile(root))) return { ok: true, action: 'none' };
  if (!opts || !opts.expectedTargetDir) {
    return { ok: false, action: 'fail-closed', error: 'expected_target_required' };
  }
  const r = readJournal(root, opts.expectedTargetDir);
  if (!r.ok) return { ok: false, action: 'fail-closed', error: r.error };
  const j = r.journal;
  if (!j) return { ok: true, action: 'none' };
  if (j.phase === 'DONE') return { ok: true, action: 'done', journal: j };
  if (j.phase === 'FAILED') return { ok: false, action: 'fail-closed', error: 'deferred_failed', journal: j };
  if (j.phase === 'STAGED') return { ok: true, action: 'staged', journal: j };
  const c = commitDeferredRollback(root, opts);
  return c.ok ? { ok: true, action: 'done', journal: c.journal }
    : { ok: false, action: 'fail-closed', error: c.error, journal: j };
}
module.exports = { stageDeferredRollback, commitDeferredRollback, validJournalPaths,
  hasInstallMarkers, validTransactionId, verifiedMarkerFile,
  clearVerifiedMarker, writeVerifiedMarker, finalizeVerifiedRollback,
  recoverDeferredRollback, readJournal, clearJournal, journalFile };
