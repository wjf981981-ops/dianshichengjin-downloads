# kds 修复提交产品源码 + 重建（2026-12-22）

基线 fae65cc16b2b121c2bf90bb44031fb21eb8d3864。NO-GO 维持，未打包、未部署、正式版不覆盖。

## 本轮做了什么
上一轮（fae65cc）只上传证据目录，仓库产品拆分源码 split-gpt-source/app/database/repositories/kds.js 仍是未修版（43284B），三版 dist 仍含 token=NULL。本轮：
1. 产品源码提交：split-gpt-source/app/database/repositories/kds.js 换为修复版（43276B，token=NULL 0 处）。
2. 正式源 ~/workspace/.dscj-build/app/db.js 6 处 token=NULL 改 '' 已在位（备份 db.js.bak-pre-kds-reject-fix，快照 source-snapshot/db.js，diff logs/db-diff.txt）。
3. 拆分源 gpt-fix-gate/app kds.parts/part-02.js 已修；重建三版 dist：luxury/classic/android merged 116 files 277，dist kds.js token=NULL 0/0/0，verify 三版各 6/6 VERIFY PASS。

## 验证（headless node:sqlite，非真机）
- probes/kds-reject-db.cjs 对正式 db.js：18 PASS / 0 FAIL（logs/kds-reject-db-formal.log）
- probes/ipc-v06.cjs 对重建 dist（无 overlay）：538 PASS / 13 FAIL / 15 BLOCKED，kds 相关失败 0（logs/ipc-v06-dist.log）。
  13 FAIL 为 V06 sender/pay/remember/passHash/drawer/schema 修复未进 gpt-fix-gate 拆分源的既有缺口（overlay 版此前 551/0/15），非 kds 引入，如实登记待集成。
- probe-db 67/67（logs/probe-db.log）；probe-equiv EQUIV PASS（logs/probe-equiv.log）。
- probe-renderer 本轮未复跑：本地缺 playwright-core 模块，syntax/loader 前 4 项 PASS 后 MODULE_NOT_FOUND（logs/probe-renderer.log），不宣称通过。
- 边界：非真机、非 better-sqlite3、15 BLOCKED 不变；待 GPT/Gemini 独立复核。
