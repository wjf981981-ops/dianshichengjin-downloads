# S1 定点修复包 fix2（2027-01-02）

基线 s1-fix-20270102。四项定点修复：事务持久失败回滚、backup 路径
穿越防护、restore 失败回滚、隔离白名单真实路径；四类失败注入测试。
只隔离：未碰正式数据、未合并、未换包、未真机、未部署。834 仍 NO-GO。
测试：node tests/s1.test.js（27 PASS，logs/test.log）
门禁：node tools/size-gate.js app tests tools（AST acorn，logs/size-gate.log）
改动：app/data/file-store.js、app/data/isolation.js、
app/data/memory-store.js、tests/s1.test.js
vendor 例外：tools/vendor/acorn（acorn 8.19.2 第三方，门禁跳过并计数）
