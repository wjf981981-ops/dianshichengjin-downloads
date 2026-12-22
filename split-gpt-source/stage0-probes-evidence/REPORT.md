# Stage0 探针原件/口径/workflow 补包（2026-12-22）

按 GPT 复核补三项，NO-GO 维持，未打包、未部署、正式源码未集成。
Stage0 原包 b7676ec 不变，本包为补充证据。

## 补了什么
1. 探针原件：probes/ 12 个探针逐字节入包 + checkout-run.mjs + stub/，
   PROBE-INDEX.csv 记原路径/sha256/字节/用法/原 tally。
2. 口径：TALLY-RULES.md（PASS/FAIL/BLOCKED/范围外/观察型/静态分开/
   ipc exit 恒 0 以 TALLY 为准/三域不合并）。
3. workflow：workflow-stage0-probes.yml 供 GPT 装审计分支，固定 SHA
   checkout 断言 → verify-hashes fail-closed → 装 Chromium →
   node rerun.cjs 真复跑探针 → artifact 日志。任一 FAIL 整体失败。
4. 复跑对象：source-snapshot/（index.html 因单文件 413 拆 6 分片入包，rerun 拼装并校验 sha256=冻结值；main/preload 与冻结哈希一致；
   db.js 已因 10万备份 mmap 修复变更 9a50182c…→4b8bb17f…，如实登记）。
   rerun.cjs 假 HOME 挂快照，探针原件不改逻辑。

## 本地复跑实测（Linux headless，logs/rerun-local.log + logs/rerun/）
- 账务 5 探针全 exit 0：29+25+23+19(checkout Chromium)+20 = 116/116。
- 安全：admin-secret 18/18、preload 10/10、backup-restore 16/16、audit189 67/67。
- gemini-probe2：21 pass / 1 fail，exit 1。10万加密备份恢复已过
  （原 19/3 的 backup_corrupt 两项消除），剩 first-load passHash 旧预期 1 项，
  按口径仍计 FAIL、不豁免，rerun 整体 exit 1 如实呈现。
- 观察型 probe-obs exit 0，不计数。ipc-v06 本地无 CLONE 记 BLOCKED，
  原 548/0/15 待 Actions 拼装 clone 复跑，不宣称已复跑。

## 边界
Linux headless/mock/node:sqlite，非真机、非真支付、非 better-sqlite3。
Actions 独立复跑未执行（需 GPT 装 workflow），不宣称独立通过。
