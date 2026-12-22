'use strict';
/* audit-fail-fix: 跨店库存: 汇总/批次对账/调拨(幂等事务)
   原 split-deep repositories/multi-machine.js 第654-848行 逐字切分, 函数体未改写; 跨模块经 ctx 转发。 */
module.exports = function register(ctx) {
const mmFieldVal = (...a) => ctx.mmFieldVal(...a);
const mmSetField = (...a) => ctx.mmSetField(...a);
const mmCrossParseNonNeg = (...a) => ctx.mmCrossParseNonNeg(...a);
const writeTx = (...a) => ctx.writeTx(...a);
  /* T445 跨店库存: 集团汇总 + 调拨(扣出店/入入店, transferId幂等, 不足拒绝)。
     审计189: 单位不一致拒绝(kg 不直加到斤; 入店无此货按出店单位建行,
     入店单位为空时补出店单位); 查-扣-入-幂等记录同一 immediate 事务。 */
  function mmCrossUnit(u) { return String(u || '').trim().toLowerCase(); }
  function mmCrossInventorySummary() {
    const stores = {}, totals = {}, totalsByUnit = {};
    for (const key of Object.keys(ctx.MM_STORE_KEYS)) {
      const inv = mmFieldVal(key, 'inventory');
      stores[key] = (Array.isArray(inv) ? inv : [])
        .filter(i => i && typeof i === 'object')
        .map(i => ({ id: i.id, name: i.name || '', qty: +i.qty || 0, unit: i.unit || '' }));
      stores[key].forEach(i => {
        const k = String(i.name || i.id);
        totals[k] = Math.round(((totals[k] || 0) + i.qty) * 100) / 100;
        const bu = totalsByUnit[k] || (totalsByUnit[k] = {});
        const u = String(i.unit || '');
        bu[u] = Math.round(((bu[u] || 0) + i.qty) * 100) / 100;
      });
    }
    return { ok: true, stores, totals, totalsByUnit };
  }
  /* 跨店调拨批次: 只改 qty 会让批次合计与 qty 脱节, 加载对账再猜着
     扣/补批。调出按出店计价方式扣真实批次记 alloc, 调入按 alloc
     建批保留价/效期/原批次ID; 待检批次不算可调量。 */
  ctx.mmR3 = n => Math.round(n * 1000) / 1000;
  function mmInvReconcileBatches(item) {
    if (!Array.isArray(item.batches)) item.batches = [];
    item.batches = item.batches.filter(b => b && +b.qty > 0.0001);
    const sum = item.batches.reduce((n, b) => n + (+b.qty || 0), 0);
    const diff = ctx.mmR3((+item.qty || 0) - sum);
    if (diff > 0.0001) item.batches.push({ qty: diff,
      price: +item.cost || 0, expire: item.expire || '', inAt: '期初',
      wh: item.warehouse || '后厨仓' });
    else if (diff < -0.0001) {
      let left = -diff;
      for (const b of item.batches) {
        if (left <= 0.0001) break;
        const take = Math.min(+b.qty || 0, left);
        b.qty = ctx.mmR3(b.qty - take); left = ctx.mmR3(left - take);
      }
      item.batches = item.batches.filter(b => +b.qty > 0.0001);
    }
    mmInvSyncBatches(item);
  }
  function mmInvSyncBatches(item) {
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
    item.qty = ctx.mmR3(q - (+item._qtyDebt || 0));
    if (q > 0) {
      item.cost = Math.round(item.batches.reduce(
        (n, b) => n + (+b.qty || 0) * (+b.price || 0), 0) / q * 10000) / 10000;
      const ex = item.batches.map(b => b.expire || '').filter(Boolean).sort();
      if (ex.length) item.expire = ex[0];
    }
  }
  function mmCrossInventoryTransfer(body) {
    body = body || {};
    const tid = String(body.transferId || '').slice(0, 80);
    if (!tid) return { ok: false, error: 'transfer_id_required' };
    const from = body.fromKey, to = body.toKey;
    if (!ctx.MM_STORE_KEYS[from] || !ctx.MM_STORE_KEYS[to] || from === to)
      return { ok: false, error: 'bad_store_key' };
    const qtyRaw = mmCrossParseNonNeg(body.qty);
    if (!isFinite(qtyRaw) || qtyRaw <= 0) return { ok: false, error: 'bad_qty' };
    const qty = Math.round(qtyRaw * 100) / 100;
    if (!(qty > 0)) return { ok: false, error: 'bad_qty' };
    const doneKey = 'mm_cross_transfer:' + tid;
    let out = null;
    try {
      const tx = writeTx(() => {
        const done = ctx.qKv.get(doneKey);
        if (done) { out = Object.assign(JSON.parse(done.v), { duplicate: true }); return; }
        const fromInv = mmFieldVal(from, 'inventory');
        if (!Array.isArray(fromInv)) { out = { ok: false, error: 'item_not_found' }; return; }
        /* 给 id 只认 id, 给名只认名, 不 id 查不到拿同名另一货顶替 */
        const item = body.itemId != null && String(body.itemId) !== ''
          ? fromInv.find(i => i && String(i.id) === String(body.itemId))
          : (body.itemName ? fromInv.find(i => i && String(i.name) === String(body.itemName)) : null);
        if (!item) { out = { ok: false, error: 'item_not_found' }; return; }
        if (body.unit != null && String(body.unit).trim() !== '' &&
            mmCrossUnit(body.unit) !== mmCrossUnit(item.unit)) {
          out = { ok: false, error: 'unit_mismatch', unit: item.unit || '', bodyUnit: body.unit };
          return;
        }
        const fromQty = +item.qty;
        if (!isFinite(fromQty) || fromQty < qty) {
          out = { ok: false, error: 'insufficient_stock', qty: isFinite(fromQty) ? fromQty : 0 };
          return;
        }
        mmInvReconcileBatches(item);
        const availQty = ctx.mmR3(item.batches.filter(b => !b.quarantine)
          .reduce((n, b) => n + (+b.qty || 0), 0));
        if (availQty < qty - 0.0001) {
          out = { ok: false, error: 'insufficient_stock', qty: availQty };
          return;
        }
        const toInvRaw = mmFieldVal(to, 'inventory');
        const toInv = Array.isArray(toInvRaw) ? toInvRaw : [];
        let dst = toInv.find(i => i && String(i.id) === String(item.id)) ||
          toInv.find(i => i && String(i.name) === String(item.name));
        if (dst) {
          const du = mmCrossUnit(dst.unit), iu = mmCrossUnit(item.unit);
          if (du && iu && du !== iu) {
            out = { ok: false, error: 'unit_mismatch', unit: item.unit || '', dstUnit: dst.unit || '' };
            return;
          }
          if (!isFinite(+dst.qty) || +dst.qty < 0) {
            out = { ok: false, error: 'dst_stock_invalid', qty: +dst.qty || 0 }; return;
          }
          if (!du && iu) dst.unit = item.unit; // 入店单位缺失补齐, 之后不一致可判
        } else {
          dst = { id: item.id, name: item.name, qty: 0, unit: item.unit || '',
            cost: +item.cost || 0, warehouse: item.warehouse || '后厨仓',
            expire: item.expire || '', batches: [] };
          toInv.push(dst);
        }
        mmInvReconcileBatches(dst);
        const rules = mmFieldVal(from, 'stockRules');
        const mode = (rules && rules.costMode) || '加权平均';
        const elig = item.batches.filter(b => !b.quarantine);
        const batchAlloc = [];
        let amt = 0;
        const allocPush = (b, take, price) => {
          if (take <= 0.0001) return;
          batchAlloc.push({ batchId: b.id || '',
            qty: ctx.mmR3(take), price, expire: b.expire || '',
            inAt: b.inAt || '', wh: b.wh || item.warehouse || '后厨仓',
            restored: 0 });
          amt += take * price;
        };
        if (mode === '加权平均' || mode === '移动平均') {
          const tot = elig.reduce((n, b) => n + (+b.qty || 0), 0);
          const avg = tot > 0 ? elig.reduce(
            (n, b) => n + (+b.qty || 0) * (+b.price || 0), 0) / tot
            : (+item.cost || 0);
          elig.forEach(b => {
            const take = (+b.qty || 0) * qty / tot;
            allocPush(b, take, Math.round(avg * 10000) / 10000);
            b.qty = Math.round((b.qty - take) * 1000000) / 1000000;
          });
          mmInvSyncBatches(item);
          const rem = item.batches.filter(b => !b.quarantine);
          const remQty = rem.reduce((n, b) => n + (+b.qty || 0), 0);
          const remVal = rem.reduce(
            (n, b) => n + (+b.qty || 0) * (+b.price || 0), 0);
          if (remQty > 0 && remVal > 0 && avg > 0) {
            const factor = remQty * avg / remVal;
            if (Math.abs(factor - 1) > 0.000001) rem.forEach(b => {
              b.price = Math.round((+b.price || 0) * factor * 10000) / 10000;
            });
            mmInvSyncBatches(item);
          }
        } else {
          let order = elig.slice();
          if (mode === '后进先出') order.reverse();
          else if (mode === '批次') order.sort((a, b) =>
            String(a.expire || '9999') < String(b.expire || '9999') ? -1 : 1);
          let left = qty;
          for (const b of order) {
            if (left <= 0.0001) break;
            const take = Math.min(+b.qty || 0, left);
            allocPush(b, take, +b.price || 0);
            b.qty = Math.round((b.qty - take) * 1000000) / 1000000;
            left = ctx.mmR3(left - take);
          }
          mmInvSyncBatches(item);
        }
        batchAlloc.forEach(a => {
          dst.batches.push({ qty: a.qty, price: a.price,
            expire: a.expire, inAt: a.inAt || '调拨',
            wh: dst.warehouse || a.wh || '后厨仓',
            origBatchId: a.batchId || '' });
        });
        mmInvSyncBatches(dst);
        mmSetField(from, 'inventory', fromInv, 'mm-cross');
        mmSetField(to, 'inventory', toInv, 'mm-cross');
        out = { ok: true, itemId: item.id, name: item.name, qty,
          unit: item.unit || '', fromQty: item.qty, toQty: dst.qty,
          amt: Math.round(amt * 100) / 100, batchAlloc };
        ctx.upKv.run(doneKey, JSON.stringify(out), Date.now()); // 幂等记录同事务
      });
      tx();
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
    return out;
  }
  /* 多连接并发写: busy_timeout 排队仍可能超时(慢盘 fsync), save/mmApply 锁失败整单重试,
     事务已回滚故重试安全; 单进程正常路径不触发 */
Object.assign(ctx, { mmCrossUnit, mmCrossInventorySummary, mmInvReconcileBatches, mmInvSyncBatches, mmCrossInventoryTransfer });
mmCrossUnit = function (...a) { return ctx.mmCrossUnit(...a); };
mmCrossInventorySummary = function (...a) { return ctx.mmCrossInventorySummary(...a); };
mmInvReconcileBatches = function (...a) { return ctx.mmInvReconcileBatches(...a); };
mmInvSyncBatches = function (...a) { return ctx.mmInvSyncBatches(...a); };
mmCrossInventoryTransfer = function (...a) { return ctx.mmCrossInventoryTransfer(...a); };
};
