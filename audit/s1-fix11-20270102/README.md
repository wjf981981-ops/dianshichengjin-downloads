# S1 定点修复包 fix11（2027-01-02）

基线 s1-fix10-20270102（63 PASS，HEAD c519cbcc）。定点修复
GPT 对 fix10 的 F03：releaseLock/releaseReclaim 静默吞掉
普通 rename EIO/EACCES，close() 表面完成却留残锁。现两条
释放路径共用 releaseLockFile：非 ENOENT 失败明确抛出残留
错误，保留原始异常为 cause 并给出残留路径与人工恢复步骤；
ENOENT/已被替换为他人锁视为释放完成、不误删；close 失败
拒绝且可重试。锁实现抽到 app/data/lock.js 守 ≤500 行。
只隔离：未上传 GitHub、未碰正式数据、未合并、未换包、
未真机、未部署。834 仍 NO-GO（74/14/1/745，关闭+0）。
测试：node tests/s1.test.js && node tests/s1-fix5.test.js &&
node tests/s1-fix6.test.js && node tests/s1-fix7.test.js &&
node tests/s1-fix8.test.js && node tests/s1-fix9.test.js &&
node tests/s1-fix10.test.js && node tests/s1-fix11.test.js
（67 PASS，logs/test.log）
门禁：node tools/size-gate.js app tests tools（AST acorn，logs/size-gate.log）
改动：app/data/file-store.js、新增 app/data/lock.js、
tests/s1-fix11.test.js（+logs/文档）
vendor 例外：tools/vendor/acorn（acorn 8.19.2 第三方，门禁跳过并计数）
