# 点食成金 TS 崩溃恢复/事务/幂等证据
- 基线 ts-p0（alpha.4，f8839b2）；旧版 .dscj-build 未动（index.html sha256 1cc9b2f3... 与冻结值一致）；版本 2.0.0-alpha.5
- 崩溃恢复：新增 DurableStore 原子快照（写临时文件+fsync+rename+目录fsync，SHA-256校验和信封）；Electron 启动落 userData/state.json；损坏/篡改硬报 state_corrupt，绝不空库启动覆盖真钱
- 事务：全部写通道（charge/refund/register/recharge/spend/table-open）一操作一事务——内存应用后整份后状态原子落盘才确认；领域错误或磁盘错误整份回滚到前状态，收费/退款与会员余额腿永不分叉（内存与磁盘皆然）
- 幂等：重启后 chargeIds/支付序号/退款键/会员幂等记录全部从快照恢复，重试同键只重放不双扣双退双充；新支付不复用 id；桌台开台同订单重试重放不报非法跳转
- 业务层幂等键改必填：MemberBook.recharge/spend 无键直接拒（此前可选，业务层可无键双退双扣）
- 快照导入强校验：支付状态与 refunded 一致、退款记录合计=refunded、重复 id/键/手机号/卡号拒、会员 seq 不回退、余额积分非负；不一致 invalid_state 整份拒绝不半导入
- 验证 Linux headless：tsc typecheck PASS；node:test 38/38 PASS（新增 crash.test.ts 5 项：重启恢复+全通道重试只一次、落盘失败整事务回滚、损坏/篡改硬报错、业务层无键拒、快照不一致拒）
- 源文件最大 main 211 行，无巨型文件
- 未做/不宣称：SQLite 未接（当前为原子快照文件，非数据库）、Electron 二进制/Windows 真机、真支付/真打印、UI 全模块、打包部署。NO-GO 维持
