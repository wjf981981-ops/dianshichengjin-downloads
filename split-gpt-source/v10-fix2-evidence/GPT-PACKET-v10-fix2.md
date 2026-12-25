# GPT 复审包：V10 fix2（本地未上传，NO-GO）

顺序已到 V10：V09 全量 fix29 双 runner 已过（run 51772054944）。
本包父拟 = V10 fix1 897092bfefd60af79a7c30278cc3055fc62b6776，分支拟 v10-fix2-evidence，
证据 split-gpt-source/v10-fix2-evidence/，unsigned，main 不动，
经典 1.0.89 禁装。

fix1 四阻塞整改请一次列全静态阻塞：
F10-IDENTITY-01 绑 fix1 自身（fetch refs/heads/v10-fix1-evidence tip
精确、安装 parent=HEAD^^ 与 tip 比较、checkout 后 fixed=HEAD^ 与 tip
比较、五步顺序、fetch-depth 51、祖先全链、evidence_blob
workflow-v10-fix2.yml）、真实同父 sibling bb7790d5（父 full-fix29）负测；
F10-PROBE-02 每代 fetch/tip/比较精确顺序门禁 + 删除/错代负测；
F10-SIBLING-03 fix28 sibling ca1d8a6c workflow 负测 + 三字段；
F10-REPRO-04 真 clean-clone 入口（固定 SHA、porcelain clean、
输入/依赖检查、真执行可运行测试、缺口 FAIL/BLOCKED 非零退出）。
834 双口径保留。本地 wrapper/HASHES 数字见 REPORT.md 与 logs/，
Linux 模拟非真机。全过才建 audit/v10-fix2-rerun 只加
.github/workflows/v10-fix2.yml 跑双 runner，带回真实 run ID 不许编。
V10 未闭合项不得因本包通过而签 PASS。
