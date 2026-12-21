# 审核不通过项处理报告（audit-fail-fix）

2026-12-22。按老公规矩：外部审计先完整运行核实属实/不属实/待实机，只修属实的，同类横扫；每项修改完须 GPT 确认，Gemini 意见转 GPT。**未打包，原可用版与 split-deep 原副本未动**（哈希复核一致）。内部探针/等价验证不冒充实机。

## 结论

能本地修的已修（渲染层抽取、数据层再拆、证据本地绑定、T708/T709 改判依据）；正式放行仍 **NO-GO**——资金合规真材料、72h 跑满、真机、云分单 Worker 部署、证据上传绑 SHA、打包批准未清。经典版 1.0.89 仍禁装。

## 1. 渲染层：动作层 21-23、products/supply/kitchen 未独立 → 属实，已修（独立副本）

- 修前：21/22/23 三个巨型文件 4651/2775/2887 行塞在 modules/cashier/，跨域 handle*Act 40 个；products/supply/kitchen 三目录只有 INDEX.md、零 .js。
- 修后（副本 `renderer/`，逐字分段、loader 原地展开、顺序不变）：动作层切成 40 个独立文件 `modules/actions/{21,22,23}-NN-handleXxxAct.js`；products 独立 `03-menu-pool.js`+`06-dish-search-grid.js`（INDEX 80 个中 39 个入独立文件）；supply 独立 `25-supply.js`；kitchen 独立 `02-kds.js`（13 个 kds 函数）。loader MODULES 47→90 条，无重复无缺失。
- 验证（probe.py ALL PASS）：7 个被切文件拼接与原文件字节一致；全序列修前/修后均 5,113,284 字节 identical；92 个文件 node --check 零失败；handle*Act 前后均 46 个。
- 边界：散落单函数未全抽（products 约 41+31、supply 在 14/05/db、kitchen 在 07/01 及 main/db 62 个），分类依据不全、与异域顶层代码交错，已逐项列明（renderer-REPORT.md）；真机/Electron/安卓未验，采用前需真机冒烟+GPT 复核。

## 2. 数据层：multi-machine 885 行、migrateConstraints 未独立、ctx 无清单 → 属实，已修（独立副本）

- multi-machine.js 885 行/35 函数 → 聚合入口 11 行 + 四文件：mm-sync-core 250 行/16 函数、mm-sync-apply 260 行/8 函数、mm-cross-member 196 行/6 函数、mm-cross-inventory 210 行/5 函数；db.js 入口与注册行序不变，35 个导出名/顺序断言一致。
- migrateConstraints 独立 `migrations/migrate-constraints.js` 132 行（连同仅被它调用的 createTriggers/validNumericText）；schema-open 371→247 行/4 函数，原位 require 注册、时点不变。
- 新增 `database/CTX.md`：224 字段提供方→消费方清单、模块依赖矩阵、注册时序耦合；读但无提供方=无。ctx 形状未改（行为不变优先），收窄建议已记。
- 验证：五段原文均为新文件连续子串（函数体逐字零改写）；node --check 全过；数据探针 67 pass/0 fail（与基线同分）；等价探针 split-deep vs 副本 EQUIV PASS、原可用版 db.js vs 副本 EQUIV PASS；新增定向探针（迁移重跑、配对/鉴权/撤销、mmApply CAS 成功与冲突）两版一致。
- 边界：副本未打包未接入可用版；node:sqlite 垫片+临时库，无真机/Windows 实测；images-big/kds/state-save 仍偏大不在本项；采纳须整目录成套替换并重跑探针组。

## 3. 834 表 5 失败与 NO-GO 六阻塞证据闭环

- T708/T709：可改判通过（内部探针口径，待 GPT 定级）。原失败 P95 2729/2334ms（标准 ≤2s），修后 n=20 实测 P95 316/220ms，正确性 10/10、截断重开不丢数据。残留：双十万全量 P95 1074ms 仍超「下单保存 ≤1s」基线（截断真实场景 104ms 达标），该子项部分通过；真机未验。
- LAN 明文 3 项（T657/T669/T799）：维持「失败·已接受风险」，不改判、不改 TLS（老公 2026-12-21 决策）。
- 建议复算（未改原表，待 GPT/父代理确认）：751 通过 / 3 失败（全已接受）/ 75 阻塞 / 5 未测试。
- 六阻塞：①资金合规真材料（老公供）；②72h running，2026-12-25 02:16 北京时间跑满，中断 58.9 分钟须定口径、回读核对终检须补；③真机全未验；④云分单 Worker 未部署，且部署目标口径不一致（同 Worker 升级 vs 独立 Worker，客人 relay 不可覆盖）须先定；⑤证据本地绑定已清（封版 8 文件哈希 8/8 MATCH、accept-pack 714 行复算 0 diff、zip sha256 0f5f7cd7…、evidence-inventory.csv 20 项），余上传绑提交 SHA+GPT 逐项确认；⑥打包等老公批准。

## 待父代理

1. 本报告与三份子报告转 GPT 确认；Gemini 意见转 GPT。
2. 证据/源码上传 GitHub 并绑提交 SHA（本子代理无浏览器，未上传）。
3. 云分单 Worker 部署目标先确认，再部署+真双机。
4. 打包须老公批准；打包前全按钮全菜单截图画圈自查、国内线先传。

子报告：renderer-REPORT.md / database-REPORT.md / evidence-REPORT.md；证据清单 evidence-inventory.csv。
截图（红圈）：shots/audit-fail-fix-circled.png
