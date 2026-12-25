# GPT 复审包：V10 fix1（本地未上传，NO-GO）

顺序已到 V10：V09 全量 fix29 双 runner 已过（run 51772054944，须独立核实）。
本包父拟 = fix29 f63747581e6923d7c433d5223711ffd9bb418c5b，
分支拟 v10-fix1-evidence，证据 split-gpt-source/v10-fix1-evidence/，
unsigned，main 不动，经典 1.0.89 禁装。

请一次列全静态阻塞：workflow 双 runner 绑定 fix29（fetch
refs/heads/v09-full-fix29-evidence tip 精确、安装 parent=HEAD^^ 与 tip
比较、checkout 后 fixed=HEAD^ 与 tip 比较、五步顺序、fetch-depth 50、
祖先全链、evidence_blob workflow-v10-fix1.yml）、sibling ca1d8a6c
（父 fix27）及历史三字段、834 双口径、V10 可复现缺口是否如实
（生成器输入不在仓/无 package.json/HOME 依赖/probe exit/三版真机
BLOCKED）。本地 wrapper/HASHES 数字见 REPORT.md 与 logs/，
Linux 模拟非真机。全过才建 audit/v10-fix1-rerun 只加
.github/workflows/v10-fix1.yml 跑双 runner，带回真实 run ID 不许编。
V10 未闭合项不得因本包通过而签 PASS。
