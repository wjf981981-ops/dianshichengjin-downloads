'use strict';
// FT10 底栏投影口径（九业态）；源 orders+ledger，各模块不自维护数字。
const FT10 = {
  '中餐': { amount: 12846, count: 128, unit: '单', pending: '待结账3桌' },
  '棋牌': { amount: 4286, count: 86, unit: '台次', pending: '计时中6桌' },
  '快餐': { amount: 6932, count: 214, unit: '单', pending: '制作中3单' },
  '奶茶': { amount: 3486, count: 286, unit: '杯', pending: '制作中5杯' },
  '咖啡': { amount: 2874, count: 176, unit: '单', pending: '待取4杯' },
  '烘焙': { amount: 4618, count: 158, unit: '单', pending: '待取蛋糕2个' },
  '零售': { amount: 5274, count: 342, unit: '单', pending: '待自提4单' },
  '火锅': { amount: 15682, count: 98, unit: '桌', pending: '待结账4桌' },
  '自助': { amount: 11436, count: 286, unit: '人', pending: '计时中12桌' },
};
function ft10Bar(industry, user, config) {
  const d = FT10[industry];
  if (!d) return null;
  const hideAmount = user && user.role === 'staff' && !(config && config.staffCanSeeRevenue);
  return {
    height: 92, amountFont: 44, shiftAtRight: true,
    amount: hideAmount ? null : d.amount,
    countText: d.count + d.unit, pending: d.pending,
  };
}
module.exports = { FT10, ft10Bar };
