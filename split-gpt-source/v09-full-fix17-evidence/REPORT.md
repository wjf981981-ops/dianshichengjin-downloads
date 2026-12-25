# V09 全量 fix17 瘦身包报告（本地，未上传）

结论：**NO-GO 维持，不打包、不部署、不合并 main。** 经典版 1.0.89 禁装。
父提交拟 = 全量 fix16 `4bcf5a3459d7b02902093d5084f3e181fc38b6ac`
（祖先全量 fix15、fix14、fix13、fix12、fix11、fix10、fix9、fix8、fix7、fix6、fix5、fix4、fix3、fix2、fix1、S06 fix4..fix1、M03 fix15..fix1 全链精确断言，
fetch-depth 37）。自身 SHA 以远端回读为准，不自引用。unsigned。

## 为什么瘦身

胖包 push-files 上传 HTTP 413。本包以 fix16 瘦身包为底：不复制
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

## 本轮修复（GPT fix16 静态复审阻塞 V09-FULL-F16-01 + 惯例顺延）

V09-FULL-F16-01：workflow 双 runner（ubuntu-24.04 + windows-2022）
安装上下文显式 fetch 远端证据分支并精确比较 fixed 与该分支 tip，
顺序为 fixed 捕获后、checkout 前：
git fetch --no-tags origin "+refs/heads/v09-full-fix16-evidence:refs/remotes/origin/v09-full-fix16-evidence"，
evidence_tip="$(git rev-parse refs/remotes/origin/v09-full-fix16-evidence)"，
test "$evidence_tip" = "4bcf5a3459d7b02902093d5084f3e181fc38b6ac"，
test "$fixed" = "$evidence_tip"。
probe wfOk() 按位置验证 fetch 命令、ref 名、tip 赋值、tip 精确断言、
fixed=tip 比较的先后顺序（全部在 checkout 前），并加负测真跑：
删 fetch、错误 ref（fix15 分支）、错误 tip（sibling SHA）、
删 fixed=tip 比较、删 tip 赋值、fetch 移到 checkout 后、
fixed=tip 比较移到 fetch 前，均拒绝。probe 开头过时注释已更正为
fix17 / F16-01 口径。
惯例顺延绑 fix16 自身 SHA：workflow 安装上下文
parent=HEAD^^ 精确断言 fix16 自身 SHA 4bcf5a3459d7b02902093d5084f3e181fc38b6ac；
checkout fix17 后 HEAD=fix17（test HEAD = 安装上下文捕获的 fixed），
fixed=HEAD^ 精确断言同一 SHA
（test "$fixed" = "4bcf5a3459d7b02902093d5084f3e181fc38b6ac"，安装上下文
fixed=HEAD^ 是 fix17 自身、上传前未知，故精确断言在 parent 与
checkout 后 fixed 两处，另加远端分支 tip 比较绑定 fixed 本身）。
探针 fix16 自身 SHA 正测 + 删 parent/fixed
自身 SHA 断言两负测 + 错 SHA 替换负测。
真实同父 sibling：`bed59198a71e8fc7677f5b030a3724d4fc922bc2`
（分支 v09-full-fix16-sibling-probe，父 = 全量 fix15 0b75c08209b081d5df9e9502782518373389a5c0，
与 fix16 同父）替换负测；保留错 SHA、34 祖先冒充、删断言、
删 HEAD 断言、删 checkout 命令、错位 SHA（F11-01 四条）、顺序错置
（F14-01 五条）、单 runner、浅 fetch、旧 sibling 4de7e948 /
5b2a6317 / 1e06473d / e42013a5 / 4f976b19 / 2977c50b / 0d766743 /
6f6ce24f / 79c986fa / da61ce20 / ba2b0970 / 93966de1 / c329d719 /
c0f5f5f9 / f95be2fb / eb8e36be 负测。
祖先逐级全链层级修正保留并顺延：checkout 后 HEAD^=fix16、
HEAD^^=fix15、HEAD^^^=fix14、HEAD^^^^=fix13 … 一直逐级到
35 个 ^ = M03 fix1；安装上下文 parent=HEAD^^=fix16，
ancestor_fullfix15 在 ^^^ … M03 fix1 在 36 个 ^。probe wfOk()
按引用层级逐项检查安装祖先赋值行+断言行与 checkout 后每一级断言行，
并检查顺序/上下文（F14-01 五条错置负测保留）。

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
画圈截图 shots/v09-full-fix17-circled.svg（红圈标 fix16 SHA 绑定行）。

## 未闭合 BLOCKED

独立 Actions 未跑；Windows 真机/Electron、
真实商家旧库、断电中断、真实 1.0.69 材料/Authenticode 未验；
unsigned；21:41 原始日志缺失；834 BLOCKED 745。静态全过前不建
audit 分支、不跑 Actions。下一步顺序：V09 全量 → V10 → 联合回归。
