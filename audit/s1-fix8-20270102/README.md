# S1 定点修复包 fix8（2027-01-02）

基线 s1-fix7-20270102（52 PASS）。定点修复：trash unlink 失败
不吞残留处理、link 恢复失败人工流程——两者抛错明示残留 trash
路径与人工恢复步骤（核对 token 后删残留或 rename 回锁路径），
绝不假装已清理/已恢复。
只隔离：未碰正式数据、未合并、未换包、未真机、未部署。834 仍 NO-GO。
测试：node tests/s1.test.js && node tests/s1-fix5.test.js &&
node tests/s1-fix6.test.js && node tests/s1-fix7.test.js &&
node tests/s1-fix8.test.js（55 PASS，logs/test.log）
门禁：node tools/size-gate.js app tests tools（AST acorn，logs/size-gate.log）
改动：app/data/file-store.js，新增 tests/s1-fix8.test.js
vendor 例外：tools/vendor/acorn（acorn 8.19.2 第三方，门禁跳过并计数）
