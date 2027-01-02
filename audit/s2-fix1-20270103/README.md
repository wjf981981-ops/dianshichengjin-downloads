# S2-fix1 隔离包（2027-01-03）

基线 s2-base-20270102（HEAD 46aabcee，GPT 初审暂不通过）。
只修 GPT 资金域五组 P0：审批伪造/授权/参数绑定/一次性消费、
pending-unknown 互斥与崩溃恢复、幂等参数冲突、金额溢出。
只隔离：未上传 GitHub、未碰正式数据、未合并正式分支、未换包、
未部署。834 仍 NO-GO（74/14/1/745，关闭+0）。
测试：S1 八文件 + tests/s2.test.js + tests/s2-fix1.test.js
（99 PASS，logs/test.log）
门禁：node tools/size-gate.js app tests tools（logs/size-gate.log）
改动：app/core/approvals.js、app/domain/{money,shared,orders,
payments,refunds}.js、app/shell/ft10.js（累加溢出）、tests/{s1,s2}.test.js（decide 用户对象+
审批绑定参数）；新增 tests/s2-fix1.test.js（F-P0-01~22）。
vendor 例外：tools/vendor/acorn（acorn 8.19.2，门禁跳过并计数）
