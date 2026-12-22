# 逐函数拆分第二轮：剩余 622 个超限函数（2026-12-22）

副本 `func-split-622/app`（基座 func-split-664/app，SHA 130c1f4），正式版未覆盖、未打包、未部署，NO-GO 维持。

## 做法
- 411 个函数逐个 AST 变换（dispatcher + chunk helpers，局部变量经唯一名 L 对象传递），含匿名函数、main/other-renderer、独立 loader part 文件；逐目标语法校验，失败单独登记不整文件回滚。
- 引擎修复（本轮实测抓到）：无分号 return/break/continue 改写粘连；switch 内 continue 哨兵传播；大 switch 分组链（match 组 + fallthrough 组，default 可在中间，alias/fallthrough/break/continue/return 语义合成测试全过，含 async）；subchunk 顺序调用降复杂度；helper 参数改唯一名防与用户局部变量 `L` 撞名（probe-renderer 实测抓到 applyTheme `_adj` 内 `var L` 撞名）。

## 结果（实跑）
- 超限函数（门禁 checker 口径）：623 → 9。
  - 真残留 1：`database/repositories/images-big.js` __fsc901（79 行/复杂度 64，for-of 循环内 writeTx 回调捕获循环变量，保语义未强拆）。
  - 检查器误报 3：lanBlocked（AST 2 行/复杂度 2）、qrGenContent（9/6）、safeLink（1/1）——正则字面量花括号干扰 checker 括号计数，AST 口径均达标。
  - 第三方 5：`renderer/shared/00-qrcode.js` qrcodejs 1.0.0（MIT）压缩库，未变换（语法校验拦截），应走例外白名单登记来源/版本/许可证。
- 语法：241 JS 全过；三版构建 merged 30/30；verify 三版各 6/6。
- probe-db 67/67、probe-equiv EQUIV PASS、probe-renderer 21/21（Chromium 加载 146/146、pageerror 0、登录 23 磁贴、模块巡检 23/23、开台→点菜→送单→结账主链）。
- 探针实测抓到并修复：helper 编号与第一轮全局重名致跨文件覆盖（uid 偏移 100000）、递归嵌套函数 id 引用错位（pumpKey）、用户局部变量 `L` 撞名（applyTheme `_adj`）。
- 门禁脚本实跑：checked=299，fails=90——函数/复杂度仅 images-big 1 项 + 检查器误报 5 项；其余 84 项为文件行数增长/超 500（helper 入同文件），属文件级拆分批次，未宣称门禁 PASS。

## 边界
Linux headless，非 Windows/Android/经典真机；三版安装包未打；正式版未覆盖。GPT 复核本 SHA 后再定转正。
