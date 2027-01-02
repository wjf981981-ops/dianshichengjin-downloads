# S1 修订包（2027-01-02）

s1-base 的六项修订：真 AST 门禁多目录扫描、FT10 数据源 orders+ledger、
审计哈希链不可改、审批事务原子、符号链接隔离、文件存储备份证据。
只隔离：未碰正式数据、未合并、未换包、未真机、未部署。834 仍 NO-GO。
测试：node tests/s1.test.js（22 PASS）
门禁：node tools/size-gate.js app tests tools（AST acorn，多目录）
入口：app/shell/compose.js；文件存储：app/data/file-store.js
vendor 例外：tools/vendor/acorn（acorn 8.19.2 第三方，门禁跳过并计数）
