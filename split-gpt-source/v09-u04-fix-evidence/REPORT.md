# V09 U04 GPT 五项整改报告

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。经典 1.0.89 仍禁装。
基准 SHA `b8795d95f982f409d1394b554044bebd5b827a37`，GPT 审查 U04 不通过五项，本轮逐项整改；M03/S06 未动，等 U04 复审。

## 五项整改（正式源 `.dscj-build/app`，备份 backup-pre/）

1. **P0 真实升级链传稳定清单，缺失阻止升级**
   - `rollback-guard.recordPending` 无 `stableEntries`（或 `stableFiles+backupDir`）直接抛 `no_stable_manifest`；清单文件缺失/备份与清单不符同样抛错，不写 pending。
   - 新增 `prepareStableBackup`：升级前把稳定版核心文件复制到 `userData/stable-backup/<version>`，临时目录写完+完整集合复验后原子换入，`stable` 记录清单+摘要+备份路径，不再 `stable=null`。
   - `main.js rbStableEntries()` 收集当前版 11 个核心文件（热版界面取热版目录），`rbRecordPending` 传 `stableEntries` 并返回成败；三路升级（Velopack 增量/Setup 全量/热更新）全部检查返回值，备份失败中止升级（热更新先回退热版切换），不打开安装包、不重启替换。

2. **P0 完整文件集合校验，删新版独有文件**
   - `verifyManifest` 默认 exact：清单内逐文件哈希 + 目录内清单外文件记 `extra:<name>` 不一致（`allowExtra` 须显式传，仅供混杂目录）。
   - 清单带 `digest`（规范化清单 SHA-256），状态里清单被改而摘要不符判损坏。
   - `restoreStableFiles` 恢复后删除目标目录中新版独有文件再 exact 复验；`completeRollback` 有独有文件残留返回 fail-closed，不误报回滚成功。目标目录拒绝根目录/与备份同目录。

3. **P1 状态机收紧，markGood 强制清单**
   - 删除 `PREPARED->VERIFIED/COMMITTED` 跳转；`markGood` 必须带当前版完整清单（`entries/files`），无清单抛 `no_manifest`，只能从 MIGRATING/VERIFIED 提交（或无 pending 的 COMMITTED 刷新锚点），错版本抛 `pending_other_version`；`lastGood` 与新稳定清单版本同步，严格校验也强制二者一致。
   - `main.js rbMarkGood` 传核心文件清单。

4. **P1 严格 Schema，不静默丢弃**
   - `parseState` 严格校验 schema2 全部字段类型、未知字段、failed 唯一合法、stable/pending/rollback 结构、阶段与 pending/rollback 交叉一致、清单摘要；旧格式同样严格。任一非法 `state_corrupt` fail-closed，不再过滤丢弃非法 stable/pending/failed。

5. **P1 main.js 真实产品源提交**
   - 本轮产品源同步 `split-gpt-source/app/rollback-guard.js` 与 `split-gpt-source/app/main.js`（正式源全文，非仅 diff 证据）；证据包 `source/app/` 同份。拆分树整体集成仍属 Phase 2，未宣称完成。

## 验证（Linux headless，真文件/哈希，非 Windows 真机）
- 新探针 `probe-v09-u04-fix.cjs` **41/41 PASS**：旧六崩溃点场景回归 10 + 五项负例 31（无清单/无备份阻止、额外文件、残留不报成功、摘要篡改、PREPARED 直达拒绝、无清单 markGood 拒绝、7 类非法状态 fail-closed、main.js 接线静态核验）。
- 旧 U04 探针回归 **25/25 PASS**。
- 语法：main.js / rollback-guard.js `node --check` PASS；rollback-guard.js 493 行（<500 门禁）。
- index.html sha256 `1cc9b2f3…` 与冻结值一致，未动界面。
- 旧 V09 探针（无清单调用 recordPending/markGood）与新强制清单 API 不兼容，已被新探针同场景带清单版取代，不再以旧口径报 PASS。

## 未做/边界（如实）
- Windows/Velopack/Setup 真机降级、真实 Electron 启动回滚未验；独立 Actions 待 GPT 装 workflow，维护者日志不冒充独立验证。
- 回滚执行仍走热版回退/缓存 Setup/拉黑弹框三路；稳定备份目录已落盘复验，但未在真机做整目录替换演练。
- M03/S06、834/745 BLOCKED 未闭环，不宣称 V09 通过。

下一步：新 SHA 发 GPT 复审 U04，通过后再 M03。
