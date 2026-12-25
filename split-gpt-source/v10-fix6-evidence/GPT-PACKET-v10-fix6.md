# GPT 复审包：V10 fix6（打包时快照，NO-GO）

状态说明（打包时快照）：本文件写于打包时，
当时本包尚未上传；上传后以远端回读为准
（远端分支 v10-fix6-evidence 回读 SHA），不以本快照文字为准。

顺序已到 V10：V09 全量 fix29 双 runner 已过（run 51772054944）。
本包父提交精确 = V10 fix5 e666392d69adb136bc24f7db5ce4e66bc6de2bd1，
分支 v10-fix6-evidence，证据 split-gpt-source/v10-fix6-evidence/，
unsigned，main 不动，经典 1.0.89 禁装。

阻塞整改请一次列全静态阻塞：
F10-FIX5-IDENTITY-01：绑 v10-fix5 自身
e666392d69adb136bc24f7db5ce4e66bc6de2bd1，fetch
refs/heads/v10-fix5-evidence tip 精确断言，安装 parent=tip
（parent=HEAD^^）、checkout fixed=tip 五步
（HEAD 检查→fixed=HEAD^→fixed 精确 SHA→fixed=tip→HEAD^ 精确），
probe 锁定顺序 + 删除/错代/错分支/翻转/换序负测，
安装 fixed=tip 错代比较负测拒绝。
证据状态文字快照口径保留，probe 锁定。
顺延 sibling 9ad9e068（9ad9e068e7baaaeee08937d80379072eef370ba1，
v10-fix5-sibling-probe，父 v10-fix4）实际拒绝 + REFERENCES 三字段；
af35c1e3/de6f1f95/29dfbc43/bb7790d5/ca1d8a6c 实际拒绝保留。
evidence_blob workflow-v10-fix6.yml，fetch-depth 55，
十八代祖先全链、834 双口径保留。
本地 wrapper 两遍 PASS=392 FAIL=0、HASHES checked=18 mismatch=0，
Linux 模拟非真机。全过才建 audit/v10-fix6-rerun 只加
.github/workflows/v10-fix6.yml 跑双 runner，带回真实 run ID 不许编。
V10 未闭合项不得因本包通过而签 PASS。
