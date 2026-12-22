      if (req.method === 'GET' && pathname === '/waiter/pay/query') {
        const outNo = String(url.searchParams.get('out_trade_no') || '');
        const rec = db && db.waiterPayGet ? db.waiterPayGet(outNo).order : null;
        if (!rec) return kdsHttpSend(res, 404, { ok: false, error: 'order_not_found' });
        const _qinfo = waiterPermsFor(device.emp_no, waiterSnap(db).snap, '');
        const _qtbl = ((waiterSnap(db).snap.tables) || [])
          .find(t => String(t.id) === String(rec.table_id));
        // 82+97: 支付单归属校验: 本人+同设备, 或有结账权且负责该桌者
        // (97 同桌 pending 跨服务员复用后, 复用者必须能轮询该单; 无结账权/不负责该桌仍拒)
        let _recDev = '';
        try { _recDev = String((JSON.parse(rec.json || '{}') || {}).device_id || ''); } catch (e) {}
        const _owner = !!rec.emp_no && String(rec.emp_no) === String(device.emp_no || '')
          && (!_recDev || _recDev === String(device.device_id || ''));
        const _tableScoped = _qinfo.perms.checkout
          && waiterScopeOk(_qinfo, _qtbl || { id: rec.table_id, area: '' });
        if (!_owner && !_tableScoped)
          return kdsHttpSend(res, 403, { ok: false, error: 'not_your_order' });
        if (rec.status === 'paid') return kdsHttpSend(res, 200, { ok: true, status: 'paid', amount_fen: rec.amount_fen });
        const cfg = payCfg();
        if (!cfg) return kdsHttpSend(res, 503, { ok: false, error: 'pay_not_configured' });
        try {
          const d = await payChannelCall(cfg, '/pay/query', { merchant_id: cfg.merchant_id, out_trade_no: outNo });
          if (d.status === 'paid') {
            const mr = db.waiterPayMarkPaid(outNo, d.trade_no || '', payAmountFen(d));
            if (!mr || !mr.ok) return kdsHttpSend(res, 409, { ok: false,
              error: (mr && mr.error) || 'mark_paid_failed', status: 'pending', amount_fen: rec.amount_fen });
          }
          return kdsHttpSend(res, 200, { ok: true, status: d.status || 'pending', amount_fen: rec.amount_fen });
        } catch (e) { return kdsHttpSend(res, 502, { ok: false, error: String((e && e.message) || e) }); }
      }
      return kdsHttpSend(res, 404, { ok: false, error: 'not_found' });
    }
    if (req.method === 'GET' && pathname === '/kds/ping') {
      return kdsHttpSend(res, 200, { ok: true, app: 'dianshichengjin-pos', pos_id: ctx.kdsPosId, store_name: ctx.kdsStoreName });
    }
    if (req.method === 'POST' && pathname === '/kds/pair') {
      // 兼容口: 无收银确认步骤, 不建 pending、不产生 pair-request 事件。
      // 已员工登录的设备回现有 token; 未登录一律引导走 /kds/login。
      const body = await kdsReadBody(req);
      const deviceId = String((body && body.device_id) || '').trim().slice(0, 128);
      if (!deviceId) return kdsHttpSend(res, 400, { ok: false, error: 'missing device_id' });
      const known = kdsDeviceStatus(deviceId);
      if (known && known.status === 'approved') {
        // 安全: pair不凭device_id发token, 必须员工PIN登录(/kds/login)签发
        return kdsHttpSend(res, 200, { ok: true, status: 'login_required', pos_id: ctx.kdsPosId, store_name: ctx.kdsStoreName });
      }
      return kdsHttpSend(res, 200, { ok: true, status: 'login_required', pos_id: ctx.kdsPosId, store_name: ctx.kdsStoreName });
    }
    if (req.method === 'POST' && pathname === '/kds/login-challenge') {
      const body = await kdsReadBody(req);
      const empNo = String((body && body.emp_no) || '').trim().slice(0, 64);
      const deviceId = String((body && body.device_id) || '').trim().slice(0, 128);
      if (!empNo || !deviceId) return kdsHttpSend(res, 400, { ok: false, error: 'missing emp_no/device_id' });
      return kdsHttpSend(res, 200, kdsIssueChallenge('kds', empNo, deviceId));
    }
    if (req.method === 'POST' && pathname === '/kds/login') {
      // KDS 主走员工登录(权限只划单: token 仅 orders/item-status/urge); pair 保留兼容
      const body = await kdsReadBody(req);
      const station = String((body && body.station) || '').trim().slice(0, 64);
      const deviceName = String((body && (body.device_name || body.name)) || '').trim().slice(0, 128);
      const v = await kdsLoginVerify('kds', body, req);
      if (!v.ok) return kdsHttpSend(res, v.code, { ok: false, error: v.error });
      const db = kdsDb();
      const token = ctx.kdsCrypto.randomBytes(32).toString('hex');
      let saved = false;
      if (db) {
        const r = db.kdsApproveDevice(v.deviceId, deviceName || v.deviceId, token, v.empNo, station);
        if (r && r.ok) saved = true;
        else kdsLog('登录设备落库失败: ' + String((r && r.error) || 'unknown'));
      }
      ctx.kdsMem.devices.set(v.deviceId, { device_id: v.deviceId, name: deviceName || v.deviceId,
        device_name: deviceName || v.deviceId, token_hash: kdsTokenHash(token),
        status: 'approved', emp_no: v.empNo, station, approved_at: Date.now(), updated_at: Date.now() });
      return kdsHttpSend(res, 200, Object.assign({ ok: true,
        employee: { emp_no: v.emp.emp_no, name: v.emp.name || '' },
        station, store_name: ctx.kdsStoreName, pos_id: ctx.kdsPosId, db: saved },
        kdsLoginTokenFields(v, token)));
    }
    if (req.method === 'GET' && pathname === '/kds/pair-status') {
      const deviceId = String(url.searchParams.get('device_id') || '').trim().slice(0, 128);
      if (!deviceId) return kdsHttpSend(res, 400, { ok: false, error: 'missing device_id' });
      const known = kdsDeviceStatus(deviceId);
      if (!known) return kdsHttpSend(res, 200, { ok: true, status: 'unknown', pos_id: ctx.kdsPosId, store_name: ctx.kdsStoreName });
      const out = { ok: true, status: known.status, pos_id: ctx.kdsPosId, store_name: ctx.kdsStoreName };
      // 安全: pair-status永不返回token
      return kdsHttpSend(res, 200, out);
    }
    if (pathname === '/kds/orders' || pathname === '/kds/history' || pathname === '/kds/item-status' || pathname === '/kds/urge' || pathname === '/kds/logout') {
      const device = await kdsAuthDevice(req, pathname + url.search);
      if (!device || device.station === 'waiter')
        return kdsHttpSend(res, 401, { ok: false, error: 'unauthorized' });
      if (req.method === 'POST' && pathname === '/kds/logout') {
        const db = kdsDb();
        if (db && db.kdsRevokeDeviceToken) db.kdsRevokeDeviceToken(device.device_id);
        const _m = ctx.kdsMem.devices.get(device.device_id);
        if (_m) { _m.token = ''; _m.token_hash = ''; }
        return kdsHttpSend(res, 200, { ok: true });
      }
      if (req.method === 'GET' && pathname === '/kds/orders') {
        const db = kdsDb();
        let orders = null;
        if (db) {
          const r = db.kdsGetOrders(); // 从同库 kds_local_orders/items 读
          if (r && r.ok) orders = r.orders;
          else kdsLog('读KDS订单表失败: ' + String((r && r.error) || 'unknown'));
        }
        if (!orders) orders = ctx.kdsMem.orders;
        orders = kdsFilterOrdersByStation(orders, kdsStationScope(device)); // T412
        return kdsHttpSend(res, 200, { ok: true, orders, pos_id: ctx.kdsPosId, store_name: ctx.kdsStoreName, ts: Date.now() });
      }
      if (req.method === 'GET' && pathname === '/kds/history') {
        /* T415 历史查询(只读已结单): 鉴权同 orders, 按档口过滤, 分页+since时间窗 */
        const db = kdsDb();
        const limit = Math.max(1, Math.min(200, parseInt(url.searchParams.get('limit'), 10) || 50));
        const offset = Math.max(0, parseInt(url.searchParams.get('offset'), 10) || 0);
        const since = Math.max(0, parseInt(url.searchParams.get('since'), 10) || 0);
        let orders = [], total = 0;
        if (db && db.kdsGetHistory) {
          const r = db.kdsGetHistory({ limit, offset, since, station: kdsStationScope(device) });
          if (r && r.ok) { orders = r.orders; total = r.total; }
          else kdsLog('读KDS历史失败: ' + String((r && r.error) || 'unknown'));
        } else {
          const all = (ctx.kdsMem.orders || []).filter(o => o && o.status === 'checked_out'
            && (!since || (o.checked_out_at || 0) >= since));
          total = all.length; orders = all.slice(offset, offset + limit);
        }
        orders = kdsFilterOrdersByStation(orders, kdsStationScope(device));
        return kdsHttpSend(res, 200, { ok: true, orders, total, limit, offset,
          pos_id: ctx.kdsPosId, store_name: ctx.kdsStoreName, ts: Date.now() });
      }
      if (req.method === 'POST' && pathname === '/kds/item-status') {
        const body = await kdsReadBody(req);
        const oid = String((body && body.client_order_id) || '').trim();
        const iid = String((body && body.client_item_id) || '').trim();
        const status = String((body && body.status) || '').trim().slice(0, 64);
        if (!oid || !iid || !status) return kdsHttpSend(res, 400, { ok: false, error: 'missing client_order_id/client_item_id/status' });
        if (!['pending','cooking','done','served','returned'].includes(status))
          return kdsHttpSend(res, 400, { ok: false, error: 'bad_status' }); // 80 状态白名单
        const db = kdsDb();
        const _scope = kdsStationScope(device);
        if (_scope && db && db.kdsGetItem) { // T412 跨档口划菜拦截
          const gi = db.kdsGetItem(oid, iid);
          const ist = gi && gi.item ? kdsStationOf(gi.item) : '';
          if (ist && ist !== _scope)
            return kdsHttpSend(res, 403, { ok: false, error: 'station_not_assigned', station: ist });
        }
        let done = false, duplicate = false;
        if (db) {
          const r = db.kdsItemStatus(oid, iid, status, device.device_id, device.emp_no || ''); // T407幂等/T408 rank守卫在库层
          if (r && r.ok) { done = true; duplicate = !!r.duplicate; }
          else if (r && r.error === 'bad_status') return kdsHttpSend(res, 400, { ok: false, error: 'bad_status' });
          else if (r && r.error === 'unknown_item') return kdsHttpSend(res, 404, { ok: false, error: 'unknown_item' });
          else if (r && r.error === 'status_regression')
            return kdsHttpSend(res, 409, { ok: false, error: 'status_regression', status: r.status || '' });
          else kdsLog('item-status落库失败: ' + String((r && r.error) || 'unknown'));
        }
        const mo = kdsFindMemOrder(oid); // 内存镜像同步, 库恢复/兜底时一致
        if (mo && Array.isArray(mo.items)) {
          const mi = mo.items.find(x => x && String(x.client_item_id != null ? x.client_item_id : x.id) === iid);
          if (mi) {
            const ist2 = kdsStationOf(mi);
            if (_scope && ist2 && ist2 !== _scope && !db)
              return kdsHttpSend(res, 403, { ok: false, error: 'station_not_assigned', station: ist2 });
            if (!db) { // 无库兜底同守卫: 同状态幂等/不回退
              const RANK = { pending: 0, cooking: 1, done: 2, served: 3 };
              const cur = String(mi.status || 'pending');
              if (cur === status) { duplicate = true; done = true; }
              else if (status === 'returned' ? cur === 'served'
                  : cur === 'returned' ? status === 'served'
                  : (RANK[status] != null && RANK[cur] != null && RANK[status] < RANK[cur]))
                return kdsHttpSend(res, 409, { ok: false, error: 'status_regression', status: cur });
              else { mi.status = status; done = true; }
            } else if (done) mi.status = status;
          }
        }
        if (!done) return kdsHttpSend(res, 404, { ok: false, error: 'unknown_item' });
        if (!db && !duplicate) kdsQueueMemEvent({ type: 'item-status', client_order_id: oid, client_item_id: iid, status, device_id: device.device_id, emp_no: device.emp_no || '' });
        return kdsHttpSend(res, 200, { ok: true, duplicate });
      }
      if (req.method === 'POST' && pathname === '/kds/urge') {
        const body = await kdsReadBody(req);
        const oid = String((body && body.client_order_id) || '').trim();
        if (!oid) return kdsHttpSend(res, 400, { ok: false, error: 'missing client_order_id' });
        const db = kdsDb();
        const _uscope = kdsStationScope(device);
        if (_uscope && db && db.kdsGetOrders) { // T412 本档口无菜的单不许催
          const go = db.kdsGetOrders();
          const ord = go && go.ok ? (go.orders || []).find(o => String(o.client_order_id) === oid) : null;
          if (ord && Array.isArray(ord.items) && ord.items.length
              && !ord.items.some(it => { const s2 = kdsStationOf(it); return !s2 || s2 === _uscope; }))
            return kdsHttpSend(res, 403, { ok: false, error: 'station_not_assigned' });
        }
        let done = false;
        if (db) {
          const r = db.kdsUrge(oid, device.device_id, device.emp_no || ''); // 更新表+写events表(带emp_no)
          if (r && r.ok) done = true;
          else if (r && r.error === 'unknown_order') return kdsHttpSend(res, 404, { ok: false, error: 'unknown_order' });
          else kdsLog('urge落库失败: ' + String((r && r.error) || 'unknown'));
        }
        const mo = kdsFindMemOrder(oid);
        if (mo) {
          mo.urge_count = (mo.urge_count || 0) + 1; mo.urged_at = Date.now(); mo.urgent = true; mo.urged = true;
          if (Array.isArray(mo.items)) for (const it of mo.items) {
            if (!it || typeof it !== 'object') continue;
            it.urged = true;
            it.data = Object.assign({}, (it.data && typeof it.data === 'object') ? it.data : {}, { urged: true });
          }
          done = true;
        }
        if (!done) return kdsHttpSend(res, 404, { ok: false, error: 'unknown_order' });
        if (!db) kdsQueueMemEvent({ type: 'urge', client_order_id: oid, device_id: device.device_id, emp_no: device.emp_no || '' });
        return kdsHttpSend(res, 200, { ok: true });
      }
      return kdsHttpSend(res, 405, { ok: false, error: 'method_not_allowed' });
    }
    if (pathname === '/mm' || pathname.startsWith('/mm/'))
      return mmHttpHandler(req, res, pathname);
    return kdsHttpSend(res, 404, { ok: false, error: 'not_found' });
  } catch (e) {
    const msg = String((e && e.message) || e);
    if (msg === 'bad_json' || msg === 'body_too_large') return kdsHttpSend(res, 400, { ok: false, error: msg });
    kdsLog('HTTP处理失败: ' + msg);
    return kdsHttpSend(res, 500, { ok: false, error: 'internal' });
  }
}
function kdsStartHttp() {
  if (ctx.kdsHttpServer || ctx.kdsLanStopping) return;
  try {
    const server = ctx.http.createServer((req, res) => { kdsHttpHandler(req, res); });
    ctx.kdsHttpServer = server;
    server.on('error', (err) => {
      kdsLog('HTTP ' + ctx.KDS_HTTP_PORT + ' 启动失败(端口占用?): ' + String((err && err.message) || err));
      if (ctx.kdsHttpServer === server) ctx.kdsHttpServer = null;
      if (!ctx.kdsLanStopping && !ctx.kdsHttpRetryTimer) {
        ctx.kdsHttpRetryTimer = setTimeout(() => { ctx.kdsHttpRetryTimer = null; kdsStartHttp(); }, 15000);
        if (ctx.kdsHttpRetryTimer.unref) ctx.kdsHttpRetryTimer.unref();
      }
    });
    server.listen(ctx.KDS_HTTP_PORT, '0.0.0.0', () => {
      try { console.log('[kds-lan] HTTP listening ' + ctx.KDS_HTTP_PORT + ' pos_id=' + ctx.kdsPosId); } catch (e) {}
    });
  } catch (e) {
    ctx.kdsHttpServer = null;
    kdsLog('HTTP启动失败: ' + String((e && e.message) || e));
  }
}
function kdsStartLan() {
  if (ctx.kdsLanStarted || !ctx.gotSingleLock) return;
  ctx.kdsLanStarted = true;
  ctx.kdsLanStopping = false;
  try { kdsEnsureIdentity(); } catch (e) {}
  kdsStartHttp();
  kdsStartUdp();
}
app.on('before-quit', () => {
  ctx.kdsLanStopping = true;
  try { if (ctx.kdsUdpTimer) clearInterval(ctx.kdsUdpTimer); } catch (e) {}
  try { if (ctx.kdsHttpRetryTimer) clearTimeout(ctx.kdsHttpRetryTimer); } catch (e) {}
  try { if (ctx.kdsUdpRetryTimer) clearTimeout(ctx.kdsUdpRetryTimer); } catch (e) {}
  try { if (ctx.kdsUdpSocket) ctx.kdsUdpSocket.close(); } catch (e) {}
  try { if (ctx.kdsHttpServer) ctx.kdsHttpServer.close(); } catch (e) {}
  ctx.kdsUdpSocket = null; ctx.kdsHttpServer = null;
});
// ---- 多机: 主机/副机(完整系统, 登录账号决定权限) ----
// 主机数据权威(同一 SQLite), 副机经局域网 HTTP 17888 /mm/* 读写主机,
// 字段级 CAS 同步(db.js mm* 方法)。副机填连接码验证通过直接连,
// 不需主机确认; 主机设置里看已连副机、可断开。本机角色/主机地址/
// token 存 userData/multi-machine.json, 不进商家数据、不随备份导出。
Object.assign(ctx, { kdsHttpHandler, kdsStartHttp, kdsStartLan });
kdsHttpHandler = function (...a) { return ctx.kdsHttpHandler(...a); };
kdsStartHttp = function (...a) { return ctx.kdsStartHttp(...a); };
kdsStartLan = function (...a) { return ctx.kdsStartLan(...a); };
};
