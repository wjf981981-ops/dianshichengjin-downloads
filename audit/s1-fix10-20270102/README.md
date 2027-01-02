# S1 定点修复包 fix10（2027-01-02）

基线 s1-fix9-20270102（59 PASS）。定点修复 GPT 对 fix9 的
F02：cleanupOwnLockFile 静默吞掉非 ENOENT 清理失败（如
rename EIO/EACCES），残锁且上层不知。现非 ENOENT 清理失败
明确抛出残留错误，保留原始异常为 cause 并给出残留锁路径与
人工恢复步骤；ENOENT 视为已清理；不误删被替换的他人锁。
只隔离：未上传 GitHub、未碰正式数据、未合并、未换包、
未真机、未部署。834 仍 NO-GO（74/14/1/745，关闭+0）。
测试：node tests/s1.test.js && node tests/s1-fix5.test.js &&
node tests/s1-fix6.test.js && node tests/s1-fix7.test.js &&
node tests/s1-fix8.test.js && node tests/s1-fix9.test.js &&
node tests/s1-fix10.test.js（63 PASS，logs/test.log）
门禁：node tools/size-gate.js app tests tools（AST acorn，logs/size-gate.log）
改动：app/data/file-store.js，新增 tests/s1-fix10.test.js、MANIFEST.txt
vendor 例外：tools/vendor/acorn（acorn 8.19.2 第三方，门禁跳过并计数）
