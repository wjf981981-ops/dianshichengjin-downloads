# V09 全量 fix25 瘦身包报告（本地，未上传）

结论：**NO-GO 维持，不打包、不部署、不合并 main。** 经典版 1.0.89 禁装。
父提交拟 = 全量 fix24 `39bbfaa1b007fdb7fc5b52e73d7c39c23615fb92`
（祖先全量 fix23、fix22、fix21、fix20、fix19、fix18、fix17、fix16、fix15、fix14、fix13、fix12、fix11、fix10、fix9、fix8、fix7、fix6、fix5、fix4、fix3、fix2、fix1、S06 fix4..fix1、M03 fix15..fix1 全链精确断言，
fetch-depth 45）。自身 SHA 以远端回读为准，不自引用。unsigned。

## 为什么瘦身

胖包 push-files 上传 HTTP 413。本包以 fix24 瘦身包为底：不复制
u04/m03/s06 证据原件，REFERENCES.json 引用清单（固定 SHA+分支+
独立 Actions run ID），原件仍在 GitHub 对应 SHA 处：

- U04 fix67 `b59e00810ef498c689b4764f8aeb8b99cca0a31d`，分支
  v09-u04-fix67-evidence，run 51593712131 双 runner 成功已核实
  （Ubuntu 457/0/0、Windows 454/0/3）。
- M03 fix15 `3e271d76443d16a3f67d992bb1f29e77ac173530`，分支
  v09-m03-fix15-evidence，run 51686634906 双 runner 成功已核实。
- S06 fix4 `1c225a473fc590cc1f150503fa8092910e20044f`，分支
  v09-s06-fix4-evidence，run 51702638894 双 runner 70/0/0 已核实。

本地合并跑日志 logs/merged-local-run1.log / run2.log 为原全量包
本地真跑记录（U04 457 + M03 71 + S06 70 + 全量 32 = 630/0/0），
Linux headless 模拟，非真机、非独立 Actions。

## 本轮修复（GPT fix24 静态复审阻塞 F24-01 + 惯例顺延）

阻塞 V09-FULL-F24-01：evidence_blob 路径错误。fix24 workflow 写的是
split-gpt-source/v09-full-fix24-evidence/workflow-full-fix23.yml，
该文件在 fix24 证据包内不存在，blob 逐字节一致检查无法通过
（fix24 报告误称已修正，以固定提交源码为准）。本包 workflow 改为
本包文件 split-gpt-source/v09-full-fix25-evidence/workflow-full-fix25.yml，
installed_blob（HEAD:.github/workflows/v09-full-fix25.yml）与
evidence_blob 相等检查保留；probe wfOk() 精确检查两条 blob 赋值
路径与相等测试的顺序（installed 赋值→evidence 赋值→相等测试，
全部 checkout 前），并加负测真跑：错误证据文件名（fix24/fix23）、
删 blob 相等检查、删 evidence_blob 赋值、删 installed_blob 赋值、
错误安装文件名、相等检查移 checkout 后，均拒绝。
惯例顺延绑 fix24 自身身份：workflow 双 runner
（ubuntu-24.04 + windows-2022）安装上下文显式 fetch 远端证据分支
refs/heads/v09-full-fix24-evidence 到
refs/remotes/origin/v09-full-fix24-evidence，
evidence_tip 精确断言 = 39bbfaa1b007fdb7fc5b52e73d7c39c23615fb92，
test "$parent" = "$evidence_tip"（parent=HEAD^^=fix24；安装上下文
fixed=HEAD^=fix25 自身，不得与 fix24 tip 比较），顺序 fetch→tip 赋值→
tip 精确断言→parent=tip 比较，全部 checkout 前。checkout fix25 后
fixed 重新赋值为 HEAD^（=fix24），test "$fixed" = "$evidence_tip"。
保留 F23-01：fetch refs/heads/v09-full-fix23-evidence，
evidence_tip23 精确断言 = eb1dd7830e5ce3f0db748f9952f00ae3e25ca378，安装
test "$ancestor_fullfix23" = "$evidence_tip23"（ancestor_fullfix23=HEAD^^^=fix23），
checkout 后 parent=HEAD^^=fix23 再 test "$parent" = "$evidence_tip23"。
保留 F22-01..F17-01：fix22..fix17 证据分支同样 fetch、tip 精确断言，
安装与 ancestor_fullfix22..ancestor_fullfix17 比较、checkout 后与
ancestor22_checkout..ancestor17_checkout 比较，八代不混。
probe 按位置验证八组 fetch/ref/tip/比较顺序，负测真跑：删 fetch、
错误 ref、错误 tip（sibling SHA）、删比较、安装错用 fixed=tip、
错用 parent=tip23、删 checkout 后 fixed=tip、删 tip 赋值、
fetch 移 checkout 后、比较移 fetch 前、checkout 后比较移 checkout 前，
fix23/fix22/fix21/fix20/fix19/fix18/fix17 组同类负测保留，均拒绝。
真实同父 sibling `1e80485f66e3c676c26f1403babd051a0c9402c3`
（分支 v09-full-fix24-sibling-probe，父 = 全量 fix23 eb1dd7830e5ce3f0db748f9952f00ae3e25ca378，
与 fix24 同父）替换负测，REFERENCES sibling_negative sha/branch/parent
三字段精确固定（改错 branch/parent/sha、缺 branch 负测真跑）；
保留错 SHA、42 祖先冒充、删断言、
删 HEAD 断言、删 checkout 命令、错位 SHA（F11-01 四条）、顺序错置
（F14-01 五条）、单 runner、浅 fetch、旧 sibling 3bb16583 / c066012f /
45849b51 / 831eb261 / 8cb7416c / 6517c0a6 / a62c6af1 / bed59198 /
4de7e948 / 5b2a6317 / 1e06473d / e42013a5 / 4f976b19 / 2977c50b /
0d766743 / 6f6ce24f / 79c986fa / da61ce20 / ba2b0970 / 93966de1 /
c329d719 / c0f5f5f9 / f95be2fb / eb8e36be 负测。保留 V09-FULL-F20-03：
probe refsOk() 对 sibling_negative 与历史 sibling 条目
（old_sibling_negative 与 fix1..fix23_sibling_negative）同样三字段
精确校验（SIBLING_TABLE 钉住）；F02y 钉住 fix23 sibling。
绑 fix24 自身 SHA 双断言：安装上下文 parent=HEAD^^ 精确断言
39bbfaa1b007fdb7fc5b52e73d7c39c23615fb92；checkout fix25 后 fixed=HEAD^ 精确断言同一 SHA
（安装 fixed=HEAD^ 是 fix25 自身、上传前未知，故双处绑定 +
远端 tip 比较）。探针正测 + 删 parent/fixed 自身断言负测 + 错 SHA 负测。
祖先逐级全链顺延：checkout 后 HEAD^=fix24、HEAD^^=fix23、
HEAD^^^=fix22 … 一直逐级到 43 个 ^ = M03 fix1；安装上下文
parent=HEAD^^=fix24，ancestor_fullfix23 在 ^^^ … M03 fix1 在
44 个 ^。probe 按层级逐项检查赋值+断言与顺序/上下文。

834 映射修复 GPT 已核实通过，本轮不回退：完整 ID 集合
R001-R025 + T001-T809 双向校验、伪 ID 变异负测、summary JSON
历史/严格四类逐项与 CSV 交叉验证、改数字负测全部保留。
mapping834/834-mapping-slim.csv（五列瘦身 38,549 字节）
+ 834-mapping-summary.json 原样。BLOCKED 745 保留，不宣称通过。

## 834 口径对账（如实，不编）

- 严格口径：PASS 74 / FAIL 14 / EXPECTED_REJECTION 1 / BLOCKED 745，
  合计 834。
- 历史口径：PASS 749 / FAIL 5 / BLOCKED 75 / UNTESTED 5，合计 834。
- 两口径同为 834 唯一编号 R001-R025 + T001-T809，差异来自严格
  重评级。两口径并列不合并；标签/证据不符 6 项
  （T548 T583 T630 T680 T681 T735）标注未擅改。
  834 BLOCKED 未闭合，不宣称通过。

## 本地验证（Linux headless 模拟，非真机、非独立 Actions）

wrapper 两遍数字见 logs/runner-sim-wrapper-run1.log / run2.log。
HASHES 双验见 logs/verify-hashes-dual.log。
画圈截图 shots/v09-full-fix25-circled.svg（红圈标 evidence_blob 路径行）。

## 未闭合 BLOCKED

独立 Actions 未跑；Windows 真机/Electron、
真实商家旧库、断电中断、真实 1.0.69 材料/Authenticode 未验；
unsigned；21:41 原始日志缺失；834 BLOCKED 745。静态全过前不建
audit 分支、不跑 Actions。下一步顺序：V09 全量 → V10 → 联合回归。
