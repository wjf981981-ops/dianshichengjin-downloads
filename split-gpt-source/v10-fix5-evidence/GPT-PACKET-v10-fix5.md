# GPT 复审包：V10 fix5（打包时快照，NO-GO）

状态说明（打包时快照，F10-FIX4-DOC-01 整改）：本文件写于打包时，
当时本包尚未上传；上传后以远端分支 v10-fix5-evidence 回读 SHA
为准，不以本快照文字为准。

顺序已到 V10：V09 全量 fix29 双 runner 已过（run 51772054944）。
本包父提交精确 = V10 fix4 1e9c0f83806043e54dbec3633323d577041b684c，
分支 v10-fix5-evidence，证据 split-gpt-source/v10-fix5-evidence/，
unsigned，main 不动，经典 1.0.89 禁装。

两阻塞整改请一次列全静态阻塞：
F10-FIX4-IDENTITY-01：绑 v10-fix4 自身
1e9c0f83806043e54dbec3633323d577041b684c，fetch
refs/heads/v10-fix4-evidence tip 精确断言，安装 parent=tip
（parent=HEAD^^）、checkout fixed=tip 五步
（HEAD 检查→fixed=HEAD^→fixed 精确 SHA→fixed=tip→HEAD^ 精确），
probe 锁定顺序 + 删除/错代/错分支/翻转/换序负测，
安装 fixed=tip 错代比较负测拒绝。
F10-FIX4-DOC-01：REPORT/GPT-PACKET 状态文字改打包时快照口径，
上传后以远端回读为准，probe 锁定。
顺延 sibling af35c1e3（af35c1e3b18c2d9cc500c798e4566f0cfaee6408，
v10-fix4-sibling-probe，父 v10-fix3）实际拒绝 + REFERENCES 三字段；
de6f1f95/29dfbc43/bb7790d5/ca1d8a6c 实际拒绝保留。
evidence_blob workflow-v10-fix5.yml，fetch-depth 54，
十七代祖先全链、834 双口径保留。
本地 wrapper 两遍 PASS=358 FAIL=0、HASHES checked=18 mismatch=0，
Linux 模拟非真机。全过才建 audit/v10-fix5-rerun 只加
.github/workflows/v10-fix5.yml 跑双 runner，带回真实 run ID 不许编。
V10 未闭合项不得因本包通过而签 PASS。
