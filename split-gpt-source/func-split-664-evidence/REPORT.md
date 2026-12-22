# 逐函数拆分：45 switch 分发表 + 数据层视图（2026-12-22）

副本 `func-split-664/app`（基座 split-integrated/app），正式版未覆盖、未打包、未部署，NO-GO 维持。

## 做法
- **switch 分发表**：46 个 `handle*Act` 分发函数（45 个普通文件 + handleMemberAct 在 .parts）全部改分发表：1379 个 case → 1329 个 handler（空 case 别名 50），表 `__T_<fn>`（Object.create(null)，hasOwnProperty 查表，default 兜底），case 内 break→return null、return→{__r,v} 哨兵、fallthrough 链式调用下一 handler、跨 case var 经 dispatcher L 共享。
- **数据层视图**：95 个函数（database/** register 与内层函数、v* 视图、rep* 报表）逐函数 chunk 拆分：顶层语句按 ≤88 行/复杂度 ≤13 分组为 helper，局部变量经 L 对象传递，嵌套大函数抽为文件级 dispatcher+helpers，表达式级拆分（逻辑/条件/调用/对象/模板），try/if/loop/switch 子块拆分。
- 变换引擎 `engine.cjs` + `transform.cjs` 可复跑（AST 变换，非切片拼接）。

## 结果（实跑）
- 超限函数（门禁 checker 口径复算）：781 → 623；其中 switch 类 46→0、视图类→0、数据层残留 1。
- 残留 1：`database/repositories/images-big.js` 一个 chunk（79 行/复杂度 64）——for-of 循环内 writeTx 回调捕获循环变量，保语义未强拆，如实登记。
- 其余 622 个超限属其他类别（main/other-renderer），本轮未动，下一批逐函数拆。
- case 清单等值：46/46 分发函数、1379 case 标签集合一致（case-inventory.log）。
- 语法：241 JS 全过；三版构建 merged 30/30；verify 三版各 6/6。
- probe-db 67/67、probe-equiv EQUIV PASS（原版 vs 拆分版同序列）、probe-renderer 21/21（Chromium 加载 146/146、pageerror 0、23 模块巡检、开台→点菜→送单→结账主链）。
- 门禁脚本实跑：checked=299，fails=53——函数/复杂度仅残留 1 项；其余 52 项为文件行数增长/超 500（helper 入同文件），属文件级拆分批次处理，本轮未宣称门禁 PASS。

## 边界
Linux headless，非 Windows/Android/经典真机；三版安装包未打；正式版未覆盖。GPT 按 V04 标准复核本 SHA 后再定转正。
