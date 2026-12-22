# 第一阶段：equiv/renderer Actions 独立复跑包（2026-12-22）

基准：gate 证据 ecebd0b99823c24e10c84ba9da695ec86f35e3a6（Actions Run 51047508984 已通过，
但 probe-equiv / probe-renderer 未纳入）。本包只做第一阶段补这两项独立复跑；
第二阶段正式集成已停，未集成、未打包、未部署，NO-GO 维持。

## 内容（split-gpt-source/integration-prep-evidence/）
- workflow-equiv-renderer.yml：供 GPT 装到审计分支 .github/workflows/ 后以固定 SHA 触发。
  步骤：checkout 固定 SHA 并断言 HEAD 一致 → gate 包 build 三版 →
  verify-hashes → probe-equiv（断言 EQUIV PASS）→ 装 playwright-core@1.66.1 + Chromium →
  probe-renderer（断言 TOTAL pass=21 fail=0）→ artifact 上传 rerun-logs + rerun-shots。
  fail-closed：任一步失败 job 失败；artifact if: always()。
- probes/probe-equiv.cjs：原版 db 与拆分 db 同操作序列等价。路径已改相对：
  ORIG_DB 默认 fixtures/orig-db.js，SPLIT_DB 默认 ../gpt-fix-gate-evidence/dist/luxury/app/database/db.js。
- probes/probe-renderer.cjs：语法/I18N 等值/loader/Chromium 加载登录巡检主链。
  路径已改相对：RENDERER_APP 默认 ../gpt-fix-gate-evidence/dist/luxury/app，
  I18N_ORIG 默认 fixtures/orig-05-i18n.js，SHOTS_DIR 可指定且自动建目录。
- fixtures/orig-db.js：正式版 db.js 副本（equiv 对照原件，sha256 见 HASHES.csv）。
- fixtures/orig-05-i18n.js：拆分前 05-i18n.js 原件（I18N_EXTRA 等值对照）。
- logs/：本地实跑日志 build.log / probe-equiv.log / probe-renderer.log。
- verify-hashes.py + HASHES.csv：fail-closed 清单校验（范围 root+logs/probes/fixtures）。

## 本地实跑（Linux headless，非真机，维护者日志待 Actions 独立复跑）
- build：luxury/classic/android merged 116 files 277，exit 0。
- probe-equiv：EQUIV PASS，exit 0。
- probe-renderer：21/21 PASS（146/146 模块、pageerror 0、23 磁贴、巡检 23/23、开台到结账主链），exit 0。
  本地用 playwright-core@1.66.1 + 本机 Chromium；Actions 将全新安装同版本。

## 边界
- 数据库探针为 Linux node:sqlite，不能替代 Windows + better-sqlite3 回归。
- Renderer 为 Linux headless Chromium，不能替代 Windows 三版本安装/升级/业务回归。
- 本包无 Actions 记录，不宣称独立通过；等 GPT 装 workflow 复跑后以 Run/artifact 为准。
- 第二阶段（集成分支/正式源码集成）已停，不在本包范围。
