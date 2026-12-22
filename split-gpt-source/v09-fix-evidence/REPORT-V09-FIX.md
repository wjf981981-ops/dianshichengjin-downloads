# V09 U04/M03/S06 修复证据

NO-GO 维持，不打包、不部署、不覆盖正式版。经典 1.0.89 仍禁装。
源码改动在可用版源码树（未打包）：新增 app/rollback-guard.js，改 app/main.js、app/db.js。diff 在 source/。

## U04 新版启动崩溃无自动版本回滚 -> 已修（源码）
- 升级前（热更新/Velopack/Setup 全量三路）recordPending(from,to) 写 version-health.json（原子+fsync）。
- 新版启动 checkBoot 记未健康尝试；主脚本 __dscjMainRan 真跑才 markGood。
- 未健康尝试达 3 次：自动回退——热版 rollbackHot 回上一热版并 relaunch；基础版打开缓存的上一版 Setup（setup-download/<prev>/*.exe，版本目录精确匹配）覆盖安装；都没有则拉黑失败版、写 rollback-request.json、弹框联系售后，自动提示不再重升同版。
- 边界：无缓存上一版 Setup 时不能凭空降级 Velopack 二进制，如实弹框+拉黑，不假装已回退。Windows 真机未验。

## S06 崩溃循环无版本回退 -> 已修（源码）
- fatalCrashExit 计 noteCrash（崩溃计入未健康尝试）。
- 渲染崩溃循环弹框新增「回退上一版」：forceRollback 拉黑当前版并走同一回退路径。

## M03 open() 部分迁移 -> 已修（源码）
- schema_version 改为约束迁移成功后才升；迁移失败版本不动、constraint_v 未置，旧版仍可开、重试可成功。
- 迁移失败抛 migration_failed，不再当损坏隔离主库/恢复备份。

## 探针（Linux node:sqlite 适配，非 Windows better-sqlite3 真机）
probe-v09-fix.cjs 18/18 PASS，原始日志 logs/probe.log。
含 M03 真 db.js：CHECK 冲突注入迁移失败 -> ok:false migration_failed、schema 停 1、constraint_v 未置；去掉坏行重试 -> ok、schema=2、constraint_v=1；全新库 schema=2。
复跑：DSCJ_APP=<app目录> node probe-v09-fix.cjs（探针内 APP 默认本机路径，GPT 复跑改环境变量/路径）。
