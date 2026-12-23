# V09 U04 GPT 阻塞整改报告（第十三轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。经典 1.0.89 仍禁装。
基准为 fix12 上传 SHA `04090a5f7a33a643ae90927d79f1cb372d14c37c`；
本轮做 GPT fix12 复审唯一优先：PE 身份严格边界，并补标记回读
失败故障注入。M03/S06 未动，等 U04 复审。

## 问题（fix12 状态）

- `pe-identity.js`（fix9）虽已真解析 PE 资源，但多处容错吞错：
  版本子块损坏 `break` 静默跳过、重复键后写覆盖先写、资源目录
  偏移只核文件长度不核资源节范围、RVA 映射用 max(vSize,rawSize)
  可把节零填充区映射到文件别处数据、命名资源条目（name 高位
  置位）低位恰为 16 可冒充 RT_VERSION、证书表任意 blob 即
  signed=true、字符串值不核 NUL 结尾/重复/控制字符。
- 标记回读失败（抛错/内容不一致）无故障注入测试；回读不核
  `at` 与多余字段；`writeSync` 部分写被忽略可静默截断。

## 整改（正式源 `.dscj-build/app`，备份 backup-pre/）

1. **PE 严格边界**（`pe-identity.js` 317 行）：全部 fail-closed，
   任一不一致抛 `pe_parse:*` 不返回部分身份。
   - 头：e_lfanew ≥64 且 4 对齐；numDirs 5–16 且数据目录不超
     Optional Header；SizeOfHeaders 覆盖节表且不超文件。
   - 节：raw 范围在文件内且不在头区；虚拟/原始范围两两不重叠；
     RVA 必须完整落在某节原始数据内，不用 vSize 零填充区。
   - 资源：目录/条目/目标偏移全部落在资源节 [0,rsrcSize) 内；
     命名/ID 分区、升序、无重复；RT_VERSION 恰一条 ID 条目，
     名称层/语言层恰一条（多条目歧义拒绝）；版本数据 RVA 必须
     在资源节内，dataEntry reserved=0。
   - 版本信息：块头长度/值长/类型/键/零填充全核；子块序列恰好
     填满父块，损坏/截断/重复键/未知子块拒绝不再 break 跳过；
     StringFileInfo 恰一个；语言表键 8 位十六进制；字符串值
     恰以单个 NUL 结尾、无内嵌 NUL/控制字符、重复键拒绝；
     FixedFileInfo 签名/文件类型核，FileVersion 与 Fixed 交叉核。
   - 证书表：半截（off/size 一零一非零）、未 8 对齐、落在头区、
     WIN_CERTIFICATE 长度链/revision≠0x0200/type≠0x0002 全拒绝；
     仍只核结构，不冒充 Authenticode 发布方验证。
   - 兼容真包：容器块 wType 与 dwStrucVersion 生成器不一
     （0/1、0/1.x）只核范围不作身份依据。真实 1.0.58/1.0.63
     Setup、installer.exe、payload exe 严格解析均放行且版本/
     产品名正确、signed=false 如实。
2. **标记回读严格化**（`rollback-deferred.js` 393 行）：回读须
   恰四字段且 transactionId/version/digest/at 全一致；新增
   `writeAllSync` 循环补全部分写（journal 与标记共用），短写
   抛错。回读失败仍抛错且 journal 原样保留（fix11 逻辑）。
3. **安装输入同步**：slim-stage 与 NSIS payload 同步当前源，
   整树 385 = app 362 + 运行时 23，diff=0。
4. **独立 Actions 准备**：`workflow-u04-fix13.yml`（ubuntu+
   windows），runner 跑 fix13/fix12/fix11/fix10/fix9/fix7/fix5/
   fix4/fix3 自包含探针，原始日志 artifact；fix10 helper 真跑
   依赖 POSIX sh 合成 exe，Windows 上如实 SKIP 不计 PASS。
   待 GPT 装审计分支触发，维护者日志不冒充独立验证。

## 验证（Linux headless，真文件/真进程，非 Windows 真机）

- 新探针 `probe-v09-u04-fix13.cjs` **17/17 PASS**：合成 PE 放行；
  重复 FileVersion、未知子块、第二个 StringFileInfo、子块截断、
  值无 NUL、命名条目冒充 RT_VERSION、资源目标越节、版本数据
  RVA 节外、RVA 落零填充区、节重叠、e_lfanew 未对齐/numDirs
  超限/reserved 非 0、证书半截/坏 revision/坏 type/长度链断、
  多语言歧义全拒绝，合法证书结构 signed=true；标记回读抛错保
  journal 且恢复后重试终结、回读多字段/at 不一致拒绝保 journal、
  writeSync 部分写循环补全。
- 回归 fix12 **8/8**、fix11 **15/15**、fix10 **19/19**、fix9
  **14/14**（合成 PE 补 SizeOfHeaders/dwFileType 真包值，探针内
  注明）、fix8 **24/24**、fix7 **21/21**、fix5 **27/27**、
  fix4 **22/22**、fix3 **31/31**、fix2 **58/58**。
- 语法 pe-identity/rollback-deferred PASS，均 <500 行；
  index.html 冻结哈希 `1cc9b2f3…` 未动。
- HASHES.csv 双实现（py+cjs）复算 mismatch=0。

## 未做/边界（如实）

- 未打包（NO-GO 禁止）；Windows 真机 EXE/DLL 占用、权限、
  杀毒、真实 Electron helper、独立 Actions 复跑仍待 GPT/真机。
- fix9 遗留边界不变：信任锚表为空时 Setup 兜底不可用、
  无 Authenticode 发布方验证、最终安装产物未证。
- M03/S06、834/745 BLOCKED 未闭环，不宣称 V09 通过。

下一步：新 SHA 发 GPT 复审 U04，通过后再 M03。


## fix14 集成分支补丁（GPT 独立修改，基线 fix14）

- 集成基线：main HEAD `402c1e9ea84408fe7f11736d6e8aae2959b9a07e`（fix14）；本补丁仅在独立分支，不改 main。
- `rollback-guard.js`：`prepareStableBackup()` 的文件 fsync 句柄和 `restoreStableFiles()` 的临时文件 fsync 句柄均由只读 `r` 改为可写 `r+`。修复覆盖备份与恢复两个文件写入路径；目录 fsync 的只读句柄仍由原有 best-effort try/catch 处理。
- `probe-regression-fix4.cjs`：W04 按平台区分：Linux 创建真实大小写不同文件；Windows/NTFS 通过临时包装 `readdirSync` 注入大小写别名，恢复后立即还原原函数。
- 新增 F01/F02：将只读文件句柄的 fsync 模拟为 Windows EBADF，实际运行 `prepareStableBackup` 与 `restoreStableFiles`，验证两个文件写入路径都不再使用只读句柄。
- 待在本集成 SHA 上重新运行 fix13 全套 Ubuntu 24.04 / Windows 2022 Actions；CI 通过也不等同于真实 Windows 安装器验证。


## 独立复跑脚本修正记录

- 第一次复跑的工作流临时 `package.json` 转义错误已修复；随后 Ubuntu 语法检查通过。
- Windows runner 默认 Git 换行转换会改写证据文件字节，导致 41 个哈希项不匹配；集成工作流现于 checkout 前关闭 `core.autocrlf`，checkout 后再次关闭并 `reset --hard HEAD`，再进行双实现哈希复核。
- Ubuntu fix10 探针在硬链接跨设备失败后复制正在运行的 Node ELF，触发 `ETXTBSY`；现改用小型 POSIX shell wrapper 调用当前 Node 可执行文件，不再复制或链接运行中的 ELF。该调整只修探针启动方式，不改变生产代码。


## Windows 暂存 fsync 阻塞修正

- fix14 集成分支的 Windows Actions 暴露 `rollback-deferred.js` 的 `stageDeferredRollback()` 仍以只读 `r` 打开已复制的 staging 文件再调用 `fsyncSync`，Windows runner 返回 `EPERM`。现改为可写 `r+`，与 `rollback-guard.js` 的备份/恢复句柄修复一致。
- 回归探针新增 F03：在只读文件句柄 fsync 被模拟拒绝时实际执行 `stageDeferredRollback()`，防止暂存路径遗漏。


- F03 探针夹具使用符合生产布局的 Velopack 安装树（包含实际安装标记），避免将无效的普通临时目录误判为 fsync 故障；失败时输出 stage 的具体拒绝原因。
