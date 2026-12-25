# 联合回归 fix1 瘦身包报告（打包时快照）

状态说明（打包时快照）：本文件写于打包时，
当时本包尚未上传；上传后本包身份以远端回读为准
（远端分支 joint-regression-fix1-evidence 回读 SHA），父提交精确 =
联合回归 `2bd40e171794bf820f6dc409d1bb2bd6ced31c3c`
（分支 joint-regression-evidence），不以本快照文字为准。
自身 SHA 不自引用。unsigned。

结论：**NO-GO 维持，整体未闭合。** 不打包、不部署、不合并 main。
经典版 1.0.89 禁装。顺序：U04 → M03 → S06 → V09 全量 →
V10 fix1..fix18 → 联合回归 → **联合回归 fix1（本包）**。祖先
v10-fix18..fix1、full-fix29..fix1、S06 fix4..fix1、M03 fix15..fix1
全链逐级精确断言，fetch-depth 69，三十二代身份链。

## 五基准（固定 SHA + 独立 run）

| 阶段 | 固定 SHA | 独立 Actions run |
|---|---|---|
| U04 | b59e00810ef498c689b4764f8aeb8b99cca0a31d | 51593712131 |
| M03 | 3e271d76443d16a3f67d992bb1f29e77ac173530 | 51686634906 |
| S06 | 1c225a473fc590cc1f150503fa8092910e20044f | 51702638894 |
| V09-full | f63747581e6923d7c433d5223711ffd9bb418c5b | 51772054944 |
| V10 | d0e790b118dc4a4060f5023b9232cc098f08422c | 51806849372 |

## 身份绑定与 sibling（JR-AUDIT-IDENTITY-01）

绑联合回归自身 SHA：workflow 双 runner fetch
`refs/heads/joint-regression-evidence`，evidence_tip 精确断言 =
2bd40e171794bf820f6dc409d1bb2bd6ced31c3c，安装
`test "$parent" = "$evidence_tip"`（parent=HEAD^^=联合回归；
安装 fixed=HEAD^=联合回归 fix1 不与 tip 比较，错代比较负测拒绝），
顺序 fetch→tip 赋值→tip 精确断言→parent=tip 比较，全部
checkout 前；checkout 后五步：HEAD 检查 → fixed 重赋值
（HEAD^=联合回归）→ fixed 精确 SHA 断言 → fixed=tip 比较 →
HEAD^ 精确断言。错 SHA、sibling 替代、错父（v10-fix18）负测
全拒绝。probe 锁定顺序 + 删除/错代/错分支/翻转/换序负测。
evidence_blob = `split-gpt-source/joint-regression-fix1-evidence/workflow-joint-regression-fix1.yml`，
installed/evidence blob 相等检查保留。fetch-depth 69。
sibling c6a68d84（`c6a68d8439dcbbb9b5bf6c1d9482d5491b76bfa9`，
分支 joint-regression-sibling-probe，父=v10-fix18）进 workflow 实际
拒绝路径 + REFERENCES sibling_negative 三字段；35ee8d25
（v10-fix18 sibling）拒绝比较顺延 ancestor_v10fix18 /
evidence_tip_v10fix18，fix18_sibling_negative 三字段；
96468b80/5dfd1f65/075b98d1/4f86cfb8/7d2814b6/9df4d098/bf0a93c1/
e4764b07/3b6523f4/5c9fc8de/c4bf0913/66ac0c25/9ad9e068/af35c1e3/
de6f1f95/29dfbc43/bb7790d5/ca1d8a6c 实际拒绝 + 三字段保留。

## 联合回归 JR-01..JR-05（跨模块合成真跑 + 负测）

- JR-01 安装完整性：合成安装树 + SHA-256 清单真校验，实际文件
  集合与清单登记集合精确相等；篡改、缺失、未登记多余文件
  （根目录/子目录/深层）负测全拒绝，恢复后复验通过。
- JR-02 数据迁移：schema_version 必须精确 =1，未知版本
  （0/2/3/'1'/null/1.5/NaN）拒绝；id/金额非法类型、重复 id、
  负金额、金额溢出返回 migration_failed 且版本不变、原数据
  不变（成功/失败均快照核对）；约束先行，成功才升 1→2（元转分），
  0/0.01/大额边界精确，修正后重试成功。
- JR-03 中断恢复：健康标记 + 崩溃计数，崩溃环 ≥3 自动回退上一
  版本；回滚目标缺失/null/空/类型损坏/未安装/不可启动/记录
  损坏/与当前相同一律 manual_rollback；2 次不回退、健康标记
  保持当前、标记损坏走手动回滚负测。
- JR-04 模块集成：明确模拟（simulated 标记 + synthetic
  simulation only 说明），订单 → 迁移后库 → 结账链真跑；
  正常优惠、负优惠/小数优惠拒绝、非法数量（0/负/小数/字符串）
  拒绝、非法金额、金额溢出、零价/优惠=总额边界校验；
  未迁移库 / 缺订单模块负测断链拒绝。
- JR-05 证据复现：五基准规范化序列化（键排序、分隔符 ,/:、
  U04/M03/S06/V09-full/V10 顺序）SHA-256 与独立固定预期
  `62b79567f82e47e9dde3b7ecf5d6f36ac9768171382cb1e7c50489a314a702da`
  精确比较（预期值硬编码于 probe，不由 REFERENCES 运行时导出，
  去恒真）；替换/顺序交换/遗漏/新增/run 篡改/预期字段篡改、
  SHA 换 sibling、排除记录删除、合成替代宣称负测全拒绝。

**合成不替代真材料**：JR 全部为合成路径，只证明模块逻辑链不互相
打架；不替代真实 1.0.69 材料、真实旧库、Windows/Android 真机、
Electron 实机、Authenticode 签名链证据。联合回归过 ≠ 可发布。

## 排除记录 V01-V08 / TS（不签）

V01 排除未签；V02 仅源码树排除未签；V03 limited 排除未签；
V04 limited 于 8122193e 关闭、本联合范围排除；V05 HOLD 排除未签；
V06 FAIL unsigned 排除未签；V07 limited 排除未签；
V08 FAIL unsigned 排除未签；TS 原型 2.0.0-alpha.5 未集成排除、NO-GO。
以上均不在本包验收范围，不得因本包通过而签 PASS。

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

## 本地验证

wrapper 两遍 PASS=1194 FAIL=0 SKIP=0（logs/runner-sim-wrapper-run1.log /
run2.log），HASHES 双验 checked=18 mismatch=0（logs/verify-hashes-dual.log），
rerun self-test 见 logs/v10-rerun-selftest.log。
Linux headless 模拟，非真机、非独立 Actions；Windows 结果以
独立 Actions 双 runner 为准，不以本地模拟冒充。
画圈截图 shots/joint-regression-fix1-circled.svg（红圈标 parent=tip 行）。

## 未闭合 BLOCKED（保留）

834 BLOCKED 745 未闭合；真实 1.0.69 材料缺失；unsigned /
Authenticode 未验；Windows/Android 真机未验；2026-12-23 21:41
原始失败日志缺失；V10 生成器/依赖/输入缺口（split-deep/app、
split-deep2/app、audit-fail-fix 不在仓，build-gpt.cjs 不可独立
重建，无 package.json）；经典版 1.0.89 禁装。静态全过前不建
audit、不跑 Actions；不合并 main、不打包、不部署。
