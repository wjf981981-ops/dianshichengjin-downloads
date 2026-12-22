'use strict';
/* split-deep: 原 db.js 第2208-2869行逐字切分 (KDS 订单/事件/设备/员工)
   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */
function __fsc963(L){
if (!L.it || typeof L.it !== 'object') { L.__up.__up.skipped++; return {__r:1,v:undefined} }
L.iid=(L.__up.__up.__up.kdsItemId(L.it, L.__up.oid, L.idx));
L.__up.seenItems.push(L.iid);
L.st=(String(L.it.status || 'pending'));
L.qtyRaw=(L.it.qty != null ? L.it.qty : L.it.quantity);
L.qty=(L.qtyRaw == null || L.qtyRaw === '' ? 0 : +L.qtyRaw);
if (!L.__up.__up.__up.ctx.KDS_ITEM_STATUSES[L.st] || !isFinite(L.qty) || L.qty < 0) {
              L.__up.__up.skipped++;
              if (L.__up.__up.rejected.length < 50) L.__up.__up.rejected.push({ client_order_id: L.__up.oid, client_item_id: L.iid,
                status: L.st, qty: L.qtyRaw, error: !L.__up.__up.__up.ctx.KDS_ITEM_STATUSES[L.st] ? 'bad_item_status' : 'bad_qty' });
              return {__r:1,v:undefined}
            }
L.prev=(L.__up.__up.qItem.get(L.__up.oid, L.iid));
if (L.prev && L.__up.__up.__up.ctx.KDS_RANK[L.prev.status] != null && L.__up.__up.__up.ctx.KDS_RANK[L.st] != null
              && L.__up.__up.__up.ctx.KDS_RANK[L.prev.status] > L.__up.__up.__up.ctx.KDS_RANK[L.st]) L.st = L.prev.status;
L.prevItemJson=(L.prev ? L.__up.__up.__up.kdsParse(L.prev.json, {}) : {});
L.ic=(Object.assign({}, L.it, { client_order_id: L.__up.oid, client_item_id: L.iid, status: L.st }));
}
function __fsc964(L){
if (L.__up.orderUrged || L.it.urged || (L.it.data && L.it.data.urged)
              || L.prevItemJson.urged || (L.prevItemJson.data && L.prevItemJson.data.urged)) L.__up.__up.__up.kdsMarkItemUrged(L.ic);
L.__up.__up.upItem.run(L.__up.oid, L.iid, String(L.it.name || L.it.dish_name || L.it.title || ''),
              L.qty, L.st, JSON.stringify(L.ic), L.__up.__up.now);
L.__up.__up.nItems++;
}
function __fsd962(Lup,__this,__args,it,idx){var L={__up:Lup,__this:__this,__args:__args};L.it=it;L.idx=idx;var __hs=[__fsc963,__fsc964];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp961(L){return ((it,idx)=>__fsd962(L,L.__this,L.__args,it,idx))}
function __fsc965(L){
if (!L.o || typeof L.o !== 'object') { L.__up.skipped++; return {__c:1} }
L.oid=(L.__up.__up.kdsOrderId(L.o));
if (!L.oid) { L.__up.skipped++; return {__c:1} }
L.__up.seenOrders[L.oid] = 1;
L.status=(String(L.o.status || 'open'));
if (!L.__up.__up.ctx.KDS_ORDER_STATUSES[L.status]) {
            L.__up.skipped++;
            if (L.__up.rejected.length < 50) L.__up.rejected.push({ client_order_id: L.oid, status:L.status, error: 'bad_order_status' });
            return {__c:1}
          }
L.copy=(Object.assign({}, L.o, { client_order_id: L.oid, status:L.status }));
L.prevOrder=(L.__up.qOrder.get(L.oid));
L.prevOrderJson=(L.prevOrder ? L.__up.__up.kdsParse(L.prevOrder.json, {}) : {});
L.orderUrged=(L.__up.__up.kdsIsUrged(L.o, L.prevOrder && L.prevOrder.urge_count, L.prevOrder && L.prevOrder.urged_at)
            || L.__up.__up.kdsIsUrged(L.prevOrderJson));
}
function __fsc966(L){
if (L.orderUrged) {
            L.copy.urged = true; L.copy.urgent = true;
            L.copy.urge_count = Math.max(L.o.urge_count || 0, (L.prevOrder && L.prevOrder.urge_count) || 0, L.prevOrderJson.urge_count || 0);
            const urgedAt = L.o.urged_at || (L.prevOrder && L.prevOrder.urged_at) || L.prevOrderJson.urged_at;
            if (urgedAt) L.copy.urged_at = urgedAt;
            const f0 = L.__up.__up.kdsItemsOf(L.copy);
            if (f0.items) L.copy[f0.key] = f0.items.map(it => L.__up.__up.kdsMarkItemUrged(Object.assign({}, it)));
          }
}
function __fsc967(L){
L.__up.upOrder.run(L.oid, L.status,
            String(L.o.table_name || L.o.tableName || L.o.table || ''), L.__up.storeName,
            JSON.stringify(L.copy), L.__up.now, L.__up.now, L.status === 'checked_out' ? L.__up.now : null);
L.__up.nOrders++;
L.found=(L.__up.__up.kdsItemsOf(L.o));
if (!L.found.items) return {__c:1}
L.seenItems=([]);
void((L.found.items).forEach(__fsp961(L)));
if (L.seenItems.length) {
            const ph = L.seenItems.map(() => '?').join(',');
            L.__up.__up.ctx.db.prepare('UPDATE kds_local_items SET present=0, updated_at=? WHERE client_order_id=? AND client_item_id NOT IN (' + ph + ')')
              .run(L.__up.now, L.oid, ...L.seenItems);
          } else {
            L.__up.__up.ctx.db.prepare('UPDATE kds_local_items SET present=0, updated_at=? WHERE client_order_id=?').run(L.__up.now, L.oid);
          }
}
function __fsc971(L){
L.__up.applyMeta();
for(L.o of L.__up.orders){var __fshs969=[__fsc965,__fsc966,__fsc967],__fso968=null;for(var __fsi970=0;__fsi970<__fshs969.length;__fsi970++){__fso968=__fshs969[__fsi970](L);if(__fso968)break}if(__fso968){if(__fso968.__r)return __fso968;if(__fso968.__b)break;if(__fso968.__c)continue;}}
L.active=(L.__up.__up.ctx.db.prepare("SELECT client_order_id,json FROM kds_local_orders WHERE status<>'checked_out'").all());
L.mark=(L.__up.__up.ctx.db.prepare("UPDATE kds_local_orders SET status='checked_out', checked_out_at=?, updated_at=?, json=? WHERE client_order_id=?"));
for (L.r of L.active) {
          if (L.__up.seenOrders[L.r.client_order_id]) continue;
          const j = L.__up.__up.kdsParse(L.r.json, { client_order_id: L.r.client_order_id });
          j.status = 'checked_out';
          L.mark.run(L.__up.now, L.__up.now, JSON.stringify(j), L.r.client_order_id);
          L.__up.checkedOut++;
        }
}
function __fsd960(Lup,__this,__args){var L={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc971];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp959(L){return (()=>__fsd960(L,L.__this,L.__args))}
function __fsc972(L){
L.hasOrders=(Array.isArray(L.state) || !!(L.state && Array.isArray(L.state.orders)));
L.orders=(Array.isArray(L.state) ? L.state : (L.hasOrders ? L.state.orders : []));
L.applyMeta=(() => {
        if (L.state && !Array.isArray(L.state)) {
          L.__up.kdsSetMeta(L.state.pos_id, L.state.store_name);
          if (L.state.waiter_snapshot) L.__up.waiterSetSnapshot(L.state.waiter_snapshot);
        }
      });
if (!L.hasOrders) {
        const mtx = L.__up.writeTx(L.applyMeta); mtx();
        return {__r:1,v:({ ok: true, orders: 0, items: 0, checkedOut: 0, skipped: 0, metaOnly: true })}
      }
L.now=(Date.now());
L.storeName=(L.state && !Array.isArray(L.state) && L.state.store_name ? String(L.state.store_name) : '');
L.upOrder=(L.__up.ctx.db.prepare(`INSERT INTO kds_local_orders(client_order_id,status,table_name,store_name,urge_count,urged_at,json,created_at,updated_at,checked_out_at)
        VALUES(?,?,?,?,0,NULL,?,?,?,?) ON CONFLICT(client_order_id) DO UPDATE SET
        status=excluded.status, table_name=excluded.table_name,
        store_name=CASE WHEN excluded.store_name<>'' THEN excluded.store_name ELSE kds_local_orders.store_name END,
        json=excluded.json, updated_at=excluded.updated_at,
        checked_out_at=CASE WHEN excluded.status='checked_out'
          THEN COALESCE(kds_local_orders.checked_out_at, excluded.checked_out_at) ELSE NULL END`));
L.upItem=(L.__up.ctx.db.prepare(`INSERT INTO kds_local_items(client_order_id,client_item_id,name,qty,status,present,json,updated_at)
        VALUES(?,?,?,?,?,1,?,?) ON CONFLICT(client_order_id,client_item_id) DO UPDATE SET
        name=excluded.name, qty=excluded.qty, status=excluded.status, present=1,
        json=excluded.json, updated_at=excluded.updated_at`));
L.qItem=(L.__up.ctx.db.prepare('SELECT status,json FROM kds_local_items WHERE client_order_id=? AND client_item_id=?'));
L.qOrder=(L.__up.ctx.db.prepare('SELECT urge_count,urged_at,json FROM kds_local_orders WHERE client_order_id=?'));
L.nOrders=(0);L.nItems=(0);L.checkedOut=(0);L.skipped=(0);
L.rejected=([]);
L.seenOrders=({});
L.tx=((L.__up.writeTx)(__fsp959(L)));
L.tx();
return {__r:1,v:({ ok: true, orders: L.nOrders, items: L.nItems, checkedOut:L.checkedOut, skipped:L.skipped, rejected:L.rejected })}
}
function __fsc977(L){
return {__r:1,v:({ ok: false, error: String((L.e && L.e.message) || L.e) })}
}
function __fsc981(L){
try{var __fshs974=[__fsc972],__fso973=null;for(var __fsi975=0;__fsi975<__fshs974.length;__fsi975++){__fso973=__fshs974[__fsi975](L);if(__fso973)break}if(__fso973){if(__fso973.__r)return __fso973;}}catch(__fse976){L.e=__fse976;var __fshs979=[__fsc977],__fso978=null;for(var __fsi980=0;__fsi980<__fshs979.length;__fsi980++){__fso978=__fshs979[__fsi980](L);if(__fso978)break}if(__fso978){if(__fso978.__r)return __fso978;}}
}
function __fsd958(Lup,__this,__args,state){var L={__up:Lup,__this:__this,__args:__args};L.state=state;var __hs=[__fsc981];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc983(L){
L.rows=(L.__up.ctx.db.prepare("SELECT * FROM kds_local_orders WHERE status<>'checked_out' ORDER BY created_at ASC, client_order_id ASC").all());
L.qItems=(L.__up.ctx.db.prepare('SELECT * FROM kds_local_items WHERE client_order_id=? AND present=1 ORDER BY rowid ASC'));
L.orders=(L.rows.map(r => {
        const o = L.__up.kdsParse(r.json, { client_order_id: r.client_order_id });
        o.client_order_id = r.client_order_id;
        o.status = r.status;
        if (r.table_name && !o.table_name) o.table_name = r.table_name;
        o.urge_count = r.urge_count || 0;
        if (r.urged_at) o.urged_at = r.urged_at;
        /* 回包注入 urged: 库里已有 urge_count 的旧单轮询后徽标也保留 */
        const orderUrged = L.__up.kdsIsUrged(o, r.urge_count, r.urged_at);
        if (orderUrged) { o.urged = true; o.urgent = true; }
        const items = L.qItems.all(r.client_order_id).map(ir => {
          const it = L.__up.kdsParse(ir.json, {});
          it.client_order_id = ir.client_order_id;
          it.client_item_id = ir.client_item_id;
          it.status = ir.status;
          if (orderUrged || it.urged || (it.data && it.data.urged)) L.__up.kdsMarkItemUrged(it);
          return it;
        });
        const found = L.__up.kdsItemsOf(o);
        o.items = items;
        if (found.key !== 'items') o[found.key] = items;
        return o;
      }));
return {__r:1,v:({ ok: true, orders:L.orders })}
}
function __fsc988(L){
return {__r:1,v:({ ok: false, error: String((L.e && L.e.message) || L.e), orders: [] })}
}
function __fsc992(L){
try{var __fshs985=[__fsc983],__fso984=null;for(var __fsi986=0;__fsi986<__fshs985.length;__fsi986++){__fso984=__fshs985[__fsi986](L);if(__fso984)break}if(__fso984){if(__fso984.__r)return __fso984;}}catch(__fse987){L.e=__fse987;var __fshs990=[__fsc988],__fso989=null;for(var __fsi991=0;__fsi991<__fshs990.length;__fsi991++){__fso989=__fshs990[__fsi991](L);if(__fso989)break}if(__fso989){if(__fso989.__r)return __fso989;}}
}
function __fsd982(Lup,__this,__args){var L={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc992];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc994(L){
L.opts = L.opts || {};
L.limit=(Math.max(1, Math.min(200, parseInt(L.opts.limit, 10) || 50)));
L.offset=(Math.max(0, parseInt(L.opts.offset, 10) || 0));
L.since=(Math.max(0, parseInt(L.opts.since, 10) || 0));
L.where=(L.since
        ? "status='checked_out' AND COALESCE(checked_out_at,updated_at,0)>=?"
        : "status='checked_out'");
L.args=(L.since ? [L.since] : []);
L.station=(String(L.opts.station || ''));
if (L.station) {
        L.where += " AND EXISTS (SELECT 1 FROM kds_local_items i"
          + " WHERE i.client_order_id=kds_local_orders.client_order_id AND i.present=1"
          + " AND (COALESCE(json_extract(i.json,'$.station'),"
          + " json_extract(i.json,'$.data.station'),'')='' "
          + " OR COALESCE(json_extract(i.json,'$.station'),"
          + " json_extract(i.json,'$.data.station'),'')=?))";
        L.args.push(L.station);
      }
L.totalRow=(L.__up.ctx.db.prepare('SELECT COUNT(*) AS n FROM kds_local_orders WHERE ' + L.where).get(...L.args));
L.rows=(L.__up.ctx.db.prepare('SELECT * FROM kds_local_orders WHERE ' + L.where
        + ' ORDER BY COALESCE(checked_out_at,updated_at,created_at) DESC, client_order_id DESC LIMIT ? OFFSET ?')
        .all(...L.args, L.limit, L.offset));
L.qItems=(L.__up.ctx.db.prepare('SELECT * FROM kds_local_items WHERE client_order_id=? AND present=1 ORDER BY rowid ASC'));
L.orders=(L.rows.map(r => {
        const o = L.__up.kdsParse(r.json, { client_order_id: r.client_order_id });
        o.client_order_id = r.client_order_id;
        o.status = r.status;
        if (r.table_name && !o.table_name) o.table_name = r.table_name;
        o.urge_count = r.urge_count || 0;
        o.created_at = r.created_at || null;
        o.checked_out_at = r.checked_out_at || null;
        const items = L.qItems.all(r.client_order_id).map(ir => {
          const it = L.__up.kdsParse(ir.json, {});
          it.client_order_id = ir.client_order_id;
          it.client_item_id = ir.client_item_id;
          it.status = ir.status;
          return it;
        });
        const found = L.__up.kdsItemsOf(o);
        o.items = items;
        if (found.key !== 'items') o[found.key] = items;
        return o;
      }));
}
function __fsc995(L){
return {__r:1,v:({ ok: true, orders:L.orders, total: (L.totalRow && L.totalRow.n) || 0, limit:L.limit, offset:L.offset })}
}
function __fsc1000(L){
return {__r:1,v:({ ok: false, error: String((L.e && L.e.message) || L.e), orders: [], total: 0 })}
}
function __fsc1004(L){
try{var __fshs997=[__fsc994,__fsc995],__fso996=null;for(var __fsi998=0;__fsi998<__fshs997.length;__fsi998++){__fso996=__fshs997[__fsi998](L);if(__fso996)break}if(__fso996){if(__fso996.__r)return __fso996;}}catch(__fse999){L.e=__fse999;var __fshs1002=[__fsc1000],__fso1001=null;for(var __fsi1003=0;__fsi1003<__fshs1002.length;__fsi1003++){__fso1001=__fshs1002[__fsi1003](L);if(__fso1001)break}if(__fso1001){if(__fso1001.__r)return __fso1001;}}
}
function __fsd993(Lup,__this,__args,opts){var L={__up:Lup,__this:__this,__args:__args};L.opts=opts;var __hs=[__fsc1004];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc1006(L){
L.payload = L.payload && typeof L.payload === 'object' ? L.payload : {};
L.ev=(Object.assign({}, L.payload, { type: String(L.type || L.payload.type || ''), ts: L.payload.ts || Date.now() }));
if (L.ev.type === 'item-status' &&
          !['pending','cooking','done','served','returned'].includes(String(L.ev.status || '')))
        return {__r:1,v:({ ok: false, error: 'bad_status' })}
L.r=(L.__up.ctx.db.prepare('INSERT INTO kds_local_events(type,client_order_id,client_item_id,device_id,json,created_at,read_at) VALUES(?,?,?,?,?,?,NULL)')
        .run(L.ev.type, String(L.ev.client_order_id || ''), String(L.ev.client_item_id || ''),
          String(L.ev.device_id || ''), JSON.stringify(L.ev), L.ev.ts));
}
function __fsc1007(L){
if (++L.__up.ctx._evSincePrune >= 1000) {
        L.__up.ctx._evSincePrune = 0;
        try {
          const c = L.__up.ctx.db.prepare('SELECT COUNT(*) c FROM kds_local_events WHERE read_at IS NULL').get().c || 0;
          L.__up.pruneEventTables(c > L.__up.ctx.KDS_UNREAD_CAP);
        } catch (e) {}
      }
return {__r:1,v:({ ok: true, id: Number(L.r.lastInsertRowid), event: Object.assign({ id: Number(L.r.lastInsertRowid) }, L.ev) })}
}
function __fsc1012(L){
return {__r:1,v:({ ok: false, error: String((L.e && L.e.message) || L.e) })}
}
function __fsc1016(L){
try{var __fshs1009=[__fsc1006,__fsc1007],__fso1008=null;for(var __fsi1010=0;__fsi1010<__fshs1009.length;__fsi1010++){__fso1008=__fshs1009[__fsi1010](L);if(__fso1008)break}if(__fso1008){if(__fso1008.__r)return __fso1008;}}catch(__fse1011){L.e=__fse1011;var __fshs1014=[__fsc1012],__fso1013=null;for(var __fsi1015=0;__fsi1015<__fshs1014.length;__fsi1015++){__fso1013=__fshs1014[__fsi1015](L);if(__fso1013)break}if(__fso1013){if(__fso1013.__r)return __fso1013;}}
}
function __fsd1005(Lup,__this,__args,type,payload){var L={__up:Lup,__this:__this,__args:__args};L.type=type;L.payload=payload;var __hs=[__fsc1016];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc1020(L){
L.row=(L.__up.__up.ctx.db.prepare('SELECT json,status FROM kds_local_items WHERE client_order_id=? AND client_item_id=?').get(L.__up.oid, L.__up.iid));
if (!L.row) { L.__up.out = { ok: false, error: 'unknown_item' }; return {__r:1,v:undefined} }
L.curSt=(String(L.row.status || (L.__up.__up.kdsParse(L.row.json, {}) || {}).status || 'pending'));
if (L.curSt === L.__up.st) { L.__up.out = { ok: true, duplicate: true, status: L.curSt }; return {__r:1,v:undefined} }
L.RANK=({ pending: 0, cooking: 1, done: 2, served: 3 });
L.regress=(L.__up.st === 'returned' ? L.curSt === 'served'
          : L.curSt === 'returned' ? L.__up.st === 'served'
          : (L.RANK[L.__up.st] != null && L.RANK[L.curSt] != null && L.RANK[L.__up.st] < L.RANK[L.curSt]));
if (L.regress) { L.__up.out = { ok: false, error: 'status_regression', status: L.curSt }; return {__r:1,v:undefined} }
L.now=(Date.now());
L.j=(L.__up.__up.kdsParse(L.row.json, { client_order_id: L.__up.oid, client_item_id: L.__up.iid }));
L.j.status = L.__up.st;
L.__up.__up.ctx.db.prepare('UPDATE kds_local_items SET status=?, json=?, updated_at=? WHERE client_order_id=? AND client_item_id=?')
          .run(L.__up.st, JSON.stringify(L.j), L.now, L.__up.oid, L.__up.iid);
L.ev=(L.__up.__up.kdsAddEvent('item-status', { client_order_id: L.__up.oid, client_item_id: L.__up.iid, status: L.__up.st, device_id: String(L.__up.deviceId || ''), emp_no: String(L.__up.empNo || ''), ts: L.now }));
if (!L.ev.ok) throw new Error(L.ev.error || 'event_write_failed');
}
function __fsc1021(L){
L.__up.out = { ok: true, event_id: L.ev.id || 0 };
}
function __fsd1019(Lup,__this,__args){var L={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc1020,__fsc1021];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp1018(L){return (()=>__fsd1019(L,L.__this,L.__args))}
function __fsc1022(L){
L.oid=(String(L.clientOrderId || ''));L.iid=(String(L.clientItemId || ''));L.st=(String(L.status || ''));
if (!L.oid || !L.iid || !L.st) return {__r:1,v:({ ok: false, error: 'missing client_order_id/client_item_id/status' })}
if (!['pending','cooking','done','served','returned'].includes(L.st))
        return {__r:1,v:({ ok: false, error: 'bad_status' })}
L.out=(null);
L.tx=((L.__up.writeTx)(__fsp1018(L)));
L.tx();
return {__r:1,v:(L.out)}
}
function __fsc1027(L){
return {__r:1,v:({ ok: false, error: String((L.e && L.e.message) || L.e) })}
}
function __fsc1031(L){
try{var __fshs1024=[__fsc1022],__fso1023=null;for(var __fsi1025=0;__fsi1025<__fshs1024.length;__fsi1025++){__fso1023=__fshs1024[__fsi1025](L);if(__fso1023)break}if(__fso1023){if(__fso1023.__r)return __fso1023;}}catch(__fse1026){L.e=__fse1026;var __fshs1029=[__fsc1027],__fso1028=null;for(var __fsi1030=0;__fsi1030<__fshs1029.length;__fsi1030++){__fso1028=__fshs1029[__fsi1030](L);if(__fso1028)break}if(__fso1028){if(__fso1028.__r)return __fso1028;}}
}
function __fsd1017(Lup,__this,__args,clientOrderId,clientItemId,status,deviceId,empNo){var L={__up:Lup,__this:__this,__args:__args};L.clientOrderId=clientOrderId;L.clientItemId=clientItemId;L.status=status;L.deviceId=deviceId;L.empNo=empNo;var __hs=[__fsc1031];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc1033(L){
L.oid=(String(L.clientOrderId || ''));
if (!L.oid) return {__r:1,v:({ ok: false, error: 'missing client_order_id' })}
L.out=(null);
L.tx=(L.__up.writeTx(() => {
        const row = L.__up.ctx.db.prepare('SELECT json,urge_count FROM kds_local_orders WHERE client_order_id=?').get(L.oid);
        if (!row) { L.out = { ok: false, error: 'unknown_order' }; return; }
        const now = Date.now();
        const count = (row.urge_count || 0) + 1;
        const j = L.__up.kdsParse(row.json, { client_order_id: L.oid });
        j.urge_count = count; j.urged_at = now; j.urgent = true; j.urged = true;
        const jf = L.__up.kdsItemsOf(j);
        if (jf.items) jf.items.forEach(it => L.__up.kdsMarkItemUrged(it));
        L.__up.ctx.db.prepare('UPDATE kds_local_orders SET urge_count=?, urged_at=?, json=?, updated_at=? WHERE client_order_id=?')
          .run(count, now, JSON.stringify(j), now, L.oid);
        /* 菜品行 payload 同步 data.urged=true, KDS 轮询 GET /kds/orders 带徽标 */
        const upItemJson = L.__up.ctx.db.prepare('UPDATE kds_local_items SET json=?, updated_at=? WHERE client_order_id=? AND client_item_id=?');
        for (L.ir of L.__up.ctx.db.prepare('SELECT client_item_id,json FROM kds_local_items WHERE client_order_id=?').all(L.oid)) {
          const ij = L.__up.kdsParse(L.ir.json, {});
          L.__up.kdsMarkItemUrged(ij);
          upItemJson.run(JSON.stringify(ij), now, L.oid, L.ir.client_item_id);
        }
        const ev = L.__up.kdsAddEvent('urge', { client_order_id: L.oid, device_id: String(L.deviceId || ''), emp_no: String(L.empNo || ''), urge_count: count, ts: now });
        if (!ev.ok) throw new Error(ev.error || 'event_write_failed');
        L.out = { ok: true, event_id: ev.id || 0, urge_count: count, urged: true };
      }));
L.tx();
return {__r:1,v:(L.out)}
}
function __fsc1038(L){
return {__r:1,v:({ ok: false, error: String((L.e && L.e.message) || L.e) })}
}
function __fsc1042(L){
try{var __fshs1035=[__fsc1033],__fso1034=null;for(var __fsi1036=0;__fsi1036<__fshs1035.length;__fsi1036++){__fso1034=__fshs1035[__fsi1036](L);if(__fso1034)break}if(__fso1034){if(__fso1034.__r)return __fso1034;}}catch(__fse1037){L.e=__fse1037;var __fshs1040=[__fsc1038],__fso1039=null;for(var __fsi1041=0;__fsi1041<__fshs1040.length;__fsi1041++){__fso1039=__fshs1040[__fsi1041](L);if(__fso1039)break}if(__fso1039){if(__fso1039.__r)return __fso1039;}}
}
function __fsd1032(Lup,__this,__args,clientOrderId,deviceId,empNo){var L={__up:Lup,__this:__this,__args:__args};L.clientOrderId=clientOrderId;L.deviceId=deviceId;L.empNo=empNo;var __hs=[__fsc1042];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc1044(L){
L.id=(String(L.deviceId || ''));
if (!L.id) return {__r:1,v:({ ok: false, error: 'missing device_id' })}
L.now=(Date.now());
L.prev=(L.__up.kdsGetDevice(L.id).device);
if (!L.empNo && L.prev && L.prev.status === 'approved' && L.prev.token_hash) {
        if (L.name) L.__up.ctx.db.prepare('UPDATE kds_local_devices SET name=?, updated_at=? WHERE device_id=?').run(String(L.name), L.now, L.id);
        return {__r:1,v:({ ok: true, device: L.__up.kdsGetDevice(L.id).device, already: true })}
      }
if (!L.token) { // 收银审核批准: 只把已存在设备状态改 approved, 不发token(设备重新PIN登录签发)
        if (!L.prev) return {__r:1,v:({ ok: false, error: 'device_not_found' })}
        L.__up.ctx.db.prepare("UPDATE kds_local_devices SET status='approved', approved_at=?, updated_at=? WHERE device_id=?")
          .run(L.now, L.now, L.id);
        return {__r:1,v:({ ok: true, device: L.__up.kdsGetDevice(L.id).device })}
      }
}
function __fsc1045(L){
L.__up.ctx.db.prepare(`INSERT INTO kds_local_devices(device_id,name,token,status,approved_at,created_at,updated_at,emp_no,station)
        VALUES(?,?,?,'approved',?,?,?,?,?) ON CONFLICT(device_id) DO UPDATE SET
        name=excluded.name, token=excluded.token, status='approved',
        approved_at=excluded.approved_at, updated_at=excluded.updated_at,
        emp_no=CASE WHEN excluded.emp_no<>'' THEN excluded.emp_no ELSE kds_local_devices.emp_no END,
        station=CASE WHEN excluded.station<>'' THEN excluded.station ELSE kds_local_devices.station END`)
        .run(L.id, String(L.name || (L.prev && L.prev.name) || L.id), L.__up.kdsTokenHash(L.token), L.now, L.now, L.now,
          String(L.empNo || ''), String(L.station || ''));
return {__r:1,v:({ ok: true, device: L.__up.kdsGetDevice(L.id).device })}
}
function __fsc1050(L){
return {__r:1,v:({ ok: false, error: String((L.e && L.e.message) || L.e) })}
}
function __fsc1054(L){
try{var __fshs1047=[__fsc1044,__fsc1045],__fso1046=null;for(var __fsi1048=0;__fsi1048<__fshs1047.length;__fsi1048++){__fso1046=__fshs1047[__fsi1048](L);if(__fso1046)break}if(__fso1046){if(__fso1046.__r)return __fso1046;}}catch(__fse1049){L.e=__fse1049;var __fshs1052=[__fsc1050],__fso1051=null;for(var __fsi1053=0;__fsi1053<__fshs1052.length;__fsi1053++){__fso1051=__fshs1052[__fsi1053](L);if(__fso1051)break}if(__fso1051){if(__fso1051.__r)return __fso1051;}}
}
function __fsd1043(Lup,__this,__args,deviceId,name,token,empNo,station){var L={__up:Lup,__this:__this,__args:__args};L.deviceId=deviceId;L.name=name;L.token=token;L.empNo=empNo;L.station=station;var __hs=[__fsc1054];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc1058(L){
if (!L.e || typeof L.e !== 'object') return {__c:1}
L.empNo=(String(L.e.emp_no != null ? L.e.emp_no : '').trim());
if (!L.empNo) return {__c:1}
L.__up.seen.push(L.empNo);
L.hasPin=(!!(String(L.e.pin_hash || '') || String(L.e.login_key || '')));
L.finalHasPin.set(L.empNo, L.hasPin);
L.dis=(L.e.disabled ? 1 : 0);
L.old=(L.oldRows[L.empNo]);
if (L.dis) L.kick.add(L.empNo);
}
function __fsc1059(L){
if (L.old && (L.old.login_key || L.old.pin_hash)
              && (String(L.old.login_key || '') !== String(L.e.login_key || '')
               || String(L.old.pin_hash || '') !== String(L.e.pin_hash || ''))) L.kick.add(L.empNo);
}
function __fsc1060(L){
L.stmt.run(L.empNo, String(L.e.name || ''), String(L.e.title || ''), String(L.e.dept || ''),
            String(L.e.pin_hash || ''), String(L.e.salt || ''), L.__up.now,
            String(L.e.login_salt || ''), String(L.e.login_key || ''), L.dis);
L.__up.up++;
}
function __fsc1064(L){
L.stmt=(L.__up.__up.ctx.db.prepare(`INSERT INTO kds_local_employees(emp_no,name,title,dept,pin_hash,salt,updated_at,login_salt,login_key,disabled)
          VALUES(?,?,?,?,?,?,?,?,?,?) ON CONFLICT(emp_no) DO UPDATE SET
          name=excluded.name, title=excluded.title, dept=excluded.dept,
          pin_hash=excluded.pin_hash, salt=excluded.salt,
          login_salt=excluded.login_salt, login_key=excluded.login_key,
          disabled=excluded.disabled,
          updated_at=excluded.updated_at`));
L.finalHasPin=(new Map());
L.kick=(new Set());
L.oldRows=({});
try { for (L.r0 of L.__up.__up.ctx.db.prepare('SELECT emp_no,pin_hash,login_key,disabled FROM kds_local_employees').all()) L.oldRows[L.r0.emp_no] = L.r0; } catch (e) {}
for(L.e of L.__up.list){var __fshs1062=[__fsc1058,__fsc1059,__fsc1060],__fso1061=null;for(var __fsi1063=0;__fsi1063<__fshs1062.length;__fsi1063++){__fso1061=__fshs1062[__fsi1063](L);if(__fso1061)break}if(__fso1061){if(__fso1061.__r)return __fso1061;if(__fso1061.__b)break;if(__fso1061.__c)continue;}}
L.revokedTokens=(0);
L.cleared=(Array.from(new Set(
          Array.from(L.finalHasPin.entries()).filter(([, has]) => !has).map(([n]) => n).concat(Array.from(L.kick)))));
if (L.cleared.length) {
          const cph = L.cleared.map(() => '?').join(',');
          L.revokedTokens = L.__up.__up.ctx.db.prepare('UPDATE kds_local_devices SET token=NULL, updated_at=?'
            + " WHERE emp_no IN (" + cph + ") AND token IS NOT NULL AND token<>''")
            .run(L.__up.now, ...L.cleared).changes || 0;
        }
L.removed=(0);
}
function __fsc1065(L){
if (L.__up.seen.length) {
          const ph = L.__up.seen.map(() => '?').join(',');
          L.removed = L.__up.__up.ctx.db.prepare('DELETE FROM kds_local_employees WHERE emp_no NOT IN (' + ph + ')').run(...L.__up.seen).changes || 0;
          L.__up.__up.ctx.db.prepare("UPDATE kds_local_devices SET status='rejected', token=NULL, updated_at=? WHERE emp_no<>'' AND emp_no NOT IN (" + ph + ')')
            .run(L.__up.now, ...L.__up.seen);
        } else {
          L.removed = L.__up.__up.ctx.db.prepare('DELETE FROM kds_local_employees').run().changes || 0;
          L.__up.__up.ctx.db.prepare("UPDATE kds_local_devices SET status='rejected', token=NULL, updated_at=? WHERE emp_no<>''").run(L.__up.now);
        }
return {__r:1,v:({ removed:L.removed, revokedTokens:L.revokedTokens })}
}
function __fsd1057(Lup,__this,__args){var L={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc1064,__fsc1065];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp1056(L){return (()=>__fsd1057(L,L.__this,L.__args))}
function __fsc1066(L){
if (!Array.isArray(L.list)) return {__r:1,v:({ ok: false, error: 'employees not array' })}
L.validCount=(L.list.filter(e => e && typeof e === 'object' &&
        String(e.emp_no != null ? e.emp_no : '').trim()).length);
if (!L.validCount && !(L.opts && L.opts.allowEmpty))
        return {__r:1,v:({ ok: false, error: 'empty_roster_refused', employees: 0, removed: 0 })}
L.now=(Date.now());
L.seen=([]);
L.up=(0);
L.tx=((L.__up.writeTx)(__fsp1056(L)));
L.r=(L.tx());
return {__r:1,v:({ ok: true, employees: L.up, removed: L.r.removed, revoked_tokens: L.r.revokedTokens })}
}
function __fsc1071(L){
return {__r:1,v:({ ok: false, error: String((L.e && L.e.message) || L.e) })}
}
function __fsc1075(L){
try{var __fshs1068=[__fsc1066],__fso1067=null;for(var __fsi1069=0;__fsi1069<__fshs1068.length;__fsi1069++){__fso1067=__fshs1068[__fsi1069](L);if(__fso1067)break}if(__fso1067){if(__fso1067.__r)return __fso1067;}}catch(__fse1070){L.e=__fse1070;var __fshs1073=[__fsc1071],__fso1072=null;for(var __fsi1074=0;__fsi1074<__fshs1073.length;__fsi1074++){__fso1072=__fshs1073[__fsi1074](L);if(__fso1072)break}if(__fso1072){if(__fso1072.__r)return __fso1072;}}
}
function __fsd1055(Lup,__this,__args,list,opts){var L={__up:Lup,__this:__this,__args:__args};L.list=list;L.opts=opts;var __hs=[__fsc1075];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc1076(L){
L.kdsParse=function kdsParse(s, fb) { try { const v = JSON.parse(s); return v && typeof v === 'object' ? v : fb; } catch (e) { return fb; } };
L.kdsOrderId=function kdsOrderId(o) {
    const v = o && (o.client_order_id != null ? o.client_order_id
      : o.id != null ? o.id : o.order_id != null ? o.order_id : o.orderId);
    return v == null || String(v) === '' ? '' : String(v);
  };
L.kdsItemId=function kdsItemId(it, oid, idx) {
    const v = it && (it.client_item_id != null ? it.client_item_id
      : it.id != null ? it.id : it.item_id != null ? it.item_id : it.itemId);
    return v == null || String(v) === '' ? oid + ':' + idx : String(v);
  };
L.kdsItemsOf=function kdsItemsOf(o) {
    for (L.k of ['items', 'dishes', 'lines', 'orderItems']) {
      if (Array.isArray(o[L.k])) return { key: L.k, items: o[L.k] };
    }
    return { key: 'items', items: null }; // 无菜品字段: 不动已有菜品行
  };
L.kdsMarkItemUrged=function kdsMarkItemUrged(it) {
    if (!it || typeof it !== 'object') return it;
    it.urged = true;
    it.data = Object.assign({}, (it.data && typeof it.data === 'object') ? it.data : {}, { urged: true });
    return it;
  };
}
function __fsc1077(L){
L.kdsIsUrged=function kdsIsUrged(o, urgeCount, urgedAt) {
    return (urgeCount || 0) > 0 || !!urgedAt
      || !!(o && (o.urged || o.urgent || (o.urge_count || 0) > 0));
  };
}
function __fsc1078(L){
L.kdsSetMeta=function kdsSetMeta(posId, storeName) {
    try {
      const up = L.ctx.db.prepare("INSERT INTO meta(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v");
      if (posId) up.run('kds_pos_id', String(posId));
      if (storeName != null && String(storeName) !== '') up.run('kds_store_name', String(storeName));
      return { ok: true };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  };
L.kdsGetMeta=function kdsGetMeta() {
    try {
      const g = k => { const r = L.ctx.db.prepare('SELECT v FROM meta WHERE k=?').get(k); return r ? String(r.v || '') : ''; };
      return { ok: true, pos_id: g('kds_pos_id'), store_name: g('kds_store_name'), dbPath:L.dbPath };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), pos_id: '', store_name: '', dbPath:L.dbPath }; }
  };
L.kdsSetState=function kdsSetState(state){return __fsd958(L,this,arguments,state)};
L.kdsGetOrders=function kdsGetOrders(){return __fsd982(L,this,arguments)};
L.kdsGetHistory=function kdsGetHistory(opts){return __fsd993(L,this,arguments,opts)};
L.kdsAddEvent=function kdsAddEvent(type,payload){return __fsd1005(L,this,arguments,type,payload)};
L.kdsItemStatus=function kdsItemStatus(clientOrderId,clientItemId,status,deviceId,empNo){return __fsd1017(L,this,arguments,clientOrderId,clientItemId,status,deviceId,empNo)};
}
function __fsc1079(L){
L.kdsGetItem=function kdsGetItem(clientOrderId, clientItemId) {
    try {
      const r = L.ctx.db.prepare('SELECT json,status FROM kds_local_items WHERE client_order_id=? AND client_item_id=?')
        .get(String(clientOrderId || ''), String(clientItemId || ''));
      if (!r) return { ok: true, item: null };
      const it = L.kdsParse(r.json, {});
      it.status = r.status;
      it.station = String(it.station || (it.data && it.data.station) || '');
      return { ok: true, item: it };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), item: null }; }
  };
L.kdsUrge=function kdsUrge(clientOrderId,deviceId,empNo){return __fsd1032(L,this,arguments,clientOrderId,deviceId,empNo)};
L.kdsEventRow=function kdsEventRow(r) {
    const ev = L.kdsParse(r.json, {});
    ev.id = r.id;
    ev.type = r.type;
    if (r.client_order_id) ev.client_order_id = r.client_order_id;
    if (r.client_item_id) ev.client_item_id = r.client_item_id;
    if (r.device_id) ev.device_id = r.device_id;
    ev.created_at = r.created_at;
    return ev;
  };
}
function __fsc1080(L){
L.kdsPeekEvents=function kdsPeekEvents(limit) { // 只看不认领不标记
    try {
      limit = Math.max(1, Math.min(1000, parseInt(limit, 10) || 200));
      const rows = L.ctx.db.prepare('SELECT * FROM kds_local_events WHERE read_at IS NULL ORDER BY id ASC LIMIT ?').all(limit);
      return { ok: true, events: rows.map(L.kdsEventRow) };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), events: [] }; }
  };
L.kdsClaimEvents=function kdsClaimEvents(limit, leaseMs) {
    try {
      limit = Math.max(1, Math.min(1000, parseInt(limit, 10) || 200));
      const lease = Math.max(200, Math.min(600000, parseInt(leaseMs, 10) || 30000));
      const now = Date.now(), until = now + lease;
      const claimId = L.crypto.randomBytes(12).toString('hex');
      let events = [];
      const tx = L.writeTx(() => {
        const rows = L.ctx.db.prepare('SELECT * FROM kds_local_events WHERE read_at IS NULL ' +
          'AND (claimed_until IS NULL OR claimed_until<=?) ORDER BY id ASC LIMIT ?').all(now, limit);
        const claim = L.ctx.db.prepare('UPDATE kds_local_events SET claimed_until=?, claim_id=? ' +
          'WHERE id=? AND read_at IS NULL AND (claimed_until IS NULL OR claimed_until<=?)');
        for (L.r of rows)
          if (claim.run(until, claimId, L.r.id, now).changes) events.push(L.kdsEventRow(L.r));
      });
      tx();
      L.pruneEventTables(false);
      return { ok: true, events, claim_id: claimId, lease_ms: lease, claimed_until: until };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), events: [] }; }
  };
}
function __fsc1081(L){
L.kdsAckEvents=function kdsAckEvents(ids, claimId) { // 处理成功才标已读; claimId 不符不生效; 幂等
    try {
      const list = (Array.isArray(ids) ? ids : [ids]).map(x => parseInt(x, 10)).filter(x => x > 0).slice(0, 1000);
      let acked = 0;
      const tx = L.writeTx(() => {
        const now = Date.now();
        const up = claimId
          ? L.ctx.db.prepare('UPDATE kds_local_events SET read_at=?, claimed_until=NULL, claim_id=\'\' WHERE id=? AND read_at IS NULL AND claim_id=?')
          : L.ctx.db.prepare('UPDATE kds_local_events SET read_at=?, claimed_until=NULL, claim_id=\'\' WHERE id=? AND read_at IS NULL');
        for (L.id of list) acked += claimId ? up.run(now, L.id, String(claimId)).changes : up.run(now, L.id).changes;
      });
      tx();
      return { ok: true, acked };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), acked: 0 }; }
  };
L.kdsReleaseEvents=function kdsReleaseEvents(ids, claimId) { // 处理失败释放认领, 立即可重投
    try {
      const list = (Array.isArray(ids) ? ids : [ids]).map(x => parseInt(x, 10)).filter(x => x > 0).slice(0, 1000);
      let released = 0;
      const tx = L.writeTx(() => {
        const up = claimId
          ? L.ctx.db.prepare('UPDATE kds_local_events SET claimed_until=NULL, claim_id=\'\' WHERE id=? AND read_at IS NULL AND claim_id=?')
          : L.ctx.db.prepare('UPDATE kds_local_events SET claimed_until=NULL, claim_id=\'\' WHERE id=? AND read_at IS NULL');
        for (L.id of list) released += claimId ? up.run(L.id, String(claimId)).changes : up.run(L.id).changes;
      });
      tx();
      return { ok: true, released };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), released: 0 }; }
  };
}
function __fsc1082(L){
L.kdsPollEvents=function kdsPollEvents(limit, opts) {
    if (opts && (opts.mode === 'claim' || opts.ack === false))
      return L.kdsClaimEvents(limit, opts.leaseMs);
    try {
      limit = Math.max(1, Math.min(1000, parseInt(limit, 10) || 200));
      let events = [];
      const tx = L.writeTx(() => {
        const rows = L.ctx.db.prepare('SELECT * FROM kds_local_events WHERE read_at IS NULL ORDER BY id ASC LIMIT ?').all(limit);
        const now = Date.now();
        const mark = L.ctx.db.prepare('UPDATE kds_local_events SET read_at=? WHERE id=? AND read_at IS NULL');
        events = rows.map(r => { mark.run(now, r.id); return L.kdsEventRow(r); });
      });
      tx();
      L.pruneEventTables(false);
      return { ok: true, events };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), events: [] }; }
  };
L.nonceHash=function nonceHash(scope, key) { return L.sha256(Buffer.from(String(scope) + '|' + String(key), 'utf8')); };
L.nonceTtl=function nonceTtl(ttlMs) { return Math.max(1000, Math.min(86400000, parseInt(ttlMs, 10) || 600000)); };
}
function __fsc1083(L){
L.nonceConsume=function nonceConsume(scope, key, ttlMs) {
    try {
      if (!scope || !key) return { ok: false, error: 'missing_scope_or_key' };
      const now = Date.now(), ttl = L.nonceTtl(ttlMs), kh = L.nonceHash(scope, key);
      let out = null;
      const tx = L.writeTx(() => {
        L.ctx.db.prepare('DELETE FROM auth_nonces WHERE scope=? AND expires_at<=?').run(String(scope), now);
        const r = L.ctx.db.prepare("INSERT INTO auth_nonces(scope,nonce_key,payload,expires_at,created_at) VALUES(?,?,'',?,?) ON CONFLICT(scope,nonce_key) DO NOTHING")
          .run(String(scope), kh, now + ttl, now);
        out = r.changes ? { ok: true, expires_at: now + ttl } : { ok: false, error: 'nonce_replay' };
      });
      tx();
      return out;
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  };
L.nonceStore=function nonceStore(scope, key, payload, ttlMs) {
    try {
      if (!scope || !key) return { ok: false, error: 'missing_scope_or_key' };
      const now = Date.now(), ttl = L.nonceTtl(ttlMs);
      const tx = L.writeTx(() => {
        L.ctx.db.prepare('DELETE FROM auth_nonces WHERE scope=? AND expires_at<=?').run(String(scope), now);
        L.ctx.db.prepare('INSERT INTO auth_nonces(scope,nonce_key,payload,expires_at,created_at) VALUES(?,?,?,?,?) ' +
          'ON CONFLICT(scope,nonce_key) DO UPDATE SET payload=excluded.payload, expires_at=excluded.expires_at')
          .run(String(scope), L.nonceHash(scope, key),
            typeof payload === 'string' ? payload : JSON.stringify(payload == null ? '' : payload), now + ttl, now);
      });
      tx();
      return { ok: true, expires_at: now + ttl };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  };
}
function __fsc1084(L){
L.nonceTake=function nonceTake(scope, key) { // 一次性: 取走即删, 过期视为不存在
    try {
      if (!scope || !key) return { ok: false, error: 'missing_scope_or_key', payload: null };
      let payload = null;
      const tx = L.writeTx(() => {
        const kh = L.nonceHash(scope, key);
        const r = L.ctx.db.prepare('SELECT payload,expires_at FROM auth_nonces WHERE scope=? AND nonce_key=?')
          .get(String(scope), kh);
        if (r) {
          L.ctx.db.prepare('DELETE FROM auth_nonces WHERE scope=? AND nonce_key=?').run(String(scope), kh);
          if (r.expires_at > Date.now()) payload = r.payload;
        }
      });
      tx();
      return { ok: true, payload };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), payload: null }; }
  };
L.kdsTokenHash=function kdsTokenHash(t){ return t ? require('crypto').createHash('sha256').update(String(t)).digest('hex') : ''; };
}
function __fsc1085(L){
L.kdsDeviceRow=function kdsDeviceRow(r) {
    return r ? { device_id: r.device_id, name: r.name || '', device_name: r.name || '',
      token: '', token_hash: r.token || '', status: r.status || '', approved_at: r.approved_at || null,
      emp_no: r.emp_no || '', station: r.station || '',
      created_at: r.created_at || null, updated_at: r.updated_at || null } : null;
  };
}
function __fsc1086(L){
L.kdsGetDevice=function kdsGetDevice(deviceId) {
    try {
      const r = L.ctx.db.prepare('SELECT * FROM kds_local_devices WHERE device_id=?').get(String(deviceId || ''));
      return { ok: true, device: L.kdsDeviceRow(r) };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), device: null }; }
  };
L.kdsApproveDevice=function kdsApproveDevice(deviceId,name,token,empNo,station){return __fsd1043(L,this,arguments,deviceId,name,token,empNo,station)};
L.kdsUpsertEmployees=function kdsUpsertEmployees(list,opts){return __fsd1055(L,this,arguments,list,opts)};
}
function __fsc1087(L){
L.kdsGetEmployee=function kdsGetEmployee(empNo) {
    try {
      const r = L.ctx.db.prepare('SELECT * FROM kds_local_employees WHERE emp_no=?').get(String(empNo || ''));
      return { ok: true, employee: r ? { emp_no: r.emp_no, name: r.name || '', title: r.title || '',
        dept: r.dept || '', pin_hash: r.pin_hash || '', salt: r.salt || '',
        login_salt: r.login_salt || '', login_key: r.login_key || '',
        disabled: r.disabled ? 1 : 0, updated_at: r.updated_at || null } : null };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), employee: null }; }
  };
}
function __fsc1088(L){
L.kdsRejectDevice=function kdsRejectDevice(deviceId, name) {
    try {
      const id = String(deviceId || '');
      if (!id) return { ok: false, error: 'missing device_id' };
      const now = Date.now();
      L.ctx.db.prepare(`INSERT INTO kds_local_devices(device_id,name,token,status,approved_at,created_at,updated_at)
        VALUES(?,?,NULL,'rejected',NULL,?,?) ON CONFLICT(device_id) DO UPDATE SET
        name=CASE WHEN excluded.name<>'' THEN excluded.name ELSE kds_local_devices.name END,
        token=NULL, status='rejected', approved_at=NULL, updated_at=excluded.updated_at`)
        .run(id, String(name || ''), now, now);
      return { ok: true, device: L.kdsGetDevice(id).device };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  };
L.kdsRevokeDeviceToken=function kdsRevokeDeviceToken(deviceId) {
    try {
      const id = String(deviceId || '');
      if (!id) return { ok: false, error: 'missing device_id' };
      const r = L.ctx.db.prepare('UPDATE kds_local_devices SET token=NULL, updated_at=? WHERE device_id=?')
        .run(Date.now(), id);
      return { ok: true, revoked: r.changes || 0 };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  };
}
function __fsc1089(L){
L.kdsListDevices=function kdsListDevices() {
    try {
      const rows = L.ctx.db.prepare('SELECT * FROM kds_local_devices ORDER BY updated_at DESC').all();
      return { ok: true, devices: rows.map(L.kdsDeviceRow) };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), devices: [] }; }
  };
L.kdsDeviceByToken=function kdsDeviceByToken(token) {
    try {
      if (!token) return { ok: true, device: null };
      const r = L.ctx.db.prepare("SELECT * FROM kds_local_devices WHERE token=? AND status='approved'").get(L.kdsTokenHash(token));
      return { ok: true, device: L.kdsDeviceRow(r) };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), device: null }; }
  };
L.kdsInfo=function kdsInfo() {
    try {
      const tables = L.ctx.db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name LIKE 'kds_local_%' ORDER BY name").all().map(r => r.name);
      const c = t => L.ctx.db.prepare('SELECT COUNT(*) c FROM ' + t).get().c;
      return { ok: true, dbPath:L.dbPath, tables, orders: c('kds_local_orders'), items: c('kds_local_items'),
        events: c('kds_local_events'),
        unreadEvents: L.ctx.db.prepare('SELECT COUNT(*) c FROM kds_local_events WHERE read_at IS NULL').get().c,
        devices: c('kds_local_devices'), employees: c('kds_local_employees') };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), dbPath:L.dbPath }; }
  };
}
function __fsc1090(L){
({crypto:L.crypto,dbPath:L.dbPath,sha256:L.sha256}=(L.ctx));
L.pruneEventTables=((...a) => L.ctx.pruneEventTables(...a));
L.waiterSetSnapshot=((...a) => L.ctx.waiterSetSnapshot(...a));
L.writeTx=((...a) => L.ctx.writeTx(...a));
L.ctx.KDS_RANK = { pending: 0, new: 0, waiting: 0, queued: 0, cooking: 1, preparing: 1, making: 1, started: 1, done: 2, ready: 2, served: 3, completed: 3, cancelled: 3, canceled: 3, refunded: 3 };
L.ctx.KDS_ITEM_STATUSES = { pending: 1, new: 1, waiting: 1, queued: 1, cooking: 1,
    preparing: 1, making: 1, started: 1, done: 1, ready: 1, served: 1, completed: 1,
    cancelled: 1, canceled: 1, refunded: 1, returned: 1 };
L.ctx.KDS_ORDER_STATUSES = Object.assign({ open: 1, active: 1, ordering: 1, sent: 1,
    accepted: 1, paid: 1, closed: 1, checked_out: 1 }, L.ctx.KDS_ITEM_STATUSES);
delete L.ctx.KDS_ORDER_STATUSES.returned;
Object.assign(L.ctx, { kdsParse:L.kdsParse, kdsOrderId:L.kdsOrderId, kdsItemId:L.kdsItemId, kdsItemsOf:L.kdsItemsOf, kdsMarkItemUrged:L.kdsMarkItemUrged, kdsIsUrged:L.kdsIsUrged, kdsSetMeta:L.kdsSetMeta, kdsGetMeta:L.kdsGetMeta, kdsSetState:L.kdsSetState, kdsGetOrders:L.kdsGetOrders, kdsGetHistory:L.kdsGetHistory, kdsAddEvent:L.kdsAddEvent, kdsItemStatus:L.kdsItemStatus, kdsGetItem:L.kdsGetItem, kdsUrge:L.kdsUrge, kdsEventRow:L.kdsEventRow, kdsPeekEvents:L.kdsPeekEvents, kdsClaimEvents:L.kdsClaimEvents, kdsAckEvents:L.kdsAckEvents, kdsReleaseEvents:L.kdsReleaseEvents, kdsPollEvents:L.kdsPollEvents, nonceHash:L.nonceHash, nonceTtl:L.nonceTtl, nonceConsume:L.nonceConsume, nonceStore:L.nonceStore, nonceTake:L.nonceTake, kdsTokenHash:L.kdsTokenHash, kdsDeviceRow:L.kdsDeviceRow, kdsGetDevice:L.kdsGetDevice, kdsApproveDevice:L.kdsApproveDevice, kdsUpsertEmployees:L.kdsUpsertEmployees, kdsGetEmployee:L.kdsGetEmployee, kdsRejectDevice:L.kdsRejectDevice, kdsRevokeDeviceToken:L.kdsRevokeDeviceToken, kdsListDevices:L.kdsListDevices, kdsDeviceByToken:L.kdsDeviceByToken, kdsInfo:L.kdsInfo });
L.kdsParse = function (...a) { return L.ctx.kdsParse(...a); };
L.kdsOrderId = function (...a) { return L.ctx.kdsOrderId(...a); };
L.kdsItemId = function (...a) { return L.ctx.kdsItemId(...a); };
L.kdsItemsOf = function (...a) { return L.ctx.kdsItemsOf(...a); };
L.kdsMarkItemUrged = function (...a) { return L.ctx.kdsMarkItemUrged(...a); };
L.kdsIsUrged = function (...a) { return L.ctx.kdsIsUrged(...a); };
L.kdsSetMeta = function (...a) { return L.ctx.kdsSetMeta(...a); };
L.kdsGetMeta = function (...a) { return L.ctx.kdsGetMeta(...a); };
L.kdsSetState = function (...a) { return L.ctx.kdsSetState(...a); };
L.kdsGetOrders = function (...a) { return L.ctx.kdsGetOrders(...a); };
L.kdsGetHistory = function (...a) { return L.ctx.kdsGetHistory(...a); };
L.kdsAddEvent = function (...a) { return L.ctx.kdsAddEvent(...a); };
L.kdsItemStatus = function (...a) { return L.ctx.kdsItemStatus(...a); };
L.kdsGetItem = function (...a) { return L.ctx.kdsGetItem(...a); };
L.kdsUrge = function (...a) { return L.ctx.kdsUrge(...a); };
L.kdsEventRow = function (...a) { return L.ctx.kdsEventRow(...a); };
L.kdsPeekEvents = function (...a) { return L.ctx.kdsPeekEvents(...a); };
L.kdsClaimEvents = function (...a) { return L.ctx.kdsClaimEvents(...a); };
L.kdsAckEvents = function (...a) { return L.ctx.kdsAckEvents(...a); };
L.kdsReleaseEvents = function (...a) { return L.ctx.kdsReleaseEvents(...a); };
L.kdsPollEvents = function (...a) { return L.ctx.kdsPollEvents(...a); };
L.nonceHash = function (...a) { return L.ctx.nonceHash(...a); };
L.nonceTtl = function (...a) { return L.ctx.nonceTtl(...a); };
L.nonceConsume = function (...a) { return L.ctx.nonceConsume(...a); };
L.nonceStore = function (...a) { return L.ctx.nonceStore(...a); };
L.nonceTake = function (...a) { return L.ctx.nonceTake(...a); };
L.kdsTokenHash = function (...a) { return L.ctx.kdsTokenHash(...a); };
L.kdsDeviceRow = function (...a) { return L.ctx.kdsDeviceRow(...a); };
L.kdsGetDevice = function (...a) { return L.ctx.kdsGetDevice(...a); };
L.kdsApproveDevice = function (...a) { return L.ctx.kdsApproveDevice(...a); };
L.kdsUpsertEmployees = function (...a) { return L.ctx.kdsUpsertEmployees(...a); };
L.kdsGetEmployee = function (...a) { return L.ctx.kdsGetEmployee(...a); };
L.kdsRejectDevice = function (...a) { return L.ctx.kdsRejectDevice(...a); };
L.kdsRevokeDeviceToken = function (...a) { return L.ctx.kdsRevokeDeviceToken(...a); };
L.kdsListDevices = function (...a) { return L.ctx.kdsListDevices(...a); };
L.kdsDeviceByToken = function (...a) { return L.ctx.kdsDeviceByToken(...a); };
L.kdsInfo = function (...a) { return L.ctx.kdsInfo(...a); };
}
module.exports = function register(ctx){var L={__this:this,__args:arguments};L.ctx=ctx;var __hs=[__fsc1076,__fsc1077,__fsc1078,__fsc1079,__fsc1080,__fsc1081,__fsc1082,__fsc1083,__fsc1084,__fsc1085,__fsc1086,__fsc1087,__fsc1088,__fsc1089,__fsc1090];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}};
