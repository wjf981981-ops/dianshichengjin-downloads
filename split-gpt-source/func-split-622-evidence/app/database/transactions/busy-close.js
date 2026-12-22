'use strict';
/* split-deep: 原 db.js 第3958-3968行 busyRetry 逐字 + 3997行 close (db 改 ctx.db) */
function __fsc1427(L){
L.busyRetry=function busyRetry(fn) {
    /* T012: 总等待上限约3.5秒(busy_timeout 1秒/次), 超时快速返回 locked,
       渲染层退回浏览器存储并弹横幅, 不再 5秒x15次 卡死约85秒 */
    let r; const deadline = Date.now() + 3500;
    for (L.i=(0); ; L.i++) {
      r = fn();
      if (!r || r.ok !== false || !/locked|SQLITE_BUSY/i.test(String(r.error || ''))) return r;
      if (Date.now() >= deadline) return r;
      try { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 40 + L.i * 30 + Math.floor(Math.random() * 50)); } catch (e) {}
    }
  };
L.close=function close() { try { if (L.ctx.db) L.ctx.db.close(); } catch (e) {} L.ctx.db = null; };
}
function __fsc1428(L){
Object.assign(L.ctx, { busyRetry:L.busyRetry, close:L.close });
}
module.exports = function register(ctx){var L={__this:this,__args:arguments};L.ctx=ctx;var __hs=[__fsc1427,__fsc1428];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}};
