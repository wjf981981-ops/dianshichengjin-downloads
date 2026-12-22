# V09 U04 崩溃自动回滚整改报告

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并/发布。经典 1.0.89 仍禁装。
本轮只做 U04（GPT 指令：先 U04 验收再 M03，不零散修补）。

## 改了什么（正式源 `.dscj-build/app`，备份 backup-pre/）
- `rollback-guard.js` 重写为显式状态机：`PREPARED -> MIGRATING -> VERIFIED -> COMMITTED`，未提交崩溃/反复未健康启动 -> `ROLLBACK`；非法跳转抛 `invalid_transition`。
- 升级前 `recordPending(from,to,{stableEntries})` 保存稳定版标识 + 文件清单 + 每文件 SHA-256/大小（`stable`）。
- 启动 `checkBoot`：升级在替换前中断且当前仍稳定版 -> `recovered-stable` 继续稳定版；新版未健康尝试达 3 次 -> `ROLLBACK`+拉黑+`rollback-request.json`；`ROLLBACK` 未完成重启 -> 续回滚（幂等，失败版只拉黑一次）。
- `restoreStableFiles`：恢复前先复验备份清单，逐文件原子替换（tmp+fsync+rename），恢复后复验；备份损坏拒绝恢复、不动目标。
- `completeRollback`：目标目录与稳定清单逐文件哈希一致才 `COMMITTED`；不一致保持 `ROLLBACK` 并返回 `fail-closed`。
- 状态文件损坏/结构非法 -> `fail-closed`，不再静默当空状态、不覆盖损坏文件（旧版会清空回滚锚点）。
- `main.js`：`rbBootCheck` 处理 `fail-closed`（弹框+exit(1) 禁止启动不一致版本）与 `recovered-stable`（记日志继续稳定版）。旧状态格式兼容。

## 故障注入 25/25 PASS（Linux headless，真文件替换/哈希，非 Windows 真机）
探针 `probe-v09-u04.cjs`，原始日志 `logs/probe-v09-u04.log`：
1. 升级前崩溃（PREPARED 后启动稳定版）-> recovered-stable，文件未动。
2. 文件替换中崩溃（半成品）-> watch/watch/ROLLBACK -> 恢复 -> 复验 COMMITTED -> 重启 ok。
3. 数据迁移中崩溃（noteCrash）-> 计数、达阈值回滚。
4. VERIFIED 后 COMMITTED 前崩溃 -> 未提交，健康确认才 COMMITTED+新清单。
5. 回滚中再次崩溃 -> 续回滚、幂等、完成。
6. 回滚复验篡改 -> fail-closed；备份损坏 -> 拒绝恢复；状态损坏 -> fail-closed 且不覆盖；非法跳转拒绝；旧状态兼容。
旧 V09 探针回归 18/18 PASS（`logs/probe-v09-fix-regress.log`，含 M03/S06 旧项，未改 M03/S06 实现）。
语法：main.js / rollback-guard.js `node --check` PASS。index.html sha256 `1cc9b2f3…` 与冻结值一致。

## 未做/边界（如实）
- Windows/Velopack 真机回退、真实 Electron 启动、better-sqlite3 未验；无缓存上一版 Setup 时仍不能凭空降级二进制（弹框+拉黑）。
- `recordPending` 调用点尚未传 stableEntries（清单能力已实现并探针验证，调用点接线待集成阶段统一接，避免零散改三路升级）。
- M03/S06 本轮未动，等 U04 独立验收后再做；834 项/745 BLOCKED 未在本轮闭环，不宣称 V09 通过。
- 独立 Actions 复跑待 GPT 装 workflow；维护者日志不冒充独立验证。

下一步：新 SHA 发 GPT 独立审查 U04，通过后再 M03。
