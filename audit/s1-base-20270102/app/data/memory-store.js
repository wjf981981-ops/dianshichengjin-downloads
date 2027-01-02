'use strict';
// data 实现 core/ports 存储接口；只依赖端口 DTO/错误类型，不调用 core 业务。
// 隔离内存实现（S1 演练）；PC SQLite/安卓 IndexedDB 实现同接口后续阶段接入。
function createMemoryStore() {
  const tables = new Map();
  const auditLog = [];
  function table(name) {
    if (!tables.has(name)) tables.set(name, new Map());
    return tables.get(name);
  }
  return {
    async get(t, id) { const v = table(t).get(id); return v ? structuredClone(v) : null; },
    async put(t, id, value) { table(t).set(id, structuredClone(value)); return value; },
    async delete(t, id) { return table(t).delete(id); },
    async list(t) {
      if (t === 'audit') return structuredClone(auditLog);
      return [...table(t).values()].map((v) => structuredClone(v));
    },
    async appendAudit(entry) { auditLog.push(structuredClone(entry)); return entry; },
    async backup() {
      // 备份不带会员数据
      const out = {};
      for (const [name, map] of tables) {
        if (name === 'members') continue;
        out[name] = [...map.entries()];
      }
      return { schemaVersion: 1, tables: out, audit: structuredClone(auditLog) };
    },
    async restore(snapshot) {
      tables.clear(); auditLog.length = 0;
      for (const [name, entries] of Object.entries(snapshot.tables)) {
        tables.set(name, new Map(entries));
      }
      auditLog.push(...structuredClone(snapshot.audit || []));
      return true;
    },
  };
}
module.exports = { createMemoryStore };
