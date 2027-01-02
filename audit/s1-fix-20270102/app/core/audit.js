'use strict';
// 审计只追加不可改：无 update/delete；seq+prevHash+hash 链，篡改可检。
function createAudit(store) {
  async function append(entry) {
    return store.appendAudit({ ...entry, at: Date.now() });
  }
  async function list() { return store.list('audit'); }
  async function verify() { return store.verifyAudit(); }
  return { append, list, verify };
}
module.exports = { createAudit };
