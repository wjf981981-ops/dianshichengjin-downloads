'use strict';
/* audit-fail-fix: 多机同步应用: hash/字段拉取/批量/会员守卫/mmApply CAS
   原 split-deep repositories/multi-machine.js 第244-477行 逐字切分, 函数体未改写; 跨模块经 ctx 转发。 */
module.exports = function register(ctx) {
const { sha256 } = ctx;
const mmFieldVal = (...a) => ctx.mmFieldVal(...a);
const applyDeletedMembers = (...a) => ctx.applyDeletedMembers(...a);
const bigFieldActive = (...a) => ctx.bigFieldActive(...a);
const dedupeBillsArr = (...a) => ctx.dedupeBillsArr(...a);
const extractImages = (...a) => ctx.extractImages(...a);
const indexBig = (...a) => ctx.indexBig(...a);
const mmPreserveSecrets = (...a) => ctx.mmPreserveSecrets(...a);
const scrubSecrets = (...a) => ctx.scrubSecrets(...a);
const validateBigArrays = (...a) => ctx.validateBigArrays(...a);
const validateFieldTypes = (...a) => ctx.validateFieldTypes(...a);
const writeTx = (...a) => ctx.writeTx(...a);
  /* 大数据模式下 members/bills/memberLedger 的权威值在行级表, mm 对外 hash 统一为
     截断缓存快照的 hash(mmGetFields/mmHashes/mmApply 三处一致), 否则副机永远 CAS 冲突 */
  function mmBigSnapshot(key, field) {
    const order = field === 'members' ? 'total_spent DESC, id DESC' : 'ts DESC, id DESC';
    const ex = field === 'members' ? " AND id<>''" : ''; // 哨兵会员不同步给副机
    return ctx.db.prepare('SELECT json FROM ' + ctx.BIG_FIELDS[field] + ' WHERE store_key=?' + ex + ' ORDER BY ' + order + ' LIMIT ?')
      .all(key, ctx.BIG_CACHE[field]).map(r => JSON.parse(r.json));
  }
  function mmBigHash(key, field) {
    return sha256(Buffer.from(JSON.stringify(mmBigSnapshot(key, field)), 'utf8'));
  }
  function mmHashes(key) {
    try {
      const meta = ctx.qMeta.get(key);
      const hashes = {};
      for (const r of ctx.qHashes.all(key)) if (!ctx.MM_EXCLUDE[r.field] && ctx.MM_ALLOW[r.field]) hashes[r.field] = r.hash;
      for (const f of Object.keys(ctx.BIG_FIELDS))
        if (bigFieldActive(key, f)) hashes[f] = mmBigHash(key, f);
      return { ok: true, rev: meta ? (meta.rev || 0) : 0, writer: meta ? (meta.writer || '') : '', hashes };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), hashes: {} }; }
  }
  function mmGetFields(key, fields) {
    try {
      const want = (Array.isArray(fields) ? fields : []).filter(f => f && !ctx.MM_EXCLUDE[f] && ctx.MM_ALLOW[f]).slice(0, 300);
      const out = {}; const hashes = {};
      for (const f of want) {
        if (bigFieldActive(key, f)) {
          out[f] = scrubSecrets(mmBigSnapshot(key, f)); // T450
          hashes[f] = sha256(Buffer.from(JSON.stringify(out[f]), 'utf8'));
          continue;
        }
        const r = ctx.db.prepare('SELECT json,hash FROM state_fields WHERE store_key=? AND field=?').get(key, f);
        if (r) { try { out[f] = scrubSecrets(JSON.parse(r.json)); } catch (e) { out[f] = null; } hashes[f] = r.hash; }
        else { out[f] = null; hashes[f] = null; }
      }
      const meta = ctx.qMeta.get(key);
      return { ok: true, rev: meta ? (meta.rev || 0) : 0, fields: out, hashes };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), fields: {}, hashes: {} }; }
  }
  /* 推送批次幂等: 副机推送已落主机但响应丢失时, 同 batchId 重推直接回原结果,
     不进冲突合并——否则客户端三方合并把同一笔扣款/储值增量叠加两次。 */
  function mmBatchGet(key, batchId, writer) {
    if (!batchId) return null;
    try {
      const r = ctx.qKv.get(key + ':mm_batches');
      const list = r ? JSON.parse(r.v) : [];
      return list.find(b => b.id === batchId && b.writer === String(writer || 'mm')) || null;
    } catch (e) { return null; }
  }
  function mmBatchPut(key, rec) {
    try {
      const r = ctx.qKv.get(key + ':mm_batches');
      let list = r ? JSON.parse(r.v) : [];
      if (!Array.isArray(list)) list = [];
      list = list.filter(b => !(b.id === rec.id && b.writer === rec.writer));
      list.push(rec);
      if (list.length > 200) list = list.slice(list.length - 200);
      ctx.upKv.run(key + ':mm_batches', JSON.stringify(list), Date.now());
    } catch (e) { throw e; } // 审计189: 幂等记录写失败整批回滚, 不吞
  }
  /* T446 members增额守卫: 余额/积分/赠送余额增加必须同批带 memberLedger 流水且增额<=流水额,
     否则整字段拒绝(防副机把balance改88888); 扣减/正常营业放行, 负数拒绝 */
  function mmMemberGuard(key, fields) {
    const item = fields && fields.members;
    if (!item || !Array.isArray(item.value)) return null;
    const cur = mmFieldVal(key, 'members');
    if (!Array.isArray(cur)) return null;
    const curMap = {}; cur.forEach(m => { if (m && m.id != null) curMap[String(m.id)] = m; });
    const led = (fields.memberLedger && Array.isArray(fields.memberLedger.value))
      ? fields.memberLedger.value : [];
    const ledIds = new Set(); const curLed = mmFieldVal(key, 'memberLedger');
    (Array.isArray(curLed) ? curLed : []).forEach(x => { if (x && x.id != null) ledIds.add(String(x.id)); });
    const credit = {};
    led.forEach(x => { if (!x || x.id == null || ledIds.has(String(x.id))) return;
      const c = credit[String(x.memberId)] || (credit[String(x.memberId)] = { bal: 0, pts: 0 });
      if ((+x.amount || 0) > 0) c.bal += +x.amount;
      if ((+x.points || 0) > 0) c.pts += +x.points; });
    for (const m of item.value) {
      if (!m || m.id == null) continue;
      if ((+m.balance || 0) < 0 || (+m.points || 0) < 0 || (+m.giftBalance || 0) < 0)
        return 'member_negative';
      const o = curMap[String(m.id)]; const c = credit[String(m.id)] || { bal: 0, pts: 0 };
      const balUp = (+m.balance || 0) - (o ? (+o.balance || 0) : 0);
      const giftUp = (+m.giftBalance || 0) - (o ? (+o.giftBalance || 0) : 0);
      const ptsUp = (+m.points || 0) - (o ? (+o.points || 0) : 0);
      if (balUp > c.bal + 0.01 || giftUp > c.bal + 0.01 || ptsUp > c.pts + 0.01)
        return 'member_increase_without_ledger';
    }
    return null;
  }
  function mmApply(key, writer, fields, batchId, dev) {
    try {
      if (ctx.corruptBlock) return { ok: false, error: 'db_corrupt_no_backup', applied: [], conflicts: {} }; // T745
      batchId = batchId ? String(batchId).slice(0, 80) : '';
      /* T443 token绑store_key: 副机只能写配对时绑定的库 */
      if (dev && dev.storeKey && dev.storeKey !== key)
        return { ok: false, error: 'store_key_mismatch', applied: [], conflicts: {},
          rejected: Object.keys(fields || {}) };
      /* T446: 白名单外/主机专属/staff写敏感配置 一律拒绝并回报 rejected, 不落库 */
      const isBoss = !dev || dev.role === 'boss'; // 本机直调(dev空)=主机
      const rejected = Object.keys(fields || {})
        .filter(f => f && (ctx.MM_EXCLUDE[f] || !ctx.MM_ALLOW[f] || ctx.MM_HOST_ONLY[f]
          || (!isBoss && ctx.MM_BOSS_ONLY[f])));
      const memberGuardErr = (!isBoss && fields && fields.members) ? mmMemberGuard(key, fields) : null;
      if (memberGuardErr && !rejected.includes('members')) rejected.push('members');
      /* T757 副机推送字段类型错同样拒绝该字段, 不落库 */
      for (const f of Object.keys(fields || {})) {
        const v = fields[f] && fields[f].value;
        if (v !== undefined && !(fields[f] && fields[f].del) &&
            validateFieldTypes({ [f]: v }).length && !rejected.includes(f))
          rejected.push(f);
      }
      const names = Object.keys(fields || {})
        .filter(f => f && !rejected.includes(f) && !ctx.MM_EXCLUDE[f] && ctx.MM_ALLOW[f] && !ctx.MM_HOST_ONLY[f]).slice(0, 300);
      const prevBatch = mmBatchGet(key, batchId, writer);
      if (prevBatch) {
        const conflicts = {};
        for (const f of (prevBatch.conflictFields || [])) {
          if (!names.includes(f)) continue;
          const isBigField = bigFieldActive(key, f);
          const cur = ctx.db.prepare('SELECT json,hash FROM state_fields WHERE store_key=? AND field=?').get(key, f);
          let v = null;
          if (isBigField) v = mmBigSnapshot(key, f);
          else try { v = cur ? scrubSecrets(JSON.parse(cur.json)) : null; } catch (e) {}
          conflicts[f] = { value: v, hash: isBigField ? mmBigHash(key, f) : (cur ? cur.hash : null) };
        }
        const meta0 = ctx.qMeta.get(key);
        return { ok: true, rev: meta0 ? (meta0.rev || 0) : 0, applied: prevBatch.applied || [],
          conflicts, hashes: prevBatch.hashes || {}, duplicateBatch: true, rejected };
      }
      const applied = [], conflicts = {}, rejectedBills = [], hashes = {};
      let orphanDetached = 0; // T562 副机孤儿账单断开关联计数, 回报不静默
      const parsedForBig = {};
      const tx = writeTx(() => {
        for (const f of names) {
          const item = fields[f] || {};
          const isBigField = bigFieldActive(key, f);
          const cur = ctx.db.prepare('SELECT json,hash FROM state_fields WHERE store_key=? AND field=?').get(key, f);
          const curHash = isBigField ? mmBigHash(key, f) : (cur ? cur.hash : null);
          if ((item.baseHash || null) !== curHash) {
            let v = null;
            if (isBigField) v = mmBigSnapshot(key, f);
            else try { v = cur ? scrubSecrets(JSON.parse(cur.json)) : null; } catch (e) {}
            conflicts[f] = { value: v, hash: curHash };
            continue;
          }
          if (item.value === undefined || (item.value === null && !item.del)) {
            /* 多机并发: 缺 value 又没显式 del:true 不是删除指令(旧逻辑 staff
               副机只报 baseHash 就能删掉 tables 等字段), 按冲突回报主机现值 */
            let v = null;
            if (isBigField) v = mmBigSnapshot(key, f);
            else try { v = cur ? scrubSecrets(JSON.parse(cur.json)) : null; } catch (e) {}
            conflicts[f] = { value: v, hash: curHash, error: 'missing_value' };
            continue;
          }
          if (item.value === null && item.del) {
            if (isBigField) { conflicts[f] = { value: scrubSecrets(mmBigSnapshot(key, f)), hash: curHash }; continue; }
            if (cur) ctx.delField.run(key, f);
          } else {
            let clean = scrubSecrets(item.value);
            if (cur) { try { mmPreserveSecrets(JSON.parse(cur.json), clean); } catch (e) {} } // T450 主机敏感键不被剥空覆盖
            if (f === 'bills' && Array.isArray(clean)) {
              dedupeBillsArr(clean);
              /* T447 未来账单拒绝: 日期晚于明天/时间戳晚于24h的账单剔除不落库, 其余正常 */
              const maxDate = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
              const before = clean.length;
              clean = clean.filter(b => {
                const d = b && String(b.date || '').slice(0, 10);
                const ts = b && (+b.ts || +b.createdAt || 0);
                const future = (d && d > maxDate) || (ts > Date.now() + 86400000);
                if (future) rejectedBills.push(String((b && b.id) || 'future'));
                return !future;
              });
              if (clean.length !== before) { /* 已记录 rejectedBills */ }
            }
            /* T557/T562/T589/T591 多机同口径: 坏金额/坏日期字段整字段冲突拒绝不落库;
               墓碑会员过滤; 孤儿账单 memberId 断开保留账目并计数回报。 */
            if (ctx.BIG_FIELDS[f] && Array.isArray(clean)) {
              const wrap = {}; wrap[f] = clean;
              const val = validateBigArrays(wrap, false);
              clean = wrap[f];
              if (val.issues.length) {
                let v = null;
                if (isBigField) v = mmBigSnapshot(key, f);
                else try { v = cur ? scrubSecrets(JSON.parse(cur.json)) : null; } catch (e) {}
                conflicts[f] = { value: v, hash: curHash, error: 'invalid_data: ' + val.issues.slice(0, 3).join('；') };
                continue;
              }
              applyDeletedMembers(key, wrap); clean = wrap[f];
              if (f === 'bills' || f === 'memberLedger') {
                const batchMemberIds = {};
                const mv = fields.members && fields.members.value;
                if (Array.isArray(mv)) for (const m of mv) if (m && m.id != null) batchMemberIds[String(m.id)] = 1;
                for (const o of clean) {
                  if (!o || o.memberId == null || o.memberId === '' || batchMemberIds[String(o.memberId)]) continue;
                  if (!ctx.db.prepare('SELECT 1 x FROM big_members WHERE store_key=? AND id=?').get(key, String(o.memberId))) {
                    o.memberId = ''; o.memberDeleted = true; orphanDetached++;
                  }
                }
              }
            }
            let json = JSON.stringify(clean);
            if (json.indexOf('data:image') >= 0) {
              clean = extractImages(JSON.parse(json));
              json = JSON.stringify(clean);
            }
            /* 大字段只落行级表, 不拿截断缓存覆盖 state_fields 全量兜底 */
            if (!isBigField) ctx.upField.run(key, f, json, sha256(Buffer.from(json, 'utf8')));
            if (ctx.BIG_FIELDS[f] && Array.isArray(clean)) parsedForBig[f] = clean;
          }
          applied.push(f);
        }
        if (applied.length) {
          const meta = ctx.qMeta.get(key);
          ctx.upMeta.run(key, ((meta && meta.rev) || 0) + 1, String(writer || 'mm'), Date.now());
        }
        /* T688 多机推送同样同事务: 索引失败整批回滚, 不吞错误 */
        if (Object.keys(parsedForBig).length) indexBig(key, parsedForBig, true, null);
        /* 审计189横扫事务: 批次幂等记录与本批落库同一事务, 崩溃窗口不重复叠加增量 */
        for (const f of applied) {
          if (bigFieldActive(key, f)) { hashes[f] = mmBigHash(key, f); continue; }
          const r = ctx.db.prepare('SELECT hash FROM state_fields WHERE store_key=? AND field=?').get(key, f);
          hashes[f] = r ? r.hash : null;
        }
        if (batchId) mmBatchPut(key, { id: batchId, writer: String(writer || 'mm'),
          applied, hashes, conflictFields: Object.keys(conflicts), at: Date.now() });
      });
      try { tx(); } catch (e) { ctx._bigRowCache = {}; throw e; }
      const meta = ctx.qMeta.get(key);
      return { ok: true, rev: meta ? (meta.rev || 0) : 0, applied, conflicts, hashes, rejected,
        rejectedBills, orphanDetached, memberGuardErr: memberGuardErr || undefined };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), applied: [], conflicts: {} }; }
  }

Object.assign(ctx, { mmBigSnapshot, mmBigHash, mmHashes, mmGetFields, mmBatchGet, mmBatchPut, mmMemberGuard, mmApply });
mmBigSnapshot = function (...a) { return ctx.mmBigSnapshot(...a); };
mmBigHash = function (...a) { return ctx.mmBigHash(...a); };
mmHashes = function (...a) { return ctx.mmHashes(...a); };
mmGetFields = function (...a) { return ctx.mmGetFields(...a); };
mmBatchGet = function (...a) { return ctx.mmBatchGet(...a); };
mmBatchPut = function (...a) { return ctx.mmBatchPut(...a); };
mmMemberGuard = function (...a) { return ctx.mmMemberGuard(...a); };
mmApply = function (...a) { return ctx.mmApply(...a); };
};
