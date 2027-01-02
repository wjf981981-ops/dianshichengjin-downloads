'use strict';
// data 实现存储端口。所有公开操作（读/写/事务/备份/恢复）进同一串行
// 队列：事务执行期间外部读写排队，不看中间态、不被回滚快照覆盖；
// 事务回调须用 tx 句柄（原始操作，不再入队，避免死锁），嵌套事务为
// savepoint。审计表不可 put/delete、append 带哈希链。
// 两种快照严格区分：backup() 对外备份不带会员；_internalSnapshot()
// 仅供同层持久化（含会员），不得作为对外备份导出。
const crypto = require('crypto');
const { AppError, codes } = require('../core/errors');
function sha256(s) { return crypto.createHash('sha256').update(s).digest('hex'); }
function auditHash(prevHash, entry) {
  const { hash, ...rest } = entry;
  return sha256(prevHash + JSON.stringify(rest));
}
function verifyChain(log) {
  let prev = 'GENESIS';
  for (let i = 0; i < log.length; i++) {
    const e = log[i];
    if (e.seq !== i + 1 || e.prevHash !== prev ||
        e.hash !== auditHash(prev, e)) return { ok: false, atSeq: e.seq };
    prev = e.hash;
  }
  return { ok: true, count: log.length, head: prev };
}
function makeSnapshot(tables, auditLog, kind, includeMembers) {
  const out = {};
  for (const [name, map] of tables) {
    if (name === 'audit') continue;
    if (name === 'members' && !includeMembers) continue;
    out[name] = [...map.entries()];
  }
  const body = { schemaVersion: 1, kind, tables: out,
    audit: structuredClone(auditLog) };
  const manifest = { schemaVersion: 1, kind, includesMembers: includeMembers,
    createdAt: new Date().toISOString(), tables: Object.keys(out).sort(),
    auditCount: auditLog.length, sha256: sha256(JSON.stringify(body)) };
  return { ...body, manifest };
}
function snapshotBody(snapshot) {
  // 兼容 fix2 以前的无 kind 旧格式（其 SHA 按无 kind 的 body 计算）
  if (!snapshot.kind) {
    return { schemaVersion: snapshot.schemaVersion,
      tables: snapshot.tables, audit: snapshot.audit };
  }
  return { schemaVersion: snapshot.schemaVersion, kind: snapshot.kind,
    tables: snapshot.tables, audit: snapshot.audit };
}
function checkSnapshot(snapshot) {
  if (!snapshot || !snapshot.manifest) {
    throw new AppError(codes.VALIDATION, 'backup manifest missing');
  }
  if (sha256(JSON.stringify(snapshotBody(snapshot))) !==
      snapshot.manifest.sha256) {
    throw new AppError(codes.VALIDATION, 'backup checksum mismatch');
  }
  if (!verifyChain(snapshot.audit || []).ok) {
    throw new AppError(codes.VALIDATION, 'backup audit chain broken');
  }
}
function checkExternalBackup(snapshot) {
  checkSnapshot(snapshot);
  if (snapshot.kind && snapshot.kind !== 'external-backup') {
    throw new AppError(codes.VALIDATION,
      'not an external backup: ' + snapshot.kind);
  }
  if ('members' in (snapshot.tables || {})) {
    throw new AppError(codes.VALIDATION, 'backup must not contain members');
  }
}
function checkInternalSnapshot(snapshot) {
  checkSnapshot(snapshot);
  // 旧 store.json 无 kind（旧版误用对外备份格式），允许迁移读入；
  // 新写入一律 kind=internal-persist 且含会员表（可为空表/无表）。
  if (snapshot.kind && snapshot.kind !== 'internal-persist') {
    throw new AppError(codes.VALIDATION,
      'not an internal snapshot: ' + snapshot.kind);
  }
}
function tableOf(state, name) {
  if (!state.tables.has(name)) state.tables.set(name, new Map());
  return state.tables.get(name);
}
function guardAudit(t) {
  if (t === 'audit') throw new AppError(codes.VALIDATION, 'audit is append-only');
}
function fullSnapshot(state) {
  return structuredClone({
    tables: [...state.tables].map(([k, m]) => [k, [...m]]),
    audit: state.auditLog });
}
function fullRestore(state, snap) {
  state.tables.clear(); state.auditLog.length = 0;
  for (const [k, entries] of structuredClone(snap.tables)) {
    state.tables.set(k, new Map(entries));
  }
  state.auditLog.push(...structuredClone(snap.audit)
    .map((x) => Object.freeze(x)));
}
function loadTables(state, snapshot, preserveMembers) {
  const members = preserveMembers && state.tables.has('members')
    ? [...state.tables.get('members')] : null;
  state.tables.clear(); state.auditLog.length = 0;
  for (const [name, entries] of Object.entries(snapshot.tables || {})) {
    state.tables.set(name, new Map(structuredClone(entries)));
  }
  if (members) state.tables.set('members', new Map(members));
  state.auditLog.push(...structuredClone(snapshot.audit || [])
    .map((x) => Object.freeze(x)));
}
// 原始操作：只许在串行队列内或事务 tx 句柄上调用
function makeRaw(state) {
  const raw = {
    get(t, id) {
      const v = tableOf(state, t).get(id);
      return v ? structuredClone(v) : null;
    },
    put(t, id, value) {
      guardAudit(t);
      tableOf(state, t).set(id, structuredClone(value));
      return value;
    },
    delete(t, id) { guardAudit(t); return tableOf(state, t).delete(id); },
    list(t) {
      if (t === 'audit') return structuredClone(state.auditLog);
      return [...tableOf(state, t).values()]
        .map((v) => structuredClone(v));
    },
    appendAudit(entry) {
      const log = state.auditLog;
      const prevHash = log.length ? log[log.length - 1].hash : 'GENESIS';
      const rec = { ...structuredClone(entry), seq: log.length + 1, prevHash };
      rec.hash = auditHash(prevHash, rec);
      log.push(Object.freeze(rec));
      return structuredClone(rec);
    },
    verifyAudit() { return verifyChain(state.auditLog); },
    backup() {
      return makeSnapshot(state.tables, state.auditLog,
        'external-backup', false);
    },
    restore(snapshot) {
      checkExternalBackup(snapshot);
      // 对外备份不带会员，故恢复它不删除现有会员
      loadTables(state, snapshot, true);
      return true;
    },
    async transaction(fn) { // 嵌套事务 = savepoint
      const snap = fullSnapshot(state);
      try { return await fn(raw); }
      catch (e) { fullRestore(state, snap); throw e; }
    },
  };
  return raw;
}
function createMemoryStore() {
  const state = { tables: new Map(), auditLog: [] };
  const raw = makeRaw(state);
  let queue = Promise.resolve();
  function enqueue(fn) {
    const result = queue.then(fn, fn);
    queue = result.catch(() => {});
    return result;
  }
  return {
    get: (t, id) => enqueue(() => raw.get(t, id)),
    put: (t, id, v) => enqueue(() => raw.put(t, id, v)),
    delete: (t, id) => enqueue(() => raw.delete(t, id)),
    list: (t) => enqueue(() => raw.list(t)),
    appendAudit: (e) => enqueue(() => raw.appendAudit(e)),
    verifyAudit: () => enqueue(() => raw.verifyAudit()),
    backup: () => enqueue(() => raw.backup()),
    restore: (s) => enqueue(() => raw.restore(s)),
    transaction(fn) {
      return enqueue(async () => {
        const snap = fullSnapshot(state);
        try { return await fn(raw); }
        catch (e) { fullRestore(state, snap); throw e; }
      });
    },
    // 以下仅供同层 file-store 在其串行临界区内调用，不得对外导出
    _fullSnapshot: () => fullSnapshot(state),
    _fullRestore: (snap) => fullRestore(state, snap),
    _internalSnapshot() {
      return makeSnapshot(state.tables, state.auditLog,
        'internal-persist', true);
    },
    _internalRestore(snapshot) {
      checkInternalSnapshot(snapshot);
      loadTables(state, snapshot, false);
      return true;
    },
  };
}
module.exports = { createMemoryStore, verifyChain, sha256 };
