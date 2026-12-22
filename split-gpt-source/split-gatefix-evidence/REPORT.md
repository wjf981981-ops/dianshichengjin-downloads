# 80超限文件拆分 + 664超限函数核查报告（2026-12-22）

副本 `split-gatefix/`（基座 split-integrated），正式版未覆盖、未打包、未部署，NO-GO维持。

## 80超限文件：已拆完到门禁以下
- 基线80文件（79 JS + 1 HTML waiter.html，最大803行）全部拆为 `.parts` 子文件：238个 part，单个 ≤340行（目标350/硬门槛JS·HTML 500）。
- 切分边界优先顶层声明起点（acorn AST）；16个文件含单个顶层声明>340行（巨型函数），在声明内部按 case/语句行切分，逐处登记在 `logs/split-report.json`（insideGiantDeclAtLine）。
- 构建时 build.cjs 按 merges.json（110组）合并回 loader 目标，拼接与原文件逐字节一致（splitter 内逐文件 sha 校验 concatIdentical）。
- 三版构建 luxury/classic/android 各 merged 110、277文件；verify 三版各6/6 PASS；三版 dist/app 与 split-integrated dist **逐字节完全一致**（diff -rq 无差异）。
- 门禁空基线实跑：checked=457，**OVERSIZE 文件失败 0**（原80清零）。
- probe-renderer 21/21 PASS（Chromium 加载146/146、pageerror0、主链开台→点菜→送单→结账已付）。
- probe-db/probe-equiv 失败（seed save: reading 'get'），但在 split-integrated 原版上同跑同样失败 exit2，且 dist 逐字节一致，证明非本次拆分引入，为既有问题，如实登记。

## 664超限函数：未拆完，如实登记（不假报）
- 基线664 = 函数>100行 176 个 + 圈复杂度>15 共656 个（重叠168），分布在185个文件。
- 本轮文件拆分后门禁空基线：FUNCTION 失败185条、COMPLEXITY 失败798条（part 内截断跨度重复计数，口径与基线664不完全一致），总 fails=983，门禁仍 FAIL。
- 原因：这些函数多为视图渲染/事件分发/数据层 register 闭包，复杂度来自真实分支与 &&/|| 逻辑；简单切片（哪怕切到20行/part 实测仍165条超复杂度）既过不了门禁，也违反 GPT「不许简单切片规避」规则。真正拆法是逐函数抽取子函数/分发表并逐项回归：switch 分发类仅45个，其余需按业务域逐个改造，属多轮工程，不能一轮机械完成而不冒行为风险。
- 能不能拆：能。建议顺序：先45个 switch 分发改分发表，再数据层 register 拆子 register，最后视图函数抽子模板；每批过 probe+门禁计数下降登记，基线只许下降。

## 边界
Linux headless，非 Windows/Android/经典真机；三版安装包未打；GPT 复核未做；函数门禁未过，完整源码仍 NO-GO。
