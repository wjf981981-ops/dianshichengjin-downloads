# GPT 复审包：V10 fix15（打包时快照，NO-GO）

状态说明（打包时快照）：本文件写于打包时，
当时本包尚未上传；上传后以远端回读为准
（远端分支 v10-fix15-evidence 回读 SHA），不以本快照文字为准。

顺序已到 V10：V09 全量 fix29 双 runner 已过（run 51772054944）。
本包父提交精确 = V10 fix14 496f645e913787912f12b92931947cfd0b5ebe49，
分支 v10-fix15-evidence，证据 split-gpt-source/v10-fix15-evidence/，
unsigned，main 不动，经典 1.0.89 禁装。V10 未闭合，NO-GO 维持。

fix14 独立 Actions run 51803078860：Windows PASS=737 FAIL=1
（rerun self-test），本地 PASS=738。请一次列全静态阻塞。
修复 F10-FIX14-WIN-01：rerun_v10.py 所有文本 open() 明确
encoding="utf-8"，子进程解码 utf-8、stdout/stderr reconfigure
utf-8；probe 不再无条件依赖 python3——workflow 双 runner
actions/setup-python@v5 固定 Python 3.12.7 + V10_PYTHON=python
单一解释器入口 + 版本断言，probe 设 V10_PYTHON 只用它、未设
--version 探测；子进程失败打印 command/args/status/signal/
error/stdout/stderr 完整诊断；Windows 专项负测：中文 JSON/MD/
27 词 UTF-8 字节精确（严格 fatal 解码、逐词损坏拒绝）、
Python 不存在明确失败不误报；self-test 仍 exit0 +
V10 NOT CLOSED + BLOCKED，断言不删。
F10-FIX13-PROBE-01 保留：DOC_BANNED 独立规范清单三方精确校验，
v10/V10-REPRODUCE.md 只保留 F10-FIX10/F9/F8/F7 历史关闭记录、
无当前状态表述。本包 REPORT/GPT-PACKET 仍如实写 NO-GO
与未闭合，不弱化。
身份绑定顺延：绑 v10-fix14 自身
496f645e913787912f12b92931947cfd0b5ebe49，fetch
refs/heads/v10-fix14-evidence tip 精确断言，安装 parent=tip
（parent=HEAD^^）、checkout fixed=tip 五步
（HEAD 检查→fixed=HEAD^→fixed 精确 SHA→fixed=tip→HEAD^ 精确），
probe 锁定顺序 + 删除/错代/错分支/翻转/换序负测，
安装 fixed=tip 错代比较负测拒绝。
证据状态文字快照口径保留，probe 锁定。
顺延 sibling 4f86cfb8（4f86cfb886810d0e98e67249eb8b5250c96fa277，
v10-fix14-sibling-probe，父 v10-fix13）实际拒绝 + REFERENCES 三字段；
7d2814b6/9df4d098/bf0a93c1/e4764b07/3b6523f4/5c9fc8de/c4bf0913/66ac0c25/9ad9e068/af35c1e3/de6f1f95/29dfbc43/bb7790d5/ca1d8a6c 实际拒绝保留。
evidence_blob workflow-v10-fix15.yml，fetch-depth 64，
二十七代祖先全链、834 双口径保留。
本地 wrapper 两遍 PASS=826 FAIL=0、HASHES checked=18 mismatch=0，
Linux 模拟非真机、非 Windows 证明。全过才建 audit/v10-fix15-rerun 只加
.github/workflows/v10-fix15.yml 跑双 runner，带回真实 run ID 不许编。
V10 未闭合项不得因本包通过而签 PASS。
