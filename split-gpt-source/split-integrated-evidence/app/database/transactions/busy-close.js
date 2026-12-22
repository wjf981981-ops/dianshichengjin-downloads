'use strict';
/* split-deep: 原 db.js 第3958-3968行 busyRetry 逐字 + 3997行 close (db 改 ctx.db) */
module.exports = function register(ctx) {
  function busyRetry(fn) {
    /* T012: 总等待上限约3.5秒(busy_timeout 1秒/次), 超时快速返回 locked,
       渲染层退回浏览器存储并弹横幅, 不再 5秒x15次 卡死约85秒 */
    let r; const deadline = Date.now() + 3500;
    for (let i = 0; ; i++) {
      r = fn();
      if (!r || r.ok !== false || !/locked|SQLITE_BUSY/i.test(String(r.error || ''))) return r;
      if (Date.now() >= deadline) return r;
      try { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 40 + i * 30 + Math.floor(Math.random() * 50)); } catch (e) {}
    }
  }
  function close() { try { if (ctx.db) ctx.db.close(); } catch (e) {} ctx.db = null; }
  Object.assign(ctx, { busyRetry, close });
};
