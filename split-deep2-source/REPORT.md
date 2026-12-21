# 深拆剩余报告 (split-deep2)

日期: 2026-12-22 · 单独副本 `workspace/proactivity/split-deep2/app/`(split-deep 副本基础上继续深拆)
**未打包, 原可用版未动** (index.html sha256 `c2935480…`, main.js `281c87c7…`, db.js `4c7ce757…`, 与封版清单一致)。
转正须老公拍板 + GPT 确认(每项修改完都要 GPT 确认, 本轮待转 GPT/Gemini)。

## 结论

上一轮只深拆了主进程+数据层约 8.8 千行, 渲染层 26 个主模块(共 67,252 行)还是
1,214–4,652 行的大文件。本轮把这部分真拆完:

- 渲染层 26 个主模块 → **106 个 part 文件**, 每 part ≤857 行(目标 800, 硬上限 900;
  超 800 的是单个巨型函数独占, 如报表 part 857 行)。
  动作层 19/21/22/23 分别拆成 5/7/5/5 个 part。
- loader 加载项 47 → **127**, 顺序与原模块内顺序完全一致;
  延迟队列触发点由 `i===26` 改为展开后的 `i===106`(26-format-nop 段之后、补丁层之前)。
- 供应链整段抽出独立文件 `modules/supply/supply.js`(45 个 sp 函数, 原 25 号模块前段);
  后厨 KDS 同步段抽出 `modules/kitchen/kds-sync.js`(11 个 kds 函数, 原 02 号模块中段)。
  商品/菜品函数无连续整段(散在收银/设置/共享/补丁层), 强抽会改定义顺序, 故不抽文件,
  `modules/products/INDEX.md` 给出函数→文件索引; supply/kitchen 的 INDEX 同步更新。
- 数据层约束迁移单独成文件 `database/migrations/migrate-constraints.js`
  (validNumericText+migrateConstraints 逐字抽出, schema-open 之前注册)。
- CSS 3 个 >800 行文件(04/05/06)按顶层规则边界各切两段, link 顺序不变, 拼接逐字相等。
- app 文件 163 → **247**; 全 app JS 160 个文件, 最大文件是补丁层单闭包 1,147 行(见边界)。

## 拆法 (不改函数体)

生成器 `build-deep2.cjs` 可重复生成(输入 split-deep/app 只读, 输出本目录 app/):

1. 按顶层语句边界切分, part 文本是原文件偏移切片, **拼接(去 part 头注释)与原文件逐字相等**
   (26 个模块全部 concatExact, manifest.json 记录)。
2. 切分前做提升危害分析: 顶层语句立即引用同文件后面才声明的名字时, 该区间禁止切分。
   全渲染层只发现 1 处(03 号模块 L350 引用 L355 的 verCmp), 已避开。
3. 例外: 05-i18n 的 `I18N_EXTRA` 数组(1,582 行)按元素切成 `var` + `push` 段,
   探针验与原数组 JSON 逐字等值。
4. 约束迁移抽出时发现注册期 `open()` 先于 `ctx.createTriggers` 赋值
   (原靠函数提升), 已在 schema-open 提前赋值, 数据探针复验通过。

## 回归 (内部验证, 非实机)

| 项 | 结果 |
|---|---|
| 语法 | 全 app **160 个 JS** 编译全过 (`tests/probe-renderer.cjs`) |
| 拼接逐字相等 | 26/26 模块 concatExact; CSS 3/3 |
| I18N_EXTRA 等值 | 与原数组 JSON 相等 |
| Chromium 加载 | loader **127/127** 加载完, pageerror 0, 延迟队列错误 0, CSS 无失败请求 |
| 登录+首页 | 测试账号登录成功, 首页 23 个模块磁贴 |
| 模块巡检 | **23/23** 打开非空、零新增 pageerror |
| 主链 | 开台→点菜(招牌水煮鱼)→送单→结账→现金确认, 账单 +1 且已付, pageerror 0 |
| 渲染探针合计 | **21/21** |
| 数据探针 (audit189 改指本副本 `tests/probe-db.cjs`) | **67/67** |
| 原版 vs 本副本等价 (`tests/probe-equiv.cjs`) | **EQUIV PASS** |
| 主进程 mock Electron (`tests/probe-main.cjs app/main/app.js`) | IPC 通道/事件/ctx 与 split-deep 版逐项相同 (`tests/main-deep2.json`) |
| 原可用版 | 哈希不变, 未打包 |

## 未完成/边界 (慢工, 不图快)

1. 补丁层 7 个单 IIFE 闭包文件(925–1,147 行, patch-04~09 + patch-12)未拆:
   内部是单个 boot 函数+闭包共享局部变量, 强拆要改写作用域, 本轮不冒这个险。
2. 商品 products 无独立文件(理由见上), 只有函数索引。
3. 巨型单函数仍在: vData 812 行、vStock 808 行、handleMemberAct 786 行等,
   本轮只做到文件级 ≤~857 行, 函数内部未再切。
4. 数据层 `repositories/multi-machine.js` 885 行未再拆(上一轮遗留)。
5. 经典版/安卓/豪华版打包适配未做: 打包脚本须带 part 子目录与新 loader 清单,
   适配前不要用本副本打包; Electron/安卓/经典版真机未验, GPT/Gemini 未确认。
6. 生成器依赖 acorn(code-scan 工具目录), 换机器重跑需先装 acorn。

截图 (红圈): `shots/split-deep2-circled.png`(主链结账后界面);
另 `shots/01-login.png`、`shots/02-home.png`、`shots/03-chain.png`。
清单: `manifest.json`(每模块 part 文件/行数/原行号区间/危害点)。
