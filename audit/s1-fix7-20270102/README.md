# S1 定点修复包 fix7（2027-01-02）

基线 s1-fix6-20270102（48 PASS）。定点修复：锁删除检查-删除竞态
窗口——cleanup/release/reclaim 四处删除统一走
removeLockFileAtomically（rename 原子夺取后核对 inode/token 才删，
核对不符 link 恢复他人新锁，绝不误删）。
只隔离：未碰正式数据、未合并、未换包、未真机、未部署。834 仍 NO-GO。
测试：node tests/s1.test.js && node tests/s1-fix5.test.js &&
node tests/s1-fix6.test.js && node tests/s1-fix7.test.js
（52 PASS，logs/test.log）
门禁：node tools/size-gate.js app tests tools（AST acorn，logs/size-gate.log）
改动：app/data/file-store.js，新增 tests/s1-fix7.test.js
vendor 例外：tools/vendor/acorn（acorn 8.19.2 第三方，门禁跳过并计数）
