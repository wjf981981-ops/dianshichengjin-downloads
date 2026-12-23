# V09 U04 GPT 阻塞整改报告（第七轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。经典 1.0.89 仍禁装。
基准 SHA `30bb496e66532f592fe9ec6ee77a7943b116144e`（fix6）；本轮补 GPT fix5 复审剩余项中 fix6 未覆盖的 Setup 信任锚/安装后复验防循环/HASHES 独立复算；M03/S06 未动，等 U04 复审。

## 整改（正式源 `.dscj-build/app`，备份 backup-pre/）

1. **Setup PE 身份锚**：sidecar 与 exe 同处可写目录，只核 sidecar 哈希挡不住两者一起被换。`rollback-setup.js` 新增 `peIdentity` 扫描 exe 内嵌 VS_VERSIONINFO（UTF-16LE FileVersion/ProductName）+ Authenticode 证书表存在性；`verifyPreviousSetup` 要求 FileVersion 与 previous 一致（允许 .0 后缀）且 ProductName=点食成金，任一不符拒绝打开。真实 1.0.69 Setup 包只读核验：FileVersion 1.0.69、ProductName 点食成金、未签名（如实，signed=false）。
2. **安装尝试防循环**：openPath 成功只证明打开不证明装完。新增 setup-attempt.json 标记：启动前记 attempts，装完重启 cur===previous 完整集合复验通过才清；同一 previous 已试 2 次仍未装上不再循环打开，fail-closed。main.js 接线（上限检查/记标记/清标记）。
3. **HASHES 独立复算第二实现**：证据含 `verify-hashes.cjs`（Node 实现，与 verify-hashes.py 交叉核对，EXTRA/MISSING/MISMATCH 均 exit 1）。
4. **独立 Actions 准备**：`workflow-u04-fix7.yml`（ubuntu+windows 双 runner 跑 fix7/fix5/fix4/fix3 探针，原始日志 artifact），待 GPT 装审计分支触发；维护者日志不冒充独立验证。

## GPT 独立整改记录（分支 fix/u04-fix7-attempt-path-hash；未合并）

- `rollback-setup.js`：损坏/非法 setup-attempt 记录改为抛错 fail-closed；仅 ENOENT 视为首次；次数限定 1..2；写临时记录使用 wx；清理时除 ENOENT 外不吞异常。
- `rollback-guard.js` 与 `rollback-deferred.js`：同步备份文件前将只读句柄改为 `r+`，修复 Windows Runner 实测 `EPERM fsync`。产品源码与证据镜像同步。
- `rollback-helper.js`：helper 在 ready 后接手整树交换；若提交交换失败或抛异常，不再直接退出丢失恢复路径，而是从 `userData` 中重新核验上一版 Setup、记录尝试次数并启动已核验安装包。`main.js` 将 `rollback-setup.js` 和上一版号传给 helper。
- `rollback-deferred.js`：journal 读取、stage、commit、recover 全部要求调用方传入可信 `expectedTargetDir`；`main.js` 以 `rbInstallDir()` 绑定，helper 以原安装 EXE 的父目录绑定。即使攻击者把 journal 的 target/staging/failed 改成另一组看似合法的同级目录，也会 fail-closed。
- Setup 目录校验新增从可信 root 到 setup-download/version 的逐级 lstat/realpath 检查，拒绝 symlink/junction/reparse-like 路径（仍需 Windows 原生验证）。
- Python/Node 哈希验证器统一严格 CSV 三列解析、重复记录/自记录检查、安全路径、大小上限、symlink/特殊文件拒绝及完整 EXTRA/MISSING/MISMATCH 检查。
- 新增损坏标记、负数尝试次数、Setup 父目录重解析点负测。
- Actions `51213493224`（修改 fsync 前）Ubuntu 全部探针通过：fix7 21/21、fix5 27/27、fix4 22/22、fix3 30/30；Windows 在 fix4 探针暴露 `rollback-guard.js` 只读句柄 `EPERM fsync`，随后已把两处 fsync 修复带入本分支。

## 验证（Linux/Windows Actions 待独立执行；以下原始维护者结果不是本轮独立结果）
- 新探针 `probe-v09-u04-fix7.cjs` **21/21 PASS**：PE 身份放行/错版本拒绝/产品名拒绝/.0 后缀、真实 Setup 包身份+未签名、尝试标记记/重置/清/损坏、main 接线、win32 路径 7 例拒绝（尾点/尾空格/CON.txt/lpt1/ADS/反斜杠/控制字符）。
- 回归 fix5 **27/27**（合成包补 PE 版本资源适配，探针内注明）、fix4 **22/22**、fix3 **31/31**、fix2 **58/58**。
- 语法 main.js/rollback-setup.js `node --check` PASS；rollback-setup.js 160 行 <500。
- index.html sha256 `1cc9b2f3…` 冻结一致，未动界面。
- HASHES.csv 双实现复算 mismatch=0（见 logs/verify-hashes-dual.log）。

## 未做/阻塞（如实）
- `peIdentity()` 已改为结构化解析 DOS/PE 头、节表、资源目录树及 VS_VERSIONINFO 的 FileVersion/ProductName；探针改用带资源目录的合成 PE，并新增仅 MZ+伪造字符串文件必须拒绝的负测。真实 Setup 包仍不在仓库中，尚未对真实安装包完成独立解析。
- **P0 未解决：Setup 未签名，无 Authenticode 发布方验证；当前 `signed` 仅表示 PE 安全目录声明了证书表，不代表签名有效或发布者可信。sidecar 与 EXE 同目录可被一起替换。需要真实签名证书/受信任公钥或由受信任应用版本内置的安装包摘要锚。当前仓库没有可用发布者证书指纹/公钥，也没有完整真实 Setup 安装包作为锚。**
- Windows 真机 Setup 真安装/UAC/覆盖后复验、helper 占用、独立 Actions 实跑待 GPT/真机。
- M03/S06、834/745 BLOCKED 未闭环，不宣称 V09 通过。

下一步：新 SHA 发 GPT 复审 U04，通过后再 M03。


## fix8 修复增量（2026-12-23）

- 基线：fix7 分支提交 `7f1a990375c1213a4a70d7840134dd6a9de5720f`；修复分支：`fix/u04-fix8-win-restore-probe`。
- `rollback-guard.js`：`restoreStableFiles()` 对临时恢复文件调用 `fs.fsyncSync()` 前，将文件句柄由只读 `r` 改为可写 `r+`；原始源码与 evidence/source 镜像同步。
- W04 探针：Linux 创建真实大小写别名文件，Windows 保留 readdir 别名注入；不修改生产环境大小写重复拒绝逻辑。
- HASHES.csv 已更新并由 Python、Node 两套独立校验器复核。
- GitHub Actions run 51241183698（`https://github.com/wjf981981-ops/dianshichengjin-downloads/actions/runs/51241183698`）：Ubuntu 24.04 与 Windows 2022 均成功；两平台 fix7 探针 25/25、fix5 回归 27/27、fix4 回归 23/23、fix3 回归 30/30，哈希校验均 checked=23 mismatch=0。
- 以上仅证明隔离 runner 探针通过，不等同真实 Windows 安装/UAC/文件占用验证。发布者信任锚仍未建立：当前 `signed` 仅表示 PE Security Directory 声明证书表，不验证 Authenticode 签名有效性、证书链或固定发布者身份。因此 U04 仍为 NO-GO，不签署、不部署。
