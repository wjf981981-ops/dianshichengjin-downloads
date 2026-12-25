# V09 全量 fix24 瘦身包报告（本地，未上传）

结论：**NO-GO 维持，不打包、不部署、不合并 main。** 经典版 1.0.89 禁装。
父提交拟 = 全量 fix23 `eb1dd7830e5ce3f0db748f9952f00ae3e25ca378`
（祖先全量 fix22、fix21、fix20、fix19、fix18、fix17、fix16、fix15、fix14、fix13、fix12、fix11、fix10、fix9、fix8、fix7、fix6、fix5、fix4、fix3、fix2、fix1、S06 fix4..fix1、M03 fix15..fix1 全链精确断言，
fetch-depth 44）。自身 SHA 以远端回读为准，不自引用。unsigned。

## 为什么瘦身

胖包 push-files 上传 HTTP 413。本包以 fix23 瘦身包为底：不复制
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

## 本轮修复（GPT fix23 静态复审两阻塞 + 惯例顺延）

阻塞 1 V09-FULL-F23-01：fix23 自身提交身份精确绑定。workflow 双 runner
（ubuntu-24.04 + windows-2022）安装上下文显式 fetch 远端证据分支
refs/heads/v09-full-fix23-evidence 到
refs/remotes/origin/v09-full-fix23-evidence，
evidence_tip 精确断言 = eb1dd7830e5ce3f0db748f9952f00ae3e25ca378，
test "$parent" = "$evidence_tip"（parent=HEAD^^=fix23；安装上下文
fixed=HEAD^=fix24 自身，不得与 fix23 tip 比较），顺序 fetch→tip 赋值→
tip 精确断言→parent=tip 比较，全部 checkout 前。checkout fix24 后
fixed 重新赋值为 HEAD^（=fix23），test "$fixed" = "$evidence_tip"
（fixed=tip，fixed=fix23）。保留 F22-01：同时 fetch
refs/heads/v09-full-fix22-evidence，evidence_tip22 精确断言 =
cc92c4c1d8389317e1a3540537b028ec59ce52ef，安装上下文 test "$ancestor_fullfix22" = "$evidence_tip22"
（ancestor_fullfix22=HEAD^^^=fix22），checkout 后 parent=HEAD^^=fix22
再 test "$parent" = "$evidence_tip22"。保留 F21-01：同时 fetch
refs/heads/v09-full-fix21-evidence，evidence_tip21 精确断言 =
1a08604c76d016962485b0b746eade2745f84e2e，安装上下文 test "$ancestor_fullfix21" = "$evidence_tip21"
（ancestor_fullfix21=HEAD^^^^=fix21），checkout 后
ancestor21_checkout=HEAD^^^=fix21 再
test "$ancestor21_checkout" = "$evidence_tip21"。保留 F20-01：同时 fetch
refs/heads/v09-full-fix20-evidence，evidence_tip20 精确断言 =
33b526c139c8734a08f31f6fa8eedf1885e66dd2，安装上下文 test "$ancestor_fullfix20" = "$evidence_tip20"
（ancestor_fullfix20=HEAD^^^^^=fix20），checkout 后
ancestor20_checkout=HEAD^^^^=fix20 再
test "$ancestor20_checkout" = "$evidence_tip20"。保留 F19-01：同时 fetch
refs/heads/v09-full-fix19-evidence，evidence_tip19 精确断言 =
028d8aac2c2246f0994e198c871942b31ae65a0b，安装上下文 test "$ancestor_fullfix19" = "$evidence_tip19"
（ancestor_fullfix19=HEAD^^^^^^=fix19），checkout 后
ancestor19_checkout=HEAD^^^^^=fix19 再
test "$ancestor19_checkout" = "$evidence_tip19"。保留 F18-01：同时 fetch
refs/heads/v09-full-fix18-evidence，evidence_tip18 精确断言 =
24c9dad723420c83d36379782aaff40db21283c6，安装上下文 test "$ancestor_fullfix18" = "$evidence_tip18"
（ancestor_fullfix18=HEAD^^^^^^^=fix18），checkout 后
ancestor18_checkout=HEAD^^^^^^=fix18 再
test "$ancestor18_checkout" = "$evidence_tip18"。保留 F17-01：同时 fetch
refs/heads/v09-full-fix17-evidence，evidence_tip17 精确断言 =
87ac2fcbaf7119b64f7be86fb02a7d75446cb3cf，安装上下文 test "$ancestor_fullfix17" = "$evidence_tip17"
（ancestor_fullfix17=HEAD^^^^^^^^=fix17），checkout 后
ancestor17_checkout=HEAD^^^^^^^=fix17 再
test "$ancestor17_checkout" = "$evidence_tip17"。七代不混。
probe wfOk() 按位置验证七组 fetch 命令、ref 名、tip 赋值、tip 精确
断言、比较顺序，并加负测真跑：删 fetch、错误 ref、错误 tip
（sibling SHA）、删比较、安装错用 fixed=tip、错用 parent=tip22、
删 checkout 后 fixed=tip、删 tip 赋值、fetch 移 checkout 后、
比较移 fetch 前、checkout 后比较移 checkout 前，fix22/fix21/fix20/fix19/fix18/fix17 组
同类负测保留，均拒绝。
阻塞 2 V09-FULL-F23-02：真实同父 sibling
`3bb16583a312a9dbbf82087906251386bd937561`
（分支 v09-full-fix23-sibling-probe，父 = 全量 fix22 cc92c4c1d8389317e1a3540537b028ec59ce52ef，
与 fix23 同父）替换负测，REFERENCES sibling_negative sha/branch/parent
三字段精确固定（改错 branch/parent/sha、缺 branch 负测真跑）；
保留错 SHA、41 祖先冒充、删断言、
删 HEAD 断言、删 checkout 命令、错位 SHA（F11-01 四条）、顺序错置
（F14-01 五条）、单 runner、浅 fetch、旧 sibling c066012f / 45849b51 /
831eb261 / 8cb7416c / 6517c0a6 / a62c6af1 / bed59198 / 4de7e948 /
5b2a6317 / 1e06473d / e42013a5 / 4f976b19 / 2977c50b / 0d766743 /
6f6ce24f / 79c986fa / da61ce20 / ba2b0970 / 93966de1 / c329d719 /
c0f5f5f9 / f95be2fb / eb8e36be 负测。保留 V09-FULL-F20-03：probe refsOk() 对
sibling_negative 与历史 sibling 条目（old_sibling_negative 与
fix1..fix22_sibling_negative）同样三字段精确校验（SIBLING_TABLE 钉住）；
F02x 钉住 fix22 sibling。
惯例顺延绑 fix23 自身 SHA：安装上下文 parent=HEAD^^ 精确断言
eb1dd7830e5ce3f0db748f9952f00ae3e25ca378；checkout fix24 后
fixed=HEAD^ 精确断言同一 SHA（安装 fixed=HEAD^ 是 fix24 自身、
上传前未知，故双处绑定 + 远端 tip 比较）。探针正测 + 删
parent/fixed 自身断言负测 + 错 SHA 负测。
祖先逐级全链顺延：checkout 后 HEAD^=fix23、HEAD^^=fix22、
HEAD^^^=fix21 … 一直逐级到 42 个 ^ = M03 fix1；安装上下文
parent=HEAD^^=fix23，ancestor_fullfix22 在 ^^^ … M03 fix1 在
43 个 ^。probe 按层级逐项检查赋值+断言与顺序/上下文。
另自查修正：evidence_blob 路径为本包
split-gpt-source/v09-full-fix24-evidence/workflow-full-fix24.yml
（与安装文件逐字节一致校验）。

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
画圈截图 shots/v09-full-fix24-circled.svg（红圈标 parent=tip 比较行）。

## 未闭合 BLOCKED

独立 Actions 未跑；Windows 真机/Electron、
真实商家旧库、断电中断、真实 1.0.69 材料/Authenticode 未验；
unsigned；21:41 原始日志缺失；834 BLOCKED 745。静态全过前不建
audit 分支、不跑 Actions。下一步顺序：V09 全量 → V10 → 联合回归。
