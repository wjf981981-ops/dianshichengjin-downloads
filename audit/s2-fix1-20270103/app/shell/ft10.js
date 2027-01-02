'use strict';
// FT10 底栏投影：数据源 orders+ledger，无写入口、不写死金额。
// 金额=receipt 合计-refund 合计，deposit 押金不计收入；
// 单量=已完成订单 count 合计；待处理由订单状态实时算。
const INDUSTRY = {
  '中餐': { unit: '单', pendingUnit: '桌', pendingLabel: '待结账' },
  '棋牌': { unit: '台次', pendingUnit: '桌', pendingLabel: '计时中' },
  '快餐': { unit: '单', pendingUnit: '单', pendingLabel: '制作中' },
  '奶茶': { unit: '杯', pendingUnit: '杯', pendingLabel: '制作中' },
  '咖啡': { unit: '单', pendingUnit: '杯', pendingLabel: '待取' },
  '烘焙': { unit: '单', pendingUnit: '个', pendingLabel: '待取蛋糕' },
  '零售': { unit: '单', pendingUnit: '单', pendingLabel: '待自提' },
  '火锅': { unit: '桌', pendingUnit: '桌', pendingLabel: '待结账' },
  '自助': { unit: '人', pendingUnit: '桌', pendingLabel: '计时中' },
};
const DONE = new Set(['done', 'paid', 'settled', 'completed']);
const PENDING = new Set(['pending', 'making', 'timing', 'waiting_pickup',
  'unpaid', 'open']);
function ft10FromRecords(industry, orders, ledger, user, config) {
  const meta = INDUSTRY[industry];
  if (!meta) return null;
  let amountCents = 0;
  for (const e of (ledger || []).filter((x) => x.industry === industry)) {
    const cents = Number.isSafeInteger(e.amountCents)
      ? e.amountCents : Math.round((Number(e.amount) || 0) * 100);
    if (e.type === 'receipt') amountCents += cents;
    else if (e.type === 'refund') amountCents -= cents;
    if (!Number.isSafeInteger(amountCents)) {
      throw new Error('amount overflow: ft10 accumulate');
    }
  }
  const amount = amountCents / 100;
  let count = 0; let pending = 0;
  for (const o of (orders || []).filter((x) => x.industry === industry)) {
    if (DONE.has(o.status)) count += Number(o.count) || 1;
    if (PENDING.has(o.status)) pending += Number(o.pendingCount) || 1;
  }
  const hide = user && user.role === 'staff' &&
    !(config && config.staffCanSeeRevenue);
  return { height: 92, amountFont: 44, shiftAtRight: true,
    amount: hide ? null : amount,
    amountCents: hide ? null : amountCents, count, countText: count + meta.unit,
    pending: meta.pendingLabel + pending + meta.pendingUnit,
    pendingCount: pending, source: 'orders+ledger' };
}
async function ft10FromStore(store, industry, user, config) {
  const [orders, ledger] = await Promise.all(
    [store.list('orders'), store.list('ledger')]);
  return ft10FromRecords(industry, orders, ledger, user, config);
}
module.exports = { INDUSTRY, ft10FromRecords, ft10FromStore };
