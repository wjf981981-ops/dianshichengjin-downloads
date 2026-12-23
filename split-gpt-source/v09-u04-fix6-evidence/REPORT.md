# V09 U04 GPT 阻塞整改报告（第六轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。经典 1.0.89 仍禁装。
基准 SHA `5f71d74709f56995db532c1ad51f987bae97f0b4`（fix5），GPT fix4 复审 FAIL 项中 fix5 未覆盖的 helper 自锁/真实安装清单/journal 信任本轮整改；M03/S06 未动，等 U04 复审。

## 整改（正式源 `.dscj-build/app`，备份 backup-pre/）

1. **helper 自锁（原 spawn(process.execPath) 加载安装树 exe，交换目标树被自身占用）**
   - main.js：把稳定备份里已复验的运行时 23 项复制到 `userData/rollback-helper/runtime/`，逐项核清单 sha256，任一不符不启动 helper；用复制出的 exe 以 `ELECTRON_RUN_AS_NODE` 跑 helper，helper 加载的是 userData 里的 exe/dll，不占用安装树。
   - 就绪握手：helper 启动写 ready.json（pid），main 等 ready（15s）+ 监听 spawn error/exit；helper 没真起来主进程不退出，落 Setup 兜底/fail-closed，目标树原样、journal 停 STAGED。
   - 稳定版启动证明：helper 重启 exe 前校验 exe 在交换后目标树内、名为 Dianshichengjin.exe、非符号链接；spawn 异步 error/3 秒内退出都记日志非零退出（不假报），活过观察窗记 relaunch-ok；journal DONE 保留由稳定版启动完整集合复验后清。

2. **真实安装清单逐项对照 + 运行时 23 项全必需**
   - `REQUIRED_RUNTIME` 从 4 项扩到真实运行时 23 项（与 Velopack slim-stage 375=app352+运行时23、stage 371=348+23 的运行时逐项一致，证据 logs/install-scope-v3.txt 含逐项清单与当前 app 差异）。
   - 缺任一运行时文件 collectInstallEntries 抛 `missing_runtime_file:<name>` 阻止升级（23 项逐项负测）。
   - NSIS payload 现存目录为旧输入（78 文件）如实登记，不冒充当前打包输入；installer.nsi `File /r payload` 替换 $INSTDIR 整树、卸载.exe 在树内收集、快捷方式/注册表树外登记。

3. **journal 路径信任边界**
   - readJournal/stage 逐项约束：staging/failed 必须是 `<target>.rb-staging-<digest前8>`/`.rb-failed-<digest前8>` 精确命名；backupDir 必须是 `<root>/stable-backup/<版本>` 一层；target 不能是盘根/系统目录、不能与 userData 互为祖先；已存在目录不能是符号链接。任一不符 journal_corrupt/unsafe_target fail-closed，helper 不会 rename/删除任意目录。

4. **独立 Actions 准备**
   - 证据含 workflow-u04-fix6.yml（ubuntu+windows 双 runner，干净环境组装证据源码跑 fix6/fix5/fix4/fix3 探针，原始日志 artifact）；本地模拟独立环境已跑通（fix6 23/23，R04 真实舞台项在 runner 上 SKIP 如实；fix3 30/31 S12 SKIP）。待 GPT 装到审计分支触发，维护者日志不冒充独立验证。

## 验证（Linux headless，真文件/哈希，非 Windows 真机）
- 新探针 `probe-v09-u04-fix6.cjs` **24/24 PASS**：运行时23逐项缺失拒绝+真实舞台逐项一致、journal 篡改 7 例拒绝、helper ready 握手/交换/重启失败非零/真启动 relaunch-ok/树外 exe 拒绝、main 接线静态核验、UNC/盘符/ADS 拒绝。
- 前轮回归 fix5 **27/27**、fix4 **22/22**、fix3 **31/31**、fix2 **58/58**（fix3/fix4 运行时清单适配 23 项，fix2/fix3 静态断言适配 async/targetDir，均在探针内注明）。
- 语法：main.js/rollback-*.js/setup-fallback.js `node --check` PASS，新模块均 <500 门禁（helper 90 行）。
- index.html sha256 `1cc9b2f3…` 与冻结值一致，未动界面。
- HASHES.csv 覆盖证据包全部文件（大小逐项实算），verify-hashes.py 实跑 mismatch=0。

## 未做/边界（如实）
- Windows 真机 helper 复制运行时启动/占用 rename/杀毒索引占用/Program Files 权限未验；Linux 探针以真文件+真进程验证逻辑与握手，不冒充真机。
- 独立 Actions 待 GPT 装 workflow 触发；Windows 原生路径测试待 windows runner/真机。
- M03/S06、834/745 BLOCKED 未闭环，不宣称 V09 通过。

下一步：新 SHA 发 GPT 复审 U04，通过后再 M03。
