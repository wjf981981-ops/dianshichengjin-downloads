# 审核不通过项修复报告：渲染层动作层 21-23、products/supply/kitchen 未独立

日期：2026-12-22。范围：独立副本 `~/workspace/proactivity/audit-fail-fix/renderer/`（由 split-deep 的 renderer 整份复制）。未改 split-deep 原副本、未改可用版 `~/workspace/.dscj-build/app/`、未打包、未用浏览器/GitHub。

## 1. 核实结论：属实

- 出处：`~/workspace/proactivity/split-deep/REPORT.md:75`「渲染层动作层 21-23、products/supply/kitchen 独立文件仍未抽」。
- 动作层：`21-actions-b.js`(4651行)/`22-actions-c.js`(2775行)/`23-actions-d.js`(2887行) 三个巨型文件塞在 `modules/cashier/` 下，内含监控/品牌/语音/打印/会员/装修/报表/桌台等跨域 `handle*Act` 共 40 个（21:21个、22:10个、23:9个），未按动作独立成文件。
- `modules/products/`、`modules/supply/`、`modules/kitchen/` 三个目录修前只有 `INDEX.md`、零个 .js；函数散落在其它文件：products INDEX 列 80 个函数分布在 18 个文件（另有 31 个只写「见 functions.csv」，而 functions.csv 在 split-deep 内不存在）；supply 列 18 个（05-i18n/14-stock/25-supply-security/db.js）；kitchen 列 80 个（渲染层仅 18 个，其余 main.js 35 个、db.js 27 个属主进程/数据层，另 8 个见缺失的 functions.csv）。INDEX 行号与实际文件已有数行偏移（如 buildKdsDoc 标 560、实际 565），不能按 INDEX 盲切。

## 2. 修复方式（最小安全抽取，逐字分段）

原则：只在顶层连续块边界切分，切出的段按原位置插入 loader 的 MODULES 序列（原地展开），不重排任何代码；每段除新增 2 行文件头（溯源注释+`"use strict";`）外逐字搬移。这样拼接结果与原文件字节等价，顶层监听器/定时器/var 初始化顺序不变。

- 动作层：21/22/23 按每个 `handle*Act` 的注释边界切成 40 个独立文件 `renderer/modules/actions/{21,22,23}-NN-handleXxxAct.js`（共 10387 行），原三文件在副本内删除；loader 原 3 个条目原地展开为 40 个。
- products：`modules/products/03-menu-pool.js`（原 shared/03-topbar-search.js:1552-2079，菜单池/隐藏/置顶/拖动，528行）；`modules/products/06-dish-search-grid.js`（原 cashier/06-order-checkout.js:1-200，菜品搜索/手写/图片/网格，200行）。INDEX 所列 80 个中 39 个进入独立文件。
- supply：`modules/supply/25-supply.js`（原 staff/25-supply-security.js:1-1297，集团供应链 sp* 全块含 data-sact 点击监听，1297行；含 INDEX 列的 9 个及 spEnsure 等未列的 sp* 函数）。原文件剩余为安全/备份段，仍叫 25-supply-security.js。
- kitchen：`modules/kitchen/02-kds.js`（原 staff/02-login-cloud-kds.js:564-951，KDS 对接/局域网轮询含两个 setInterval，388行；INDEX 渲染层所列 02 文件内 13 个 kds 函数全入）。
- 被切源文件的其余段保留原目录：02/03 的后段为 `*-rest.js`，06/25 的余段保留原名；loader MODULES 由 47 条展开为 90 条，无重复、无缺失。
- 三个域目录的 INDEX.md 已追加独立文件说明；新建 `modules/actions/INDEX.md`。

## 3. 验证（修前/修后）

脚本：`~/workspace/proactivity/audit-fail-fix/extract.py`（抽取）、`probe.py`（探针）、`manifest.json`（段映射+修前哈希+MODULES 前后）。

probe.py 结果 ALL PASS：
- 7 个被切原文件：各段去掉新增文件头后拼接，与 split-deep 原文件字节完全一致（sha256 前缀：21=52e677978fac、22=33f29b635908、23=ec728b512708、02=b0ee849a6c2e、03=d9ad62f952e5、06=bb5b700933cf、25=93dd086b1d9a）。
- 全 MODULES 序列拼接：修前 5113284 字节、修后（去文件头）5113284 字节，identical=True；前后拼接稿 `node --check` 均通过。
- 全部 90 个 MODULES + loader.js + 00-qrcode.js 共 92 个文件 `node --check` 零失败。
- 顶层 `handle*Act` 数量修前/修后均为 46（40 个在 21-23，余 6 个在 19/24，未动）。
- split-deep 全部文件哈希与修前一致（changed=[]）；`.dscj-build/app/index.html` 哈希未变。

## 4. 未完成边界（如实）

- 未做全量逐函数抽取：products 仍有约 41 个 INDEX 所列函数（+31 个未列）散落在 01/02/03/04/07/10/11/13/14/15/17/18/19/26/patch-04 等文件，多为单函数与异域代码交错、夹带顶层监听/var；supply 的 supplierModal/transfer*/supplierRecon 等仍在 14-stock、05-i18n，1 个在 db.js；kitchen 的 kitchenTicketText/printKitchenTickets 仍在 07、spKitchenHtml 在 supply 段内、2 个在 01，main.js/db.js 的 62 个 kds 函数属主进程/数据层不在本渲染层副本范围。逐个抽这些需要 functions.csv 补齐分类并逐函数核顶层副作用，本轮按最小安全抽取只抽连续大块；强行全抽会产生上百个单函数文件且分类依据不全（INDEX 缺 39 个函数、行号已偏移）。
- 19-actions-a.js、24-comm-supply.js 内的 handle*Act（promo/coupon/printer/tool/checkout 等）不在本项 21-23 范围，未动。
- 仅做语法+字节等价+清单探针；未在真机/Electron/安卓 WebView 运行，未打包，未验证 loader 在 file:// 下加载 90 个文件的实际启动与营业流程。采用前需真机冒烟（启动、登录、开台点菜结账、KDS、供应链页）并由 GPT 复核。
- 副本内 INDEX.md 旧函数清单行号未逐条更新（仅追加独立文件说明），全量清单重建待 functions.csv 补齐后做。
