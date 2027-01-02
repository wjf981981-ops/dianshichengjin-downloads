# S2-fix1 报告（2027-01-03）

基线：S2 第一增量隔离包 s2-base-20270102（HEAD 46aabcee，
CI run 53321090436 success，GPT 初审暂不通过——据父代理转达，
本包未独立复核）。本包只修 GPT 资金域五组 P0，顺序为
审批伪造/授权/参数绑定/一次性消费 → pending/unknown 互斥、
并发扣款、崩溃恢复 → 幂等参数冲突、金额溢出。
只隔离：未上传 GitHub、未碰正式数据、未合并、未换包、未真机、
未部署。834 仍 NO-GO（74/14/1/745，关闭+0），S2 出口未宣称通过。

## 五组 P0 修复
1. approvals.js：request 白名单字段（action/orderId/paymentId/
   amountCents/requester/reason/idempotencyKey），status/approver/
   decidedAt/consumed* 系统强制，伪造 approved 被丢弃；decide
   必须传审批人用户对象、验 approval.decide 权限（owner 直通），
   字符串审批人拒绝；申请人=审批人拒绝。审批幂等键参数不一致冲突。
2. shared.requireApproval：核对 action/orderId/paymentId/
   amountCents 与申请绑定完全一致（小额审批不能执行大额折扣/
   退款、跨订单/跨支付单拒绝），核验通过同事务标记 consumed
   一次性消费，重复/并发只有一次过；执行失败事务回滚则审批
   恢复未消费。折扣绑 orderId+amountCents，退款绑
   orderId+paymentId+amountCents，作废绑 orderId。
3. payments.js：pending 与 unknown 同为未决，同订单有未决外部
   支付时不同幂等键也拒绝再发起；创建事务串行，并发仅一笔进
   channel.charge。queryOriginal 对 pending/unknown 都查原单：
   paid 只结清一次、failed 定论、仍未决转/保持 unknown 继续
   阻断。新增 recoverUnresolved 供重启逐笔恢复未决原单，查询
   失败保留未决并回报 error，不吞不伪造。
4. 幂等参数冲突：payments 核对 orderId/amountCents/method，
   refunds 核对 paymentId/amountCents，orders 核对
   tableId/industry，approvals 核对申请参数；不一致抛
   idempotency key conflict，绝不跨订单/跨金额返回旧记录。
5. money.js：mulCents/addCents 每步复验安全整数，orderTotals
   逐项乘法+累计校验，addItem 落单前校验、settle/refund 累加
   走 addCents、FT10 投影累加复验；溢出拒绝且事务回滚，账本无记录。
附带：退款仅本地记账、无通道退款确认，状态改
local-recorded + channelConfirmed=false（如实标注，外部支付
退款不标真实完成）；现金并发部分付款事务串行不超应收、
同键并发只入账一次（用例覆盖）。

## API 变化（既有测试同步更新）
- approvals.decide(id, approverUser, approved)：approver 由
  字符串改为用户对象（tests/s1.test.js、tests/s2.test.js 已改）。
- 折扣/退款审批申请须带 amountCents（退款另带 paymentId），
  否则执行时绑定核对拒绝（tests/s2.test.js 已改）。

## 验证
全量 99 PASS / 0 FAIL（logs/test.log）：S1 67 + S2 10 +
S2-fix1 新增 F-P0-01~22 共 22 项——审批伪造、无权限/字符串
审批人、申请人=审批人、小额审批大额折扣、跨订单、跨支付单
退款、小额退款审批大额、同一审批重复/并发仅一次；同订单
不同键并发外部支付仅一次通道调用、pending/unknown 拒重扣、
pending 崩溃重启恢复 paid 只结清一次、仍 unknown 保持阻断；
幂等跨订单/金额/退款跨支付单冲突；乘法/累计溢出拒绝；
事务持久化失败（模拟 tx 边界抛错）订单/支付/审批/账本一致
且可重试；现金并发部分付款不超应收不重复入账；外部退款
未确认标 local-recorded。
AST 门禁 PASS：files=31 vendorSkipped=1 selftest=PASS
（logs/size-gate.log）；最大文件 tests/s1.test.js 488 行 ≤500，
函数 ≤80；core/domain/ui->data、domain->adapters 引用 none
（logs/deps.log）。SHA256SUMS/MANIFEST/audit 口径见清单。

## 边界
现金本地记账、外部支付通道未真接通（真到账¥0）、退款无通道
确认、真打印未接通；pending 崩溃恢复靠重启后主动调用
recoverUnresolved/queryOriginal 查原单，未做自动定时扫描；
同机单进程事务串行模型，跨进程/跨机器并发靠文件锁与后续
真 SQLite/IndexedDB 增量；九业态 UI、库存、会员、交班等
未做；员工实收可见仍待罗夏拍板（默认隐藏不变）。
下一步：上传送 GPT 复审五组 P0 关闭情况，按裁定推进。
