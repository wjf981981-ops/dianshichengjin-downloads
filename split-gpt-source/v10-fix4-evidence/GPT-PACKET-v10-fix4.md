# GPT 复审包：V10 fix4（本地未上传，NO-GO）

顺序已到 V10：V09 全量 fix29 双 runner 已过（run 51772054944）。
本包父拟 = V10 fix3 4b884cc1fa3623dfaf38d286257bfc79f7d7cf52，分支拟 v10-fix4-evidence，
证据 split-gpt-source/v10-fix4-evidence/，unsigned，main 不动，
经典 1.0.89 禁装。

阻塞 F10-FIX3-IDENTITY-01 整改请一次列全静态阻塞：
绑 v10-fix3 自身 4b884cc1fa3623dfaf38d286257bfc79f7d7cf52，
fetch refs/heads/v10-fix3-evidence tip 精确断言，
安装 parent=tip（parent=HEAD^^）、checkout fixed=tip 五步
（HEAD 检查→fixed=HEAD^→fixed 精确 SHA→fixed=tip→HEAD^ 精确），
probe 锁定顺序 + 删除/错代/错分支/翻转/换序负测，
安装 fixed=tip 错代比较负测拒绝。
顺延 sibling de6f1f95（de6f1f956656edc3794c7131b1dd964097ccdeeb，
v10-fix3-sibling-probe，父 v10-fix2）实际拒绝 + REFERENCES 三字段；
29dfbc43/bb7790d5/ca1d8a6c 实际拒绝保留。
evidence_blob workflow-v10-fix4.yml，fetch-depth 53，
十六代祖先全链、834 双口径保留。
本地 wrapper 两遍 PASS=316 FAIL=0、HASHES checked=18 mismatch=0，
Linux 模拟非真机。全过才建 audit/v10-fix4-rerun 只加
.github/workflows/v10-fix4.yml 跑双 runner，带回真实 run ID 不许编。
V10 未闭合项不得因本包通过而签 PASS。
