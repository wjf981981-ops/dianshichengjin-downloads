# S2 第一增量报告（2027-01-02）

基线：S1 fix11 隔离包（67 PASS，HEAD
8f4c00e53c9aada4f66f1b777ee4ce9b84b7846f；S1 正式出口 GPT
PASS、Actions run 53318192541 success、S2 已授权——据父代理
转达，本包未独立复核 Actions）。
计划原文要点（impl-plan-20270102/PLAN.md v3 §4.1/§5）：
S2 内容 m01 营业（九业态骨架）+订单/支付状态机/退款；
开工前置资金域 P0 清单落实到设计与测试用例 GPT 审；
出口资金/主链 P0 正式关闭清零、涉钱审批禁用态、GPT 代码审；
无带 P0 跨阶段豁免。本增量为 S2 第一个可审查增量，
出口条件未达成，不宣称 S2 通过。
只隔离：未上传 GitHub、未碰正式数据、未合并、未换包、
未真机、未部署。834 仍 NO-GO（74/14/1/745，关闭+0）。

## 做了什么
- app/domain/money.js：金额整数分校验（浮点/负数拒绝）、
  orderTotals（应收/已付/已退/净额/待付对平）。
- app/domain/orders.js（domain/orders+tables 唯一 owner）：
  开台（占台拒绝、幂等）、点单（业态绑定、切业态不继承）、
  折扣（>0 走审批，驳回/未批拒绝）、结账 open->unpaid、
  作废（审批后 voided 并释放桌台）。
- app/domain/payments.js（唯一 owner）：现金本地记账结清
  （不宣称真支付通道）；外部通道注入端口，默认
  NOT_CONNECTED 明确失败不伪造成功；unknown 禁止重复发起、
  必须 queryOriginal 查原单定论、只结清一次；超应收拒绝；
  幂等键去重。结清写 ledger receipt 并释放桌台。
- app/domain/refunds.js（唯一 owner）：关联原支付、审批后
  执行、不超可退额、幂等；写 ledger refund，订单/支付
  refundedCents 同步，FT10 净额对平。
- app/domain/shared.js：权限判权、事务内审批核验（避免与
  事务串行队列死锁）、审计留痕（涉钱全留痕）。
- shell/compose.js 组合根装配 orders/payments/refunds，
  外部支付端口经 ports.paymentChannel 注入；
  shell/ft10.js 金额改按 amountCents 整数分汇总再换算元，
  旧 amount 口径兼容。

## 验证
S1 回归 67 + S2 新增 10 = 77 PASS / 0 FAIL（logs/test.log）：
开台点单对平、占台/业态不符拒绝、无权限拒绝、浮点负数
拒绝、折扣审批拒绝与批准、结账现金结清释放桌台 FT10
对平、退款审批/原单/超额/幂等 FT10 净额对平、作废审批、
外部未接通不伪造、unknown 不重扣查原单只结清一次。
AST 门禁 PASS：files=30 vendorSkipped=1 selftest=PASS
（logs/size-gate.log）；最大文件 tests/s1.test.js 486 行
≤500，函数 ≤80；core/domain/ui->data 引用 none
（logs/deps.log）。SHA256SUMS 复算见包内清单。

## 边界与下一增量
现金是本地记账、外部支付未接通（真到账¥0）、真打印未接通；
九业态 UI 骨架/术语、库存扣减、会员储值、交班结算、
押金、挂单、部分付款 UI、真 SQLite/IndexedDB 均未做；
员工实收可见仍待罗夏拍板（默认隐藏不变）。
下一增量建议：交 GPT 审本增量+资金域 P0 用例清单；
通过后做 m01 九业态骨架接 domain 命令，或先补交班/ledger
结算与库存扣减端口，按 GPT 裁定顺序推进。
