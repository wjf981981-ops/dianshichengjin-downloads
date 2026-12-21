# 接口契约（split20，拆分时不变）

## 加载顺序契约
renderer/app/loader.js 的 MODULES 数组 = split80k 原47文件顺序，只改路径到 modules/<模块>/。
顺序不可调换：主模块26 → 延迟初始化队列 → 补丁层21。缺文件红条提示，不半残营业。
CSS 43文件链接顺序 = 原层叠顺序（shared/css/）。

## 全局状态契约
- 单一状态 `S`（modules/shared/01-core-state.js 定义）；979个函数引用 S.，226个函数调 save()。
- 唯一落盘入口 save() 防抖 → flushSave()；模块只改 S 后调 save()，禁止自开落盘。
- window 全局：dscjDb/dscjTools/dscjRemote/dscjDevice/dscjMm/dscjIdb/dscjSession/dscjUpdate/
  dscjRemember/dscjCrypto/dscjPay/dscjKdsLan/dscjWindow/dscjMmPush/dscjLicense/dscjPrint/dscjAutostart
  （preload 暴露，渲染层只认 window.dscj*，名称不变）。

## IPC 契约
- 主进程注册 87 通道（ipcMain.handle/on + _handle 会话3），preload 引用 87，一一对应无遗漏。
- 仅主进程侧6个为 sendSync 型：dscj-db-load/save/big-search/big-del-member/image-data、dscj-print-agent-token-rotate
  （preload 用 sendSync/send，不在 invoke 清单，属正常）。
- 主→渲染推送：dscj-update-status、dscj-quit-request、dscj-dianbao-order、dscj-remote-emergency、
  dscj-device-data、dscj-mm-changed。
- 通道名/参数/权限guard（dbSaveGuard、脱敏、force管理员、钱箱结账权限）拆分时一律不变。

## DB 契约
- database/db.js 只导出 createDb/todayStr；内部函数不对外，模块经 dscjDb 桥读写。
- 数据所有权：会员/订单/支付/库存/KDS/多机交叉处以事务边界为准（审计修复的 immediate 事务勿拆散）。
- 备份 .sha256 校验、迁移前备份、非法金额隔离——契约不变。

## 主进程路径契约（main/app.js 已改）
require ../database/db.js、../tools-agent/tools-agent.js、./devices/devices.js；
preload ../preload/index.js；页面 ../renderer/index.html；waiter ../renderer/modules/waiter/；
icon ../config/icon.ico；drivers ../drivers；tools ../tools。

## 未剪切声明
main/app.js（4578行）、database/db.js（3454行）、动作层21-23 仍为整文件，
只归入目录未按函数剪切；products/supply/kitchen 目录暂无独立文件
（函数散在 settings/stock/staff 等文件，归属见 functions.csv），下一步逐个抽并回归。
拆分不自动修BUG；审计修复保留，探针回归见 REPORT.md。
