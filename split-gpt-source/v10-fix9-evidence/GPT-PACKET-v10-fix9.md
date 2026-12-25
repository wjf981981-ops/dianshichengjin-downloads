# GPT 复审包：V10 fix9（打包时快照，NO-GO）

状态说明（打包时快照）：本文件写于打包时，
当时本包尚未上传；上传后以远端回读为准
（远端分支 v10-fix9-evidence 回读 SHA），不以本快照文字为准。

顺序已到 V10：V09 全量 fix29 双 runner 已过（run 51772054944）。
本包父提交精确 = V10 fix8 630b2365decabaadc8a2ced318a7dd38aad047d3，
分支 v10-fix9-evidence，证据 split-gpt-source/v10-fix9-evidence/，
unsigned，main 不动，经典 1.0.89 禁装。

阻塞整改请一次列全静态阻塞：
F10-FIX8-IDENTITY-01：绑 v10-fix8 自身
630b2365decabaadc8a2ced318a7dd38aad047d3，fetch
refs/heads/v10-fix8-evidence tip 精确断言，安装 parent=tip
（parent=HEAD^^）、checkout fixed=tip 五步
（HEAD 检查→fixed=HEAD^→fixed 精确 SHA→fixed=tip→HEAD^ 精确），
probe 锁定顺序 + 删除/错代/错分支/翻转/换序负测，
安装 fixed=tip 错代比较负测拒绝。
F10-FIX8-DOC-01：v10/V10-REPRODUCE.md 明确标记
F10-FIX7-IDENTITY-01 与 F10-FIX7-DOC-01 已由 v10-fix8 修复关闭
（历史编号保留），probe 验证已关闭标记 + 三负测。
证据状态文字快照口径保留，probe 锁定。
顺延 sibling 5c9fc8de（5c9fc8dea1aab4465bd061504a42625650c4fa05，
v10-fix8-sibling-probe，父 v10-fix7）实际拒绝 + REFERENCES 三字段；
c4bf0913/66ac0c25/9ad9e068/af35c1e3/de6f1f95/29dfbc43/bb7790d5/ca1d8a6c 实际拒绝保留。
evidence_blob workflow-v10-fix9.yml，fetch-depth 58，
二十一代祖先全链、834 双口径保留。
本地 wrapper 两遍 PASS=499 FAIL=0、HASHES checked=18 mismatch=0，
Linux 模拟非真机。全过才建 audit/v10-fix9-rerun 只加
.github/workflows/v10-fix9.yml 跑双 runner，带回真实 run ID 不许编。
V10 未闭合项不得因本包通过而签 PASS。
