# GPT 复审包：V10 fix12（打包时快照，NO-GO）

状态说明（打包时快照）：本文件写于打包时，
当时本包尚未上传；上传后以远端回读为准
（远端分支 v10-fix12-evidence 回读 SHA），不以本快照文字为准。

顺序已到 V10：V09 全量 fix29 双 runner 已过（run 51772054944）。
本包父提交精确 = V10 fix11 5a0d3523127cb735d93cf907b46b0eca47dbd2e1，
分支 v10-fix12-evidence，证据 split-gpt-source/v10-fix12-evidence/，
unsigned，main 不动，经典 1.0.89 禁装。

请一次列全静态阻塞。文档写法断循环：
v10/V10-REPRODUCE.md 不再写任何状态行，只保留历史关闭记录：
F10-FIX10-DOC-01 已由 v10-fix11 修复关闭、
F10-FIX9-DOC-01 已由 v10-fix10 修复关闭、
F10-FIX8 已由 v10-fix9、F10-FIX7 已由 v10-fix8 修复关闭
（历史编号保留）；probe docClosed 验证关闭标记且验证
文档不存在状态表述，负测覆盖新增状态表述。
身份绑定顺延：绑 v10-fix11 自身
5a0d3523127cb735d93cf907b46b0eca47dbd2e1，fetch
refs/heads/v10-fix11-evidence tip 精确断言，安装 parent=tip
（parent=HEAD^^）、checkout fixed=tip 五步
（HEAD 检查→fixed=HEAD^→fixed 精确 SHA→fixed=tip→HEAD^ 精确），
probe 锁定顺序 + 删除/错代/错分支/翻转/换序负测，
安装 fixed=tip 错代比较负测拒绝。
证据状态文字快照口径保留，probe 锁定。
顺延 sibling bf0a93c1（bf0a93c1760f9020807088ee4219d3050345c9f3，
v10-fix11-sibling-probe，父 v10-fix10）实际拒绝 + REFERENCES 三字段；
e4764b07/3b6523f4/5c9fc8de/c4bf0913/66ac0c25/9ad9e068/af35c1e3/de6f1f95/29dfbc43/bb7790d5/ca1d8a6c 实际拒绝保留。
evidence_blob workflow-v10-fix12.yml，fetch-depth 61，
二十四代祖先全链、834 双口径保留。
本地 wrapper 两遍 PASS=617 FAIL=0、HASHES checked=18 mismatch=0，
Linux 模拟非真机。全过才建 audit/v10-fix12-rerun 只加
.github/workflows/v10-fix12.yml 跑双 runner，带回真实 run ID 不许编。
V10 未闭合项不得因本包通过而签 PASS。
