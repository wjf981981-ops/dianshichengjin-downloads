# V09 U04 GPT 新阻塞整改报告（第四轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。经典 1.0.89 仍禁装。
基准 SHA `68aafbf57da4d2d338e223c95a52acc9080c86c9`（fix3），GPT 新三项逐项整改；M03/S06 未动，等 U04 复审。

## 三项整改（正式源 `.dscj-build/app`，备份 backup-pre/）

1. **exe/dll 被占用时整树回滚一致性（原逐文件原地恢复会留混合树）**
   - 新增 `rollback-deferred.js`（164 行）延迟整树交换：stage 把稳定备份复制到目标同级 `*.rb-staging-<digest>` 并完整集合复验，全程不碰目标树，失败删 staging 目标原样；journal（userData，原子写+fsync）记 STAGED/SWAPPING/DONE/FAILED 与三目录。
   - 新增 `rollback-helper.js`（42 行）：main 复制 helper+deferred+manifest 到 userData 后以 `ELECTRON_RUN_AS_NODE` 外部进程启动，等主进程退出（exe/dll 释放）后整目录 rename 目标→failed、staging→目标，复验通过 DONE 删 failed 并重启稳定版 exe；rename 仍被占用则目标原样、journal 停 STAGED 可重试；复验失败整目录换回旧树，不启动混合版。
   - 交换中途崩溃/断电：启动 `recoverDeferredRollback` 按 journal+三目录存在性续完交换或换回，判定不了/FAILED/journal 损坏 fail-closed。已回稳定版复验通过后清 journal。
   - main.js 基础版回滚改走延迟交换（旧版遗留 app 范围清单仍逐文件恢复）；stage/spawn 失败目标树原样，落 Setup 兜底/fail-closed。

2. **清单与 Velopack/NSIS 实际范围逐项对照**
   - 证据 `logs/install-scope-v2.txt`：只读枚举实际打包输入 Velopack slim-stage 375 = resources/app 352 + 运行时 23（逐项列名）；当前源 app 361（含新增 deferred/helper）+ 运行时 23 = 384，清单是递归枚举不是固定数字。
   - NSIS `installer.nsi` 关键行入证据：`File /r payload\*.*` 替换 $INSTDIR 整棵树；`卸载.exe` 在树内会被清单收集；快捷方式/注册表树外指向同一 exe 路径，登记不假装覆盖。
   - Velopack `Update.exe`/`packages/` 在 current 树外，新增 `installScopeInfo()` 登记 layout/outside（velopack-current / nsis-installed / installed-tree / source），回滚只交换清单树不触碰树外项。

3. **Windows 路径语义**
   - `validName` 按 Windows 判定：拒绝反斜杠、冒号（盘符/ADS）、控制字符、尾点尾空格别名、DOS 保留名（CON/PRN/AUX/NUL/COM1-9/LPT1-9 含扩展名）、单段 >255 字节、非 NFC 名。
   - 清单/收集大小写不敏感+NFC 重复判定：`Main.js` 与 `main.js` 并存收集直接抛错阻止升级；verifyManifest/verifyEntries 额外文件判定同样大小写不敏感。
   - `verify-hashes.py` 同步：DOS 保留名、单段长度、非 NFC 拒绝，EXTRA/MISSING 大小写折叠对照。

## 验证（Linux headless，真文件/哈希，占用以注入 rename 失败模拟，非 Windows 真机）
- 新探针 `probe-v09-u04-fix4.cjs` **22/22 PASS**：占用整树一致性 10（stage 不碰目标/占用失败原样/释放整树交换/中途崩溃 recover/备份篡改拒绝/journal 损坏 fail-closed/helper 外部进程真跑）+ 范围对照 4 + Windows 路径 8。
- 前轮回归 fix3 **31/31**（F07 静态断言适配延迟交换目标，其余不变）、fix2 **58/58**。
- 语法：main.js / rollback-guard.js（492 行）/ rollback-manifest.js（241）/ rollback-deferred.js（164）/ rollback-helper.js（42）`node --check` PASS，新模块均 <500 门禁。
- index.html sha256 `1cc9b2f3…` 与冻结值一致，未动界面。
- HASHES.csv 覆盖证据包全部文件，verify-hashes.py 实跑 mismatch=0。

## 未做/边界（如实）
- Windows 真机占用行为未验：helper 等退出后 rename 在真机上是否被杀毒/索引占用、Program Files 权限下同级 staging 是否可写，均待真机；失败路径为目标原样+Setup/fail-closed，不误报成功。
- Velopack Update.exe 本身版本回退不在清单内（树外登记）；若升级器自身不兼容旧 current，需 Setup 兜底，真机未验。
- 独立 Actions 待 GPT 装 workflow，维护者日志不冒充独立验证。
- M03/S06、834/745 BLOCKED 未闭环，不宣称 V09 通过。

下一步：新 SHA 发 GPT 复审 U04，通过后再 M03。
