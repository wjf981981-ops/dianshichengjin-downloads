# S1 定点修复包 fix5（2027-01-02）

基线 s1-fix4-20270102（38 PASS）。三项定点修复：陈旧锁回收互斥
store.lock.reclaim 原子竞争（互斥内复核 token 才 unlink 并建新锁，
多进程压力测试）、锁初始化写入/fsync 失败按 inode 清理不留残锁、
目录 fsync 持续 EIO 回滚持久失败毒化 store 停读写须重开对账。
只隔离：未碰正式数据、未合并、未换包、未真机、未部署。834 仍 NO-GO。
测试：node tests/s1.test.js && node tests/s1-fix5.test.js（43 PASS，logs/test.log）
门禁：node tools/size-gate.js app tests tools（AST acorn，logs/size-gate.log）
改动：app/data/file-store.js，新增 tests/s1-fix5.test.js
vendor 例外：tools/vendor/acorn（acorn 8.19.2 第三方，门禁跳过并计数）
