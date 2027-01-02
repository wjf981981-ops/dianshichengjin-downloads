'use strict';
// data 实现存储端口。审计表不可 put/delete、append 带哈希链；
// transaction 串行+快照回滚；backup 带 manifest+SHA256、不带会员。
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

function makeBackup(tables, auditLog) {
  const out = {};
  for (const [name, map] of tables) {
    if (name === 'members' || name === 'audit') continue;
    out[name] = [...map.entries()];
  }
  const body = { schemaVersion: 1, tables: out,
    audit: structuredClone(auditLog) };
  const manifest = { schemaVersion: 1, createdAt: new Date().toISOString(),
    tables: Object.keys(out).sort(), auditCount: auditLog.length,
    sha256: sha256(JSON.stringify(body)) };
  return { ...body, manifest };
}
function checkBackup(snapshot) {
  if (!snapshot || !snapshot.manifest) {
    throw new AppError(codes.VALIDATION, 'backup manifest missing');
  }
  const body = { schemaVersion: snapshot.schemaVersion,
    tables: snapshot.tables, audit: snapshot.audit };
  if (sha256(JSON.stringify(body)) !== snapshot.manifest.sha256) {
    throw new AppError(codes.VALIDATION, 'backup checksum mismatch');
  }
  if (!verifyChain(snapshot.audit || []).ok) {
    throw new AppError(codes.VALIDATION, 'backup audit chain broken');
  }
  if ('members' in (snapshot.tables || {})) {
    throw new AppError(codes.VALIDATION, 'backup must not contain members');
  }
}
function createMemoryStore() {
  const tables = new Map();
  const auditLog = [];
  let txQueue = Promise.resolve();
  function table(name) {
    if (!tables.has(name)) tables.set(name, new Map());
    return tables.get(name);
  }
  function guardAudit(t) {
    if (t === 'audit') throw new AppError(codes.VALIDATION, 'audit is append-only');
  }
  const api = {
    async get(t, id) {
      const v = table(t).get(id);
      return v ? structuredClone(v) : null;
    },
    async put(t, id, value) {
      guardAudit(t);
      table(t).set(id, structuredClone(value));
      return value;
    },
    async delete(t, id) { guardAudit(t); return table(t).delete(id); },
    async list(t) {
      if (t === 'audit') return structuredClone(auditLog);
      return [...table(t).values()].map((v) => structuredClone(v));
    },
    async appendAudit(entry) {
      const prevHash = auditLog.length
        ? auditLog[auditLog.length - 1].hash : 'GENESIS';
      const rec = { ...structuredClone(entry),
        seq: auditLog.length + 1, prevHash };
      rec.hash = auditHash(prevHash, rec);
      auditLog.push(Object.freeze(rec));
      return structuredClone(rec);
    },
    async verifyAudit() { return verifyChain(auditLog); },
    async transaction(fn) {
      const run = async () => {
        const snapTables = structuredClone([...tables].map(([k, m]) => [k, [...m]]));
        const snapAudit = structuredClone(auditLog);
        try { return await fn(api); }
        catch (e) {
          tables.clear();
          for (const [k, entries] of snapTables) tables.set(k, new Map(entries));
          auditLog.length = 0;
          auditLog.push(...snapAudit.map((x) => Object.freeze(x)));
          throw e;
        }
      };
      const result = txQueue.then(run, run);
      txQueue = result.catch(() => {});
      return result;
    },
    async backup() { return makeBackup(tables, auditLog); },
    // 全量快照仅供同层持久失败回滚（含 members，backup 对外仍不带会员）
    _fullSnapshot() {
      return structuredClone({
        tables: [...tables].map(([k, m]) => [k, [...m]]), audit: auditLog });
    },
    _fullRestore(snap) {
      tables.clear(); auditLog.length = 0;
      for (const [k, entries] of structuredClone(snap.tables)) {
        tables.set(k, new Map(entries));
      }
      auditLog.push(...structuredClone(snap.audit)
        .map((x) => Object.freeze(x)));
    },
    async restore(snapshot) {
      checkBackup(snapshot);
      tables.clear(); auditLog.length = 0;
      for (const [name, entries] of Object.entries(snapshot.tables)) {
        tables.set(name, new Map(structuredClone(entries)));
      }
      auditLog.push(...structuredClone(snapshot.audit || [])
        .map((x) => Object.freeze(x)));
      return true;
    },
  };
  return api;
}
module.exports = { createMemoryStore, verifyChain, sha256 };
