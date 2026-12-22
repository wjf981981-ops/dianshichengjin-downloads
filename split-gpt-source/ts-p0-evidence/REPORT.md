# 点食成金 TS P0（退款崩溃/幂等/报表）证据
- 基线 ts-next（alpha.3）；旧版 .dscj-build 未动（index.html sha256 1cc9b2f3... 与冻结值一致）；版本 2.0.0-alpha.4
- 退款崩溃/一致性：member_balance 退款先校验会员存在再提交退款（此前 credit 失败时退款已记账、余额 stranded、重放不补退）；退款按比例扣回消费积分（此前可 charge/refund 循环刷积分）；charge 回滚同样扣回积分
- 幂等：退款重放返回当前状态而非旧快照（此前部分退后重放旧键显示旧 refunded）；会员幂等重放返回当前余额；IPC 幂等键上限 100（此前 101-128 位键在派生键 charge:/refund:/credit: 处中途失败）
- 报表：refunds>received 拒绝（此前净实收/客单价为负）；菜品排行排除全额退款单（此前退款菜计入销量）
- 验证 Linux headless：tsc typecheck PASS；node:test 33/33 PASS（新增 p0.test.ts 5 项）；源文件最大 main 179 行，无巨型文件
- 未做/不宣称：Electron 二进制/Windows 真机、SQLite、真支付/真打印、UI 全模块、打包部署。NO-GO 维持
