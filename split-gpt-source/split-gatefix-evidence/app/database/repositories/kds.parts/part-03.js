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
