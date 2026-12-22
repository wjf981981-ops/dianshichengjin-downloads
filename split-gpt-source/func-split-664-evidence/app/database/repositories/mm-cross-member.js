'use strict';
/* audit-fail-fix: 跨店会员: 精确查询/核销(幂等事务)
   原 split-deep repositories/multi-machine.js 第478-653行 逐字切分, 函数体未改写; 跨模块经 ctx 转发。 */
function __fsc1133(L){
L.dead=({});
for (L.id of L.__up.deletedMembers(L.key)) L.dead[L.id] = 1;
L.list=L.list;
}
function __fsc1134(L){
if (L.__up.mmCrossBigMode(L.key, 'members')) {
      L.list = L.__up.ctx.db.prepare("SELECT json FROM big_members WHERE store_key=? AND id<>''" +
        ' AND (id=? OR phone=? OR card_no=? OR name=?)').all(L.key, L.q, L.q, L.q, L.q)
        .map(r => { try { return JSON.parse(r.json); } catch (e) { return null; } })
        .filter(m => m && typeof m === 'object');
    } else {
      L.list = (L.__up.mmFieldVal(L.key, 'members') || []).filter(m => m &&
        (String(m.phone || '') === L.q || String(m.cardNo || '') === L.q ||
         String(m.id || '') === L.q || String(m.name || '') === L.q));
    }
return {__r:1,v:(L.list.filter(m => !L.dead[String(m.id)]))}
}
function __fsd1132(Lup,__this,__args,key,q){var L={__up:Lup,__this:__this,__args:__args};L.key=key;L.q=q;var __hs=[__fsc1133,__fsc1134];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc1136(L){
L.q=(String(L.query || '').trim());
if (!L.q) return {__r:1,v:({ ok: false, error: 'empty_query', members: [] })}
L.out=([]);
}
function __fsc1137(L){
for (L.key of Object.keys(L.__up.ctx.MM_STORE_KEYS)) {
      const rules = L.__up.mmFieldVal(L.key, 'memberRules');
      if (rules && rules.crossStore === false) continue;
      for (L.m of L.__up.mmCrossMembersExact(L.key, L.q)) {
        L.out.push({ storeKey: L.key, id: L.m.id, name: L.m.name || '', phone: L.m.phone || '',
          cardNo: L.m.cardNo || '', balance: +L.m.balance || 0, points: +L.m.points || 0,
          coupons: (Array.isArray(L.m.coupons) ? L.m.coupons : []).filter(c => c && !c.used)
            .map(c => ({ id: c.id, name: c.name || '' })),
          cards: (Array.isArray(L.m.cards) ? L.m.cards : [])
            .map(c => ({ id: c.id, name: c.name || '', usesLeft: c.usesLeft })) });
      }
    }
return {__r:1,v:({ ok: true, members: L.out })}
}
function __fsd1135(Lup,__this,__args,query){var L={__up:Lup,__this:__this,__args:__args};L.query=query;var __hs=[__fsc1136,__fsc1137];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc1141(L){
L.done=(L.__up.__up.ctx.qKv.get(L.__up.doneKey));
if (L.done) { L.__up.out = Object.assign(JSON.parse(L.done.v), { duplicate: true }); return {__r:1,v:undefined} }
L.q=(String(L.__up.body.memberId || L.__up.body.phone || L.__up.body.cardNo || '').trim());
if (!L.q) { L.__up.out = { ok: false, error: 'member_not_found' }; return {__r:1,v:undefined} }
L.keys=(L.__up.body.storeKey ? [L.__up.body.storeKey] : Object.keys(L.__up.__up.ctx.MM_STORE_KEYS));
L.key=('');L.hit=(null);
for (L.k of L.keys) {
          const rules = L.__up.__up.mmFieldVal(L.k, 'memberRules');
          if (rules && rules.crossStore === false) continue;
          const rows = L.__up.__up.mmCrossMembersExact(L.k, L.q);
          /* memberId 精确优先于同号/同名多命中 */
          L.hit = (L.__up.body.memberId && rows.find(m => String(m.id) === String(L.__up.body.memberId))) || rows[0] || null;
          if (L.hit) { L.key = L.k; break; }
        }
}
function __fsc1142(L){
if (!L.hit) { L.__up.out = { ok: false, error: 'member_not_found' }; return {__r:1,v:undefined} }
L.membersBig=(L.__up.__up.mmCrossBigMode(L.key, 'members'));
L.ms=(null);L.m=(L.hit);
if (!L.membersBig) {
          L.ms = L.__up.__up.mmFieldVal(L.key, 'members') || [];
          L.m = L.ms.find(x => x && String(x.id) === String(L.hit.id));
          if (!L.m) { L.__up.out = { ok: false, error: 'member_not_found' }; return {__r:1,v:undefined} }
        }
L.bal=(+L.m.balance);L.pts=(+L.m.points);
if (!isFinite(L.bal) || !isFinite(L.pts)) { L.__up.out = { ok: false, error: 'member_data_invalid' }; return {__r:1,v:undefined} }
if (L.__up.amount > L.bal) { L.__up.out = { ok: false, error: 'insufficient_balance', balance: L.bal }; return {__r:1,v:undefined} }
if (L.__up.points > L.pts) { L.__up.out = { ok: false, error: 'insufficient_points', points: L.pts }; return {__r:1,v:undefined} }
L.coupon=(null);L.card=(null);
}
function __fsc1143(L){
if (L.__up.body.couponId) {
          L.coupon = (Array.isArray(L.m.coupons) ? L.m.coupons : [])
            .find(c => c && String(c.id) === String(L.__up.body.couponId));
          if (!L.coupon || L.coupon.used) { L.__up.out = { ok: false, error: 'coupon_used_or_missing' }; return {__r:1,v:undefined} }
        }
if (L.__up.body.cardId) {
          L.card = (Array.isArray(L.m.cards) ? L.m.cards : [])
            .find(c => c && String(c.id) === String(L.__up.body.cardId));
          if (!L.card || !isFinite(+L.card.usesLeft) || !(+L.card.usesLeft > 0)) {
            L.__up.out = { ok: false, error: 'card_no_uses_left' }; return {__r:1,v:undefined}
          }
        }
if (L.__up.amount) L.m.balance = Math.round((L.bal - L.__up.amount) * 100) / 100;
if (L.__up.points) L.m.points = L.pts - L.__up.points;
if (L.coupon) { L.coupon.used = true; L.coupon.usedAt = new Date().toISOString(); L.coupon.crossStore = true; }
}
function __fsc1144(L){
if (L.card) L.card.usesLeft = (+L.card.usesLeft || 0) - 1;
L.revBumped=(false);
if (L.membersBig) {
          L.__up.__up.mmCrossUpsertBigMember(L.key, L.m, L.__up.pendingCache);
        } else {
          L.__up.__up.mmSetField(L.key, 'members', L.ms, 'mm-cross'); L.revBumped = true;
          L.__up.__up.mmCrossUpsertBigMember(L.key, L.m, L.__up.pendingCache); // 行级镜像同事务, bigSearch/统计不 stale
        }
L.now=(Date.now());
L.entry=({ id: 'cross-' + L.__up.redeemId, memberId: L.m.id,
          phone: L.m.phone || '', memberPhone: L.m.phone || '', type: '跨店核销',
          amount: -L.__up.amount, points: -L.__up.points, couponId: L.__up.body.couponId || '', cardId: L.__up.body.cardId || '',
          fromStoreKey: L.__up.body.fromStoreKey || '', at: L.now, ts: L.now,
          balanceAfter: +L.m.balance || 0, pointsAfter: +L.m.points || 0 });
}
function __fsc1145(L){
if (L.__up.__up.mmCrossBigMode(L.key, 'memberLedger')) {
          const json = JSON.stringify(L.entry);
          L.__up.__up.ctx.db.prepare('INSERT INTO big_ledger(store_key,id,member_id,member_phone,ts,type,amount,hash,json)' +
            ' VALUES(?,?,?,?,?,?,?,?,?)')
            .run(L.key, L.entry.id, String(L.m.id), String(L.m.phone || ''), L.now, L.entry.type,
              L.entry.amount, L.__up.__up.sha256(Buffer.from(json, 'utf8')), json);
          L.__up.pendingCache.push([L.key + '|memberLedger', L.entry.id, json]);
        } else {
          const led = L.__up.__up.mmFieldVal(L.key, 'memberLedger') || [];
          if (led.some(x => x && String(x.id) === L.entry.id))
            throw new Error('duplicate_ledger:' + L.entry.id);
          led.unshift(L.entry);
          L.__up.__up.mmSetField(L.key, 'memberLedger', led.slice(0, 5000), 'mm-cross'); L.revBumped = true;
          const json = JSON.stringify(L.entry);
          L.__up.__up.ctx.db.prepare('INSERT INTO big_ledger(store_key,id,member_id,member_phone,ts,type,amount,hash,json)' +
            ' VALUES(?,?,?,?,?,?,?,?,?)')
            .run(L.key, L.entry.id, String(L.m.id), String(L.m.phone || ''), L.now, L.entry.type,
              L.entry.amount, L.__up.__up.sha256(Buffer.from(json, 'utf8')), json);
          L.__up.pendingCache.push([L.key + '|memberLedger', L.entry.id, json]);
        }
if (!L.revBumped) L.__up.__up.mmBumpRev(L.key, 'mm-cross');
L.__up.out = { ok: true, storeKey: L.key, memberId: L.m.id, balance: L.m.balance, points: L.m.points,
          couponUsed: !!L.coupon, cardUsesLeft: L.card ? L.card.usesLeft : undefined };
L.__up.__up.ctx.upKv.run(L.__up.doneKey, JSON.stringify(L.__up.out), Date.now());
}
function __fsd1140(Lup,__this,__args){var L={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc1141,__fsc1142,__fsc1143,__fsc1144,__fsc1145];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp1139(L){return (()=>__fsd1140(L,L.__this,L.__args))}
function __fsc1146(L){
L.tx=((L.__up.writeTx)(__fsp1139(L)));
L.tx();
}
function __fsc1151(L){
L.__up.ctx._bigRowCache = {};
return {__r:1,v:({ ok: false, error: String((L.e && L.e.message) || L.e) })}
}
function __fsc1155(L){
L.body = L.body || {};
L.redeemId=(String(L.body.redeemId || '').slice(0, 80));
if (!L.redeemId) return {__r:1,v:({ ok: false, error: 'redeem_id_required' })}
L.amtRaw=(L.__up.mmCrossParseNonNeg(L.body.amount));
L.ptsRaw=(L.__up.mmCrossParseNonNeg(L.body.points));
if (!isFinite(L.amtRaw) || L.amtRaw < 0) return {__r:1,v:({ ok: false, error: 'bad_amount' })}
if (!isFinite(L.ptsRaw) || L.ptsRaw < 0) return {__r:1,v:({ ok: false, error: 'bad_points' })}
L.amount=(Math.round(L.amtRaw * 100) / 100);
L.points=(Math.round(L.ptsRaw));
if (!L.amount && !L.points && !L.body.couponId && !L.body.cardId)
      return {__r:1,v:({ ok: false, error: 'empty_redeem' })}
}
function __fsc1156(L){
if (L.body.storeKey && !L.__up.ctx.MM_STORE_KEYS[L.body.storeKey])
      return {__r:1,v:({ ok: false, error: 'bad_store_key' })}
L.doneKey=('mm_cross_redeem:' + L.redeemId);
L.pendingCache=([]);
L.out=(null);
try{var __fshs1148=[__fsc1146],__fso1147=null;for(var __fsi1149=0;__fsi1149<__fshs1148.length;__fsi1149++){__fso1147=__fshs1148[__fsi1149](L);if(__fso1147)break}if(__fso1147){if(__fso1147.__r)return __fso1147;}}catch(__fse1150){L.e=__fse1150;var __fshs1153=[__fsc1151],__fso1152=null;for(var __fsi1154=0;__fsi1154<__fshs1153.length;__fsi1154++){__fso1152=__fshs1153[__fsi1154](L);if(__fso1152)break}if(__fso1152){if(__fso1152.__r)return __fso1152;}}
}
function __fsc1157(L){
for ([L.ck,L.id,L.json] of L.pendingCache) {
      const cache = L.__up.ctx._bigRowCache[L.ck];
      if (cache && typeof cache.set === 'function') cache.set(L.id, L.json);
    }
return {__r:1,v:(L.out)}
}
function __fsd1138(Lup,__this,__args,body){var L={__up:Lup,__this:__this,__args:__args};L.body=body;var __hs=[__fsc1155,__fsc1156,__fsc1157];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc1158(L){
L.mmCrossParseNonNeg=function mmCrossParseNonNeg(v) {
    if (v === undefined) return 0;
    if (typeof v === 'number') return isFinite(v) ? v : NaN;
    if (typeof v === 'string' && /^-?\d+(\.\d+)?$/.test(v.trim())) return +v;
    return NaN;
  };
L.mmCrossBigMode=function mmCrossBigMode(key, field) {
    if (L.bigFieldActive(key, field)) return true;
    return !Array.isArray(L.mmFieldVal(key, field));
  };
L.mmCrossMembersExact=function mmCrossMembersExact(key,q){return __fsd1132(L,this,arguments,key,q)};
L.mmCrossMemberQuery=function mmCrossMemberQuery(query){return __fsd1135(L,this,arguments,query)};
}
function __fsc1159(L){
L.mmCrossUpsertBigMember=function mmCrossUpsertBigMember(key, m, pendingCache) {
    L.ensureSentinel(key);
    const json = JSON.stringify(m);
    const h = L.sha256(Buffer.from(json, 'utf8'));
    L.ctx.db.prepare('INSERT INTO big_members(store_key,id,phone,card_no,name,level,balance,points,total_spent,joined_at,phone_rev,hash,json)' +
      ' VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(store_key,id) DO UPDATE SET phone=excluded.phone,' +
      'card_no=excluded.card_no,name=excluded.name,level=excluded.level,balance=excluded.balance,' +
      'points=excluded.points,total_spent=excluded.total_spent,joined_at=excluded.joined_at,' +
      'phone_rev=excluded.phone_rev,hash=excluded.hash,json=excluded.json')
      .run(key, String(m.id), String(m.phone || ''), String(m.cardNo || ''), String(m.name || ''),
        String(m.level || ''), +m.balance || 0, +m.points || 0, +m.totalSpent || 0,
        String(m.joinedAt || ''), String(m.phone || '').split('').reverse().join(''), h, json);
    pendingCache.push([key + '|members', String(m.id), json]);
  };
L.mmCrossMemberRedeem=function mmCrossMemberRedeem(body){return __fsd1138(L,this,arguments,body)};
}
function __fsc1160(L){
({sha256:L.sha256}=(L.ctx));
L.mmFieldVal=((...a) => L.ctx.mmFieldVal(...a));
L.mmSetField=((...a) => L.ctx.mmSetField(...a));
L.mmBumpRev=((...a) => L.ctx.mmBumpRev(...a));
L.bigFieldActive=((...a) => L.ctx.bigFieldActive(...a));
L.deletedMembers=((...a) => L.ctx.deletedMembers(...a));
L.ensureSentinel=((...a) => L.ctx.ensureSentinel(...a));
L.writeTx=((...a) => L.ctx.writeTx(...a));
Object.assign(L.ctx, { mmCrossParseNonNeg:L.mmCrossParseNonNeg, mmCrossBigMode:L.mmCrossBigMode, mmCrossMembersExact:L.mmCrossMembersExact, mmCrossMemberQuery:L.mmCrossMemberQuery, mmCrossUpsertBigMember:L.mmCrossUpsertBigMember, mmCrossMemberRedeem:L.mmCrossMemberRedeem });
L.mmCrossParseNonNeg = function (...a) { return L.ctx.mmCrossParseNonNeg(...a); };
L.mmCrossBigMode = function (...a) { return L.ctx.mmCrossBigMode(...a); };
L.mmCrossMembersExact = function (...a) { return L.ctx.mmCrossMembersExact(...a); };
L.mmCrossMemberQuery = function (...a) { return L.ctx.mmCrossMemberQuery(...a); };
L.mmCrossUpsertBigMember = function (...a) { return L.ctx.mmCrossUpsertBigMember(...a); };
L.mmCrossMemberRedeem = function (...a) { return L.ctx.mmCrossMemberRedeem(...a); };
}
module.exports = function register(ctx){var L={__this:this,__args:arguments};L.ctx=ctx;var __hs=[__fsc1158,__fsc1159,__fsc1160];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}};
