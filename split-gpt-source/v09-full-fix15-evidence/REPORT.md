# V09 全量 fix15 瘦身包报告（本地，未上传）

结论：**NO-GO 维持，不打包、不部署、不合并 main。** 经典版 1.0.89 禁装。
父提交拟 = 全量 fix14 `4b229e1bdf99eda02516407222e8112e104c0761`
（祖先全量 fix13、fix12、fix11、fix10、fix9、fix8、fix7、fix6、fix5、fix4、fix3、fix2、fix1、S06 fix4..fix1、M03 fix15..fix1 全链精确断言，
fetch-depth 35）。自身 SHA 以远端回读为准，不自引用。unsigned。

## 为什么瘦身

胖包 push-files 上传 HTTP 413。本包以 fix14 瘦身包为底：不复制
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

## 本轮修复（GPT fix14 静态复审阻塞 V09-FULL-F14-01）

V09-FULL-F14-01：probe wfOk() 增加顺序/上下文检查，不再只做
字符串存在性检查：parent 断言必须在 parent=HEAD^^ 赋值之后、
checkout 之前；安装上下文 fixed 捕获在 checkout 之前；
git checkout --detach "$fixed" 先于 HEAD 相等检查；HEAD 检查先于
fixed=HEAD^ 重新赋值；重新赋值先于 fixed SHA 精确断言；安装祖先
赋值先于其断言、两者都在 checkout 前且各自按层级单调递增；
checkout 后祖先断言全部在 checkout 之后且按层级单调递增。
新增 5 条错置负测真跑：parent 断言移到 checkout 后拒绝、
fixed 断言移到重新赋值前拒绝、HEAD 检查移到 checkout 前拒绝、
checkout 祖先断言移到 checkout 前拒绝、安装祖先断言移到赋值前
拒绝（旧 includes-only 检查对这些错置会放行，已核实）。
同时按惯例绑 fix14 自身 SHA：workflow 安装上下文
parent=HEAD^^ 精确断言 fix14 自身 SHA 4b229e1bdf99eda02516407222e8112e104c0761；
checkout fix15 后 HEAD=fix15（test HEAD = 安装上下文捕获的 fixed），
fixed=HEAD^ 精确断言同一 SHA
（test "$fixed" = "4b229e1bdf99eda02516407222e8112e104c0761"，安装上下文
fixed=HEAD^ 是 fix15 自身、上传前未知，故精确断言在 parent 与
checkout 后 fixed 两处）。探针 fix14 自身 SHA 正测 + 删 parent/fixed
自身 SHA 断言两负测 + 错 SHA 替换负测。
真实同父 sibling：`5b2a63176558c1771079825c767f321ac1f0a076`
（分支 v09-full-fix14-sibling-probe，父 = 全量 fix13 ba608576，
与 fix14 同父）替换负测；保留错 SHA、32 祖先冒充、删断言、
删 HEAD 断言、删 checkout 命令、错位 SHA（F11-01 四条）、单 runner、
浅 fetch、旧 sibling 1e06473d / e42013a5 / 4f976b19 / 2977c50b /
0d766743 / 6f6ce24f / 79c986fa / da61ce20 / ba2b0970 / 93966de1 /
c329d719 / c0f5f5f9 / f95be2fb / eb8e36be 负测。
祖先逐级全链层级修正保留并顺延：checkout 后 HEAD^=fix14、
HEAD^^=fix13、HEAD^^^=fix12、HEAD^^^^=fix11 … 一直逐级到
33 个 ^ = M03 fix1；安装上下文 parent=HEAD^^=fix14，
ancestor_fullfix13 在 ^^^ … M03 fix1 在 34 个 ^。probe wfOk()
按引用层级逐项检查安装祖先赋值行+断言行与 checkout 后每一级断言行，
并检查上述顺序/上下文。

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
画圈截图 shots/v09-full-fix15-circled.svg（红圈标 fix14 SHA 绑定行）。

## 未闭合 BLOCKED

独立 Actions 未跑；Windows 真机/Electron、
真实商家旧库、断电中断、真实 1.0.69 材料/Authenticode 未验；
unsigned；21:41 原始日志缺失；834 BLOCKED 745。静态全过前不建
audit 分支、不跑 Actions。下一步顺序：V09 全量 → V10 → 联合回归。
