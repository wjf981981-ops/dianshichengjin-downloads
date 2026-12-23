# V09 U04 GPT 阻塞整改报告（第五轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。经典 1.0.89 仍禁装。
基准 SHA `f2fc8c94c5b65b30f2bfcb4c3b580f0a14189d36`（fix4），GPT fix3 复审 FAIL 项中 fix4 未覆盖的 Setup 兜底与守卫缺失负测本轮整改；M03/S06 未动，等 U04 复审。

## 整改（正式源 `.dscj-build/app`，备份 backup-pre/）

1. **Setup 兜底身份/完整性/启动结果（原 shell.openPath 未 await 未校验）**
   - 原：`findPreviousSetup` 只看 `setup-download/<previous>/` 里有 >1MB 的 .exe 就 `shell.openPath(setup)` 不 await、不查返回值，随即弹"已打开"并退出——任意文件改名、截断包、错版本包都会被打开，打开失败也报成功。
   - 新增 `rollback-setup.js`（93 行）：`verifyPreviousSetup` 核 sidecar 清单（版本=previous、文件名纯名防穿越、大小/sha256 合法）+ 文件非符号链接 + 大小全对 + PE 头 MZ + 整包 sha256 全对，任一不符拒绝；`launchSetup` await openPath 并查返回错误字符串，失败/抛错报失败。
   - `setup-fallback.js` 下载整包校验通过后落 sidecar `setup-manifest.json`（原子写+fsync，含断点恢复路径），写失败不交付安装包。
   - main.js：`rbBootCheck`/`rbExecuteRollback` 改 async，Setup 分支先核验再 await 启动，校验/启动任一失败记日志落 fail-closed；whenReady 与崩溃回退按钮均等检查结果。旧未核路径 `findPreviousSetup` 不再被回滚链调用。
   - `rollback-manifest.js` REQUIRED_CORE 加入 `rollback-setup.js`，缺失阻止升级。

2. **守卫/延迟模块缺失运行时负测**
   - 守卫模块缺失/状态目录不可用 fail-closed（fix3 已有，本轮探针 M05 静态核验）。
   - 新增：延迟交换模块缺失但 journal（rollback-deferred.json）在时 fail-closed，不跳过恢复放行混合树（M06）。

## 验证（Linux headless，真文件/哈希，openPath 注入模拟，非 Windows 真机）
- 新探针 `probe-v09-u04-fix5.cjs` **27/27 PASS**：Setup 身份/完整性负例 9（无 sidecar/版本不符/篡改/截断/非 PE/穿越/符号链接）+ 启动 await 5 + 下载落 sidecar 4（假 fetch 分片）+ main 接线静态核验 9。
- 前轮回归 fix4 **22/22**、fix3 **31/31**、fix2 **58/58**（M04 静态断言适配 `return await rbExecuteRollback(r)`，其余不变）。
- 语法：main.js / rollback-setup.js / setup-fallback.js / rollback-manifest.js `node --check` PASS，新模块 <500 门禁。
- index.html sha256 `1cc9b2f3…` 与冻结值一致，未动界面。
- HASHES.csv 覆盖证据包全部文件，verify-hashes.py 实跑 mismatch=0。

## 未做/边界（如实）
- Windows 真机 Setup 真启动/UAC/覆盖安装后复验未验；openPath 以注入模拟 Electron 返回语义（空串成功/非空错误）。
- 旧版本已下载但无 sidecar 的缓存 Setup 将被拒绝（fail-closed），需重新下载或售后处理，不假装可用。
- 独立 Actions 待 GPT 装 workflow，维护者日志不冒充独立验证。
- M03/S06、834/745 BLOCKED 未闭环，不宣称 V09 通过。

下一步：新 SHA 发 GPT 复审 U04，通过后再 M03。
