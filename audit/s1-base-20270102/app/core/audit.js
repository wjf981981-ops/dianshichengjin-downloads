'use strict';
// 审计只追加：无 update/delete 接口。
function createAudit(store) {
  async function append(entry) {
    const rec = { ...entry, at: Date.now() };
    await store.appendAudit(rec);
    return rec;
  }
  async function list() { return store.list('audit'); }
  return { append, list };
}
module.exports = { createAudit };
