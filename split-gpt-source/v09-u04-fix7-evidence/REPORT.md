# V09 U04 GPT 阻塞整改报告（第七轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。经典 1.0.89 仍禁装。
基准 SHA `30bb496e66532f592fe9ec6ee77a7943b116144e`（fix6）；本轮补 GPT fix5 复审剩余项中 fix6 未覆盖的 Setup 信任锚/安装后复验防循环/HASHES 独立复算；M03/S06 未动，等 U04 复审。

## 整改（正式源 `.dscj-build/app`，备份 backup-pre/）

1. **Setup PE 身份锚**：sidecar 与 exe 同处可写目录，只核 sidecar 哈希挡不住两者一起被换。`rollback-setup.js` 新增 `peIdentity` 扫描 exe 内嵌 VS_VERSIONINFO（UTF-16LE FileVersion/ProductName）+ Authenticode 证书表存在性；`verifyPreviousSetup` 要求 FileVersion 与 previous 一致（允许 .0 后缀）且 ProductName=点食成金，任一不符拒绝打开。真实 1.0.69 Setup 包只读核验：FileVersion 1.0.69、ProductName 点食成金、未签名（如实，signed=false）。
2. **安装尝试防循环**：openPath 成功只证明打开不证明装完。新增 setup-attempt.json 标记：启动前记 attempts，装完重启 cur===previous 完整集合复验通过才清；同一 previous 已试 2 次仍未装上不再循环打开，fail-closed。main.js 接线（上限检查/记标记/清标记）。
3. **HASHES 独立复算第二实现**：证据含 `verify-hashes.cjs`（Node 实现，与 verify-hashes.py 交叉核对，EXTRA/MISSING/MISMATCH 均 exit 1）。
4. **独立 Actions 准备**：`workflow-u04-fix7.yml`（ubuntu+windows 双 runner 跑 fix7/fix5/fix4/fix3 探针，原始日志 artifact），待 GPT 装审计分支触发；维护者日志不冒充独立验证。

## 验证（Linux headless，真文件/哈希，非 Windows 真机）
- 新探针 `probe-v09-u04-fix7.cjs` **21/21 PASS**：PE 身份放行/错版本拒绝/产品名拒绝/.0 后缀、真实 Setup 包身份+未签名、尝试标记记/重置/清/损坏、main 接线、win32 路径 7 例拒绝（尾点/尾空格/CON.txt/lpt1/ADS/反斜杠/控制字符）。
- 回归 fix5 **27/27**（合成包补 PE 版本资源适配，探针内注明）、fix4 **22/22**、fix3 **31/31**、fix2 **58/58**。
- 语法 main.js/rollback-setup.js `node --check` PASS；rollback-setup.js 160 行 <500。
- index.html sha256 `1cc9b2f3…` 冻结一致，未动界面。
- HASHES.csv 双实现复算 mismatch=0（见 logs/verify-hashes-dual.log）。

## 未做/边界（如实）
- Setup 包未签名，无 Authenticode 发布方验证；PE 身份锚挡错包/换包，不等同签名信任。签名需证书，老公未批准购买。
- Windows 真机 Setup 真安装/UAC/覆盖后复验、helper 占用、独立 Actions 实跑待 GPT/真机。
- M03/S06、834/745 BLOCKED 未闭环，不宣称 V09 通过。

下一步：新 SHA 发 GPT 复审 U04，通过后再 M03。
