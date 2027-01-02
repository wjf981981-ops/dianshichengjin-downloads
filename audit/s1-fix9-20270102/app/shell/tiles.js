'use strict';
// 主界面直显11 + 更多功能收纳11 = 22 无重叠；烘焙磁贴叫「营业」。
const DIRECT = ['营业', '预订', '等位', '会员', '库存', '报表', '财务',
  '营销活动', '小程序', '店面设置', '打印'];
const MORE = ['人员', '集团管理', '智能中心', '客服', '设备', '网络监控',
  '工具', '通讯中心', '安全防护', '申请开通', '系统设置'];
function tiles() {
  return {
    direct: DIRECT.map((name) => ({ name })),
    more: [{ name: '更多功能', children: MORE.map((name) => ({ name })) }],
  };
}
module.exports = { tiles, DIRECT, MORE };
