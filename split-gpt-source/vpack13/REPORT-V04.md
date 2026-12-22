# V04 vpack13 证据报告

基线 SHA `8900cf2b2d3e65c940568ef460294514aa0f8bd2`（vpack12，V03 本轮范围 PASS；完整源码仍 NO-GO）。
老公已批准运行。本地 headless 实跑，非真机/非生产 better-sqlite3。

## GPT 上轮 V04 缺口 → 本包
1. 完整原版/拆分版同数据双跑：
   - 主进程：original/main.js（+devices/tools-agent/hot-update/setup-fallback/db）
     vs 拆分 app/main/app.js，同一 tracked probe-main：channels 68=68、ons 15=15、
     appOns 6=6、loadError 均空。ctxKeys 原版 0 / 拆分 165（拆分导出 ctx 供测试，
     明示不计差异）。
   - 数据库：original/db.js vs 拆分 app/database/db.js，同种子（2 会员/2 账单含退款/
     流水/库存/券）同操作序列 save/load/saveFields/getField/bigStats/mmHashes/kds/
     nonce/waiter/crossQuery/backup/info/重开，最终状态与重开状态逐字一致。
   - gate-v04.cjs 相对路径，17/17 PASS，负测 N1 通道篡改/N2 状态篡改/N3 缺文件 3/3 检出。
2. 覆盖率：COVERAGE.json，NODE_V8_COVERAGE over boundaries+db+main(split)+gate，
   34 文件，function 535/2241 (23.87%)，
   range 1017/3571 (28.48%，branch 近似，非 istanbul statement/branch)。
3. 834 映射：834-MAPPING.csv 全 834 行映射到基线 SHA，历史状态
   通过749/阻塞75/未测5/失败5（明文3+性能2）；明示 rerun_on_split_sha=no，
   只是登记映射，未在本 SHA 重跑、未改判。

## 探针原始日志 logs/
boundaries 8/8、db 67/67、renderer 21/21（headless Chromium，依赖 HOME
playwright-core，干净环境依赖属 V10 缺口）、main 原版/拆分 exit 0、gate exit 0。

## 未覆盖（如实）
渲染层原版对照双跑、istanbul statement/branch、834 本 SHA 重跑、生产
better-sqlite3/Windows/Android/经典真机、大数据行级/HTTP/真双机/重连并发。
NO-GO 维持，待 GPT 以新 SHA 复核 V04；不打包/不转正/不部署/不覆盖原可用版。
