# S1 定点修复包 fix9（2027-01-02）

基线 s1-fix8-20270102（55 PASS）。定点修复 GPT 对 fix8 的
F01：writeLockFile 的 fstatSync 失败时 ino 未知、cleanup 直接
返回可能遗留新建空锁。现 fstat 失败先经原 fd 写 token payload
标记刚建 inode，再按 token 原子核对清理（不误删被替换的他人
锁）；标记写也失败则抛残留错误明示人工核对，不静默留锁。
只隔离：未碰正式数据、未合并、未换包、未真机、未部署。834 仍 NO-GO。
测试：node tests/s1.test.js && node tests/s1-fix5.test.js &&
node tests/s1-fix6.test.js && node tests/s1-fix7.test.js &&
node tests/s1-fix8.test.js && node tests/s1-fix9.test.js
（59 PASS，logs/test.log）
门禁：node tools/size-gate.js app tests tools（AST acorn，logs/size-gate.log）
改动：app/data/file-store.js，新增 tests/s1-fix9.test.js
vendor 例外：tools/vendor/acorn（acorn 8.19.2 第三方，门禁跳过并计数）
