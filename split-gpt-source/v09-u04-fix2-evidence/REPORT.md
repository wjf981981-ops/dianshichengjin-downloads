# V09 U04 GPT 四项整改报告（第二轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。经典 1.0.89 仍禁装。
基准 SHA `ad56e6bd44ff8e6f9ee7f1405204c887876ae882`，GPT 复审 U04 不通过四项，本轮逐项整改；M03/S06 未动，等 U04 复审。

## 四项整改（正式源 `.dscj-build/app`，备份 backup-pre/）

1. **完整恢复/复验接入 main.js 真实回滚链**
   - 新增 `rbExecuteRollback(r)`，`rbBootCheck` 判定 rollback 后统一走此链，不再只弹框/开 Setup：
     - 已回稳定版（Setup 覆盖/上次恢复后重启，`cur === previous`）：`completeRollbackEntries` 按完整集合复验，一致才放行启动，不一致 fail-closed 退出；
     - 热版失败：`rollbackHot` 后按 entries 完整集合复验，通过才 relaunch；
     - 基础版失败：`restoreStableFiles(root, stable-backup, __dirname)` 整目录恢复 + `completeRollback(root, __dirname)` 完整集合复验，通过才 relaunch；
     - 恢复失败/无备份：缓存上一版 Setup 覆盖兜底（装完重启走复验放行）；
     - 无任何恢复路径：fail-closed `app.exit(1)`，绝不启动失败/混合版本（旧逻辑此处 return false 会继续启动失败版，已改）。
   - `restoreStableFiles` 单文件失败（被占用等）收集后整体报 `restore_failed` 不抛错中断，调用方据此兜底/阻止；续恢复幂等（阻挡的新版独有文件首轮被删，次轮恢复成功，探针 B01-B03）。

2. **状态机 VERIFIED 不可绕过**
   - 新增 `markVerified(root, current, {entries/files})`：只能 MIGRATING->VERIFIED，绑定当前版完整清单摘要到 `pending.verifiedDigest`；重复验证同摘要幂等、异摘要拒绝。
   - `markGood` 只接受 VERIFIED 且摘要与验证时一致；MIGRATING/PREPARED 直达 COMMITTED 抛 `not_verified`（旧逻辑 MIGRATING 可直达，已堵）。
   - `markPhase` 只许 MIGRATING/ROLLBACK，跳 VERIFIED/COMMITTED 拒绝，不留旁路。
   - 旧版遗留无摘要 VERIFIED：markGood 拒绝，markVerified 可补绑后提交；`verifiedDigest` 非法判 state_corrupt fail-closed。
   - `main.js rbMarkGood` 两步：markVerified -> markGood({files})；已稳定无 pending 时不重复全目录哈希。

3. **稳定清单完整集合（递归）**
   - 清单逻辑拆独立模块 `rollback-manifest.js`（144 行，守卫 488 行，均 <500 门禁）。
   - `collectEntries(__dirname, overrides)` 递归枚举程序目录全部文件：界面/主进程/预载/数据层/图标/语音/驱动/tools/node_modules；热版 index/waiter 内容取热版目录映射。真实程序目录实测 **359 文件**（探针 C11）。
   - 唯一排除 `*.bak*` 编辑备份（打包从不带入）与 `*.tmp-<pid>` 瞬时文件；收集/校验/恢复共用同一谓词，恢复不删编辑备份、校验不误报。
   - 缺必需文件（REQUIRED_CORE 13 项，含新模块 rollback-manifest.js）/符号链接收集直接抛错阻止升级，不生成残缺清单。
   - 旧 11 核心文件清单已删除（探针 M02）。

4. **哈希校验递归全目录**
   - `verify-hashes.py` 取消目录白名单，递归扫描证据根全部文件（含 `source/` 及任意嵌套目录），未列文件一律 EXTRA；符号链接判 mismatch；listed 缺失判 MISSING。
   - 负例实测：往 `source/` 塞未列文件 -> exit 1 EXTRA；删掉 -> exit 0（logs/verify-hashes-neg.log）。

## 验证（Linux headless，真文件/哈希，非 Windows 真机）
- 新探针 `probe-v09-u04-fix2.cjs` **58/58 PASS**：旧六崩溃点回归 10（适配 VERIFIED 两步）+ VERIFIED 绕过负例 16 + 完整集合递归 12 + 真实回滚链 5 + main.js 接线静态核验 10 + 前轮保留 5。
- 语法：main.js / rollback-guard.js / rollback-manifest.js `node --check` PASS；行数 5092/488/144。
- index.html sha256 `1cc9b2f3…` 与冻结值一致，未动界面。
- main.js 差异仅回滚块（896-1035 行区间），其余零改动（diff 核验）。
- HASHES.csv 覆盖证据包全部文件，verify-hashes.py 实跑 mismatch=0（组装时核验）；负例见 logs/verify-hashes-neg.log。

## 未做/边界（如实）
- Windows/Velopack/Setup 真机降级、真实 Electron 启动回滚未验：程序目录整目录恢复时被占用文件（如 better_sqlite3.node）可能恢复失败，此时走 Setup 兜底/ fail-closed，不误报成功，但真机行为待验。
- 独立 Actions 待 GPT 装 workflow，维护者日志不冒充独立验证。
- 稳定备份现为完整集合（生产约 32MB），升级前复制+复验耗时增加，未做真机计时。
- M03/S06、834/745 BLOCKED 未闭环，不宣称 V09 通过。

下一步：新 SHA 发 GPT 复审 U04，通过后再 M03。
