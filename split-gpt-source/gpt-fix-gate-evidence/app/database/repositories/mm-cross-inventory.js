'use strict';
/* audit-fail-fix: 跨店库存: 汇总/批次对账/调拨(幂等事务)
   原 split-deep repositories/multi-machine.js 第654-848行 逐字切分, 函数体未改写; 跨模块经 ctx 转发。 */
function __fsc1094(L){
L.du=(L.__up.__up.mmCrossUnit(L.dst.unit));L.iu=(L.__up.__up.mmCrossUnit(L.item.unit));
if (L.du && L.iu && L.du !== L.iu) {
            L.__up.out = { ok: false, error: 'unit_mismatch', unit: L.item.unit || '', dstUnit: L.dst.unit || '' };
            return {__r:1,v:undefined}
          }
if (!isFinite(+L.dst.qty) || +L.dst.qty < 0) {
            L.__up.out = { ok: false, error: 'dst_stock_invalid', qty: +L.dst.qty || 0 }; return {__r:1,v:undefined}
          }
if (!L.du && L.iu) L.dst.unit = L.item.unit;
}
function __fsc1098(L){
L.dst = { id: L.item.id, name: L.item.name, qty: 0, unit: L.item.unit || '',
            cost: +L.item.cost || 0, warehouse: L.item.warehouse || '后厨仓',
            expire: L.item.expire || '', batches: [] };
L.toInv.push(L.dst);
}
function __fsc1102(L){
L.tot=(L.elig.reduce((n, b) => n + (+b.qty || 0), 0));
L.avg=(L.tot > 0 ? L.elig.reduce(
            (n, b) => n + (+b.qty || 0) * (+b.price || 0), 0) / L.tot
            : (+L.item.cost || 0));
L.elig.forEach(b => {
            const take = (+b.qty || 0) * L.__up.qty / L.tot;
            L.allocPush(b, take, Math.round(L.avg * 10000) / 10000);
            b.qty = Math.round((b.qty - take) * 1000000) / 1000000;
          });
L.__up.__up.mmInvSyncBatches(L.item);
L.rem=(L.item.batches.filter(b => !b.quarantine));
L.remQty=(L.rem.reduce((n, b) => n + (+b.qty || 0), 0));
L.remVal=(L.rem.reduce(
            (n, b) => n + (+b.qty || 0) * (+b.price || 0), 0));
}
function __fsc1103(L){
if (L.remQty > 0 && L.remVal > 0 && L.avg > 0) {
            const factor = L.remQty * L.avg / L.remVal;
            if (Math.abs(factor - 1) > 0.000001) L.rem.forEach(b => {
              b.price = Math.round((+b.price || 0) * factor * 10000) / 10000;
            });
            L.__up.__up.mmInvSyncBatches(L.item);
          }
}
function __fsc1107(L){
L.order=(L.elig.slice());
if (L.mode === '后进先出') L.order.reverse();
          else if (L.mode === '批次') L.order.sort((a, b) =>
            String(a.expire || '9999') < String(b.expire || '9999') ? -1 : 1);
L.left=(L.__up.qty);
for (L.b of L.order) {
            if (L.left <= 0.0001) break;
            const take = Math.min(+L.b.qty || 0, L.left);
            L.allocPush(L.b, take, +L.b.price || 0);
            L.b.qty = Math.round((L.b.qty - take) * 1000000) / 1000000;
            L.left = L.__up.__up.ctx.mmR3(L.left - take);
          }
L.__up.__up.mmInvSyncBatches(L.item);
}
function __fsc1111(L){
L.done=(L.__up.__up.ctx.qKv.get(L.__up.doneKey));
if (L.done) { L.__up.out = Object.assign(JSON.parse(L.done.v), { duplicate: true }); return {__r:1,v:undefined} }
L.fromInv=(L.__up.__up.mmFieldVal(L.__up.from, 'inventory'));
if (!Array.isArray(L.fromInv)) { L.__up.out = { ok: false, error: 'item_not_found' }; return {__r:1,v:undefined} }
L.item=(L.__up.body.itemId != null && String(L.__up.body.itemId) !== ''
          ? L.fromInv.find(i => i && String(i.id) === String(L.__up.body.itemId))
          : (L.__up.body.itemName ? L.fromInv.find(i => i && String(i.name) === String(L.__up.body.itemName)) : null));
if (!L.item) { L.__up.out = { ok: false, error: 'item_not_found' }; return {__r:1,v:undefined} }
if (L.__up.body.unit != null && String(L.__up.body.unit).trim() !== '' &&
            L.__up.__up.mmCrossUnit(L.__up.body.unit) !== L.__up.__up.mmCrossUnit(L.item.unit)) {
          L.__up.out = { ok: false, error: 'unit_mismatch', unit: L.item.unit || '', bodyUnit: L.__up.body.unit };
          return {__r:1,v:undefined}
        }
L.fromQty=(+L.item.qty);
if (!isFinite(L.fromQty) || L.fromQty < L.__up.qty) {
          L.__up.out = { ok: false, error: 'insufficient_stock', qty: isFinite(L.fromQty) ? L.fromQty : 0 };
          return {__r:1,v:undefined}
        }
L.__up.__up.mmInvReconcileBatches(L.item);
}
function __fsc1112(L){
L.availQty=(L.__up.__up.ctx.mmR3(L.item.batches.filter(b => !b.quarantine)
          .reduce((n, b) => n + (+b.qty || 0), 0)));
if (L.availQty < L.__up.qty - 0.0001) {
          L.__up.out = { ok: false, error: 'insufficient_stock', qty: L.availQty };
          return {__r:1,v:undefined}
        }
L.toInvRaw=(L.__up.__up.mmFieldVal(L.__up.to, 'inventory'));
L.toInv=(Array.isArray(L.toInvRaw) ? L.toInvRaw : []);
L.dst=(L.toInv.find(i => i && String(i.id) === String(L.item.id)) ||
          L.toInv.find(i => i && String(i.name) === String(L.item.name)));
}
function __fsc1113(L){
if(L.dst){var __fshs1096=[__fsc1094],__fso1095=null;for(var __fsi1097=0;__fsi1097<__fshs1096.length;__fsi1097++){__fso1095=__fshs1096[__fsi1097](L);if(__fso1095)break}if(__fso1095){if(__fso1095.__r)return __fso1095;}}else{var __fshs1100=[__fsc1098],__fso1099=null;for(var __fsi1101=0;__fsi1101<__fshs1100.length;__fsi1101++){__fso1099=__fshs1100[__fsi1101](L);if(__fso1099)break}if(__fso1099){if(__fso1099.__r)return __fso1099;}}
L.__up.__up.mmInvReconcileBatches(L.dst);
L.rules=(L.__up.__up.mmFieldVal(L.__up.from, 'stockRules'));
L.mode=((L.rules && L.rules.costMode) || '加权平均');
L.elig=(L.item.batches.filter(b => !b.quarantine));
L.batchAlloc=([]);
L.amt=(0);
}
function __fsc1114(L){
L.allocPush=((b, take, price) => {
          if (take <= 0.0001) return;
          L.batchAlloc.push({ batchId: b.id || '',
            qty: L.__up.__up.ctx.mmR3(take), price, expire: b.expire || '',
            inAt: b.inAt || '', wh: b.wh || L.item.warehouse || '后厨仓',
            restored: 0 });
          L.amt += take * price;
        });
}
function __fsc1115(L){
if(L.mode === '加权平均' || L.mode === '移动平均'){var __fshs1105=[__fsc1102,__fsc1103],__fso1104=null;for(var __fsi1106=0;__fsi1106<__fshs1105.length;__fsi1106++){__fso1104=__fshs1105[__fsi1106](L);if(__fso1104)break}if(__fso1104){if(__fso1104.__r)return __fso1104;}}else{var __fshs1109=[__fsc1107],__fso1108=null;for(var __fsi1110=0;__fsi1110<__fshs1109.length;__fsi1110++){__fso1108=__fshs1109[__fsi1110](L);if(__fso1108)break}if(__fso1108){if(__fso1108.__r)return __fso1108;}}
}
function __fsc1116(L){
L.batchAlloc.forEach(a => {
          L.dst.batches.push({ qty: a.qty, price: a.price,
            expire: a.expire, inAt: a.inAt || '调拨',
            wh: L.dst.warehouse || a.wh || '后厨仓',
            origBatchId: a.batchId || '' });
        });
L.__up.__up.mmInvSyncBatches(L.dst);
L.__up.__up.mmSetField(L.__up.from, 'inventory', L.fromInv, 'mm-cross');
L.__up.__up.mmSetField(L.__up.to, 'inventory', L.toInv, 'mm-cross');
L.__up.out = { ok: true, itemId: L.item.id, name: L.item.name, qty:L.__up.qty,
          unit: L.item.unit || '', fromQty: L.item.qty, toQty: L.dst.qty,
          amt: Math.round(L.amt * 100) / 100, batchAlloc:L.batchAlloc };
L.__up.__up.ctx.upKv.run(L.__up.doneKey, JSON.stringify(L.__up.out), Date.now());
}
function __fsd1093(Lup,__this,__args){var L={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc1111,__fsc1112,__fsc1113,__fsc1114,__fsc1115,__fsc1116];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp1092(L){return (()=>__fsd1093(L,L.__this,L.__args))}
function __fsc1117(L){
L.tx=((L.__up.writeTx)(__fsp1092(L)));
L.tx();
}
function __fsc1122(L){
return {__r:1,v:({ ok: false, error: String((L.e && L.e.message) || L.e) })}
}
function __fsc1126(L){
L.body = L.body || {};
L.tid=(String(L.body.transferId || '').slice(0, 80));
if (!L.tid) return {__r:1,v:({ ok: false, error: 'transfer_id_required' })}
L.from=(L.body.fromKey);L.to=(L.body.toKey);
if (!L.__up.ctx.MM_STORE_KEYS[L.from] || !L.__up.ctx.MM_STORE_KEYS[L.to] || L.from === L.to)
      return {__r:1,v:({ ok: false, error: 'bad_store_key' })}
L.qtyRaw=(L.__up.mmCrossParseNonNeg(L.body.qty));
if (!isFinite(L.qtyRaw) || L.qtyRaw <= 0) return {__r:1,v:({ ok: false, error: 'bad_qty' })}
L.qty=(Math.round(L.qtyRaw * 100) / 100);
if (!(L.qty > 0)) return {__r:1,v:({ ok: false, error: 'bad_qty' })}
L.doneKey=('mm_cross_transfer:' + L.tid);
L.out=(null);
}
function __fsc1127(L){
try{var __fshs1119=[__fsc1117],__fso1118=null;for(var __fsi1120=0;__fsi1120<__fshs1119.length;__fsi1120++){__fso1118=__fshs1119[__fsi1120](L);if(__fso1118)break}if(__fso1118){if(__fso1118.__r)return __fso1118;}}catch(__fse1121){L.e=__fse1121;var __fshs1124=[__fsc1122],__fso1123=null;for(var __fsi1125=0;__fsi1125<__fshs1124.length;__fsi1125++){__fso1123=__fshs1124[__fsi1125](L);if(__fso1123)break}if(__fso1123){if(__fso1123.__r)return __fso1123;}}
return {__r:1,v:(L.out)}
}
function __fsd1091(Lup,__this,__args,body){var L={__up:Lup,__this:__this,__args:__args};L.body=body;var __hs=[__fsc1126,__fsc1127];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc1128(L){
L.mmCrossUnit=function mmCrossUnit(u) { return String(u || '').trim().toLowerCase(); };
L.mmCrossInventorySummary=function mmCrossInventorySummary() {
    const stores = {}, totals = {}, totalsByUnit = {};
    for (L.key of Object.keys(L.ctx.MM_STORE_KEYS)) {
      const inv = L.mmFieldVal(L.key, 'inventory');
      stores[L.key] = (Array.isArray(inv) ? inv : [])
        .filter(i => i && typeof i === 'object')
        .map(i => ({ id: i.id, name: i.name || '', qty: +i.qty || 0, unit: i.unit || '' }));
      stores[L.key].forEach(i => {
        const k = String(i.name || i.id);
        totals[k] = Math.round(((totals[k] || 0) + i.qty) * 100) / 100;
        const bu = totalsByUnit[k] || (totalsByUnit[k] = {});
        const u = String(i.unit || '');
        bu[u] = Math.round(((bu[u] || 0) + i.qty) * 100) / 100;
      });
    }
    return { ok: true, stores, totals, totalsByUnit };
  };
}
function __fsc1129(L){
L.mmInvReconcileBatches=function mmInvReconcileBatches(item) {
    if (!Array.isArray(item.batches)) item.batches = [];
    item.batches = item.batches.filter(b => b && +b.qty > 0.0001);
    const sum = item.batches.reduce((n, b) => n + (+b.qty || 0), 0);
    const diff = L.ctx.mmR3((+item.qty || 0) - sum);
    if (diff > 0.0001) item.batches.push({ qty: diff,
      price: +item.cost || 0, expire: item.expire || '', inAt: '期初',
      wh: item.warehouse || '后厨仓' });
    else if (diff < -0.0001) {
      let left = -diff;
      for (L.b of item.batches) {
        if (left <= 0.0001) break;
        const take = Math.min(+L.b.qty || 0, left);
        L.b.qty = L.ctx.mmR3(L.b.qty - take); left = L.ctx.mmR3(left - take);
      }
      item.batches = item.batches.filter(b => +b.qty > 0.0001);
    }
    L.mmInvSyncBatches(item);
  };
}
function __fsc1130(L){
L.mmInvSyncBatches=function mmInvSyncBatches(item) {
    if (!Array.isArray(item.batches)) item.batches = [];
    item.batches = item.batches.filter(b => b && +b.qty > 0.0001);
    const seen = {};
    item.batches.forEach(b => {
      if (!b.id || seen[b.id])
        b.id = 'bt' + Date.now().toString(36)
          + Math.random().toString(36).slice(2, 9);
      seen[b.id] = 1;
    });
    const q = item.batches.reduce((n, b) => n + (+b.qty || 0), 0);
    item.qty = L.ctx.mmR3(q - (+item._qtyDebt || 0));
    if (q > 0) {
      item.cost = Math.round(item.batches.reduce(
        (n, b) => n + (+b.qty || 0) * (+b.price || 0), 0) / q * 10000) / 10000;
      const ex = item.batches.map(b => b.expire || '').filter(Boolean).sort();
      if (ex.length) item.expire = ex[0];
    }
  };
L.mmCrossInventoryTransfer=function mmCrossInventoryTransfer(body){return __fsd1091(L,this,arguments,body)};
}
function __fsc1131(L){
L.mmFieldVal=((...a) => L.ctx.mmFieldVal(...a));
L.mmSetField=((...a) => L.ctx.mmSetField(...a));
L.mmCrossParseNonNeg=((...a) => L.ctx.mmCrossParseNonNeg(...a));
L.writeTx=((...a) => L.ctx.writeTx(...a));
L.ctx.mmR3 = n => Math.round(n * 1000) / 1000;
Object.assign(L.ctx, { mmCrossUnit:L.mmCrossUnit, mmCrossInventorySummary:L.mmCrossInventorySummary, mmInvReconcileBatches:L.mmInvReconcileBatches, mmInvSyncBatches:L.mmInvSyncBatches, mmCrossInventoryTransfer:L.mmCrossInventoryTransfer });
L.mmCrossUnit = function (...a) { return L.ctx.mmCrossUnit(...a); };
L.mmCrossInventorySummary = function (...a) { return L.ctx.mmCrossInventorySummary(...a); };
L.mmInvReconcileBatches = function (...a) { return L.ctx.mmInvReconcileBatches(...a); };
L.mmInvSyncBatches = function (...a) { return L.ctx.mmInvSyncBatches(...a); };
L.mmCrossInventoryTransfer = function (...a) { return L.ctx.mmCrossInventoryTransfer(...a); };
}
module.exports = function register(ctx){var L={__this:this,__args:arguments};L.ctx=ctx;var __hs=[__fsc1128,__fsc1129,__fsc1130,__fsc1131];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}};
