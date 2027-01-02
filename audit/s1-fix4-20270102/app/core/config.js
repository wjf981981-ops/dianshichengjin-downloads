'use strict';
// 店面/业态配置唯一入口；员工实收可见开关默认隐藏金额（待罗夏拍板，可逆）。
const DEFAULTS = {
  industry: null,
  language: 'zh-CN',
  staffCanSeeRevenue: false,
  tableGlassColor: '#000000',
};
function createConfig(store) {
  async function get() {
    const saved = await store.get('config', 'store');
    return { ...DEFAULTS, ...(saved || {}) };
  }
  async function save(patch) {
    const next = { ...(await get()), ...patch };
    await store.put('config', 'store', next);
    return next;
  }
  return { get, save, DEFAULTS };
}
module.exports = { createConfig, DEFAULTS };
