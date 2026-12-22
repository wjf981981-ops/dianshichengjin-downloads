# 点食成金 TS 下一批（退款/会员/IPC/报表/构建）证据
- 基线 cdce2b7 + 上一批库存/支付/金额/IPC 修复；旧版 .dscj-build 未动（index.html sha256 1cc9b2f3... 与冻结值一致）
- 退款：退款幂等键改必填（无键可重试双退）；退款键与收费键跨命名空间冲突拒绝；member_balance 必须带 memberId、非会员支付禁带 memberId
- 会员：负数/小数 spend/recharge 拒绝（此前负数 spend 可增余额）；姓名/等级校验；卡号 999999 上限；充值/消费/退款入账幂等键（同键同参重放、同键异参冲突）；手机号前缀查询须>=4位且返回脱敏号
- IPC：扩至 10 通道（+member:spend/member:find，recharge 带 bonus+幂等键）；member_balance 收费先扣余额、重放不重扣、失败回滚入账；退款退回会员余额且重放不重退；sender 精确路径钉死（后缀伪造拒绝）
- 报表：重复订单拒绝；received/refunds 逐项整数分校验；新增 netReceived，avgTicket 按净实收；菜品排行只算已付/已退单、并列按 dishId 稳定排序
- 财务：流水 kind/金额/时间/ref 校验；押金退还不得超过在押
- 构建：scripts/build.mjs + run-tests.mjs 跨平台（去 mkdir/cp Unix 命令，构建前清 dist）；package-lock 与 package.json 版本一致并含 electron 锁定；版本 2.0.0-alpha.3
- 验证 Linux headless：tsc typecheck PASS；node:test 28/28 PASS（新增 next.test.ts 5 项）；源文件最大 main 168 行
- 未做/不宣称：Electron 二进制未安装/Windows 真机未验、SQLite 未接、真支付/真打印、UI 全模块、打包部署。NO-GO 维持
