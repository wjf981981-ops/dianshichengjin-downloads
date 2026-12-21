'use strict';
/* split-deep: 原 db.js 第2208-2869行逐字切分 (KDS 订单/事件/设备/员工)
   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */
module.exports = function register(ctx) {
const { crypto, dbPath, sha256 } = ctx;
const pruneEventTables = (...a) => ctx.pruneEventTables(...a);
const waiterSetSnapshot = (...a) => ctx.waiterSetSnapshot(...a);
const writeTx = (...a) => ctx.writeTx(...a);
  function kdsParse(s, fb) { try { const v = JSON.parse(s); return v && typeof v === 'object' ? v : fb; } catch (e) { return fb; } }
  function kdsOrderId(o) {
    const v = o && (o.client_order_id != null ? o.client_order_id
      : o.id != null ? o.id : o.order_id != null ? o.order_id : o.orderId);
    return v == null || String(v) === '' ? '' : String(v);
  }
  function kdsItemId(it, oid, idx) {
    const v = it && (it.client_item_id != null ? it.client_item_id
      : it.id != null ? it.id : it.item_id != null ? it.item_id : it.itemId);
    return v == null || String(v) === '' ? oid + ':' + idx : String(v);
  }
  function kdsItemsOf(o) {
    for (const k of ['items', 'dishes', 'lines', 'orderItems']) {
      if (Array.isArray(o[k])) return { key: k, items: o[k] };
    }
    return { key: 'items', items: null }; // 无菜品字段: 不动已有菜品行
  }
  /* 催菜徽标: KDS页只认菜品 data.urged, 订单/菜品顶层 urged 一并带上, 轮询不消失 */
  function kdsMarkItemUrged(it) {
    if (!it || typeof it !== 'object') return it;
    it.urged = true;
    it.data = Object.assign({}, (it.data && typeof it.data === 'object') ? it.data : {}, { urged: true });
    return it;
  }
  function kdsIsUrged(o, urgeCount, urgedAt) {
    return (urgeCount || 0) > 0 || !!urgedAt
      || !!(o && (o.urged || o.urgent || (o.urge_count || 0) > 0));
  }
  ctx.KDS_RANK = { pending: 0, new: 0, waiting: 0, queued: 0, cooking: 1, preparing: 1, making: 1, started: 1, done: 2, ready: 2, served: 3, completed: 3, cancelled: 3, canceled: 3, refunded: 3 };
  /* 审计189: KDS 批量(setState)与单菜(itemStatus)同口径状态白名单。
     单菜口只认 pending/cooking/done/served/returned; 批量口收银快照另有
     历史别名(new/waiting/ready 等, KDS_RANK 已认)与订单 open/checked_out,
     白名单外一律跳过不落库并计 skipped/回报 rejected, 不冲掉已有好单。 */
  ctx.KDS_ITEM_STATUSES = { pending: 1, new: 1, waiting: 1, queued: 1, cooking: 1,
    preparing: 1, making: 1, started: 1, done: 1, ready: 1, served: 1, completed: 1,
    cancelled: 1, canceled: 1, refunded: 1, returned: 1 };
  ctx.KDS_ORDER_STATUSES = Object.assign({ open: 1, active: 1, ordering: 1, sent: 1,
    accepted: 1, paid: 1, closed: 1, checked_out: 1 }, ctx.KDS_ITEM_STATUSES);
  delete ctx.KDS_ORDER_STATUSES.returned;
  function kdsSetMeta(posId, storeName) {
    try {
      const up = ctx.db.prepare("INSERT INTO meta(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v");
      if (posId) up.run('kds_pos_id', String(posId));
      if (storeName != null && String(storeName) !== '') up.run('kds_store_name', String(storeName));
      return { ok: true };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }
  function kdsGetMeta() {
    try {
      const g = k => { const r = ctx.db.prepare('SELECT v FROM meta WHERE k=?').get(k); return r ? String(r.v || '') : ''; };
      return { ok: true, pos_id: g('kds_pos_id'), store_name: g('kds_store_name'), dbPath };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), pos_id: '', store_name: '', dbPath }; }
  }
  function kdsSetState(state) {
    try {
      const hasOrders = Array.isArray(state) || !!(state && Array.isArray(state.orders));
      const orders = Array.isArray(state) ? state : (hasOrders ? state.orders : []);
      /* 审计189横扫事务: meta/服务员快照与订单同事务落库, 订单失败不留半套 meta */
      const applyMeta = () => {
        if (state && !Array.isArray(state)) {
          kdsSetMeta(state.pos_id, state.store_name);
          if (state.waiter_snapshot) waiterSetSnapshot(state.waiter_snapshot);
        }
      };
      if (!hasOrders) {
        const mtx = writeTx(applyMeta); mtx();
        return { ok: true, orders: 0, items: 0, checkedOut: 0, skipped: 0, metaOnly: true };
      }
      const now = Date.now();
      const storeName = state && !Array.isArray(state) && state.store_name ? String(state.store_name) : '';
      const upOrder = ctx.db.prepare(`INSERT INTO kds_local_orders(client_order_id,status,table_name,store_name,urge_count,urged_at,json,created_at,updated_at,checked_out_at)
        VALUES(?,?,?,?,0,NULL,?,?,?,?) ON CONFLICT(client_order_id) DO UPDATE SET
        status=excluded.status, table_name=excluded.table_name,
        store_name=CASE WHEN excluded.store_name<>'' THEN excluded.store_name ELSE kds_local_orders.store_name END,
        json=excluded.json, updated_at=excluded.updated_at,
        checked_out_at=CASE WHEN excluded.status='checked_out'
          THEN COALESCE(kds_local_orders.checked_out_at, excluded.checked_out_at) ELSE NULL END`);
      const upItem = ctx.db.prepare(`INSERT INTO kds_local_items(client_order_id,client_item_id,name,qty,status,present,json,updated_at)
        VALUES(?,?,?,?,?,1,?,?) ON CONFLICT(client_order_id,client_item_id) DO UPDATE SET
        name=excluded.name, qty=excluded.qty, status=excluded.status, present=1,
        json=excluded.json, updated_at=excluded.updated_at`);
      const qItem = ctx.db.prepare('SELECT status,json FROM kds_local_items WHERE client_order_id=? AND client_item_id=?');
      const qOrder = ctx.db.prepare('SELECT urge_count,urged_at,json FROM kds_local_orders WHERE client_order_id=?');
      let nOrders = 0, nItems = 0, checkedOut = 0, skipped = 0;
      const rejected = [];
      const seenOrders = {};
      const tx = writeTx(() => {
        applyMeta();
        for (const o of orders) {
          if (!o || typeof o !== 'object') { skipped++; continue; }
          const oid = kdsOrderId(o);
          if (!oid) { skipped++; continue; }
          seenOrders[oid] = 1; // 非法状态也算"还在", 不触发消失单 checked_out 误伤已有好单
          const status = String(o.status || 'open');
          if (!ctx.KDS_ORDER_STATUSES[status]) {
            skipped++;
            if (rejected.length < 50) rejected.push({ client_order_id: oid, status, error: 'bad_order_status' });
            continue;
          }
          const copy = Object.assign({}, o, { client_order_id: oid, status });
          /* setState 重推不冲掉催菜: 库里 urge_count/urged_at 或旧 payload urged 任一在, 就注入 urged */
          const prevOrder = qOrder.get(oid);
          const prevOrderJson = prevOrder ? kdsParse(prevOrder.json, {}) : {};
          const orderUrged = kdsIsUrged(o, prevOrder && prevOrder.urge_count, prevOrder && prevOrder.urged_at)
            || kdsIsUrged(prevOrderJson);
          if (orderUrged) {
            copy.urged = true; copy.urgent = true;
            copy.urge_count = Math.max(o.urge_count || 0, (prevOrder && prevOrder.urge_count) || 0, prevOrderJson.urge_count || 0);
            const urgedAt = o.urged_at || (prevOrder && prevOrder.urged_at) || prevOrderJson.urged_at;
            if (urgedAt) copy.urged_at = urgedAt;
            const f0 = kdsItemsOf(copy);
            if (f0.items) copy[f0.key] = f0.items.map(it => kdsMarkItemUrged(Object.assign({}, it)));
          }
          upOrder.run(oid, status,
            String(o.table_name || o.tableName || o.table || ''), storeName,
            JSON.stringify(copy), now, now, status === 'checked_out' ? now : null);
          nOrders++;
          const found = kdsItemsOf(o);
          if (!found.items) continue;
          const seenItems = [];
          found.items.forEach((it, idx) => {
            if (!it || typeof it !== 'object') { skipped++; return; }
            const iid = kdsItemId(it, oid, idx);
            seenItems.push(iid); // 非法菜也算"还在", 不把已有好菜 present 置0
            let st = String(it.status || 'pending');
            const qtyRaw = it.qty != null ? it.qty : it.quantity;
            const qty = qtyRaw == null || qtyRaw === '' ? 0 : +qtyRaw;
            if (!ctx.KDS_ITEM_STATUSES[st] || !isFinite(qty) || qty < 0) {
              skipped++;
              if (rejected.length < 50) rejected.push({ client_order_id: oid, client_item_id: iid,
                status: st, qty: qtyRaw, error: !ctx.KDS_ITEM_STATUSES[st] ? 'bad_item_status' : 'bad_qty' });
              return;
            }
            const prev = qItem.get(oid, iid);
            /* KDS 已推进的状态不被收银旧快照回退(收银 pollEvents 落账后自然一致) */
            if (prev && ctx.KDS_RANK[prev.status] != null && ctx.KDS_RANK[st] != null
              && ctx.KDS_RANK[prev.status] > ctx.KDS_RANK[st]) st = prev.status;
            const prevItemJson = prev ? kdsParse(prev.json, {}) : {};
            const ic = Object.assign({}, it, { client_order_id: oid, client_item_id: iid, status: st });
            if (orderUrged || it.urged || (it.data && it.data.urged)
              || prevItemJson.urged || (prevItemJson.data && prevItemJson.data.urged)) kdsMarkItemUrged(ic);
            upItem.run(oid, iid, String(it.name || it.dish_name || it.title || ''),
              qty, st, JSON.stringify(ic), now);
            nItems++;
          });
          if (seenItems.length) {
            const ph = seenItems.map(() => '?').join(',');
            ctx.db.prepare('UPDATE kds_local_items SET present=0, updated_at=? WHERE client_order_id=? AND client_item_id NOT IN (' + ph + ')')
              .run(now, oid, ...seenItems);
          } else {
            ctx.db.prepare('UPDATE kds_local_items SET present=0, updated_at=? WHERE client_order_id=?').run(now, oid);
          }
        }
        /* 消失的单标记 checked_out, 不删行(同库留痕, KDS 读时只给未结单) */
        const active = ctx.db.prepare("SELECT client_order_id,json FROM kds_local_orders WHERE status<>'checked_out'").all();
        const mark = ctx.db.prepare("UPDATE kds_local_orders SET status='checked_out', checked_out_at=?, updated_at=?, json=? WHERE client_order_id=?");
        for (const r of active) {
          if (seenOrders[r.client_order_id]) continue;
          const j = kdsParse(r.json, { client_order_id: r.client_order_id });
          j.status = 'checked_out';
          mark.run(now, now, JSON.stringify(j), r.client_order_id);
          checkedOut++;
        }
      });
      tx();
      return { ok: true, orders: nOrders, items: nItems, checkedOut, skipped, rejected };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }
  function kdsGetOrders() {
    try {
      const rows = ctx.db.prepare("SELECT * FROM kds_local_orders WHERE status<>'checked_out' ORDER BY created_at ASC, client_order_id ASC").all();
      const qItems = ctx.db.prepare('SELECT * FROM kds_local_items WHERE client_order_id=? AND present=1 ORDER BY rowid ASC');
      const orders = rows.map(r => {
        const o = kdsParse(r.json, { client_order_id: r.client_order_id });
        o.client_order_id = r.client_order_id;
        o.status = r.status;
        if (r.table_name && !o.table_name) o.table_name = r.table_name;
        o.urge_count = r.urge_count || 0;
        if (r.urged_at) o.urged_at = r.urged_at;
        /* 回包注入 urged: 库里已有 urge_count 的旧单轮询后徽标也保留 */
        const orderUrged = kdsIsUrged(o, r.urge_count, r.urged_at);
        if (orderUrged) { o.urged = true; o.urgent = true; }
        const items = qItems.all(r.client_order_id).map(ir => {
          const it = kdsParse(ir.json, {});
          it.client_order_id = ir.client_order_id;
          it.client_item_id = ir.client_item_id;
          it.status = ir.status;
          if (orderUrged || it.urged || (it.data && it.data.urged)) kdsMarkItemUrged(it);
          return it;
        });
        const found = kdsItemsOf(o);
        o.items = items;
        if (found.key !== 'items') o[found.key] = items;
        return o;
      });
      return { ok: true, orders };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), orders: [] }; }
  }
  /* T415 KDS历史查询: 只读已结单(checked_out), 分页+时间窗, 菜品行一并带回 */
  function kdsGetHistory(opts) {
    try {
      opts = opts || {};
      const limit = Math.max(1, Math.min(200, parseInt(opts.limit, 10) || 50));
      const offset = Math.max(0, parseInt(opts.offset, 10) || 0);
      const since = Math.max(0, parseInt(opts.since, 10) || 0);
      let where = since
        ? "status='checked_out' AND COALESCE(checked_out_at,updated_at,0)>=?"
        : "status='checked_out'";
      const args = since ? [since] : [];
      /* 档口过滤下推到查询: 先过滤再分页, 否则凉菜屏翻页会翻到空页/total对不上 */
      const station = String(opts.station || '');
      if (station) {
        where += " AND EXISTS (SELECT 1 FROM kds_local_items i"
          + " WHERE i.client_order_id=kds_local_orders.client_order_id AND i.present=1"
          + " AND (COALESCE(json_extract(i.json,'$.station'),"
          + " json_extract(i.json,'$.data.station'),'')='' "
          + " OR COALESCE(json_extract(i.json,'$.station'),"
          + " json_extract(i.json,'$.data.station'),'')=?))";
        args.push(station);
      }
      const totalRow = ctx.db.prepare('SELECT COUNT(*) AS n FROM kds_local_orders WHERE ' + where).get(...args);
      const rows = ctx.db.prepare('SELECT * FROM kds_local_orders WHERE ' + where
        + ' ORDER BY COALESCE(checked_out_at,updated_at,created_at) DESC, client_order_id DESC LIMIT ? OFFSET ?')
        .all(...args, limit, offset);
      const qItems = ctx.db.prepare('SELECT * FROM kds_local_items WHERE client_order_id=? AND present=1 ORDER BY rowid ASC');
      const orders = rows.map(r => {
        const o = kdsParse(r.json, { client_order_id: r.client_order_id });
        o.client_order_id = r.client_order_id;
        o.status = r.status;
        if (r.table_name && !o.table_name) o.table_name = r.table_name;
        o.urge_count = r.urge_count || 0;
        o.created_at = r.created_at || null;
        o.checked_out_at = r.checked_out_at || null;
        const items = qItems.all(r.client_order_id).map(ir => {
          const it = kdsParse(ir.json, {});
          it.client_order_id = ir.client_order_id;
          it.client_item_id = ir.client_item_id;
          it.status = ir.status;
          return it;
        });
        const found = kdsItemsOf(o);
        o.items = items;
        if (found.key !== 'items') o[found.key] = items;
        return o;
      });
      return { ok: true, orders, total: (totalRow && totalRow.n) || 0, limit, offset };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), orders: [], total: 0 }; }
  }
  function kdsAddEvent(type, payload) {
    try {
      payload = payload && typeof payload === 'object' ? payload : {};
      const ev = Object.assign({}, payload, { type: String(type || payload.type || ''), ts: payload.ts || Date.now() });
      /* 审计189横扫状态: item-status 事件状态同样白名单, 不绕过 kdsItemStatus 落非法状态 */
      if (ev.type === 'item-status' &&
          !['pending','cooking','done','served','returned'].includes(String(ev.status || '')))
        return { ok: false, error: 'bad_status' };
      const r = ctx.db.prepare('INSERT INTO kds_local_events(type,client_order_id,client_item_id,device_id,json,created_at,read_at) VALUES(?,?,?,?,?,?,NULL)')
        .run(ev.type, String(ev.client_order_id || ''), String(ev.client_item_id || ''),
          String(ev.device_id || ''), JSON.stringify(ev), ev.ts);
      /* T718 写入侧也触发清理(poll 不来时未读不无限涨): 每1000条查一次,
         超封顶立即清, 否则走每小时节流。 */
      if (++ctx._evSincePrune >= 1000) {
        ctx._evSincePrune = 0;
        try {
          const c = ctx.db.prepare('SELECT COUNT(*) c FROM kds_local_events WHERE read_at IS NULL').get().c || 0;
          pruneEventTables(c > ctx.KDS_UNREAD_CAP);
        } catch (e) {}
      }
      return { ok: true, id: Number(r.lastInsertRowid), event: Object.assign({ id: Number(r.lastInsertRowid) }, ev) };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }
  function kdsItemStatus(clientOrderId, clientItemId, status, deviceId, empNo) {
    try {
      const oid = String(clientOrderId || ''), iid = String(clientItemId || ''), st = String(status || '');
      if (!oid || !iid || !st) return { ok: false, error: 'missing client_order_id/client_item_id/status' };
      if (!['pending','cooking','done','served','returned'].includes(st))
        return { ok: false, error: 'bad_status' }; // 80: 状态白名单, 任意字符串不落库
      /* 审计189横扫事务: 读当前状态+rank守卫+更新+事件同一 immediate 事务,
         并发两路改状态不基于旧读回退/重复写事件 */
      let out = null;
      const tx = writeTx(() => {
        const row = ctx.db.prepare('SELECT json,status FROM kds_local_items WHERE client_order_id=? AND client_item_id=?').get(oid, iid);
        if (!row) { out = { ok: false, error: 'unknown_item' }; return; }
        /* T407 同状态重复提交幂等: 不写重复事件; T408 rank 守卫: 状态只许前进,
           done/served 不许回退 cooking/pending; returned 可重做(回 pending/cooking/done) */
        const curSt = String(row.status || (kdsParse(row.json, {}) || {}).status || 'pending');
        if (curSt === st) { out = { ok: true, duplicate: true, status: curSt }; return; }
        const RANK = { pending: 0, cooking: 1, done: 2, served: 3 };
        const regress = st === 'returned' ? curSt === 'served'
          : curSt === 'returned' ? st === 'served'
          : (RANK[st] != null && RANK[curSt] != null && RANK[st] < RANK[curSt]);
        if (regress) { out = { ok: false, error: 'status_regression', status: curSt }; return; }
        const now = Date.now();
        const j = kdsParse(row.json, { client_order_id: oid, client_item_id: iid });
        j.status = st;
        ctx.db.prepare('UPDATE kds_local_items SET status=?, json=?, updated_at=? WHERE client_order_id=? AND client_item_id=?')
          .run(st, JSON.stringify(j), now, oid, iid);
        const ev = kdsAddEvent('item-status', { client_order_id: oid, client_item_id: iid, status: st, device_id: String(deviceId || ''), emp_no: String(empNo || ''), ts: now });
        if (!ev.ok) throw new Error(ev.error || 'event_write_failed');
        out = { ok: true, event_id: ev.id || 0 };
      });
      tx();
      return out;
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }
  function kdsGetItem(clientOrderId, clientItemId) {
    try {
      const r = ctx.db.prepare('SELECT json,status FROM kds_local_items WHERE client_order_id=? AND client_item_id=?')
        .get(String(clientOrderId || ''), String(clientItemId || ''));
      if (!r) return { ok: true, item: null };
      const it = kdsParse(r.json, {});
      it.status = r.status;
      it.station = String(it.station || (it.data && it.data.station) || '');
      return { ok: true, item: it };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), item: null }; }
  }
  function kdsUrge(clientOrderId, deviceId, empNo) {
    try {
      const oid = String(clientOrderId || '');
      if (!oid) return { ok: false, error: 'missing client_order_id' };
      /* 审计189横扫事务: 读 urge_count+自增+菜行徽标+事件同一事务, 并发催菜不丢计数 */
      let out = null;
      const tx = writeTx(() => {
        const row = ctx.db.prepare('SELECT json,urge_count FROM kds_local_orders WHERE client_order_id=?').get(oid);
        if (!row) { out = { ok: false, error: 'unknown_order' }; return; }
        const now = Date.now();
        const count = (row.urge_count || 0) + 1;
        const j = kdsParse(row.json, { client_order_id: oid });
        j.urge_count = count; j.urged_at = now; j.urgent = true; j.urged = true;
        const jf = kdsItemsOf(j);
        if (jf.items) jf.items.forEach(it => kdsMarkItemUrged(it));
        ctx.db.prepare('UPDATE kds_local_orders SET urge_count=?, urged_at=?, json=?, updated_at=? WHERE client_order_id=?')
          .run(count, now, JSON.stringify(j), now, oid);
        /* 菜品行 payload 同步 data.urged=true, KDS 轮询 GET /kds/orders 带徽标 */
        const upItemJson = ctx.db.prepare('UPDATE kds_local_items SET json=?, updated_at=? WHERE client_order_id=? AND client_item_id=?');
        for (const ir of ctx.db.prepare('SELECT client_item_id,json FROM kds_local_items WHERE client_order_id=?').all(oid)) {
          const ij = kdsParse(ir.json, {});
          kdsMarkItemUrged(ij);
          upItemJson.run(JSON.stringify(ij), now, oid, ir.client_item_id);
        }
        const ev = kdsAddEvent('urge', { client_order_id: oid, device_id: String(deviceId || ''), emp_no: String(empNo || ''), urge_count: count, ts: now });
        if (!ev.ok) throw new Error(ev.error || 'event_write_failed');
        out = { ok: true, event_id: ev.id || 0, urge_count: count, urged: true };
      });
      tx();
      return out;
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }
  function kdsEventRow(r) {
    const ev = kdsParse(r.json, {});
    ev.id = r.id;
    ev.type = r.type;
    if (r.client_order_id) ev.client_order_id = r.client_order_id;
    if (r.client_item_id) ev.client_item_id = r.client_item_id;
    if (r.device_id) ev.device_id = r.device_id;
    ev.created_at = r.created_at;
    return ev;
  }
  /* 审计classic189 KDS001 两阶段投递: 旧 poll 先标记已读再交给渲染层处理, 处理失败/
     崩溃事件即丢。改为 claim(租约认领, 不标已读)->处理成功 ack(才标已读); 处理失败
     release 立即重投, 崩溃未 ack 租约过期自动重投。main/index 配合: IPC 改 claim,
     渲染层逐条处理成功后 ack(ids,claim_id), 失败 release; 处理须按 event.id 幂等
     (重投可能重复, 与旧 at-most-once 不同, 是 at-least-once)。 */
  function kdsPeekEvents(limit) { // 只看不认领不标记
    try {
      limit = Math.max(1, Math.min(1000, parseInt(limit, 10) || 200));
      const rows = ctx.db.prepare('SELECT * FROM kds_local_events WHERE read_at IS NULL ORDER BY id ASC LIMIT ?').all(limit);
      return { ok: true, events: rows.map(kdsEventRow) };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), events: [] }; }
  }
  function kdsClaimEvents(limit, leaseMs) {
    try {
      limit = Math.max(1, Math.min(1000, parseInt(limit, 10) || 200));
      const lease = Math.max(200, Math.min(600000, parseInt(leaseMs, 10) || 30000));
      const now = Date.now(), until = now + lease;
      const claimId = crypto.randomBytes(12).toString('hex');
      let events = [];
      const tx = writeTx(() => {
        const rows = ctx.db.prepare('SELECT * FROM kds_local_events WHERE read_at IS NULL ' +
          'AND (claimed_until IS NULL OR claimed_until<=?) ORDER BY id ASC LIMIT ?').all(now, limit);
        const claim = ctx.db.prepare('UPDATE kds_local_events SET claimed_until=?, claim_id=? ' +
          'WHERE id=? AND read_at IS NULL AND (claimed_until IS NULL OR claimed_until<=?)');
        for (const r of rows)
          if (claim.run(until, claimId, r.id, now).changes) events.push(kdsEventRow(r));
      });
      tx();
      pruneEventTables(false);
      return { ok: true, events, claim_id: claimId, lease_ms: lease, claimed_until: until };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), events: [] }; }
  }
  function kdsAckEvents(ids, claimId) { // 处理成功才标已读; claimId 不符不生效; 幂等
    try {
      const list = (Array.isArray(ids) ? ids : [ids]).map(x => parseInt(x, 10)).filter(x => x > 0).slice(0, 1000);
      let acked = 0;
      const tx = writeTx(() => {
        const now = Date.now();
        const up = claimId
          ? ctx.db.prepare('UPDATE kds_local_events SET read_at=?, claimed_until=NULL, claim_id=\'\' WHERE id=? AND read_at IS NULL AND claim_id=?')
          : ctx.db.prepare('UPDATE kds_local_events SET read_at=?, claimed_until=NULL, claim_id=\'\' WHERE id=? AND read_at IS NULL');
        for (const id of list) acked += claimId ? up.run(now, id, String(claimId)).changes : up.run(now, id).changes;
      });
      tx();
      return { ok: true, acked };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), acked: 0 }; }
  }
  function kdsReleaseEvents(ids, claimId) { // 处理失败释放认领, 立即可重投
    try {
      const list = (Array.isArray(ids) ? ids : [ids]).map(x => parseInt(x, 10)).filter(x => x > 0).slice(0, 1000);
      let released = 0;
      const tx = writeTx(() => {
        const up = claimId
          ? ctx.db.prepare('UPDATE kds_local_events SET claimed_until=NULL, claim_id=\'\' WHERE id=? AND read_at IS NULL AND claim_id=?')
          : ctx.db.prepare('UPDATE kds_local_events SET claimed_until=NULL, claim_id=\'\' WHERE id=? AND read_at IS NULL');
        for (const id of list) released += claimId ? up.run(id, String(claimId)).changes : up.run(id).changes;
      });
      tx();
      return { ok: true, released };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), released: 0 }; }
  }
  /* 旧接口兼容: 默认仍取未读并标记已读(旧 main/index 未接两阶段前行为不变, 勿长期依赖);
     传 {mode:'claim'} 或 {ack:false, leaseMs} 走两阶段认领。 */
  function kdsPollEvents(limit, opts) {
    if (opts && (opts.mode === 'claim' || opts.ack === false))
      return kdsClaimEvents(limit, opts.leaseMs);
    try {
      limit = Math.max(1, Math.min(1000, parseInt(limit, 10) || 200));
      let events = [];
      const tx = writeTx(() => {
        const rows = ctx.db.prepare('SELECT * FROM kds_local_events WHERE read_at IS NULL ORDER BY id ASC LIMIT ?').all(limit);
        const now = Date.now();
        const mark = ctx.db.prepare('UPDATE kds_local_events SET read_at=? WHERE id=? AND read_at IS NULL');
        events = rows.map(r => { mark.run(now, r.id); return kdsEventRow(r); });
      });
      tx();
      pruneEventTables(false);
      return { ok: true, events };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), events: [] }; }
  }
  /* 审计classic189 nonce 防重放持久化: main 原 kdsSignNonces/kdsChallenges 为内存 Map,
     重启即清, 10 分钟窗口内签名可重放。db 侧 auth_nonces 表落库(只存 sha256(scope|key),
     不存原 nonce): 签名 nonce 用 nonceConsume(scope='kds-sign', key=deviceId+'|'+nonce,
     ttl=600000) 原子消费, 重放/重启后重放均拒; 登录 challenge 用 nonceStore/
     nonceTake(scope='kds-challenge', key=nonce, payload=JSON{empNo,deviceId,scope}) 一次性取走。
     main 需把两处 Map 换成本接口才生效。 */
  function nonceHash(scope, key) { return sha256(Buffer.from(String(scope) + '|' + String(key), 'utf8')); }
  function nonceTtl(ttlMs) { return Math.max(1000, Math.min(86400000, parseInt(ttlMs, 10) || 600000)); }
  function nonceConsume(scope, key, ttlMs) {
    try {
      if (!scope || !key) return { ok: false, error: 'missing_scope_or_key' };
      const now = Date.now(), ttl = nonceTtl(ttlMs), kh = nonceHash(scope, key);
      let out = null;
      const tx = writeTx(() => {
        ctx.db.prepare('DELETE FROM auth_nonces WHERE scope=? AND expires_at<=?').run(String(scope), now);
        const r = ctx.db.prepare("INSERT INTO auth_nonces(scope,nonce_key,payload,expires_at,created_at) VALUES(?,?,'',?,?) ON CONFLICT(scope,nonce_key) DO NOTHING")
          .run(String(scope), kh, now + ttl, now);
        out = r.changes ? { ok: true, expires_at: now + ttl } : { ok: false, error: 'nonce_replay' };
      });
      tx();
      return out;
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }
  function nonceStore(scope, key, payload, ttlMs) {
    try {
      if (!scope || !key) return { ok: false, error: 'missing_scope_or_key' };
      const now = Date.now(), ttl = nonceTtl(ttlMs);
      const tx = writeTx(() => {
        ctx.db.prepare('DELETE FROM auth_nonces WHERE scope=? AND expires_at<=?').run(String(scope), now);
        ctx.db.prepare('INSERT INTO auth_nonces(scope,nonce_key,payload,expires_at,created_at) VALUES(?,?,?,?,?) ' +
          'ON CONFLICT(scope,nonce_key) DO UPDATE SET payload=excluded.payload, expires_at=excluded.expires_at')
          .run(String(scope), nonceHash(scope, key),
            typeof payload === 'string' ? payload : JSON.stringify(payload == null ? '' : payload), now + ttl, now);
      });
      tx();
      return { ok: true, expires_at: now + ttl };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }
  function nonceTake(scope, key) { // 一次性: 取走即删, 过期视为不存在
    try {
      if (!scope || !key) return { ok: false, error: 'missing_scope_or_key', payload: null };
      let payload = null;
      const tx = writeTx(() => {
        const kh = nonceHash(scope, key);
        const r = ctx.db.prepare('SELECT payload,expires_at FROM auth_nonces WHERE scope=? AND nonce_key=?')
          .get(String(scope), kh);
        if (r) {
          ctx.db.prepare('DELETE FROM auth_nonces WHERE scope=? AND nonce_key=?').run(String(scope), kh);
          if (r.expires_at > Date.now()) payload = r.payload;
        }
      });
      tx();
      return { ok: true, payload };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), payload: null }; }
  }
  function kdsTokenHash(t){ return t ? require('crypto').createHash('sha256').update(String(t)).digest('hex') : ''; }
  function kdsDeviceRow(r) {
    return r ? { device_id: r.device_id, name: r.name || '', device_name: r.name || '',
      token: '', token_hash: r.token || '', status: r.status || '', approved_at: r.approved_at || null,
      emp_no: r.emp_no || '', station: r.station || '',
      created_at: r.created_at || null, updated_at: r.updated_at || null } : null;
  }
  function kdsGetDevice(deviceId) {
    try {
      const r = ctx.db.prepare('SELECT * FROM kds_local_devices WHERE device_id=?').get(String(deviceId || ''));
      return { ok: true, device: kdsDeviceRow(r) };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), device: null }; }
  }
  function kdsApproveDevice(deviceId, name, token, empNo, station) {
    try {
      const id = String(deviceId || '');
      if (!id) return { ok: false, error: 'missing device_id' };
      const now = Date.now();
      const prev = kdsGetDevice(id).device;
      // pair 确认走 already(不换token); 员工登录带 empNo 每次发新token并记工号/档口
      if (!empNo && prev && prev.status === 'approved' && prev.token_hash) {
        if (name) ctx.db.prepare('UPDATE kds_local_devices SET name=?, updated_at=? WHERE device_id=?').run(String(name), now, id);
        return { ok: true, device: kdsGetDevice(id).device, already: true };
      }
      if (!token) { // 收银审核批准: 只把已存在设备状态改 approved, 不发token(设备重新PIN登录签发)
        if (!prev) return { ok: false, error: 'device_not_found' };
        ctx.db.prepare("UPDATE kds_local_devices SET status='approved', approved_at=?, updated_at=? WHERE device_id=?")
          .run(now, now, id);
        return { ok: true, device: kdsGetDevice(id).device };
      }
      ctx.db.prepare(`INSERT INTO kds_local_devices(device_id,name,token,status,approved_at,created_at,updated_at,emp_no,station)
        VALUES(?,?,?,'approved',?,?,?,?,?) ON CONFLICT(device_id) DO UPDATE SET
        name=excluded.name, token=excluded.token, status='approved',
        approved_at=excluded.approved_at, updated_at=excluded.updated_at,
        emp_no=CASE WHEN excluded.emp_no<>'' THEN excluded.emp_no ELSE kds_local_devices.emp_no END,
        station=CASE WHEN excluded.station<>'' THEN excluded.station ELSE kds_local_devices.station END`)
        .run(id, String(name || (prev && prev.name) || id), kdsTokenHash(token), now, now, now,
          String(empNo || ''), String(station || ''));
      return { ok: true, device: kdsGetDevice(id).device };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }
  /* 员工名册同步: 入参已由主进程把 kds_pin 加盐哈希成 pin_hash/salt(明文不进库)。
     pin_hash/login_key 为空=PIN 已清空/未设, 真清旧哈希(旧密码立即失效)且同事务吊销
     该员工已登录设备 token(只清 token 不改 status: 鉴权认 token_hash 立即踢下线,
     重设 PIN 后同设备可重新登录; 改 rejected 会被登录口永久拦死)。
     名册里消失的员工删行并撤销其设备 token。
     空名册/全无效一律拒绝同步不清库(人员模块异常/未加载完推送不能踢全员), 除非显式 allowEmpty。 */
  function kdsUpsertEmployees(list, opts) {
    try {
      if (!Array.isArray(list)) return { ok: false, error: 'employees not array' };
      const validCount = list.filter(e => e && typeof e === 'object' &&
        String(e.emp_no != null ? e.emp_no : '').trim()).length;
      if (!validCount && !(opts && opts.allowEmpty))
        return { ok: false, error: 'empty_roster_refused', employees: 0, removed: 0 };
      const now = Date.now();
      const seen = [];
      let up = 0;
      const tx = writeTx(() => {
        const stmt = ctx.db.prepare(`INSERT INTO kds_local_employees(emp_no,name,title,dept,pin_hash,salt,updated_at,login_salt,login_key,disabled)
          VALUES(?,?,?,?,?,?,?,?,?,?) ON CONFLICT(emp_no) DO UPDATE SET
          name=excluded.name, title=excluded.title, dept=excluded.dept,
          pin_hash=excluded.pin_hash, salt=excluded.salt,
          login_salt=excluded.login_salt, login_key=excluded.login_key,
          disabled=excluded.disabled,
          updated_at=excluded.updated_at`);
        const finalHasPin = new Map(); // 重复工号以最后一行为准
        const kick = new Set(); // T041改PIN/T029停用/清PIN 都踢已登录 token
        const oldRows = {};
        try { for (const r0 of ctx.db.prepare('SELECT emp_no,pin_hash,login_key,disabled FROM kds_local_employees').all()) oldRows[r0.emp_no] = r0; } catch (e) {}
        for (const e of list) {
          if (!e || typeof e !== 'object') continue;
          const empNo = String(e.emp_no != null ? e.emp_no : '').trim();
          if (!empNo) continue;
          seen.push(empNo);
          const hasPin = !!(String(e.pin_hash || '') || String(e.login_key || ''));
          finalHasPin.set(empNo, hasPin);
          const dis = e.disabled ? 1 : 0;
          const old = oldRows[empNo];
          if (dis) kick.add(empNo);
          if (old && (old.login_key || old.pin_hash)
              && (String(old.login_key || '') !== String(e.login_key || '')
               || String(old.pin_hash || '') !== String(e.pin_hash || ''))) kick.add(empNo); // PIN 变了
          stmt.run(empNo, String(e.name || ''), String(e.title || ''), String(e.dept || ''),
            String(e.pin_hash || ''), String(e.salt || ''), now,
            String(e.login_salt || ''), String(e.login_key || ''), dis);
          up++;
        }
        /* 清 PIN/改 PIN/停用 踢已登录: 设备 token 同事务吊销 */
        let revokedTokens = 0;
        const cleared = Array.from(new Set(
          Array.from(finalHasPin.entries()).filter(([, has]) => !has).map(([n]) => n).concat(Array.from(kick))));
        if (cleared.length) {
          const cph = cleared.map(() => '?').join(',');
          revokedTokens = ctx.db.prepare('UPDATE kds_local_devices SET token=NULL, updated_at=?'
            + " WHERE emp_no IN (" + cph + ") AND token IS NOT NULL AND token<>''")
            .run(now, ...cleared).changes || 0;
        }
        let removed = 0;
        if (seen.length) {
          const ph = seen.map(() => '?').join(',');
          removed = ctx.db.prepare('DELETE FROM kds_local_employees WHERE emp_no NOT IN (' + ph + ')').run(...seen).changes || 0;
          ctx.db.prepare("UPDATE kds_local_devices SET status='rejected', token=NULL, updated_at=? WHERE emp_no<>'' AND emp_no NOT IN (" + ph + ')')
            .run(now, ...seen);
        } else {
          removed = ctx.db.prepare('DELETE FROM kds_local_employees').run().changes || 0;
          ctx.db.prepare("UPDATE kds_local_devices SET status='rejected', token=NULL, updated_at=? WHERE emp_no<>''").run(now);
        }
        return { removed, revokedTokens };
      });
      const r = tx();
      return { ok: true, employees: up, removed: r.removed, revoked_tokens: r.revokedTokens };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }
  function kdsGetEmployee(empNo) {
    try {
      const r = ctx.db.prepare('SELECT * FROM kds_local_employees WHERE emp_no=?').get(String(empNo || ''));
      return { ok: true, employee: r ? { emp_no: r.emp_no, name: r.name || '', title: r.title || '',
        dept: r.dept || '', pin_hash: r.pin_hash || '', salt: r.salt || '',
        login_salt: r.login_salt || '', login_key: r.login_key || '',
        disabled: r.disabled ? 1 : 0, updated_at: r.updated_at || null } : null };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), employee: null }; }
  }
  function kdsRejectDevice(deviceId, name) {
    try {
      const id = String(deviceId || '');
      if (!id) return { ok: false, error: 'missing device_id' };
      const now = Date.now();
      ctx.db.prepare(`INSERT INTO kds_local_devices(device_id,name,token,status,approved_at,created_at,updated_at)
        VALUES(?,?,NULL,'rejected',NULL,?,?) ON CONFLICT(device_id) DO UPDATE SET
        name=CASE WHEN excluded.name<>'' THEN excluded.name ELSE kds_local_devices.name END,
        token=NULL, status='rejected', approved_at=NULL, updated_at=excluded.updated_at`)
        .run(id, String(name || ''), now, now);
      return { ok: true, device: kdsGetDevice(id).device };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }
  /* T365: 退出注销本设备 token(只清 token 不改 status, 重新登录可再签发) */
  function kdsRevokeDeviceToken(deviceId) {
    try {
      const id = String(deviceId || '');
      if (!id) return { ok: false, error: 'missing device_id' };
      const r = ctx.db.prepare('UPDATE kds_local_devices SET token=NULL, updated_at=? WHERE device_id=?')
        .run(Date.now(), id);
      return { ok: true, revoked: r.changes || 0 };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }
  function kdsListDevices() {
    try {
      const rows = ctx.db.prepare('SELECT * FROM kds_local_devices ORDER BY updated_at DESC').all();
      return { ok: true, devices: rows.map(kdsDeviceRow) };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), devices: [] }; }
  }
  function kdsDeviceByToken(token) {
    try {
      if (!token) return { ok: true, device: null };
      const r = ctx.db.prepare("SELECT * FROM kds_local_devices WHERE token=? AND status='approved'").get(kdsTokenHash(token));
      return { ok: true, device: kdsDeviceRow(r) };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), device: null }; }
  }
  function kdsInfo() {
    try {
      const tables = ctx.db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name LIKE 'kds_local_%' ORDER BY name").all().map(r => r.name);
      const c = t => ctx.db.prepare('SELECT COUNT(*) c FROM ' + t).get().c;
      return { ok: true, dbPath, tables, orders: c('kds_local_orders'), items: c('kds_local_items'),
        events: c('kds_local_events'),
        unreadEvents: ctx.db.prepare('SELECT COUNT(*) c FROM kds_local_events WHERE read_at IS NULL').get().c,
        devices: c('kds_local_devices'), employees: c('kds_local_employees') };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), dbPath }; }
  }

Object.assign(ctx, { kdsParse, kdsOrderId, kdsItemId, kdsItemsOf, kdsMarkItemUrged, kdsIsUrged, kdsSetMeta, kdsGetMeta, kdsSetState, kdsGetOrders, kdsGetHistory, kdsAddEvent, kdsItemStatus, kdsGetItem, kdsUrge, kdsEventRow, kdsPeekEvents, kdsClaimEvents, kdsAckEvents, kdsReleaseEvents, kdsPollEvents, nonceHash, nonceTtl, nonceConsume, nonceStore, nonceTake, kdsTokenHash, kdsDeviceRow, kdsGetDevice, kdsApproveDevice, kdsUpsertEmployees, kdsGetEmployee, kdsRejectDevice, kdsRevokeDeviceToken, kdsListDevices, kdsDeviceByToken, kdsInfo });
kdsParse = function (...a) { return ctx.kdsParse(...a); };
kdsOrderId = function (...a) { return ctx.kdsOrderId(...a); };
kdsItemId = function (...a) { return ctx.kdsItemId(...a); };
kdsItemsOf = function (...a) { return ctx.kdsItemsOf(...a); };
kdsMarkItemUrged = function (...a) { return ctx.kdsMarkItemUrged(...a); };
kdsIsUrged = function (...a) { return ctx.kdsIsUrged(...a); };
kdsSetMeta = function (...a) { return ctx.kdsSetMeta(...a); };
kdsGetMeta = function (...a) { return ctx.kdsGetMeta(...a); };
kdsSetState = function (...a) { return ctx.kdsSetState(...a); };
kdsGetOrders = function (...a) { return ctx.kdsGetOrders(...a); };
kdsGetHistory = function (...a) { return ctx.kdsGetHistory(...a); };
kdsAddEvent = function (...a) { return ctx.kdsAddEvent(...a); };
kdsItemStatus = function (...a) { return ctx.kdsItemStatus(...a); };
kdsGetItem = function (...a) { return ctx.kdsGetItem(...a); };
kdsUrge = function (...a) { return ctx.kdsUrge(...a); };
kdsEventRow = function (...a) { return ctx.kdsEventRow(...a); };
kdsPeekEvents = function (...a) { return ctx.kdsPeekEvents(...a); };
kdsClaimEvents = function (...a) { return ctx.kdsClaimEvents(...a); };
kdsAckEvents = function (...a) { return ctx.kdsAckEvents(...a); };
kdsReleaseEvents = function (...a) { return ctx.kdsReleaseEvents(...a); };
kdsPollEvents = function (...a) { return ctx.kdsPollEvents(...a); };
nonceHash = function (...a) { return ctx.nonceHash(...a); };
nonceTtl = function (...a) { return ctx.nonceTtl(...a); };
nonceConsume = function (...a) { return ctx.nonceConsume(...a); };
nonceStore = function (...a) { return ctx.nonceStore(...a); };
nonceTake = function (...a) { return ctx.nonceTake(...a); };
kdsTokenHash = function (...a) { return ctx.kdsTokenHash(...a); };
kdsDeviceRow = function (...a) { return ctx.kdsDeviceRow(...a); };
kdsGetDevice = function (...a) { return ctx.kdsGetDevice(...a); };
kdsApproveDevice = function (...a) { return ctx.kdsApproveDevice(...a); };
kdsUpsertEmployees = function (...a) { return ctx.kdsUpsertEmployees(...a); };
kdsGetEmployee = function (...a) { return ctx.kdsGetEmployee(...a); };
kdsRejectDevice = function (...a) { return ctx.kdsRejectDevice(...a); };
kdsRevokeDeviceToken = function (...a) { return ctx.kdsRevokeDeviceToken(...a); };
kdsListDevices = function (...a) { return ctx.kdsListDevices(...a); };
kdsDeviceByToken = function (...a) { return ctx.kdsDeviceByToken(...a); };
kdsInfo = function (...a) { return ctx.kdsInfo(...a); };
};
