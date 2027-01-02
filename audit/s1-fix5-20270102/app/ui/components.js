'use strict';
// 共享组件状态描述（无框架）：禁用态/空态/金额格式；UI 不直连存储/硬件。
function money(n) {
  if (n === null || n === undefined) return '--';
  return '¥' + Number(n).toLocaleString('zh-CN');
}
function disabledButton(label) { return { label, disabled: true, style: 'grey' }; }
function emptyState(text) { return { empty: true, text: text || '暂无数据' }; }
module.exports = { money, disabledButton, emptyState };
