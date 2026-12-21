'use strict';
/* split-deep: 原 main.js 第3733-4285行逐字切分 (KDS/服务员 HTTP 处理)
   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */
module.exports = function register(ctx) {
const { app } = ctx;
const kdsAuthDevice = (...a) => ctx.kdsAuthDevice(...a);
const kdsDb = (...a) => ctx.kdsDb(...a);
const kdsDeviceStatus = (...a) => ctx.kdsDeviceStatus(...a);
const kdsEnsureIdentity = (...a) => ctx.kdsEnsureIdentity(...a);
const kdsFilterOrdersByStation = (...a) => ctx.kdsFilterOrdersByStation(...a);
const kdsFindMemOrder = (...a) => ctx.kdsFindMemOrder(...a);
const kdsHttpSend = (...a) => ctx.kdsHttpSend(...a);
const kdsIssueChallenge = (...a) => ctx.kdsIssueChallenge(...a);
const kdsLog = (...a) => ctx.kdsLog(...a);
const kdsLoginTokenFields = (...a) => ctx.kdsLoginTokenFields(...a);
const kdsLoginVerify = (...a) => ctx.kdsLoginVerify(...a);
const kdsQueueMemEvent = (...a) => ctx.kdsQueueMemEvent(...a);
const kdsReadBody = (...a) => ctx.kdsReadBody(...a);
const kdsStartUdp = (...a) => ctx.kdsStartUdp(...a);
const kdsStationOf = (...a) => ctx.kdsStationOf(...a);
const kdsStationScope = (...a) => ctx.kdsStationScope(...a);
const kdsTokenHash = (...a) => ctx.kdsTokenHash(...a);
const lanGuardOk = (...a) => ctx.lanGuardOk(...a);
const mmHttpHandler = (...a) => ctx.mmHttpHandler(...a);
const payAmountFen = (...a) => ctx.payAmountFen(...a);
const payCfg = (...a) => ctx.payCfg(...a);
const payChannelCall = (...a) => ctx.payChannelCall(...a);
const waiterPermsFor = (...a) => ctx.waiterPermsFor(...a);
const waiterSanitizeItems = (...a) => ctx.waiterSanitizeItems(...a);
const waiterScopeOk = (...a) => ctx.waiterScopeOk(...a);
const waiterSnap = (...a) => ctx.waiterSnap(...a);
async function kdsHttpHandler(req, res) {
  try {
    res._dscjReq = req;
    const url = new URL(req.url || '/', 'http://127.0.0.1');
    const pathname = url.pathname.replace(/\/+$/, '') || '/';
    /* T658/T659: 跨站/重绑定防护; /pay/notify 是支付通道公网回调(域名 Host)
       靠 HMAC 签名验, 不走局域网 Host/Origin 规则。 */
    if (pathname !== '/pay/notify' && !lanGuardOk(req))
      return kdsHttpSend(res, 403, { ok: false, error: 'forbidden_origin' });
    if (req.method === 'OPTIONS') return kdsHttpSend(res, 200, { ok: true });
    kdsEnsureIdentity();

    if (req.method === 'POST' && pathname === '/pay/notify') {
      const cfg = payCfg();
      if (!cfg || cfg.mock) return kdsHttpSend(res, 503, { ok: false, error: 'pay_not_configured' });
      const body = await kdsReadBody(req);
      const sign = String(req.headers['x-sign'] || '');
      const expect = ctx.kdsCrypto.createHmac('sha256', String(cfg.api_key)).update(JSON.stringify(body)).digest('hex');
      if (!sign || sign.length !== expect.length ||
          !ctx.kdsCrypto.timingSafeEqual(Buffer.from(sign), Buffer.from(expect)))
        return kdsHttpSend(res, 401, { ok: false, error: 'bad_sign' });
      const db2 = kdsDb();
      if (body.status === 'paid') {
        if (!db2 || !db2.waiterPayMarkPaid)
          return kdsHttpSend(res, 503, { ok: false, error: 'db_unavailable' });
        const mr = db2.waiterPayMarkPaid(String(body.out_trade_no || ''),
          String(body.trade_no || ''), payAmountFen(body));
        if (!mr || !mr.ok) { // 孤儿回调/金额不一致: 不确认收款, 回非200让通道重试, 异常已落事件
          kdsLog('支付回调未确认: ' + String((mr && mr.error) || 'unknown') + ' ' + String(body.out_trade_no || ''));
          return kdsHttpSend(res, mr && mr.error === 'order_not_found' ? 404 : 409,
            { ok: false, error: (mr && mr.error) || 'mark_paid_failed' });
        }
      }
      return kdsHttpSend(res, 200, { ok: true });
    }
    // ---- 服务员点餐网页版(iOS免费PWA): 同一局域网服务, 员工工号登录, 连收银同一数据库 ----
    if (pathname === '/waiter' || pathname.startsWith('/waiter/')) {
      const fsW = require('fs'); const pathW = require('path');
      const sendFile = (file, type) => { try { const buf = fsW.readFileSync(pathW.join(ctx.appDir, file === 'waiter.html' ? pathW.join('renderer', 'modules', 'waiter', file) : file));
        res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache' }); res.end(buf); }
        catch (e) { kdsHttpSend(res, 404, { ok: false, error: 'not_found' }); } };
      if (req.method === 'GET' && (pathname === '/waiter' || pathname === '/waiter/index.html')) return sendFile('waiter.html', 'text/html; charset=utf-8');
      if (req.method === 'GET' && pathname === '/waiter/manifest.webmanifest') {
        res.writeHead(200, { 'Content-Type': 'application/manifest+json; charset=utf-8', 'Cache-Control': 'no-cache' });
        return res.end(JSON.stringify({ name: '服务员点餐', short_name: '服务员点餐', start_url: '/waiter', scope: '/waiter',
          display: 'standalone', orientation: 'portrait', lang: 'zh-CN', background_color: '#141519', theme_color: '#141519',
          icons: [{ src: '/waiter/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
                  { src: '/waiter/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }] })); }
      const iconM = /^\/waiter\/(icon-(?:180|192|512)\.png)$/.exec(pathname);
      if (req.method === 'GET' && iconM) return sendFile(iconM[1], 'image/png');
      if (req.method === 'GET' && pathname === '/waiter/sw.js') {
        res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8', 'Cache-Control': 'no-cache' });
        return res.end("var C='waiter-v2';self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(['/waiter'])}).then(function(){return self.skipWaiting()}))});"
          + "self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});"
          + "self.addEventListener('fetch',function(e){if(e.request.method!=='GET')return;"
          + "e.respondWith(fetch(e.request).catch(function(){return caches.match('/waiter')}))});");
      }
      if (req.method === 'POST' && pathname === '/waiter/login-challenge') {
        const body = await kdsReadBody(req);
        const empNo = String((body && body.emp_no) || '').trim().slice(0, 64);
        const deviceId = String((body && body.device_id) || '').trim().slice(0, 128);
        if (!empNo || !deviceId) return kdsHttpSend(res, 400, { ok: false, error: 'missing emp_no/device_id' });
        return kdsHttpSend(res, 200, kdsIssueChallenge('waiter', empNo, deviceId));
      }
      if (req.method === 'POST' && pathname === '/waiter/login') {
        const body = await kdsReadBody(req);
        const v = await kdsLoginVerify('waiter', body, req);
        if (!v.ok) return kdsHttpSend(res, v.code, { ok: false, error: v.error });
        const db = kdsDb();
        const token = ctx.kdsCrypto.randomBytes(32).toString('hex');
        if (db) db.kdsApproveDevice(v.deviceId, '服务员手机', token, v.empNo, 'waiter');
        ctx.kdsMem.devices.set(v.deviceId, { device_id: v.deviceId, name: '服务员手机',
          token_hash: kdsTokenHash(token), status: 'approved',
          emp_no: v.empNo, station: 'waiter', approved_at: Date.now(), updated_at: Date.now() });
        const _wi = waiterPermsFor(v.empNo, waiterSnap(db).snap, v.emp.title);
        return kdsHttpSend(res, 200, Object.assign({ ok: true, store_name: ctx.kdsStoreName,
          employee: { emp_no: v.emp.emp_no, name: v.emp.name || _wi.name, title: v.emp.title || _wi.title,
            perms: _wi.perms, limits: _wi.limits, areas: _wi.areas, tables: _wi.tables } },
          kdsLoginTokenFields(v, token)));
      }
      const device = await kdsAuthDevice(req, pathname + url.search);
      if (!device || device.station !== 'waiter')
        return kdsHttpSend(res, 401, { ok: false, error: 'unauthorized' });
      const db = kdsDb();
      if (req.method === 'POST' && pathname === '/waiter/logout') {
        // T365: 服务端注销本设备 token, 旧 token 立即失效(复制走的也一样)
        if (db && db.kdsRevokeDeviceToken) db.kdsRevokeDeviceToken(device.device_id);
        const _m = ctx.kdsMem.devices.get(device.device_id);
        if (_m) { _m.token = ''; _m.token_hash = ''; }
        return kdsHttpSend(res, 200, { ok: true });
      }
      if (req.method === 'GET' && pathname === '/waiter/menu') {
        const { snap, updated_at } = waiterSnap(db);
        const info = waiterPermsFor(device.emp_no, snap, '');
        return kdsHttpSend(res, 200, { ok: true, store_name: ctx.kdsStoreName, snapshot_at: updated_at,
          mode: snap.mode || '',
          tables: (snap.tables || []).filter(t => waiterScopeOk(info, t)), /* 103: 只读负责区域桌台 */
          cats: snap.cats || [],
          dishes: snap.dishes || [], noteGroups: snap.noteGroups || [],
          channel: { lan: true, cloud: false },
          me: { emp_no: device.emp_no || '', name: info.name, title: info.title,
            perms: info.perms, limits: info.limits, areas: info.areas, tables: info.tables } });
      }
      if (req.method === 'GET' && pathname === '/waiter/op-status') {
        const ids = String(url.searchParams.get('ids') || '').split(',').filter(Boolean);
        if (!db || !db.waiterOpStatus) return kdsHttpSend(res, 503, { ok: false, error: 'db_unavailable' });
        return kdsHttpSend(res, 200, db.waiterOpStatus(ids, device.emp_no || '')); /* 103: 只查本人单 */
      }
      if (req.method === 'POST' && pathname === '/waiter/op') {
        const body = await kdsReadBody(req);
        if (!db || !db.waiterOpAdd) return kdsHttpSend(res, 503, { ok: false, error: 'db_unavailable' });
        const type = String((body && body.type) || '');
        const opId = String((body && body.op_id) || '').replace(/[^A-Za-z0-9_\-]/g, '').slice(0, 80);
        if (!opId) return kdsHttpSend(res, 400, { ok: false, error: 'missing op_id' });
        const { snap } = waiterSnap(db);
        const info = waiterPermsFor(device.emp_no, snap, '');
        const table = (snap.tables || []).find(t => String(t.id) === String((body && body.table_id) || ''));
        if (!table) return kdsHttpSend(res, 400, { ok: false, error: 'table_not_found' });
        if (!waiterScopeOk(info, table)) return kdsHttpSend(res, 403, { ok: false, error: 'area_not_assigned' });
        const _needMap = { order: 'order', open: 'order', 'delete-new': 'order', urge: 'order',
          wait: 'order', call: 'order', move: 'order', return: 'returnDish', 'checkout-record': 'checkout' };
        const need = Object.prototype.hasOwnProperty.call(_needMap,type) ? _needMap[type] : null;
        if (!need) return kdsHttpSend(res, 400, { ok: false, error: 'bad_type' });
        if (!info.perms[need]) return kdsHttpSend(res, 403, { ok: false, error: 'no_perm', perm: need });
        const base = { op_id: opId, type, table_id: table.id, table_name: table.name,
          emp_no: device.emp_no || '', emp_name: info.name || '', device_id: device.device_id };
        if (type === 'order') {
          const chk = waiterSanitizeItems(snap, body.items);
          if (chk.error) return kdsHttpSend(res, 409, { ok: false, error: chk.error, dish: chk.dish || '' });
          const r = db.waiterAddOrder({ client_order_id: opId, table_id: table.id, table_name: table.name,
            items: chk.items, people: Math.max(0, Math.min(999, parseInt(body.people, 10) || 0)),
            order_note: String(body.order_note || '').slice(0, 200),
            emp_no: base.emp_no, emp_name: base.emp_name, device_id: device.device_id });
          return kdsHttpSend(res, r.ok ? 200 : 500, r);
        }
        let payload = {};
        if (type === 'open') payload = { people: Math.max(1, Math.min(999, parseInt(body.people, 10) || 1)) };
        else if (type === 'return') {
          const reason = String(body.reason || '').slice(0, 60);
          if (!body.item_key) return kdsHttpSend(res, 400, { ok: false, error: 'missing item_key' });
          if (!reason) return kdsHttpSend(res, 400, { ok: false, error: 'missing reason', reasons: ctx.WAITER_RETURN_REASONS });
          payload = { item_key: String(body.item_key).slice(0, 80), reason,
            qty: Math.max(0, Math.min(99, Math.round(+body.qty || 0))) };
        } else if (type === 'delete-new' || type === 'urge' || type === 'wait' || type === 'call') {
          payload = { item_key: String(body.item_key || '').slice(0, 80), on: body.on !== false };
          if (type === 'delete-new' && !payload.item_key)
            return kdsHttpSend(res, 400, { ok: false, error: 'missing item_key' });
        } else if (type === 'move') {
          const dest = (snap.tables || []).find(t => String(t.id) === String(body.to_table_id || ''));
          if (!dest) return kdsHttpSend(res, 400, { ok: false, error: 'dest_not_found' });
          if (String(dest.id) === String(table.id) || dest.status === 'busy')
            return kdsHttpSend(res, 409, { ok: false, error: 'dest_busy', dish: dest.name });
          if (!waiterScopeOk(info, dest)) return kdsHttpSend(res, 403, { ok: false, error: 'area_not_assigned' });
          payload = { to_table_id: dest.id, to_table_name: dest.name };
        } else if (type === 'checkout-record') {
          const method = body.method === 'scan' ? 'scan' : 'cash';
          const amount = Math.round((+table.amount || 0) * 100) / 100;
          if (!(amount > 0)) return kdsHttpSend(res, 400, { ok: false, error: 'amount_zero' });
          let discPct = Math.round(+body.discount_pct || 100);
          if (discPct < 1 || discPct > 100) discPct = 100;
          const discAmt = Math.round(amount * (100 - discPct)) / 100;
          if (discPct < 100) {
            if (!info.perms.discount) return kdsHttpSend(res, 403, { ok: false, error: 'no_perm', perm: 'discount' });
            const lim = info.limits || {};
            if (lim.discMin != null && discPct < +lim.discMin)
              return kdsHttpSend(res, 403, { ok: false, error: 'discount_over_limit', limit: +lim.discMin });
            if (lim.discAmt != null && discAmt > +lim.discAmt + 0.001)
              return kdsHttpSend(res, 403, { ok: false, error: 'discount_amt_over_limit', limit: +lim.discAmt });
          }
          const payable = Math.round((amount - discAmt) * 100) / 100;
          const received = method === 'cash'
            ? Math.round((+body.received || 0) * 100) / 100 : payable;
          if (method === 'cash' && !(received >= payable - 0.001))
            return kdsHttpSend(res, 400, { ok: false, error: 'cash_insufficient', payable, received });
          if (table.waiterPaid) return kdsHttpSend(res, 409, { ok: false, error: 'already_recorded' }); // T388
          payload = { method, amount, discount_pct: discPct, discount_amt: discAmt, payable, received,
            opened_at: String(table.openedAt || '') };
        }
        const r = db.waiterOpAdd(Object.assign({}, base, { payload }));
        return kdsHttpSend(res, r.ok ? 200 : (r.error === 'already_recorded' ? 409 : 500), r);
      }
      if (req.method === 'POST' && pathname === '/waiter/order') {
        const body = await kdsReadBody(req);
        if (!body || !body.table_id || !Array.isArray(body.items) || !body.items.length)
          return kdsHttpSend(res, 400, { ok: false, error: 'missing table_id/items' });
        if (!db || !db.waiterAddOrder) return kdsHttpSend(res, 503, { ok: false, error: 'db_unavailable' });
        const { snap } = waiterSnap(db);
        const info = waiterPermsFor(device.emp_no, snap, '');
        if (!info.perms.order) return kdsHttpSend(res, 403, { ok: false, error: 'no_perm', perm: 'order' });
        const table = (snap.tables || []).find(t => String(t.id) === String(body.table_id));
        if (!table) return kdsHttpSend(res, 400, { ok: false, error: 'table_not_found' });
        if (!waiterScopeOk(info, table)) return kdsHttpSend(res, 403, { ok: false, error: 'area_not_assigned' });
        const chk = waiterSanitizeItems(snap, body.items);
        if (chk.error) return kdsHttpSend(res, 409, { ok: false, error: chk.error, dish: chk.dish || '' });
        const r = db.waiterAddOrder({ client_order_id: String(body.client_order_id || ('waiter-' + Date.now())),
          table_id: table.id, table_name: table.name, items: chk.items,
          people: Math.max(0, Math.min(999, parseInt(body.people, 10) || 0)),
          order_note: String(body.order_note || '').slice(0, 200),
          emp_no: device.emp_no || '', emp_name: info.name || '', device_id: device.device_id });
        return kdsHttpSend(res, r.ok ? 200 : 500, r);
      }

      if (req.method === 'POST' && pathname === '/waiter/pay/create') {
        const body = await kdsReadBody(req);
        const _pinfo = waiterPermsFor(device.emp_no, waiterSnap(db).snap, '');
        if (!_pinfo.perms.checkout) return kdsHttpSend(res, 403, { ok: false, error: 'no_perm', perm: 'checkout' });
        const cfg = payCfg();
        if (!cfg) return kdsHttpSend(res, 503, { ok: false, error: 'pay_not_configured' });
        const snap = ((db && db.waiterGetSnapshot && db.waiterGetSnapshot().snapshot) || {});
        const tbl = (snap.tables || []).find(t => String(t.id) === String(body.table_id || ''));
        if (!tbl) return kdsHttpSend(res, 400, { ok: false, error: 'table_not_found' });
        if (!waiterScopeOk(_pinfo, tbl)) return kdsHttpSend(res, 403, { ok: false, error: 'area_not_assigned' });
        /* 95: 支付通道按折后收款, 折扣权限/上限与 checkout-record 同口径 */
        const _amtYuan = Math.round((+tbl.amount || 0) * 100) / 100;
        let _discPct = Math.round(+body.discount_pct || 100);
        if (_discPct < 1 || _discPct > 100) _discPct = 100;
        const _discAmt = Math.round(_amtYuan * (100 - _discPct)) / 100;
        if (_discPct < 100) {
          if (!_pinfo.perms.discount) return kdsHttpSend(res, 403, { ok: false, error: 'no_perm', perm: 'discount' });
          const _lim = _pinfo.limits || {};
          if (_lim.discMin != null && _discPct < +_lim.discMin)
            return kdsHttpSend(res, 403, { ok: false, error: 'discount_over_limit', limit: +_lim.discMin });
          if (_lim.discAmt != null && _discAmt > +_lim.discAmt + 0.001)
            return kdsHttpSend(res, 403, { ok: false, error: 'discount_amt_over_limit', limit: +_lim.discAmt });
        }
        const amountFen = Math.round(_amtYuan * _discPct);
        if (amountFen <= 0) return kdsHttpSend(res, 400, { ok: false, error: 'amount_zero' });
        /* T379 本桌已记账(waiterPaid)不许再建支付单重复收款, 待收银确认结账 */
        if (tbl.waiterPaid)
          return kdsHttpSend(res, 409, { ok: false, error: 'already_paid',
            amount_fen: amountFen, table_name: tbl.name, status: 'paid' });
        /* 97: 幂等键定单号, 连点/重试同键只建一笔待支付单;
           无键/异键/异服务员同桌已有 pending 时库层复用该单(见 db waiterPayCreate) */
        const _idem = String(body.idem_key || '').slice(0, 120);
        let outNo = _idem
          ? 'DSCJW' + ctx.kdsCrypto.createHash('sha256')
              .update(device.emp_no + '|' + _idem).digest('hex')
              .slice(0, 24).toUpperCase()
          : 'DSCJ' + Date.now().toString(36).toUpperCase()
            + ctx.kdsCrypto.randomBytes(4).toString('hex').toUpperCase();
        // 先落支付记录再调通道: 落库失败/无库一律中止, 绝不先付后记
        if (!db || !db.waiterPayCreate)
          return kdsHttpSend(res, 503, { ok: false, error: 'pay_record_failed' });
        const rec0 = db.waiterPayCreate({ out_trade_no: outNo, table_id: tbl.id,
          table_name: tbl.name, amount_fen: amountFen, channel: cfg.provider || '',
          emp_no: device.emp_no || '',
          json: { device_id: device.device_id || '', discount_pct: _discPct,
            amount_yuan: _amtYuan, idem_key: _idem,
            opened_at: String(tbl.openedAtISO || tbl.openedAt || '') } });
        /* T379 同桌同开台周期已付同额: 库层拦截, 不调通道、不新建 pending */
        if (rec0 && rec0.error === 'already_paid')
          return kdsHttpSend(res, 409, { ok: false, error: 'already_paid',
            out_trade_no: rec0.out_trade_no || '', amount_fen: rec0.amount_fen,
            table_name: tbl.name, status: 'paid' });
        if (!rec0 || !rec0.ok)
          return kdsHttpSend(res, 500, { ok: false, error: 'pay_record_failed', out_trade_no: outNo });
        /* 97: 复用了同桌已有 pending 单时以其单号为准调通道出码(同额);
           金额不一致=桌上已有另一笔待支付, 拒绝第二笔, 不调通道、不新建 */
        if (rec0.out_trade_no) outNo = String(rec0.out_trade_no);
        if (rec0.amount_fen !== amountFen)
          return kdsHttpSend(res, 409, { ok: false,
            error: rec0.reused_pending ? 'pay_pending_exists' : 'pay_amount_changed',
            out_trade_no: outNo, amount_fen: rec0.amount_fen, status: rec0.status || 'pending' });
        if (rec0.duplicate && rec0.status === 'paid')
          return kdsHttpSend(res, 200, { ok: true, duplicate: true,
            out_trade_no: outNo, amount_fen: amountFen, discount_pct: _discPct,
            table_name: tbl.name, status: 'paid' });
        try {
          const d = await payChannelCall(cfg, '/pay/create', { merchant_id: cfg.merchant_id,
            out_trade_no: outNo, amount_fen: amountFen,
            subject: (ctx.kdsStoreName || '点食成金') + ' ' + tbl.name,
            notify_url: cfg.notify_url || '', auth_code: String(body.auth_code || '') || undefined });
          if (d.status === 'paid') {
            const mr = db.waiterPayMarkPaid(outNo, d.trade_no || '', payAmountFen(d));
            if (!mr || !mr.ok) return kdsHttpSend(res, 409, { ok: false,
              error: (mr && mr.error) || 'mark_paid_failed', out_trade_no: outNo,
              amount_fen: amountFen, status: 'pending' });
          }
          return kdsHttpSend(res, 200, { ok: true, duplicate: !!rec0.duplicate,
            reused_pending: !!rec0.reused_pending,
            out_trade_no: outNo, amount_fen: amountFen, discount_pct: _discPct,
            table_name: tbl.name, status: d.status || 'pending',
            qr_image_url: d.qr_image_url || '', code_url: d.code_url || '', mock: !!cfg.mock });
        } catch (e) { return kdsHttpSend(res, 502, { ok: false, error: String((e && e.message) || e), out_trade_no: outNo }); }
      }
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
