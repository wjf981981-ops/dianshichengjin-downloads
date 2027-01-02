# S1 定点修复包 fix4（2027-01-02）

基线 s1-fix3-20270102（33 PASS）。三项定点修复：跨实例/跨进程
独占锁 store.lock（O_EXCL+同进程注册表+死 pid 陈旧回收+close
释放）、目录 fsync 仅忽略平台不支持错误码其余上抛回滚、文件数
口径 28 一致（audit 列 28、SHA 清单列其余 27）。
只隔离：未碰正式数据、未合并、未换包、未真机、未部署。834 仍 NO-GO。
测试：node tests/s1.test.js（38 PASS，logs/test.log）
门禁：node tools/size-gate.js app tests tools（AST acorn，logs/size-gate.log）
改动：app/data/file-store.js、tests/s1.test.js
vendor 例外：tools/vendor/acorn（acorn 8.19.2 第三方，门禁跳过并计数）
