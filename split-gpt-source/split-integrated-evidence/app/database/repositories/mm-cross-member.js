'use strict';
/* audit-fail-fix: 跨店会员: 精确查询/核销(幂等事务)
   原 split-deep repositories/multi-machine.js 第478-653行 逐字切分, 函数体未改写; 跨模块经 ctx 转发。 */
module.exports = function register(ctx) {
const { sha256 } = ctx;
const mmFieldVal = (...a) => ctx.mmFieldVal(...a);
const mmSetField = (...a) => ctx.mmSetField(...a);
const mmBumpRev = (...a) => ctx.mmBumpRev(...a);
const bigFieldActive = (...a) => ctx.bigFieldActive(...a);
const deletedMembers = (...a) => ctx.deletedMembers(...a);
const ensureSentinel = (...a) => ctx.ensureSentinel(...a);
const writeTx = (...a) => ctx.writeTx(...a);
  /* T444 跨店会员互通: 集团内(本机各store_key)按手机号/卡号/姓名/id 精确查询会员,
     核销扣余额/积分/券/权益卡次数并写流水, redeemId幂等防重复核销。
     审计189: (1)负金额/负积分/非有限/空核销一律拒绝(旧逻辑负数反向刷余额积分);
     (2)查-扣-流水-幂等记录同一 immediate 事务, 任一步失败整单回滚;
     (3)大数据模式 members/memberLedger 权威值在 big 行级表(state_fields 只是
     _bigField 标记), 查询/核销走行级表, 不再查不到人/覆盖标记丢全量。 */
  function mmCrossParseNonNeg(v) {
    if (v === undefined) return 0;
    if (typeof v === 'number') return isFinite(v) ? v : NaN;
    if (typeof v === 'string' && /^-?\d+(\.\d+)?$/.test(v.trim())) return +v;
    return NaN;
  }
  /* 某店某大字段是否走行级表: 超限/marker 时行级表权威; state 非数组(marker/缺失)
     也走行级表兜底, 不拿截断缓存/标记当全量。 */
  function mmCrossBigMode(key, field) {
    if (bigFieldActive(key, field)) return true;
    return !Array.isArray(mmFieldVal(key, field));
  }
  function mmCrossMembersExact(key, q) {
    const dead = {}; for (const id of deletedMembers(key)) dead[id] = 1;
    let list;
    if (mmCrossBigMode(key, 'members')) {
      list = ctx.db.prepare("SELECT json FROM big_members WHERE store_key=? AND id<>''" +
        ' AND (id=? OR phone=? OR card_no=? OR name=?)').all(key, q, q, q, q)
        .map(r => { try { return JSON.parse(r.json); } catch (e) { return null; } })
        .filter(m => m && typeof m === 'object');
    } else {
      list = (mmFieldVal(key, 'members') || []).filter(m => m &&
        (String(m.phone || '') === q || String(m.cardNo || '') === q ||
         String(m.id || '') === q || String(m.name || '') === q));
    }
    return list.filter(m => !dead[String(m.id)]);
  }
  function mmCrossMemberQuery(query) {
    const q = String(query || '').trim(); if (!q) return { ok: false, error: 'empty_query', members: [] };
    const out = [];
    for (const key of Object.keys(ctx.MM_STORE_KEYS)) {
      const rules = mmFieldVal(key, 'memberRules');
      if (rules && rules.crossStore === false) continue;
      for (const m of mmCrossMembersExact(key, q)) {
        out.push({ storeKey: key, id: m.id, name: m.name || '', phone: m.phone || '',
          cardNo: m.cardNo || '', balance: +m.balance || 0, points: +m.points || 0,
          coupons: (Array.isArray(m.coupons) ? m.coupons : []).filter(c => c && !c.used)
            .map(c => ({ id: c.id, name: c.name || '' })),
          cards: (Array.isArray(m.cards) ? m.cards : [])
            .map(c => ({ id: c.id, name: c.name || '', usesLeft: c.usesLeft })) });
      }
    }
    return { ok: true, members: out };
  }
  function mmCrossUpsertBigMember(key, m, pendingCache) {
    ensureSentinel(key);
    const json = JSON.stringify(m);
    const h = sha256(Buffer.from(json, 'utf8'));
    ctx.db.prepare('INSERT INTO big_members(store_key,id,phone,card_no,name,level,balance,points,total_spent,joined_at,phone_rev,hash,json)' +
      ' VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(store_key,id) DO UPDATE SET phone=excluded.phone,' +
      'card_no=excluded.card_no,name=excluded.name,level=excluded.level,balance=excluded.balance,' +
      'points=excluded.points,total_spent=excluded.total_spent,joined_at=excluded.joined_at,' +
      'phone_rev=excluded.phone_rev,hash=excluded.hash,json=excluded.json')
      .run(key, String(m.id), String(m.phone || ''), String(m.cardNo || ''), String(m.name || ''),
        String(m.level || ''), +m.balance || 0, +m.points || 0, +m.totalSpent || 0,
        String(m.joinedAt || ''), String(m.phone || '').split('').reverse().join(''), h, json);
    pendingCache.push([key + '|members', String(m.id), json]);
  }
  function mmCrossMemberRedeem(body) {
    body = body || {};
    const redeemId = String(body.redeemId || '').slice(0, 80);
    if (!redeemId) return { ok: false, error: 'redeem_id_required' };
    const amtRaw = mmCrossParseNonNeg(body.amount);
    const ptsRaw = mmCrossParseNonNeg(body.points);
    if (!isFinite(amtRaw) || amtRaw < 0) return { ok: false, error: 'bad_amount' };
    if (!isFinite(ptsRaw) || ptsRaw < 0) return { ok: false, error: 'bad_points' };
    const amount = Math.round(amtRaw * 100) / 100;
    const points = Math.round(ptsRaw);
    if (!amount && !points && !body.couponId && !body.cardId)
      return { ok: false, error: 'empty_redeem' };
    if (body.storeKey && !ctx.MM_STORE_KEYS[body.storeKey])
      return { ok: false, error: 'bad_store_key' };
    const doneKey = 'mm_cross_redeem:' + redeemId;
    const pendingCache = [];
    let out = null;
    try {
      const tx = writeTx(() => {
        const done = ctx.qKv.get(doneKey);
        if (done) { out = Object.assign(JSON.parse(done.v), { duplicate: true }); return; }
        const q = String(body.memberId || body.phone || body.cardNo || '').trim();
        if (!q) { out = { ok: false, error: 'member_not_found' }; return; }
        /* 指定店只查该店, 不回退到别店同号会员; 未指定按店序找第一家命中 */
        const keys = body.storeKey ? [body.storeKey] : Object.keys(ctx.MM_STORE_KEYS);
        let key = '', hit = null;
        for (const k of keys) {
          const rules = mmFieldVal(k, 'memberRules');
          if (rules && rules.crossStore === false) continue;
          const rows = mmCrossMembersExact(k, q);
          /* memberId 精确优先于同号/同名多命中 */
          hit = (body.memberId && rows.find(m => String(m.id) === String(body.memberId))) || rows[0] || null;
          if (hit) { key = k; break; }
        }
        if (!hit) { out = { ok: false, error: 'member_not_found' }; return; }
        const membersBig = mmCrossBigMode(key, 'members');
        let ms = null, m = hit;
        if (!membersBig) {
          ms = mmFieldVal(key, 'members') || [];
          m = ms.find(x => x && String(x.id) === String(hit.id));
          if (!m) { out = { ok: false, error: 'member_not_found' }; return; }
        }
        const bal = +m.balance, pts = +m.points;
        if (!isFinite(bal) || !isFinite(pts)) { out = { ok: false, error: 'member_data_invalid' }; return; }
        if (amount > bal) { out = { ok: false, error: 'insufficient_balance', balance: bal }; return; }
        if (points > pts) { out = { ok: false, error: 'insufficient_points', points: pts }; return; }
        let coupon = null, card = null;
        if (body.couponId) {
          coupon = (Array.isArray(m.coupons) ? m.coupons : [])
            .find(c => c && String(c.id) === String(body.couponId));
          if (!coupon || coupon.used) { out = { ok: false, error: 'coupon_used_or_missing' }; return; }
        }
        if (body.cardId) {
          card = (Array.isArray(m.cards) ? m.cards : [])
            .find(c => c && String(c.id) === String(body.cardId));
          if (!card || !isFinite(+card.usesLeft) || !(+card.usesLeft > 0)) {
            out = { ok: false, error: 'card_no_uses_left' }; return;
          }
        }
        if (amount) m.balance = Math.round((bal - amount) * 100) / 100;
        if (points) m.points = pts - points;
        if (coupon) { coupon.used = true; coupon.usedAt = new Date().toISOString(); coupon.crossStore = true; }
        if (card) card.usesLeft = (+card.usesLeft || 0) - 1;
        let revBumped = false;
        if (membersBig) {
          mmCrossUpsertBigMember(key, m, pendingCache);
        } else {
          mmSetField(key, 'members', ms, 'mm-cross'); revBumped = true;
          mmCrossUpsertBigMember(key, m, pendingCache); // 行级镜像同事务, bigSearch/统计不 stale
        }
        const now = Date.now();
        const entry = { id: 'cross-' + redeemId, memberId: m.id,
          phone: m.phone || '', memberPhone: m.phone || '', type: '跨店核销',
          amount: -amount, points: -points, couponId: body.couponId || '', cardId: body.cardId || '',
          fromStoreKey: body.fromStoreKey || '', at: now, ts: now,
          balanceAfter: +m.balance || 0, pointsAfter: +m.points || 0 };
        if (mmCrossBigMode(key, 'memberLedger')) {
          const json = JSON.stringify(entry);
          ctx.db.prepare('INSERT INTO big_ledger(store_key,id,member_id,member_phone,ts,type,amount,hash,json)' +
            ' VALUES(?,?,?,?,?,?,?,?,?)')
            .run(key, entry.id, String(m.id), String(m.phone || ''), now, entry.type,
              entry.amount, sha256(Buffer.from(json, 'utf8')), json);
          pendingCache.push([key + '|memberLedger', entry.id, json]);
        } else {
          const led = mmFieldVal(key, 'memberLedger') || [];
          if (led.some(x => x && String(x.id) === entry.id))
            throw new Error('duplicate_ledger:' + entry.id);
          led.unshift(entry);
          mmSetField(key, 'memberLedger', led.slice(0, 5000), 'mm-cross'); revBumped = true;
          const json = JSON.stringify(entry);
          ctx.db.prepare('INSERT INTO big_ledger(store_key,id,member_id,member_phone,ts,type,amount,hash,json)' +
            ' VALUES(?,?,?,?,?,?,?,?,?)')
            .run(key, entry.id, String(m.id), String(m.phone || ''), now, entry.type,
              entry.amount, sha256(Buffer.from(json, 'utf8')), json);
          pendingCache.push([key + '|memberLedger', entry.id, json]);
        }
        if (!revBumped) mmBumpRev(key, 'mm-cross'); // 纯大数据核销也涨 rev, 旧窗口 CAS 失效重载
        out = { ok: true, storeKey: key, memberId: m.id, balance: m.balance, points: m.points,
          couponUsed: !!coupon, cardUsesLeft: card ? card.usesLeft : undefined };
        ctx.upKv.run(doneKey, JSON.stringify(out), Date.now()); // 幂等记录同事务, 写失败整单回滚
      });
      tx();
    } catch (e) {
      ctx._bigRowCache = {}; // 回滚后行缓存可能超前于库
      return { ok: false, error: String((e && e.message) || e) };
    }
    for (const [ck, id, json] of pendingCache) {
      const cache = ctx._bigRowCache[ck];
      if (cache && typeof cache.set === 'function') cache.set(id, json);
    }
    return out;
  }
Object.assign(ctx, { mmCrossParseNonNeg, mmCrossBigMode, mmCrossMembersExact, mmCrossMemberQuery, mmCrossUpsertBigMember, mmCrossMemberRedeem });
mmCrossParseNonNeg = function (...a) { return ctx.mmCrossParseNonNeg(...a); };
mmCrossBigMode = function (...a) { return ctx.mmCrossBigMode(...a); };
mmCrossMembersExact = function (...a) { return ctx.mmCrossMembersExact(...a); };
mmCrossMemberQuery = function (...a) { return ctx.mmCrossMemberQuery(...a); };
mmCrossUpsertBigMember = function (...a) { return ctx.mmCrossUpsertBigMember(...a); };
mmCrossMemberRedeem = function (...a) { return ctx.mmCrossMemberRedeem(...a); };
};
