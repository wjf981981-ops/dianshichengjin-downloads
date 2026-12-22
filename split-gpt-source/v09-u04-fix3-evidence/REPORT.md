# V09 U04 GPT 三项整改报告（第三轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。经典 1.0.89 仍禁装。
基准 SHA `aa18b700d9a9aa8660422d1056e0f0e6dca96830`，GPT 复审 U04 不通过三项，本轮逐项整改；M03/S06 未动，等 U04 复审。

## 三项整改（正式源 `.dscj-build/app`，备份 backup-pre/）

1. **rbBootCheck 异常 fail-closed（原 fail-open）**
   - 原：守卫模块加载失败/`rbRoot()` 不可用/`checkBoot` 抛异常均 `return false` 放行启动，未验证/混合版本可被当正式版跑。
   - 现：`rbBootCheck` 全程 try/catch；守卫缺失、状态目录不可用、检查结果为空/未知 action、检查或回滚链任何异常，一律 `rbFailClosed` 弹框+退出；仅 `ok`/`watch`/`recovered-stable` 放行，`rollback` 进真实回滚链。
   - `rbFailClosed` 增加 `process.exit(1)` 兜底（app.exit 异常时仍退出）。
   - `checkBoot` 当前版本非法（读不出/损坏）由 `ok` 改 `fail-closed`（invalid_current_version）。

2. **清单范围=真实 Windows 安装包升级替换范围**
   - 原：清单只枚举 `resources/app`（当前源 359 文件），Electron 运行时 23 文件（Dianshichengjin.exe、ffmpeg/libEGL 等 dll、resources.pak、icudtl.dat、locales/*.pak、snapshot 等）不在清单/备份/复验内；Velopack 替换 app-<版本> 整棵树、NSIS `File /r payload\*.*` 替换 $INSTDIR 整棵树，运行时被新版替换后回滚会留混合运行时。范围对照见 logs/install-scope.txt（slim-stage 1.0.89 打包输入只读枚举：安装树 375 = app 352 + 运行时 23）。
   - 现：新增 `collectInstallEntries(appDir, overrides)`（rollback-manifest.js）：生产布局（<安装根>/resources/app）递归枚举安装根全部文件，清单名相对安装根（如 `Dianshichengjin.exe`、`locales/zh-CN.pak`、`resources/app/main.js`）；热版 overrides 仍按 app 相对名映射。缺根目录 exe/resources.pak/icudtl.dat/snapshot 等运行时必需文件或 app 核心文件，抛错阻止升级。非生产布局（源码直跑）退回 app 目录完整集合。
   - main.js：`rbStableEntries` 改用 collectInstallEntries；回滚恢复/复验目标改安装根 `rbInstallDir()`；旧版遗留 app 范围清单（无 resources/app/ 前缀）按旧范围恢复/复验（rbLegacyScope），不把旧备份错恢复到安装根，新清单一律安装根范围。
   - 当前源口径：app 359 + 运行时 23 = 382（以生产安装树为准）。

3. **verify-hashes 路径逃逸检查**
   - 原：仅查 `./` 前缀与 `..` 段；反斜杠逃逸（Windows）、绝对/盘符/UNC、ADS 冒号、点段/空段/尾点尾空格别名、大小写重复、符号链接目录指向根外均可绕过。
   - 现：逐项拒绝——非 `./` 相对、反斜杠、冒号、控制字符、空/`.`/`..` 段、尾点尾空格段；每段查符号链接且 resolve 后必须在证据根内；重复判定 NFC+casefold；size 字段限长防超大整数；递归全目录 EXTRA/SYMLINK/MISSING 保留。

## 验证（Linux headless，真文件/哈希，非 Windows 真机）
- 新探针 `probe-v09-u04-fix3.cjs` **31/31 PASS**：安装根范围/整树恢复删新版独有 dll/运行时篡改拒绝/缺运行时阻止 12 + fail-closed 7 + verify-hashes 逃逸负例 12（含符号链接目录逃逸）。
- 前轮回归 `probe-regression-fix2.cjs` **58/58 PASS**（M05/M06 静态断言适配 targetDir，其余不变）。
- 语法：main.js / rollback-guard.js（491 行）/ rollback-manifest.js（197 行）`node --check` PASS，均 <500 门禁。
- index.html sha256 `1cc9b2f3…` 与冻结值一致，未动界面。
- HASHES.csv 覆盖证据包全部文件，verify-hashes.py 实跑 mismatch=0（组装时核验，负例在探针 H02-H12）。

## 未做/边界（如实）
- Windows/Velopack/Setup 真机降级、真实 Electron 启动回滚未验：整树恢复时运行中 exe/dll 被占用可能恢复失败，此时走 Setup 兜底/fail-closed，不误报成功，真机行为待验。
- 稳定备份现含运行时（生产约 270MB 级），升级前复制+复验耗时/磁盘占用增加，未做真机计时；旧版本备份目录不自动清理。
- 守卫缺失即阻止启动：若安装包漏带 rollback 文件将无法启动，须靠打包清单保证（REQUIRED_CORE 已含），真机打包未验。
- 独立 Actions 待 GPT 装 workflow，维护者日志不冒充独立验证。
- M03/S06、834/745 BLOCKED 未闭环，不宣称 V09 通过。

下一步：新 SHA 发 GPT 复审 U04，通过后再 M03。
