# S1 定点修复包 fix6（2027-01-02）

基线 s1-fix5-20270102（43 PASS）。两项定点修复：writeLockFile 的
closeSync 纳入失败清理路径（主锁与回收互斥同走，失败按 inode+token
只清理自身锁文件、不残留不误删替换锁）；多进程陈旧锁压力三轮
写进脚本显式循环（每轮全新目录/陈旧锁/go 文件，逐轮打印证据行）。
只隔离：未碰正式数据、未合并、未换包、未真机、未部署。834 仍 NO-GO。
测试：node tests/s1.test.js && node tests/s1-fix5.test.js &&
node tests/s1-fix6.test.js（48 PASS，logs/test.log）
门禁：node tools/size-gate.js app tests tools（AST acorn，logs/size-gate.log）
改动：app/data/file-store.js、tests/s1-fix5.test.js，新增 tests/s1-fix6.test.js
vendor 例外：tools/vendor/acorn（acorn 8.19.2 第三方，门禁跳过并计数）
