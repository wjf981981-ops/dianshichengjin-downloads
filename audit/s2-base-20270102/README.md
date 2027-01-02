# S2 第一增量隔离包（2027-01-02）

基线 S1 fix11（HEAD 8f4c00e53c9aada4f66f1b777ee4ce9b84b7846f，
S1 正式出口 GPT PASS、S2 已授权）。按实施总计划 v3 §5：
S2 = m01 营业 + 订单/支付状态机/退款。本增量只做营业主链
最小闭环：开台/点单/折扣审批/结账/现金记账/外部支付端口
（未接通 NOT_CONNECTED）/unknown 查原单/作废审批/退款关联
原单审批，金额整数分，FT10 按 orders+ledger 对平。
未做：九业态 UI 骨架、真支付/真打印、库存扣减、会员、
交班、真机。只隔离：未上传 GitHub、未碰正式数据、未合并
正式分支、未换包、未部署。834 仍 NO-GO（74/14/1/745，关闭+0）。
测试：S1 八个测试文件 + tests/s2.test.js（77 PASS，logs/test.log）
门禁：node tools/size-gate.js app tests tools（logs/size-gate.log）
新增：app/domain/{money,shared,orders,payments,refunds}.js、
tests/s2.test.js；改动 app/shell/compose.js（组合根装配 domain）、
app/shell/ft10.js（金额按分汇总）。
vendor 例外：tools/vendor/acorn（acorn 8.19.2，门禁跳过并计数）
