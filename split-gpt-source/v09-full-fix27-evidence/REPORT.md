# V09 全量 fix27 瘦身包报告（本地，未上传）

结论：**NO-GO 维持，不打包、不部署、不合并 main。** 经典版 1.0.89 禁装。
父提交拟 = 全量 fix26 `704607e5f48b87964f21459ac37792e26df1764f`
（祖先全量 fix25、fix24、fix23、fix22、fix21、fix20、fix19、fix18、fix17、fix16、fix15、fix14、fix13、fix12、fix11、fix10、fix9、fix8、fix7、fix6、fix5、fix4、fix3、fix2、fix1、S06 fix4..fix1、M03 fix15..fix1 全链精确断言，
fetch-depth 47）。自身 SHA 以远端回读为准，不自引用。unsigned。

## 为什么瘦身

胖包 push-files 上传 HTTP 413。本包以 fix26 瘦身包为底：不复制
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

## 本轮修复（GPT fix26 静态复审阻塞 F26-DOC-01 + 惯例顺延）

阻塞 F26-DOC-01：probe 内部两处注释说明错误。F23-01 注释把
fix23 tip 对比变量写成 ancestor_fullfix22 / ancestor22_checkout，
实际 workflow 正确使用 ancestor_fullfix23 / ancestor23_checkout；
F24-01 注释把 evidence_blob 路径写成
HEAD^:split-gpt-source/v09-full-fix25-evidence/workflow-full-fix26.yml，
实际正确路径为本包文件
HEAD^:split-gpt-source/v09-full-fix27-evidence/workflow-full-fix27.yml。
本包 probe 两处注释修正为与实际一致（ancestor_fullfix23 /
ancestor23_checkout，HEAD^^^^ checkout；evidence 路径
split-gpt-source/v09-full-fix27-evidence/workflow-full-fix27.yml），
probe 自查这两处注释行（只查注释行，常量本身不能冒充通过），
并加负测真跑：改错 F23-01 祖先变量、改错 checkout 变量、
改错 F24-01 evidence 路径、删 F23-01 注释、删 F24-01 注释，
均拒绝。workflow 业务检查不改种类，evidence_blob 路径为本包
文件 split-gpt-source/v09-full-fix27-evidence/workflow-full-fix27.yml，
installed_blob 与 evidence_blob 相等检查保留，错误文件名/
删 blob 检查负测保留。F25-DOC-01 workflow 顶部注释分支名检查保留。
惯例顺延绑 fix26 自身身份：workflow 双 runner
（ubuntu-24.04 + windows-2022）安装上下文显式 fetch 远端证据分支
refs/heads/v09-full-fix26-evidence 到
refs/remotes/origin/v09-full-fix26-evidence，
evidence_tip 精确断言 = 704607e5f48b87964f21459ac37792e26df1764f，
test "$parent" = "$evidence_tip"（parent=HEAD^^=fix26；安装上下文
fixed=HEAD^=fix27 自身，不得与 fix26 tip 比较），顺序 fetch→tip 赋值→
tip 精确断言→parent=tip 比较，全部 checkout 前。checkout fix27 后
fixed 重新赋值为 HEAD^（=fix26），test "$fixed" = "$evidence_tip"。
保留 fix25 身份：fetch refs/heads/v09-full-fix25-evidence，
evidence_tip25 精确断言 = 7a3b8d7431c5105ff62596ddabc83a1915df7cad，安装
test "$ancestor_fullfix25" = "$evidence_tip25"（ancestor_fullfix25=HEAD^^^=fix25），
checkout 后 parent=HEAD^^=fix25 再 test "$parent" = "$evidence_tip25"。
保留 F24-01：fetch refs/heads/v09-full-fix24-evidence，
evidence_tip24 精确断言 = 39bbfaa1b007fdb7fc5b52e73d7c39c23615fb92，安装
test "$ancestor_fullfix24" = "$evidence_tip24"，checkout 后
ancestor24_checkout=HEAD^^^=fix24 再 test "$ancestor24_checkout" = "$evidence_tip24"。
保留 F23-01..F17-01：fix23..fix17 证据分支同样 fetch、tip 精确断言，
安装与 ancestor_fullfix23..ancestor_fullfix17 比较、checkout 后与
ancestor23_checkout..ancestor17_checkout 比较，十代不混。
probe 按位置验证十组 fetch/ref/tip/比较顺序，负测真跑：删 fetch、
错误 ref、错误 tip（sibling SHA）、删比较、安装错用 fixed=tip、
错用 parent=tip25、删 checkout 后 fixed=tip、删 tip 赋值、
fetch 移 checkout 后、比较移 fetch 前、checkout 后比较移 checkout 前，
fix25/fix24/fix23/fix22/fix21/fix20/fix19/fix18/fix17 组同类负测保留，均拒绝。
真实同父 sibling `569f1763dc69cd5e4995629df1e1321e70aae6cd`
（分支 v09-full-fix26-sibling-probe，父 = 全量 fix25 7a3b8d7431c5105ff62596ddabc83a1915df7cad，
与 fix26 同父）替换负测，REFERENCES sibling_negative sha/branch/parent
三字段精确固定（改错 branch/parent/sha、缺 branch 负测真跑）；
保留错 SHA、44 祖先冒充、删断言、
删 HEAD 断言、删 checkout 命令、错位 SHA（F11-01 四条）、顺序错置
（F14-01 五条）、单 runner、浅 fetch、旧 sibling ec154040 / 1e80485f /
3bb16583 / c066012f / 45849b51 / 831eb261 / 8cb7416c / 6517c0a6 /
a62c6af1 / bed59198 / 4de7e948 / 5b2a6317 / 1e06473d / e42013a5 /
4f976b19 / 2977c50b / 0d766743 / 6f6ce24f / 79c986fa / da61ce20 /
ba2b0970 / 93966de1 / c329d719 / c0f5f5f9 / f95be2fb / eb8e36be 负测。保留
V09-FULL-F20-03：probe refsOk() 对 sibling_negative 与历史 sibling 条目
（old_sibling_negative 与 fix1..fix25_sibling_negative）同样三字段
精确校验（SIBLING_TABLE 钉住）；F02aa 钉住 fix25 sibling。
绑 fix26 自身 SHA 双断言：安装上下文 parent=HEAD^^ 精确断言
704607e5f48b87964f21459ac37792e26df1764f；checkout fix27 后 fixed=HEAD^ 精确断言同一 SHA
（安装 fixed=HEAD^ 是 fix27 自身、上传前未知，故双处绑定 +
远端 tip 比较）。探针正测 + 删 parent/fixed 自身断言负测 + 错 SHA 负测。
祖先逐级全链顺延：checkout 后 HEAD^=fix26、HEAD^^=fix25、
HEAD^^^=fix24 … 一直逐级到 45 个 ^ = M03 fix1；安装上下文
parent=HEAD^^=fix26，ancestor_fullfix25 在 ^^^ … M03 fix1 在
46 个 ^。probe 按层级逐项检查赋值+断言与顺序/上下文。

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
画圈截图 shots/v09-full-fix27-circled.svg（红圈标 probe 注释修正行）。

## 未闭合 BLOCKED

独立 Actions 未跑；Windows 真机/Electron、
真实商家旧库、断电中断、真实 1.0.69 材料/Authenticode 未验；
unsigned；21:41 原始日志缺失；834 BLOCKED 745。静态全过前不建
audit 分支、不跑 Actions。下一步顺序：V09 全量 → V10 → 联合回归。
