# S1 定点修复包 fix3（2027-01-02）

基线 s1-fix2-20270102（27 PASS）。两项 P0 定点修复：串行临界区
（快照/事务/持久/回滚同一队列）、内部完整快照含会员与对外备份
不带会员严格区分；并发/重启一致/会员重开测试。
只隔离：未碰正式数据、未合并、未换包、未真机、未部署。834 仍 NO-GO。
测试：node tests/s1.test.js（33 PASS，logs/test.log）
门禁：node tools/size-gate.js app tests tools（AST acorn，logs/size-gate.log）
改动：app/data/file-store.js、app/data/memory-store.js、tests/s1.test.js
vendor 例外：tools/vendor/acorn（acorn 8.19.2 第三方，门禁跳过并计数）
