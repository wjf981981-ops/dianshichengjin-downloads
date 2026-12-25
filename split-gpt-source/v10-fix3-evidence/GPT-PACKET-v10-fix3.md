# GPT 复审包：V10 fix3（本地未上传，NO-GO）

顺序已到 V10：V09 全量 fix29 双 runner 已过（run 51772054944）。
本包父拟 = V10 fix2 ce846c8a78912254745455f4c21357db6b67beca，分支拟 v10-fix3-evidence，
证据 split-gpt-source/v10-fix3-evidence/，unsigned，main 不动，
经典 1.0.89 禁装。

fix2 两阻塞整改请一次列全静态阻塞：
bb7790d5（bb7790d5302a732af900f3e4eedc635712c47089，v10-fix1-sibling-probe，父 full-fix29）与
ca1d8a6c（ca1d8a6cfba5f977813078b7619a10f802331fd4，v09-full-fix28-sibling-probe，父 full-fix27）
进 workflow 实际拒绝路径：fetch sibling 分支、tip/parent 精确核验、
parent 与真实祖先/tip 比较、替换身份实际拒绝（tip != 真实身份且
!= evidence tip），probe 锁定命令顺序 + 删除/错 SHA/错分支/错 parent/
翻转拒绝变异。顺延：29dfbc43（29dfbc43d2565df206151c511de61e76ad547347，
v10-fix2-sibling-probe，父 v10-fix1）同法实际拒绝 + 三字段；
fetch refs/heads/v10-fix2-evidence tip=ce846c8a78912254745455f4c21357db6b67beca
安装 parent=tip、checkout fixed=tip 五步，fetch-depth 52，
evidence_blob workflow-v10-fix3.yml，祖先全链、834 双口径保留。
本地 wrapper 两遍 PASS=283 FAIL=0、HASHES checked=18 mismatch=0，
Linux 模拟非真机。全过才建 audit/v10-fix3-rerun 只加
.github/workflows/v10-fix3.yml 跑双 runner，带回真实 run ID 不许编。
V10 未闭合项不得因本包通过而签 PASS。
