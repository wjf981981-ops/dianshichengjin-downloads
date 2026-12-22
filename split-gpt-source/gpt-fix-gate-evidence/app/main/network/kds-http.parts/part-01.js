'use strict';
/* split-deep: 原 main.js 第3733-4285行逐字切分 (KDS/服务员 HTTP 处理)
   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */
async function __fsc101142(__fsL101140){
if (!__fsL101140.db2 || !__fsL101140.db2.waiterPayMarkPaid)
          return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 503, { ok: false, error: 'db_unavailable' }))};
__fsL101140.mr=(__fsL101140.db2.waiterPayMarkPaid(String(__fsL101140.body.out_trade_no || ''),
          String(__fsL101140.body.trade_no || ''), __fsL101140.__up.payAmountFen(__fsL101140.body)));
if (!__fsL101140.mr || !__fsL101140.mr.ok) { // 孤儿回调/金额不一致: 不确认收款, 回非200让通道重试, 异常已落事件
          __fsL101140.__up.kdsLog('支付回调未确认: ' + String((__fsL101140.mr && __fsL101140.mr.error) || 'unknown') + ' ' + String(__fsL101140.body.out_trade_no || ''));
          return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, __fsL101140.mr && __fsL101140.mr.error === 'order_not_found' ? 404 : 409,
            { ok: false, error: (__fsL101140.mr && __fsL101140.mr.error) || 'mark_paid_failed' }))};
        }
}
async function __fsc101144(__fsL101140){
__fsL101140.cfg=(__fsL101140.__up.payCfg());
if (!__fsL101140.cfg || __fsL101140.cfg.mock) return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 503, { ok: false, error: 'pay_not_configured' }))};
__fsL101140.body=(await __fsL101140.__up.kdsReadBody(__fsL101140.req));
__fsL101140.sign=(String(__fsL101140.req.headers['x-sign'] || ''));
__fsL101140.expect=(__fsL101140.__up.ctx.kdsCrypto.createHmac('sha256', String(__fsL101140.cfg.api_key)).update(JSON.stringify(__fsL101140.body)).digest('hex'));
if (!__fsL101140.sign || __fsL101140.sign.length !== __fsL101140.expect.length ||
          !__fsL101140.__up.ctx.kdsCrypto.timingSafeEqual(Buffer.from(__fsL101140.sign), Buffer.from(__fsL101140.expect)))
        return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 401, { ok: false, error: 'bad_sign' }))};
__fsL101140.db2=(__fsL101140.__up.kdsDb());
if(__fsL101140.body.status === 'paid'){var __fso101143=await __fsc101142(__fsL101140);if(__fso101143&&(__fso101143.__r||__fso101143.__b||__fso101143.__c))return __fso101143;}
return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 200, { ok: true }))};
}
async function __fsc101146(__fsL101140){
__fsL101140.payload = { people: Math.max(1, Math.min(999, parseInt(__fsL101140.body.people, 10) || 1)) };
}
async function __fsc101148(__fsL101140){
__fsL101140.reason=(String(__fsL101140.body.reason || '').slice(0, 60));
if (!__fsL101140.body.item_key) return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 400, { ok: false, error: 'missing item_key' }))};
if (!__fsL101140.reason) return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 400, { ok: false, error: 'missing reason', reasons: __fsL101140.__up.ctx.WAITER_RETURN_REASONS }))};
__fsL101140.payload = { item_key: String(__fsL101140.body.item_key).slice(0, 80), reason:__fsL101140.reason,
            qty: Math.max(0, Math.min(99, Math.round(+__fsL101140.body.qty || 0))) };
}
async function __fsc101150(__fsL101140){
__fsL101140.payload = { item_key: String(__fsL101140.body.item_key || '').slice(0, 80), on: __fsL101140.body.on !== false };
if (__fsL101140.type === 'delete-new' && !__fsL101140.payload.item_key)
            return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 400, { ok: false, error: 'missing item_key' }))};
}
async function __fsc101152(__fsL101140){
__fsL101140.dest=((__fsL101140.snap.tables || []).find(t => String(t.id) === String(__fsL101140.body.to_table_id || '')));
if (!__fsL101140.dest) return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 400, { ok: false, error: 'dest_not_found' }))};
if (String(__fsL101140.dest.id) === String(__fsL101140.table.id) || __fsL101140.dest.status === 'busy')
            return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 409, { ok: false, error: 'dest_busy', dish: __fsL101140.dest.name }))};
if (!__fsL101140.__up.waiterScopeOk(__fsL101140.info, __fsL101140.dest)) return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 403, { ok: false, error: 'area_not_assigned' }))};
__fsL101140.payload = { to_table_id: __fsL101140.dest.id, to_table_name: __fsL101140.dest.name };
}
async function __fsc101154(__fsL101140){
__fsL101140.method=(__fsL101140.body.method === 'scan' ? 'scan' : 'cash');
__fsL101140.amount=(Math.round((+__fsL101140.table.amount || 0) * 100) / 100);
if (!(__fsL101140.amount > 0)) return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 400, { ok: false, error: 'amount_zero' }))};
__fsL101140.discPct=(Math.round(+__fsL101140.body.discount_pct || 100));
if (__fsL101140.discPct < 1 || __fsL101140.discPct > 100) __fsL101140.discPct = 100;
__fsL101140.discAmt=(Math.round(__fsL101140.amount * (100 - __fsL101140.discPct)) / 100);
if (__fsL101140.discPct < 100) {
            if (!__fsL101140.info.perms.discount) return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 403, { ok: false, error: 'no_perm', perm: 'discount' }))};
            const lim = __fsL101140.info.limits || {};
            if (lim.discMin != null && __fsL101140.discPct < +lim.discMin)
              return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 403, { ok: false, error: 'discount_over_limit', limit: +lim.discMin }))};
            if (lim.discAmt != null && __fsL101140.discAmt > +lim.discAmt + 0.001)
              return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 403, { ok: false, error: 'discount_amt_over_limit', limit: +lim.discAmt }))};
          }
__fsL101140.payable=(Math.round((__fsL101140.amount - __fsL101140.discAmt) * 100) / 100);
}
async function __fsc101155(__fsL101140){
__fsL101140.received=(__fsL101140.method === 'cash'
            ? Math.round((+__fsL101140.body.received || 0) * 100) / 100 : __fsL101140.payable);
if (__fsL101140.method === 'cash' && !(__fsL101140.received >= __fsL101140.payable - 0.001))
            return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 400, { ok: false, error: 'cash_insufficient', payable:__fsL101140.payable, received:__fsL101140.received }))};
if (__fsL101140.table.waiterPaid) return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 409, { ok: false, error: 'already_recorded' }))};
__fsL101140.payload = { method:__fsL101140.method, amount:__fsL101140.amount, discount_pct: __fsL101140.discPct, discount_amt: __fsL101140.discAmt, payable:__fsL101140.payable, received:__fsL101140.received,
            opened_at: String(__fsL101140.table.openedAt || '') };
}
async function __fsc101157(__fsL101140){
if(__fsL101140.type === 'checkout-record'){var __fso101156=await __fsc101154(__fsL101140);if(!__fso101156)__fso101156=await __fsc101155(__fsL101140);if(__fso101156&&(__fso101156.__r||__fso101156.__b||__fso101156.__c))return __fso101156;}
}
async function __fsc101159(__fsL101140){
if(__fsL101140.type === 'move'){var __fso101153=await __fsc101152(__fsL101140);if(__fso101153&&(__fso101153.__r||__fso101153.__b||__fso101153.__c))return __fso101153;}else{var __fso101158=await __fsc101157(__fsL101140);if(__fso101158&&(__fso101158.__r||__fso101158.__b||__fso101158.__c))return __fso101158;}
}
async function __fsc101161(__fsL101140){
if(__fsL101140.type === 'delete-new' || __fsL101140.type === 'urge' || __fsL101140.type === 'wait' || __fsL101140.type === 'call'){var __fso101151=await __fsc101150(__fsL101140);if(__fso101151&&(__fso101151.__r||__fso101151.__b||__fso101151.__c))return __fso101151;}else{var __fso101160=await __fsc101159(__fsL101140);if(__fso101160&&(__fso101160.__r||__fso101160.__b||__fso101160.__c))return __fso101160;}
}
async function __fsc101163(__fsL101140){
if(__fsL101140.type === 'return'){var __fso101149=await __fsc101148(__fsL101140);if(__fso101149&&(__fso101149.__r||__fso101149.__b||__fso101149.__c))return __fso101149;}else{var __fso101162=await __fsc101161(__fsL101140);if(__fso101162&&(__fso101162.__r||__fso101162.__b||__fso101162.__c))return __fso101162;}
}
async function __fsc101165(__fsL101140){
__fsL101140.body=(await __fsL101140.__up.kdsReadBody(__fsL101140.req));
if (!__fsL101140.db || !__fsL101140.db.waiterOpAdd) return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 503, { ok: false, error: 'db_unavailable' }))};
__fsL101140.type=(String((__fsL101140.body && __fsL101140.body.type) || ''));
__fsL101140.opId=(String((__fsL101140.body && __fsL101140.body.op_id) || '').replace(/[^A-Za-z0-9_\-]/g, '').slice(0, 80));
if (!__fsL101140.opId) return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 400, { ok: false, error: 'missing op_id' }))};
({snap:__fsL101140.snap}=(__fsL101140.__up.waiterSnap(__fsL101140.db)));
__fsL101140.info=(__fsL101140.__up.waiterPermsFor(__fsL101140.device.emp_no, __fsL101140.snap, ''));
__fsL101140.table=((__fsL101140.snap.tables || []).find(t => String(t.id) === String((__fsL101140.body && __fsL101140.body.table_id) || '')));
if (!__fsL101140.table) return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 400, { ok: false, error: 'table_not_found' }))};
if (!__fsL101140.__up.waiterScopeOk(__fsL101140.info, __fsL101140.table)) return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 403, { ok: false, error: 'area_not_assigned' }))};
__fsL101140._needMap=({ order: 'order', open: 'order', 'delete-new': 'order', urge: 'order',
          wait: 'order', call: 'order', move: 'order', return: 'returnDish', 'checkout-record': 'checkout' });
__fsL101140.need=(Object.prototype.hasOwnProperty.call(__fsL101140._needMap,__fsL101140.type) ? __fsL101140._needMap[__fsL101140.type] : null);
}
async function __fsc101166(__fsL101140){
if (!__fsL101140.need) return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 400, { ok: false, error: 'bad_type' }))};
if (!__fsL101140.info.perms[__fsL101140.need]) return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 403, { ok: false, error: 'no_perm', perm: __fsL101140.need }))};
__fsL101140.base=({ op_id: __fsL101140.opId, type:__fsL101140.type, table_id: __fsL101140.table.id, table_name: __fsL101140.table.name,
          emp_no: __fsL101140.device.emp_no || '', emp_name: __fsL101140.info.name || '', device_id: __fsL101140.device.device_id });
if (__fsL101140.type === 'order') {
          const chk = __fsL101140.__up.waiterSanitizeItems(__fsL101140.snap, __fsL101140.body.items);
          if (chk.error) return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 409, { ok: false, error: chk.error, dish: chk.dish || '' }))};
          const r = __fsL101140.db.waiterAddOrder({ client_order_id: __fsL101140.opId, table_id: __fsL101140.table.id, table_name: __fsL101140.table.name,
            items: chk.items, people: Math.max(0, Math.min(999, parseInt(__fsL101140.body.people, 10) || 0)),
            order_note: String(__fsL101140.body.order_note || '').slice(0, 200),
            emp_no: __fsL101140.base.emp_no, emp_name: __fsL101140.base.emp_name, device_id: __fsL101140.device.device_id });
          return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, r.ok ? 200 : 500, r))};
        }
__fsL101140.payload=({});
}
async function __fsc101167(__fsL101140){
if(__fsL101140.type === 'open'){var __fso101147=await __fsc101146(__fsL101140);if(__fso101147&&(__fso101147.__r||__fso101147.__b||__fso101147.__c))return __fso101147;}else{var __fso101164=await __fsc101163(__fsL101140);if(__fso101164&&(__fso101164.__r||__fso101164.__b||__fso101164.__c))return __fso101164;}
__fsL101140.r=(__fsL101140.db.waiterOpAdd(Object.assign({}, __fsL101140.base, { payload:__fsL101140.payload })));
return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, __fsL101140.r.ok ? 200 : (__fsL101140.r.error === 'already_recorded' ? 409 : 500), __fsL101140.r))};
}
async function __fsc101169(__fsL101140){
__fsL101140.body=(await __fsL101140.__up.kdsReadBody(__fsL101140.req));
if (!__fsL101140.body || !__fsL101140.body.table_id || !Array.isArray(__fsL101140.body.items) || !__fsL101140.body.items.length)
          return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 400, { ok: false, error: 'missing table_id/items' }))};
if (!__fsL101140.db || !__fsL101140.db.waiterAddOrder) return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 503, { ok: false, error: 'db_unavailable' }))};
({snap:__fsL101140.snap}=(__fsL101140.__up.waiterSnap(__fsL101140.db)));
__fsL101140.info=(__fsL101140.__up.waiterPermsFor(__fsL101140.device.emp_no, __fsL101140.snap, ''));
if (!__fsL101140.info.perms.order) return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 403, { ok: false, error: 'no_perm', perm: 'order' }))};
__fsL101140.table=((__fsL101140.snap.tables || []).find(t => String(t.id) === String(__fsL101140.body.table_id)));
if (!__fsL101140.table) return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 400, { ok: false, error: 'table_not_found' }))};
if (!__fsL101140.__up.waiterScopeOk(__fsL101140.info, __fsL101140.table)) return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 403, { ok: false, error: 'area_not_assigned' }))};
__fsL101140.chk=(__fsL101140.__up.waiterSanitizeItems(__fsL101140.snap, __fsL101140.body.items));
if (__fsL101140.chk.error) return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 409, { ok: false, error: __fsL101140.chk.error, dish: __fsL101140.chk.dish || '' }))};
}
async function __fsc101170(__fsL101140){
__fsL101140.r=(__fsL101140.db.waiterAddOrder({ client_order_id: String(__fsL101140.body.client_order_id || ('waiter-' + Date.now())),
          table_id: __fsL101140.table.id, table_name: __fsL101140.table.name, items: __fsL101140.chk.items,
          people: Math.max(0, Math.min(999, parseInt(__fsL101140.body.people, 10) || 0)),
          order_note: String(__fsL101140.body.order_note || '').slice(0, 200),
          emp_no: __fsL101140.device.emp_no || '', emp_name: __fsL101140.info.name || '', device_id: __fsL101140.device.device_id }));
return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, __fsL101140.r.ok ? 200 : 500, __fsL101140.r))};
}
async function __fsc101172(__fsL101140){
__fsL101140.d=(await __fsL101140.__up.payChannelCall(__fsL101140.cfg, '/pay/create', { merchant_id: __fsL101140.cfg.merchant_id,
            out_trade_no: __fsL101140.outNo, amount_fen: __fsL101140.amountFen,
            subject: (__fsL101140.__up.ctx.kdsStoreName || '点食成金') + ' ' + __fsL101140.tbl.name,
            notify_url: __fsL101140.cfg.notify_url || '', auth_code: String(__fsL101140.body.auth_code || '') || undefined }));
if (__fsL101140.d.status === 'paid') {
            const mr = __fsL101140.db.waiterPayMarkPaid(__fsL101140.outNo, __fsL101140.d.trade_no || '', __fsL101140.__up.payAmountFen(__fsL101140.d));
            if (!mr || !mr.ok) return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 409, { ok: false,
              error: (mr && mr.error) || 'mark_paid_failed', out_trade_no: __fsL101140.outNo,
              amount_fen: __fsL101140.amountFen, status: 'pending' }))};
          }
}
async function __fsc101173(__fsL101140){
return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 200, { ok: true, duplicate: !!__fsL101140.rec0.duplicate,
            reused_pending: !!__fsL101140.rec0.reused_pending,
            out_trade_no: __fsL101140.outNo, amount_fen: __fsL101140.amountFen, discount_pct: __fsL101140._discPct,
            table_name: __fsL101140.tbl.name, status: __fsL101140.d.status || 'pending',
            qr_image_url: __fsL101140.d.qr_image_url || '', code_url: __fsL101140.d.code_url || '', mock: !!__fsL101140.cfg.mock }))};
}
async function __fsc101176(__fsL101140){
return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 502, { ok: false, error: String((__fsL101140.e && __fsL101140.e.message) || __fsL101140.e), out_trade_no: __fsL101140.outNo }))};
}
async function __fsc101178(__fsL101140){
__fsL101140.body=(await __fsL101140.__up.kdsReadBody(__fsL101140.req));
__fsL101140._pinfo=(__fsL101140.__up.waiterPermsFor(__fsL101140.device.emp_no, __fsL101140.__up.waiterSnap(__fsL101140.db).snap, ''));
if (!__fsL101140._pinfo.perms.checkout) return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 403, { ok: false, error: 'no_perm', perm: 'checkout' }))};
__fsL101140.cfg=(__fsL101140.__up.payCfg());
if (!__fsL101140.cfg) return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 503, { ok: false, error: 'pay_not_configured' }))};
__fsL101140.snap=((__fsL101140.db && __fsL101140.db.waiterGetSnapshot && __fsL101140.db.waiterGetSnapshot().snapshot) || {});
__fsL101140.tbl=((__fsL101140.snap.tables || []).find(t => String(t.id) === String(__fsL101140.body.table_id || '')));
if (!__fsL101140.tbl) return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 400, { ok: false, error: 'table_not_found' }))};
if (!__fsL101140.__up.waiterScopeOk(__fsL101140._pinfo, __fsL101140.tbl)) return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 403, { ok: false, error: 'area_not_assigned' }))};
__fsL101140._amtYuan=(Math.round((+__fsL101140.tbl.amount || 0) * 100) / 100);
__fsL101140._discPct=(Math.round(+__fsL101140.body.discount_pct || 100));
}
async function __fsc101179(__fsL101140){
if (__fsL101140._discPct < 1 || __fsL101140._discPct > 100) __fsL101140._discPct = 100;
__fsL101140._discAmt=(Math.round(__fsL101140._amtYuan * (100 - __fsL101140._discPct)) / 100);
if (__fsL101140._discPct < 100) {
          if (!__fsL101140._pinfo.perms.discount) return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 403, { ok: false, error: 'no_perm', perm: 'discount' }))};
          const _lim = __fsL101140._pinfo.limits || {};
          if (_lim.discMin != null && __fsL101140._discPct < +_lim.discMin)
            return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 403, { ok: false, error: 'discount_over_limit', limit: +_lim.discMin }))};
          if (_lim.discAmt != null && __fsL101140._discAmt > +_lim.discAmt + 0.001)
            return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 403, { ok: false, error: 'discount_amt_over_limit', limit: +_lim.discAmt }))};
        }
__fsL101140.amountFen=(Math.round(__fsL101140._amtYuan * __fsL101140._discPct));
if (__fsL101140.amountFen <= 0) return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 400, { ok: false, error: 'amount_zero' }))};
if (__fsL101140.tbl.waiterPaid)
          return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 409, { ok: false, error: 'already_paid',
            amount_fen: __fsL101140.amountFen, table_name: __fsL101140.tbl.name, status: 'paid' }))};
__fsL101140._idem=(String(__fsL101140.body.idem_key || '').slice(0, 120));
__fsL101140.outNo=(__fsL101140._idem
          ? 'DSCJW' + __fsL101140.__up.ctx.kdsCrypto.createHash('sha256')
              .update(__fsL101140.device.emp_no + '|' + __fsL101140._idem).digest('hex')
              .slice(0, 24).toUpperCase()
          : 'DSCJ' + Date.now().toString(36).toUpperCase()
            + __fsL101140.__up.ctx.kdsCrypto.randomBytes(4).toString('hex').toUpperCase());
}
async function __fsc101180(__fsL101140){
if (!__fsL101140.db || !__fsL101140.db.waiterPayCreate)
          return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 503, { ok: false, error: 'pay_record_failed' }))};
__fsL101140.rec0=(__fsL101140.db.waiterPayCreate({ out_trade_no: __fsL101140.outNo, table_id: __fsL101140.tbl.id,
          table_name: __fsL101140.tbl.name, amount_fen: __fsL101140.amountFen, channel: __fsL101140.cfg.provider || '',
          emp_no: __fsL101140.device.emp_no || '',
          json: { device_id: __fsL101140.device.device_id || '', discount_pct: __fsL101140._discPct,
            amount_yuan: __fsL101140._amtYuan, idem_key: __fsL101140._idem,
            opened_at: String(__fsL101140.tbl.openedAtISO || __fsL101140.tbl.openedAt || '') } }));
if (__fsL101140.rec0 && __fsL101140.rec0.error === 'already_paid')
          return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 409, { ok: false, error: 'already_paid',
            out_trade_no: __fsL101140.rec0.out_trade_no || '', amount_fen: __fsL101140.rec0.amount_fen,
            table_name: __fsL101140.tbl.name, status: 'paid' }))};
if (!__fsL101140.rec0 || !__fsL101140.rec0.ok)
          return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 500, { ok: false, error: 'pay_record_failed', out_trade_no: __fsL101140.outNo }))};
}
async function __fsc101181(__fsL101140){
if (__fsL101140.rec0.out_trade_no) __fsL101140.outNo = String(__fsL101140.rec0.out_trade_no);
if (__fsL101140.rec0.amount_fen !== __fsL101140.amountFen)
          return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 409, { ok: false,
            error: __fsL101140.rec0.reused_pending ? 'pay_pending_exists' : 'pay_amount_changed',
            out_trade_no: __fsL101140.outNo, amount_fen: __fsL101140.rec0.amount_fen, status: __fsL101140.rec0.status || 'pending' }))};
if (__fsL101140.rec0.duplicate && __fsL101140.rec0.status === 'paid')
          return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 200, { ok: true, duplicate: true,
            out_trade_no: __fsL101140.outNo, amount_fen: __fsL101140.amountFen, discount_pct: __fsL101140._discPct,
            table_name: __fsL101140.tbl.name, status: 'paid' }))};
}
async function __fsc101182(__fsL101140){
try{var __fso101174=await __fsc101172(__fsL101140);if(!__fso101174)__fso101174=await __fsc101173(__fsL101140);if(__fso101174&&(__fso101174.__r||__fso101174.__b||__fso101174.__c))return __fso101174;}catch(__fse101175){__fsL101140.e=__fse101175;var __fso101177=await __fsc101176(__fsL101140);if(__fso101177&&(__fso101177.__r||__fso101177.__b||__fso101177.__c))return __fso101177;}
}
async function __fsc101184(__fsL101140){
__fsL101140.outNo=(String(__fsL101140.url.searchParams.get('out_trade_no') || ''));
__fsL101140.rec=(__fsL101140.db && __fsL101140.db.waiterPayGet ? __fsL101140.db.waiterPayGet(__fsL101140.outNo).order : null);
if (!__fsL101140.rec) return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 404, { ok: false, error: 'order_not_found' }))};
__fsL101140._qinfo=(__fsL101140.__up.waiterPermsFor(__fsL101140.device.emp_no, __fsL101140.__up.waiterSnap(__fsL101140.db).snap, ''));
__fsL101140._qtbl=(((__fsL101140.__up.waiterSnap(__fsL101140.db).snap.tables) || [])
          .find(t => String(t.id) === String(__fsL101140.rec.table_id)));
__fsL101140._recDev=('');
try { __fsL101140._recDev = String((JSON.parse(__fsL101140.rec.json || '{}') || {}).device_id || ''); } catch (e) {}
}
async function __fsc101185(__fsL101140){
__fsL101140._owner=(!!__fsL101140.rec.emp_no && String(__fsL101140.rec.emp_no) === String(__fsL101140.device.emp_no || '')
          && (!__fsL101140._recDev || __fsL101140._recDev === String(__fsL101140.device.device_id || '')));
__fsL101140._tableScoped=(__fsL101140._qinfo.perms.checkout
          && __fsL101140.__up.waiterScopeOk(__fsL101140._qinfo, __fsL101140._qtbl || { id: __fsL101140.rec.table_id, area: '' }));
if (!__fsL101140._owner && !__fsL101140._tableScoped)
          return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 403, { ok: false, error: 'not_your_order' }))};
if (__fsL101140.rec.status === 'paid') return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 200, { ok: true, status: 'paid', amount_fen: __fsL101140.rec.amount_fen }))};
__fsL101140.cfg=(__fsL101140.__up.payCfg());
if (!__fsL101140.cfg) return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 503, { ok: false, error: 'pay_not_configured' }))};
}
async function __fsc101186(__fsL101140){
try {
          const d = await __fsL101140.__up.payChannelCall(__fsL101140.cfg, '/pay/query', { merchant_id: __fsL101140.cfg.merchant_id, out_trade_no: __fsL101140.outNo });
          if (d.status === 'paid') {
            const mr = __fsL101140.db.waiterPayMarkPaid(__fsL101140.outNo, d.trade_no || '', __fsL101140.__up.payAmountFen(d));
            if (!mr || !mr.ok) return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 409, { ok: false,
              error: (mr && mr.error) || 'mark_paid_failed', status: 'pending', amount_fen: __fsL101140.rec.amount_fen }))};
          }
          return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 200, { ok: true, status: d.status || 'pending', amount_fen: __fsL101140.rec.amount_fen }))};
        } catch (e) { return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 502, { ok: false, error: String((e && e.message) || e) }))}; }
}
async function __fsc101188(__fsL101140){
__fsL101140.fsW=(require('fs'));
__fsL101140.pathW=(require('path'));
__fsL101140.sendFile=((file, type) => { try { const buf = __fsL101140.fsW.readFileSync(__fsL101140.pathW.join(__fsL101140.__up.ctx.appDir, file === 'waiter.html' ? __fsL101140.pathW.join('renderer', 'modules', 'waiter', file) : file));
        __fsL101140.res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache' }); __fsL101140.res.end(buf); }
        catch (e) { __fsL101140.__up.kdsHttpSend(__fsL101140.res, 404, { ok: false, error: 'not_found' }); } });
if (__fsL101140.req.method === 'GET' && (__fsL101140.pathname === '/waiter' || __fsL101140.pathname === '/waiter/index.html')) return {__r:1,v:(__fsL101140.sendFile('waiter.html', 'text/html; charset=utf-8'))};
if (__fsL101140.req.method === 'GET' && __fsL101140.pathname === '/waiter/manifest.webmanifest') {
        __fsL101140.res.writeHead(200, { 'Content-Type': 'application/manifest+json; charset=utf-8', 'Cache-Control': 'no-cache' });
        return {__r:1,v:(__fsL101140.res.end(JSON.stringify({ name: '服务员点餐', short_name: '服务员点餐', start_url: '/waiter', scope: '/waiter',
          display: 'standalone', orientation: 'portrait', lang: 'zh-CN', background_color: '#141519', theme_color: '#141519',
          icons: [{ src: '/waiter/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
                  { src: '/waiter/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }] })))}; }
__fsL101140.iconM=(/^\/waiter\/(icon-(?:180|192|512)\.png)$/.exec(__fsL101140.pathname));
if (__fsL101140.req.method === 'GET' && __fsL101140.iconM) return {__r:1,v:(__fsL101140.sendFile(__fsL101140.iconM[1], 'image/png'))};
if (__fsL101140.req.method === 'GET' && __fsL101140.pathname === '/waiter/sw.js') {
        __fsL101140.res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8', 'Cache-Control': 'no-cache' });
        return {__r:1,v:(__fsL101140.res.end("var C='waiter-v2';self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(['/waiter'])}).then(function(){return self.skipWaiting()}))});"
          + "self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});"
          + "self.addEventListener('fetch',function(e){if(e.request.method!=='GET')return;"
          + "e.respondWith(fetch(e.request).catch(function(){return caches.match('/waiter')}))});"))};
      }
}
async function __fsc101189(__fsL101140){
if (__fsL101140.req.method === 'POST' && __fsL101140.pathname === '/waiter/login-challenge') {
        const body = await __fsL101140.__up.kdsReadBody(__fsL101140.req);
        const empNo = String((body && body.emp_no) || '').trim().slice(0, 64);
        const deviceId = String((body && body.device_id) || '').trim().slice(0, 128);
        if (!empNo || !deviceId) return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 400, { ok: false, error: 'missing emp_no/device_id' }))};
        return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 200, __fsL101140.__up.kdsIssueChallenge('waiter', empNo, deviceId)))};
      }
}
async function __fsc101190(__fsL101140){
if (__fsL101140.req.method === 'POST' && __fsL101140.pathname === '/waiter/login') {
        const body = await __fsL101140.__up.kdsReadBody(__fsL101140.req);
        const v = await __fsL101140.__up.kdsLoginVerify('waiter', body, __fsL101140.req);
        if (!v.ok) return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, v.code, { ok: false, error: v.error }))};
        const db = __fsL101140.__up.kdsDb();
        const token = __fsL101140.__up.ctx.kdsCrypto.randomBytes(32).toString('hex');
        if (db) db.kdsApproveDevice(v.deviceId, '服务员手机', token, v.empNo, 'waiter');
        __fsL101140.__up.ctx.kdsMem.devices.set(v.deviceId, { device_id: v.deviceId, name: '服务员手机',
          token_hash: __fsL101140.__up.kdsTokenHash(token), status: 'approved',
          emp_no: v.empNo, station: 'waiter', approved_at: Date.now(), updated_at: Date.now() });
        const _wi = __fsL101140.__up.waiterPermsFor(v.empNo, __fsL101140.__up.waiterSnap(db).snap, v.emp.title);
        return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 200, Object.assign({ ok: true, store_name: __fsL101140.__up.ctx.kdsStoreName,
          employee: { emp_no: v.emp.emp_no, name: v.emp.name || _wi.name, title: v.emp.title || _wi.title,
            perms: _wi.perms, limits: _wi.limits, areas: _wi.areas, tables: _wi.tables } },
          __fsL101140.__up.kdsLoginTokenFields(v, token))))};
      }
__fsL101140.device=(await __fsL101140.__up.kdsAuthDevice(__fsL101140.req, __fsL101140.pathname + __fsL101140.url.search));
if (!__fsL101140.device || __fsL101140.device.station !== 'waiter')
        return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 401, { ok: false, error: 'unauthorized' }))};
__fsL101140.db=(__fsL101140.__up.kdsDb());
}
async function __fsc101191(__fsL101140){
if (__fsL101140.req.method === 'POST' && __fsL101140.pathname === '/waiter/logout') {
        // T365: 服务端注销本设备 token, 旧 token 立即失效(复制走的也一样)
        if (__fsL101140.db && __fsL101140.db.kdsRevokeDeviceToken) __fsL101140.db.kdsRevokeDeviceToken(__fsL101140.device.device_id);
        const _m = __fsL101140.__up.ctx.kdsMem.devices.get(__fsL101140.device.device_id);
        if (_m) { _m.token = ''; _m.token_hash = ''; }
        return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 200, { ok: true }))};
      }
}
async function __fsc101192(__fsL101140){
if (__fsL101140.req.method === 'GET' && __fsL101140.pathname === '/waiter/menu') {
        const { snap, updated_at } = __fsL101140.__up.waiterSnap(__fsL101140.db);
        const info = __fsL101140.__up.waiterPermsFor(__fsL101140.device.emp_no, snap, '');
        return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 200, { ok: true, store_name: __fsL101140.__up.ctx.kdsStoreName, snapshot_at: updated_at,
          mode: snap.mode || '',
          tables: (snap.tables || []).filter(t => __fsL101140.__up.waiterScopeOk(info, t)), /* 103: 只读负责区域桌台 */
          cats: snap.cats || [],
          dishes: snap.dishes || [], noteGroups: snap.noteGroups || [],
          channel: { lan: true, cloud: false },
          me: { emp_no: __fsL101140.device.emp_no || '', name: info.name, title: info.title,
            perms: info.perms, limits: info.limits, areas: info.areas, tables: info.tables } }))};
      }
}
async function __fsc101193(__fsL101140){
if (__fsL101140.req.method === 'GET' && __fsL101140.pathname === '/waiter/op-status') {
        const ids = String(__fsL101140.url.searchParams.get('ids') || '').split(',').filter(Boolean);
        if (!__fsL101140.db || !__fsL101140.db.waiterOpStatus) return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 503, { ok: false, error: 'db_unavailable' }))};
        return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 200, __fsL101140.db.waiterOpStatus(ids, __fsL101140.device.emp_no || '')))}; /* 103: 只查本人单 */
      }
}
async function __fsc101194(__fsL101140){
if(__fsL101140.req.method === 'POST' && __fsL101140.pathname === '/waiter/op'){var __fso101168=await __fsc101165(__fsL101140);if(!__fso101168)__fso101168=await __fsc101166(__fsL101140);if(!__fso101168)__fso101168=await __fsc101167(__fsL101140);if(__fso101168&&(__fso101168.__r||__fso101168.__b||__fso101168.__c))return __fso101168;}
}
async function __fsc101195(__fsL101140){
if(__fsL101140.req.method === 'POST' && __fsL101140.pathname === '/waiter/order'){var __fso101171=await __fsc101169(__fsL101140);if(!__fso101171)__fso101171=await __fsc101170(__fsL101140);if(__fso101171&&(__fso101171.__r||__fso101171.__b||__fso101171.__c))return __fso101171;}
}
async function __fsc101196(__fsL101140){
if(__fsL101140.req.method === 'POST' && __fsL101140.pathname === '/waiter/pay/create'){var __fso101183=await __fsc101178(__fsL101140);if(!__fso101183)__fso101183=await __fsc101179(__fsL101140);if(!__fso101183)__fso101183=await __fsc101180(__fsL101140);if(!__fso101183)__fso101183=await __fsc101181(__fsL101140);if(!__fso101183)__fso101183=await __fsc101182(__fsL101140);if(__fso101183&&(__fso101183.__r||__fso101183.__b||__fso101183.__c))return __fso101183;}
}
async function __fsc101197(__fsL101140){
if(__fsL101140.req.method === 'GET' && __fsL101140.pathname === '/waiter/pay/query'){var __fso101187=await __fsc101184(__fsL101140);if(!__fso101187)__fso101187=await __fsc101185(__fsL101140);if(!__fso101187)__fso101187=await __fsc101186(__fsL101140);if(__fso101187&&(__fso101187.__r||__fso101187.__b||__fso101187.__c))return __fso101187;}
return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 404, { ok: false, error: 'not_found' }))};
}
async function __fsc101199(__fsL101140){
__fsL101140.body=(await __fsL101140.__up.kdsReadBody(__fsL101140.req));
__fsL101140.station=(String((__fsL101140.body && __fsL101140.body.station) || '').trim().slice(0, 64));
__fsL101140.deviceName=(String((__fsL101140.body && (__fsL101140.body.device_name || __fsL101140.body.name)) || '').trim().slice(0, 128));
__fsL101140.v=(await __fsL101140.__up.kdsLoginVerify('kds', __fsL101140.body, __fsL101140.req));
if (!__fsL101140.v.ok) return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, __fsL101140.v.code, { ok: false, error: __fsL101140.v.error }))};
__fsL101140.db=(__fsL101140.__up.kdsDb());
__fsL101140.token=(__fsL101140.__up.ctx.kdsCrypto.randomBytes(32).toString('hex'));
__fsL101140.saved=(false);
if (__fsL101140.db) {
        const r = __fsL101140.db.kdsApproveDevice(__fsL101140.v.deviceId, __fsL101140.deviceName || __fsL101140.v.deviceId, __fsL101140.token, __fsL101140.v.empNo, __fsL101140.station);
        if (r && r.ok) __fsL101140.saved = true;
        else __fsL101140.__up.kdsLog('登录设备落库失败: ' + String((r && r.error) || 'unknown'));
      }
}
async function __fsc101200(__fsL101140){
__fsL101140.__up.ctx.kdsMem.devices.set(__fsL101140.v.deviceId, { device_id: __fsL101140.v.deviceId, name: __fsL101140.deviceName || __fsL101140.v.deviceId,
        device_name: __fsL101140.deviceName || __fsL101140.v.deviceId, token_hash: __fsL101140.__up.kdsTokenHash(__fsL101140.token),
        status: 'approved', emp_no: __fsL101140.v.empNo, station:__fsL101140.station, approved_at: Date.now(), updated_at: Date.now() });
return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 200, Object.assign({ ok: true,
        employee: { emp_no: __fsL101140.v.emp.emp_no, name: __fsL101140.v.emp.name || '' },
        station:__fsL101140.station, store_name: __fsL101140.__up.ctx.kdsStoreName, pos_id: __fsL101140.__up.ctx.kdsPosId, db: __fsL101140.saved },
        __fsL101140.__up.kdsLoginTokenFields(__fsL101140.v, __fsL101140.token))))};
}
async function __fsc101202(__fsL101140){
__fsL101140.db=(__fsL101140.__up.kdsDb());
__fsL101140.limit=(Math.max(1, Math.min(200, parseInt(__fsL101140.url.searchParams.get('limit'), 10) || 50)));
__fsL101140.offset=(Math.max(0, parseInt(__fsL101140.url.searchParams.get('offset'), 10) || 0));
__fsL101140.since=(Math.max(0, parseInt(__fsL101140.url.searchParams.get('since'), 10) || 0));
__fsL101140.orders=([]);__fsL101140.total=(0);
}
async function __fsc101203(__fsL101140){
if (__fsL101140.db && __fsL101140.db.kdsGetHistory) {
          const r = __fsL101140.db.kdsGetHistory({ limit:__fsL101140.limit, offset:__fsL101140.offset, since:__fsL101140.since, station: __fsL101140.__up.kdsStationScope(__fsL101140.device) });
          if (r && r.ok) { __fsL101140.orders = r.orders; __fsL101140.total = r.total; }
          else __fsL101140.__up.kdsLog('读KDS历史失败: ' + String((r && r.error) || 'unknown'));
        } else {
          const all = (__fsL101140.__up.ctx.kdsMem.orders || []).filter(o => o && o.status === 'checked_out'
            && (!__fsL101140.since || (o.checked_out_at || 0) >= __fsL101140.since));
          __fsL101140.total = all.length; __fsL101140.orders = all.slice(__fsL101140.offset, __fsL101140.offset + __fsL101140.limit);
        }
__fsL101140.orders = __fsL101140.__up.kdsFilterOrdersByStation(__fsL101140.orders, __fsL101140.__up.kdsStationScope(__fsL101140.device));
return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 200, { ok: true, orders:__fsL101140.orders, total:__fsL101140.total, limit:__fsL101140.limit, offset:__fsL101140.offset,
          pos_id: __fsL101140.__up.ctx.kdsPosId, store_name: __fsL101140.__up.ctx.kdsStoreName, ts: Date.now() }))};
}
async function __fsc101205(__fsL101140){
__fsL101140.r=(__fsL101140.db.kdsItemStatus(__fsL101140.oid, __fsL101140.iid, __fsL101140.status, __fsL101140.device.device_id, __fsL101140.device.emp_no || ''));
if (__fsL101140.r && __fsL101140.r.ok) { __fsL101140.done = true; __fsL101140.duplicate = !!__fsL101140.r.duplicate; }
          else if (__fsL101140.r && __fsL101140.r.error === 'bad_status') return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 400, { ok: false, error: 'bad_status' }))};
          else if (__fsL101140.r && __fsL101140.r.error === 'unknown_item') return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 404, { ok: false, error: 'unknown_item' }))};
          else if (__fsL101140.r && __fsL101140.r.error === 'status_regression')
            return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 409, { ok: false, error: 'status_regression', status: __fsL101140.r.status || '' }))};
          else __fsL101140.__up.kdsLog('item-status落库失败: ' + String((__fsL101140.r && __fsL101140.r.error) || 'unknown'));
}
async function __fsc101207(__fsL101140){
__fsL101140.mi=(__fsL101140.mo.items.find(x => x && String(x.client_item_id != null ? x.client_item_id : x.id) === __fsL101140.iid));
}
async function __fsc101208(__fsL101140){
if (__fsL101140.mi) {
            const ist2 = __fsL101140.__up.kdsStationOf(__fsL101140.mi);
            if (__fsL101140._scope && ist2 && ist2 !== __fsL101140._scope && !__fsL101140.db)
              return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 403, { ok: false, error: 'station_not_assigned', station: ist2 }))};
            if (!__fsL101140.db) { // 无库兜底同守卫: 同状态幂等/不回退
              const RANK = { pending: 0, cooking: 1, done: 2, served: 3 };
              const cur = String(__fsL101140.mi.status || 'pending');
              if (cur === __fsL101140.status) { __fsL101140.duplicate = true; __fsL101140.done = true; }
              else if (__fsL101140.status === 'returned' ? cur === 'served'
                  : cur === 'returned' ? __fsL101140.status === 'served'
                  : (RANK[__fsL101140.status] != null && RANK[cur] != null && RANK[__fsL101140.status] < RANK[cur]))
                return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 409, { ok: false, error: 'status_regression', status: cur }))};
              else { __fsL101140.mi.status = __fsL101140.status; __fsL101140.done = true; }
            } else if (__fsL101140.done) __fsL101140.mi.status = __fsL101140.status;
          }
}
async function __fsc101210(__fsL101140){
__fsL101140.body=(await __fsL101140.__up.kdsReadBody(__fsL101140.req));
__fsL101140.oid=(String((__fsL101140.body && __fsL101140.body.client_order_id) || '').trim());
__fsL101140.iid=(String((__fsL101140.body && __fsL101140.body.client_item_id) || '').trim());
__fsL101140.status=(String((__fsL101140.body && __fsL101140.body.status) || '').trim().slice(0, 64));
if (!__fsL101140.oid || !__fsL101140.iid || !__fsL101140.status) return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 400, { ok: false, error: 'missing client_order_id/client_item_id/status' }))};
if (!['pending','cooking','done','served','returned'].includes(__fsL101140.status))
          return {__r:1,v:(__fsL101140.__up.kdsHttpSend(__fsL101140.res, 400, { ok: false, error: 'bad_status' }))};
__fsL101140.db=(__fsL101140.__up.kdsDb());
__fsL101140._scope=(__fsL101140.__up.kdsStationScope(__fsL101140.device));
}
