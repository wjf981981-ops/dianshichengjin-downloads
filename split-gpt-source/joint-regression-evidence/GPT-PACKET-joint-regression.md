# GPT 复审包：联合回归（打包时快照，NO-GO）

状态说明（打包时快照）：本文件写于打包时，
当时本包尚未上传；上传后以远端回读为准
（远端分支 joint-regression-evidence 回读 SHA），不以本快照文字为准。

顺序：U04 → M03 → S06 → V09 全量 → V10 fix18 → 联合回归（本包）。
父提交精确 = V10 fix18 d0e790b118dc4a4060f5023b9232cc098f08422c，
分支 joint-regression-evidence，证据 split-gpt-source/joint-regression-evidence/，
unsigned，main 不动，经典 1.0.89 禁装。整体未闭合，NO-GO 维持。
请一次列全静态阻塞。

## 五基准

| 阶段 | 固定 SHA | 独立 Actions run |
|---|---|---|
| U04 | b59e00810ef498c689b4764f8aeb8b99cca0a31d | 51593712131 |
| M03 | 3e271d76443d16a3f67d992bb1f29e77ac173530 | 51686634906 |
| S06 | 1c225a473fc590cc1f150503fa8092910e20044f | 51702638894 |
| V09-full | f63747581e6923d7c433d5223711ffd9bb418c5b | 51772054944 |
| V10 | d0e790b118dc4a4060f5023b9232cc098f08422c | 51806849372 |

## 联合回归 JR-01..JR-05（跨模块合成真跑 + 负测）

- JR-01 安装完整性：合成安装树 + SHA-256 清单真校验；篡改文件、
  缺失文件负测全拒绝，恢复后复验通过。
- JR-02 数据迁移：约束先行（唯一 id、金额非负），成功才升
  schema_version 1→2（元转分）；重复 id / 负金额返回
  migration_failed 且版本不变、原数据不隔离，修正后重试成功。
- JR-03 中断恢复：健康标记 + 崩溃计数，崩溃环 ≥3 自动回退上一
  版本；2 次不回退、健康标记保持当前、标记损坏走手动回滚负测。
- JR-04 模块集成：订单 → 迁移后库 → 结账链真跑，总额与会员优惠
  上限（不超过应付）校验；未迁移库 / 缺订单模块负测断链拒绝。
- JR-05 证据复现：五基准 SHA+run 清单哈希可复现、REFERENCES
  精确绑定复核；哈希篡改、run 篡改、SHA 换 sibling、排除记录
  删除、合成替代宣称负测全拒绝。

**合成不替代真材料**：JR 全部为合成路径，只证明模块逻辑链不互相
打架；不替代真实 1.0.69 材料、真实旧库、Windows/Android 真机、
Electron 实机、Authenticode 签名链证据。联合回归过 ≠ 可发布。

## 排除记录 V01-V08 / TS（不签）

V01 排除未签；V02 仅源码树排除未签；V03 limited 排除未签；
V04 limited 于 8122193e 关闭、本联合范围排除；V05 HOLD 排除未签；
V06 FAIL unsigned 排除未签；V07 limited 排除未签；
V08 FAIL unsigned 排除未签；TS 原型 2.0.0-alpha.5 未集成排除、NO-GO。
以上均不在本包验收范围，不得因本包通过而签 PASS。

身份绑定：绑 v10-fix18 自身 d0e790b118dc4a4060f5023b9232cc098f08422c，
fetch refs/heads/v10-fix18-evidence tip 精确断言，安装 parent=tip
（parent=HEAD^^）、checkout fixed=tip 五步，probe 锁定顺序 +
删除/错代/错分支/翻转/换序负测。sibling 35ee8d25
（35ee8d2567429d1756e04cf7424ef497fbacfffa，v10-fix18-sibling-probe，
父 v10-fix17）实际拒绝 + REFERENCES 三字段；96468b80 及全部
历史 sibling 实际拒绝保留。evidence_blob workflow-joint-regression.yml，
fetch-depth 68，三十一代祖先全链、834 双口径保留。
保留项：F10-FIX17-PROBE-01 diagCompleteOk 锁定 diag_complete
实际逻辑（splitlines/pos/line.find(field, pos)/推进，语义变异
全拒绝）；F10-FIX16-DIAG-01 七字段完整确认才不追加 DIAG；
F10-FIX15-DIAG-01 子进程失败完整输出不截断、七诊断字段；
F10-FIX14-WIN-01 fix14 run 51803078860 Windows PASS=737 FAIL=1，
encoding="utf-8" + Python 3.12.7 双 runner 固定 + V10_PYTHON
单一入口；F10-FIX13-PROBE-01 DOC_BANNED 独立规范清单精确校验，
v10/V10-REPRODUCE.md 只保留历史关闭记录。本 REPORT 与
GPT-PACKET 仍如实写 NO-GO 与未闭合，不弱化（probe 锁定）。
834 双口径保留：严格 74/14/1/745，历史 749/5/75/5，
BLOCKED 745 未闭合。

本地 wrapper 两遍 PASS=1077 FAIL=0、HASHES checked=18 mismatch=0，
Linux 模拟非真机、非 Windows 证明。全过才建 audit/joint-regression-rerun
只加 .github/workflows/joint-regression.yml 跑双 runner，带回真实
run ID 不许编。未闭合项不得因本包通过而签 PASS。
## 未闭合 BLOCKED（保留）

834 BLOCKED 745 未闭合；真实 1.0.69 材料缺失；unsigned /
Authenticode 未验；Windows/Android 真机未验；2026-12-23 21:41
原始失败日志缺失；V10 生成器/依赖/输入缺口（split-deep/app、
split-deep2/app、audit-fail-fix 不在仓，build-gpt.cjs 不可独立
重建，无 package.json）；经典版 1.0.89 禁装。静态全过前不建
audit、不跑 Actions；不合并 main、不打包、不部署。
