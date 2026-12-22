# Stage0 rerun 修复包（2026-12-22）

修三项，NO-GO 维持，未打包、未部署、正式源码未集成。

1. probe-obs 路径：去掉 /home/hatch 写死，改 DSCJ_DB_PATH 环境变量，
   缺省相对 ../source-snapshot/db.js；rerun 注入快照 db.js。
2. IPC 夹具：rerun 自动建 clone 布局——gate 证据 dist/luxury/app
   （缺则先跑 build.cjs，日志 logs/ipc-fixture-build.log）+
   覆盖仓库 split-gpt-source/app 下 V06 修复 7 文件；
   tally 正则适配 TALLY JSON 格式。无 CLONE 不再 BLOCKED。
3. workflow 日志：workflow-stage0-rerun-fix.yml 每步 tee 到
   rerun-logs/workflow/*.log（env/verify/npm/chromium/rerun-stdout），
   artifact always 上传、if-no-files-found=error，ubuntu-24.04。

本地复跑（Linux headless，logs/）：账务 116/116、安全
18+10+16+67+22、probe-obs exit0、checkout exit0、
ipc-v06 548 PASS / 0 FAIL / 15 BLOCKED，RERUN PASS exit0。
边界：非真机、非真支付、非 better-sqlite3；Actions 待 GPT 装 workflow 独立复跑。
