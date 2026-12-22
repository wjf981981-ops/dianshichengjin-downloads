'use strict';
/* audit-fail-fix: multi-machine 聚合入口 (原 885 行职责混合已再分四文件)。
   注册顺序 = 原文件行序: 同步核心 -> 同步应用 -> 跨店会员 -> 跨店库存;
   常量(MM_ALLOW 等)在 mm-sync-core 注册时写入 ctx, 与原版同一时点。
   db.js 入口不变, 仍 require 本文件。 */
function __fsc1260(L){
require('./mm-sync-core.js')(L.ctx);
require('./mm-sync-apply.js')(L.ctx);
require('./mm-cross-member.js')(L.ctx);
require('./mm-cross-inventory.js')(L.ctx);
}
module.exports = function register(ctx){var L={__this:this,__args:arguments};L.ctx=ctx;var __hs=[__fsc1260];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}};
