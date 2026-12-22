      }
      const seen = {};
      let up = 0, del = 0;
      const upMember = ctx.db.prepare('INSERT INTO big_members(store_key,id,phone,card_no,name,level,balance,points,total_spent,joined_at,phone_rev,hash,json) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(store_key,id) DO UPDATE SET phone=excluded.phone,card_no=excluded.card_no,name=excluded.name,level=excluded.level,balance=excluded.balance,points=excluded.points,total_spent=excluded.total_spent,joined_at=excluded.joined_at,phone_rev=excluded.phone_rev,hash=excluded.hash,json=excluded.json');
      const upBill = ctx.db.prepare('INSERT INTO big_bills(store_key,id,member_id,member_phone,ts,total,hash,json) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(store_key,id) DO UPDATE SET member_id=excluded.member_id,member_phone=excluded.member_phone,ts=excluded.ts,total=excluded.total,hash=excluded.hash,json=excluded.json');
      const upLedger = ctx.db.prepare('INSERT INTO big_ledger(store_key,id,member_id,member_phone,ts,type,amount,hash,json) VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(store_key,id) DO UPDATE SET member_id=excluded.member_id,member_phone=excluded.member_phone,ts=excluded.ts,type=excluded.type,amount=excluded.amount,hash=excluded.hash,json=excluded.json');
      const tx = writeTx(() => {
        for (const o of arr) {
          if (!o || typeof o !== 'object' || o.id == null) continue;
          const id = String(o.id);
          if (field === 'members' && (id === '' || deadSet[id])) continue;
          if (field !== 'members' && cutoff && rowTs(o) && rowTs(o) < cutoff) continue; // 已归档不回灌
          seen[id] = 1;
          /* 行指纹 = 整行 JSON 哈希: 备注/公司/商品名数量价格等任一字段变化都必须落 big 表,
             只拼关键字段会漏更新(big json 留旧值)。旧指纹行在该字段下次变化时全量重写自愈。 */
          const json = JSON.stringify(o);
          if (useCache && cache.get(id) === json) continue; // 未变更: 免 sha256
          const h = sha256(Buffer.from(json, 'utf8'));
          if (!useCache && existing[id] === h) continue;
          if (field === 'members') upMember.run(key, id, String(o.phone || ''), String(o.cardNo || ''), String(o.name || ''), String(o.level || ''), +o.balance || 0, +o.points || 0, +o.totalSpent || 0, String(o.joinedAt || ''), String(o.phone || '').split('').reverse().join(''), h, json);
          else if (field === 'bills') upBill.run(key, id, bigMemberId(key, o), String(o.memberPhone || ''), rowTs(o), +(o.paid != null ? o.paid : (o.total || o.amount)) || 0, h, json);
          else upLedger.run(key, id, bigMemberId(key, o), String(o.phone || o.memberPhone || ''), rowTs(o), String(o.type || ''), +o.amount || 0, h, json);
          if (useCache) pendingSets.push([id, json]);
          up++;
        }
        /* 会员流水只增不删: 内存截断/归档移出的旧流水在 big_ledger 永久保留,
           物理删除只走显式 archiveOld 归档迁移。否则截断一次历史全丢。 */
        if (!truncOf(field) && field !== 'memberLedger') {
          const delStmt = ctx.db.prepare('DELETE FROM ' + table + ' WHERE store_key=? AND id=?');
          const knownIds = useCache ? [...cache.keys()] : Object.keys(existing);
          for (const id of knownIds) if (!seen[id] && id !== '') { delStmt.run(key, id); if (useCache) pendingDels.push(id); del++; } // ''=哨兵不删
        }
      });
      tx();
      if (useCache) { // 事务落库后才更新缓存
        for (const [id, json] of pendingSets) cache.set(id, json);
        for (const id of pendingDels) cache.delete(id);
      }
      stats[field] = { upserted: up, deleted: del, total: bigCount(key, table) };
    }
    return stats;
  }
  function bigStats(key) {
    try {
      const m = ctx.db.prepare("SELECT COUNT(*) c, COALESCE(SUM(balance),0) bal, COALESCE(SUM(points),0) pts FROM big_members WHERE store_key=? AND id<>''").get(key);
      return { ok: true, members: m.c, memberBalance: m.bal, memberPoints: m.pts,
        bills: bigCount(key, 'big_bills'), ledger: bigCount(key, 'big_ledger'),
        archiveBills: bigCount(key, 'big_archive_bills'), archiveLedger: bigCount(key, 'big_archive_ledger'),
        archiveCutoff: archiveCutoff(key) };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }
  function bigSearch(key, q, limit) {
    try {
      q = String(q || '').trim();
      limit = Math.max(1, Math.min(200, limit || 50));
      if (!q) return { ok: true, rows: [] };
      const clean = q.replace(/[%_]/g, '');
      const seen = {}; const out = [];
      const pushRows = rows => { for (const r of rows) { const o = JSON.parse(r.json);
        if (!seen[o.id]) { seen[o.id] = 1; out.push(o); } } };
      pushRows(ctx.db.prepare('SELECT json FROM big_members WHERE store_key=? AND id<>\'\' AND phone=? LIMIT ?').all(key, q, limit));
      if (out.length < limit) pushRows(ctx.db.prepare('SELECT json FROM big_members WHERE store_key=? AND id<>\'\' AND card_no=? LIMIT ?').all(key, q, limit));
      /* 前缀用范围查询走索引(LIKE 中文前缀不走索引, 千万级实测扫全表) */
      const hi = clean + '\ufffd';
      if (out.length < limit) pushRows(ctx.db.prepare('SELECT json FROM big_members WHERE store_key=? AND id<>\'\' AND phone>=? AND phone<? LIMIT ?').all(key, clean, hi, limit));
      if (out.length < limit) pushRows(ctx.db.prepare('SELECT json FROM big_members WHERE store_key=? AND id<>\'\' AND card_no>=? AND card_no<? LIMIT ?').all(key, clean, hi, limit));
      if (out.length < limit) pushRows(ctx.db.prepare('SELECT json FROM big_members WHERE store_key=? AND id<>\'\' AND name>=? AND name<? LIMIT ?').all(key, clean, hi, limit));
      /* T739 尾号后缀: phone_rev 反转索引做前缀范围查询, 不扫全表 */
      if (!out.length && /^\d{3,}$/.test(clean)) {
        const rev = clean.split('').reverse().join('');
        pushRows(ctx.db.prepare('SELECT json FROM big_members WHERE store_key=? AND id<>\'\' AND phone_rev>=? AND phone_rev<? LIMIT ?').all(key, rev, rev + '\ufffd', limit));
      }
      if (!out.length) { /* 包含匹配(姓名/号码中间段): 先只查 id 走覆盖索引,
          再按 id 取 json, 不再 SELECT json 全表扫(10万会员 P95 670ms 根源) */
        const like = '%' + clean + '%';
        const ids = [];
        for (const col of ['phone', 'name']) {
          for (const r of ctx.db.prepare('SELECT id FROM big_members WHERE store_key=? AND id<>\'\' AND ' + col + ' LIKE ? LIMIT ?').all(key, like, limit))
            if (!ids.includes(r.id)) ids.push(r.id);
          if (ids.length >= limit) break;
        }
        if (ids.length) {
          const ph = ids.map(() => '?').join(',');
          const byId = {};
          for (const r of ctx.db.prepare('SELECT id,json FROM big_members WHERE store_key=? AND id IN (' + ph + ')').all(key, ...ids)) byId[r.id] = r.json;
          pushRows(ids.filter(id => byId[id]).map(id => ({ json: byId[id] })));
        }
      }
      return { ok: true, rows: out.slice(0, limit) };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), rows: [] }; }
  }
  /* T567 游标分页复合游标 (ts,id): 同毫秒批量单翻页不遗漏不重复。
     用法: 第一页不带游标, 后续页传上一页返回的 nextCursor({ts,id}),
     或等价的 beforeTs+beforeId。单独 beforeTs 是严格 ts< 的时间过滤, 不是翻页游标。 */
  function bigPage(key, kind, opts) {
    try {
      opts = opts || {};
      const table = kind === 'ledger' ? (opts.archive ? 'big_archive_ledger' : 'big_ledger')
        : kind === 'members' ? 'big_members'
        : (opts.archive ? 'big_archive_bills' : 'big_bills');
      const limit = Math.max(1, Math.min(1000, opts.limit || 100));
      const offset = Math.max(0, opts.offset || 0);
      let where = 'store_key=?'; const args = [key];
      if (kind === 'members') where += " AND id<>''"; // 哨兵会员不进列表
      if (opts.memberId && kind !== 'members') { where += ' AND member_id=?'; args.push(String(opts.memberId)); }
      if (opts.memberPhone && kind !== 'members') { where += ' AND member_phone=?'; args.push(String(opts.memberPhone)); }
      if (opts.fromTs && kind !== 'members') { where += ' AND ts>=?'; args.push(+opts.fromTs); }
      if (opts.toTs && kind !== 'members') { where += ' AND ts<=?'; args.push(+opts.toTs); }
      const cur = (opts.cursor && typeof opts.cursor === 'object') ? opts.cursor
        : (opts.beforeId != null && opts.beforeTs != null ? { ts: opts.beforeTs, id: opts.beforeId } : null);
      if (cur && kind !== 'members') {
        where += ' AND (ts<? OR (ts=? AND id<?))';
        args.push(+cur.ts, +cur.ts, String(cur.id));
      } else if (opts.beforeTs && kind !== 'members') { where += ' AND ts<?'; args.push(+opts.beforeTs); }
      if (opts.level && kind === 'members') { where += ' AND level=?'; args.push(String(opts.level)); }
      const total = ctx.db.prepare('SELECT COUNT(*) c FROM ' + table + ' WHERE ' + where).get(...args).c;
      const order = kind === 'members' ? 'total_spent DESC, id DESC' : 'ts DESC, id DESC';
      const cols = kind === 'members' ? 'id,json' : 'id,ts,json';
      const rows = ctx.db.prepare('SELECT ' + cols + ' FROM ' + table + ' WHERE ' + where + ' ORDER BY ' + order + ' LIMIT ? OFFSET ?')
        .all(...args, limit, offset);
      const last = rows[rows.length - 1];
      const nextCursor = (kind !== 'members' && last) ? { ts: last.ts, id: last.id } : null;
      return { ok: true, total, limit, offset, nextCursor,
        hasMore: offset + rows.length < total,
        rows: rows.map(r => JSON.parse(r.json)) };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), rows: [], total: 0 }; }
  }
  /* T591 删会员真生效: 落墓碑(旧窗口整存带回也过滤) + state_fields 同步删会员并把其
     账单/流水 memberId 置 ''(账目保留备查) + big 表删行/断关联, 一事务完成。
     不 bump rev: 界面删后紧接着的整存 expectedRev 仍对得上, 墓碑负责防复活。 */
  function bigDeleteMember(key, id) {
    try {
      id = String(id);
      if (!id) return { ok: false, error: 'member_id_required' };
      ensureSentinel(key);
      let removedFromState = 0, detached = 0;
      const tx = writeTx(() => {
        const dead = deletedMembers(key);
        if (!dead.includes(id)) dead.push(id);
        ctx.upKv.run(key + ':deleted_members', JSON.stringify(dead), Date.now());
        for (const field of ['members', 'bills', 'memberLedger']) {
          const row = ctx.db.prepare('SELECT json FROM state_fields WHERE store_key=? AND field=?').get(key, field);
          if (!row) continue;
          let arr; try { arr = JSON.parse(row.json); } catch (e) { continue; }
          if (!Array.isArray(arr)) continue;
          let changed = false;
          if (field === 'members') {
            const before = arr.length;
            arr = arr.filter(m => !(m && String(m.id) === id));
            removedFromState = before - arr.length;
            changed = removedFromState > 0;
          } else {
            for (const o of arr)
              if (o && o.memberId != null && String(o.memberId) === id) {
                o.memberId = ''; o.memberDeleted = true; detached++; changed = true;
              }
          }
          if (changed) {
            const json = JSON.stringify(arr);
            ctx.upField.run(key, field, json, sha256(Buffer.from(json, 'utf8')));
          }
        }
        for (const t of ['big_bills', 'big_ledger', 'big_archive_bills', 'big_archive_ledger'])
          detached += ctx.db.prepare('UPDATE ' + t + " SET member_id='' WHERE store_key=? AND member_id=?").run(key, id).changes || 0;
        ctx.db.prepare('DELETE FROM big_members WHERE store_key=? AND id=?').run(key, id);
      });
      tx();
      ctx._bigRowCache = {}; // 删会员断关联改了 big 行, 行缓存失效重载
      return { ok: true, removedFromState, detached, tombstone: true };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }
  function archiveOld(key, cutoffTs) {
    try {
      cutoffTs = +cutoffTs || 0;
      if (!cutoffTs) return { ok: false, error: 'cutoff required' };
      /* cutoff 只进不退: 回退会让已归档账单在下次 save 时重复回灌 big_bills */
      cutoffTs = Math.max(cutoffTs, archiveCutoff(key));
      let bills = 0, ledger = 0;
      const tx = writeTx(() => {
        bills = ctx.db.prepare('INSERT OR IGNORE INTO big_archive_bills SELECT * FROM big_bills WHERE store_key=? AND ts>0 AND ts<?').run(key, cutoffTs).changes || 0;
        ctx.db.prepare('DELETE FROM big_bills WHERE store_key=? AND ts>0 AND ts<?').run(key, cutoffTs);
        ledger = ctx.db.prepare('INSERT OR IGNORE INTO big_archive_ledger SELECT * FROM big_ledger WHERE store_key=? AND ts>0 AND ts<?').run(key, cutoffTs).changes || 0;
        ctx.db.prepare('DELETE FROM big_ledger WHERE store_key=? AND ts>0 AND ts<?').run(key, cutoffTs);
        ctx.upKv.run(key + ':archive_cutoff', String(cutoffTs), Date.now());
      });
      tx();
      ctx._bigRowCache = {}; // 归档移走 big 行, 行缓存失效重载
      return { ok: true, bills, ledger, cutoff: cutoffTs };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }
  function bucketOf(id, n) {
    let h = 0x811c9dc5; const s = String(id);
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    h ^= h >>> 16; h = Math.imul(h, 0x45d9f3b) >>> 0; h ^= h >>> 16;
    return (h >>> 0) % n;
  }
  /* 99: KDS PIN 明文永不落库/不同步: 入库与多机出入都剥 kdsPin 键(验证器只在 kds_local_employees) */
  function scrubKdsPin(node, depth) {
    if (!node || typeof node !== 'object' || (depth || 0) > 12) return node;
    if (Array.isArray(node)) { for (const x of node) scrubKdsPin(x, (depth || 0) + 1); return node; }
    if ('kdsPin' in node) delete node.kdsPin;
    for (const k of Object.keys(node)) scrubKdsPin(node[k], (depth || 0) + 1);
    return node;
  }
  /* T450: 多机同步剥敏感键(passHash/密钥/PIN), 只用于 mm 出入, 本机 save 不剥;
     副机推送时主机原有敏感键保留(mmPreserveSecrets), 不被剥空值覆盖 */
  ctx.MM_SECRET_KEYS = { kdsPin: 1, passHash: 1, pass: 1, pinHash: 1, miniSecret: 1,
    mpSecret: 1, mpToken: 1, secret: 1, appSecret: 1, apiKey: 1, api_key: 1,
    unlockCode: 1, managerCode: 1, credential: 1, password: 1 };
  function scrubSecrets(node, depth) {
    if (!node || typeof node !== 'object' || (depth || 0) > 12) return node;
    if (Array.isArray(node)) { for (const x of node) scrubSecrets(x, (depth || 0) + 1); return node; }
    for (const k of Object.keys(node)) {
      if (ctx.MM_SECRET_KEYS[k] || /Secret$/.test(k)) delete node[k];
      else scrubSecrets(node[k], (depth || 0) + 1);
    }
    return node;
  }
  function mmPreserveSecrets(oldV, newV, depth) {
    if (!oldV || !newV || typeof oldV !== 'object' || typeof newV !== 'object' || (depth || 0) > 12) return newV;
    if (Array.isArray(oldV) && Array.isArray(newV)) {
      const byId = {};
      for (const o of oldV) if (o && typeof o === 'object' && o.id != null) byId[String(o.id)] = o;
      newV.forEach((n, i) => {
        const o = (n && typeof n === 'object' && n.id != null && byId[String(n.id)]) || oldV[i];
        if (o) mmPreserveSecrets(o, n, (depth || 0) + 1);
      });
      return newV;
    }
    if (Array.isArray(oldV) || Array.isArray(newV)) return newV;
    for (const k of Object.keys(oldV)) {
      if ((ctx.MM_SECRET_KEYS[k] || /Secret$/.test(k)) && !(k in newV)) newV[k] = oldV[k];
      else if (k in newV) mmPreserveSecrets(oldV[k], newV[k], (depth || 0) + 1);
    }
    return newV;
  }
  /* 多机同桌重复结账防重(服务端兜底): 同 checkoutKey/同桌同开台时间只留一单,
     重复单标 voided+dupCheckout 留审计不计营业额; 分单/已作废不占位(反结账后重结不误杀) */
  function dedupeBillsArr(arr) {
    if (!Array.isArray(arr)) return arr;
    const seen = {};
    for (const b of arr) {
      if (!b || typeof b !== 'object' || b.split || b.voided) continue;
      const ck = b.checkoutKey || (b.tableId && b.openedAt ? b.tableId + '|' + b.openedAt : '');
      if (!ck) continue;
      if (seen[ck]) { b.voided = true; b.dupCheckout = true; }
      else seen[ck] = b.id || 1;
    }
    return arr;
  }
  /* 分片增量备份: 每表64桶, 桶哈希不变不重写; manifest 记录桶哈希/行数 */
Object.assign(ctx, { scrubLogText, scrubLogsInState, extractImages, cleanupOrphanImages, bigFieldActive, parseDateStr, rowDateRaw, rowTs, numField, dedupeById, validateFieldTypes, validateBigArrays, deletedMembers, applyDeletedMembers, bigCount, archiveCutoff, bigMemberId, indexBig, bigStats, bigSearch, bigPage, bigDeleteMember, archiveOld, bucketOf, scrubKdsPin, scrubSecrets, mmPreserveSecrets, dedupeBillsArr });
scrubLogText = function (...a) { return ctx.scrubLogText(...a); };
scrubLogsInState = function (...a) { return ctx.scrubLogsInState(...a); };
extractImages = function (...a) { return ctx.extractImages(...a); };
cleanupOrphanImages = function (...a) { return ctx.cleanupOrphanImages(...a); };
bigFieldActive = function (...a) { return ctx.bigFieldActive(...a); };
parseDateStr = function (...a) { return ctx.parseDateStr(...a); };
rowDateRaw = function (...a) { return ctx.rowDateRaw(...a); };
rowTs = function (...a) { return ctx.rowTs(...a); };
numField = function (...a) { return ctx.numField(...a); };
dedupeById = function (...a) { return ctx.dedupeById(...a); };
validateFieldTypes = function (...a) { return ctx.validateFieldTypes(...a); };
validateBigArrays = function (...a) { return ctx.validateBigArrays(...a); };
deletedMembers = function (...a) { return ctx.deletedMembers(...a); };
applyDeletedMembers = function (...a) { return ctx.applyDeletedMembers(...a); };
bigCount = function (...a) { return ctx.bigCount(...a); };
archiveCutoff = function (...a) { return ctx.archiveCutoff(...a); };
bigMemberId = function (...a) { return ctx.bigMemberId(...a); };
indexBig = function (...a) { return ctx.indexBig(...a); };
bigStats = function (...a) { return ctx.bigStats(...a); };
bigSearch = function (...a) { return ctx.bigSearch(...a); };
bigPage = function (...a) { return ctx.bigPage(...a); };
bigDeleteMember = function (...a) { return ctx.bigDeleteMember(...a); };
archiveOld = function (...a) { return ctx.archiveOld(...a); };
bucketOf = function (...a) { return ctx.bucketOf(...a); };
scrubKdsPin = function (...a) { return ctx.scrubKdsPin(...a); };
scrubSecrets = function (...a) { return ctx.scrubSecrets(...a); };
mmPreserveSecrets = function (...a) { return ctx.mmPreserveSecrets(...a); };
dedupeBillsArr = function (...a) { return ctx.dedupeBillsArr(...a); };
};
