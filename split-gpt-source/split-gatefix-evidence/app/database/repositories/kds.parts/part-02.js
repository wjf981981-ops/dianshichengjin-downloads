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
