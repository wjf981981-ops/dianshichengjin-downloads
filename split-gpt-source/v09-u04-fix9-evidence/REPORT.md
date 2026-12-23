# V09 U04 GPT 阻塞整改报告（第九轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。经典 1.0.89 仍禁装。
基准为 fix8 上传 SHA（见提交父级）；本轮做 GPT 唯一优先 P0：安装包身份信任。
M03/S06 未动，等 U04 复审。

## 整改（正式源 `.dscj-build/app`，备份 backup-pre/）

1. **PE 身份真实解析**（新 `pe-identity.js` 158 行）：删除全文扫描 UTF-16
   字符串的旧 `peValues`。按 PE 规范逐层解析 DOS e_lfanew → PE 签名 →
   COFF → Optional Header 数据目录 → 节表 RVA 映射 → 资源目录 RT_VERSION →
   VS_VERSIONINFO（FixedFileInfo 与 StringFileInfo FileVersion 交叉核对、
   ProductName/CompanyName）。偏移/长度越界、签名不符、截断一律抛
   `pe_parse:*` 拒绝。证书表只核存在与 WIN_CERTIFICATE 边界并如实报告
   `signed`，不冒充发布方验证。真实文件实测：本地 installer.exe 解析
   FileVersion 1.0.8.0 / ProductName 点石成金 PC版 / signed=false；
   payload Dianshichengjin.exe 1.0.1.0 / signed=false——当前包未签名属实。
   产品名接受点食成金/点石成金（旧包旧品牌，旧检查只认新名会误拒真包）。
2. **信任锚**（新 `setup-trust.js` + `setup-trust.json`）：sidecar 与未签名
   exe 同处 userData 可写目录，一起被换时哈希自洽证明不了身份。锚表随
   应用发布在安装树 resources/app 内、受稳定清单整树哈希保护，记录每版
   Setup 的 version/filename/size/sha256；`verifyPreviousSetup` 要求
   previous 在锚内且文件名/大小/摘要与锚逐项一致，无锚条目一律
   `no_trust_anchor` 拒绝（fail-closed）。锚表结构任一条目不合法整表作废。
   打包时 `gen-setup-trust.py` 对真实 Setup 产物算摘要写入下一版锚表；
   当前锚表为空（尚无已发布 Setup 摘要登记），即缓存 Setup 兜底在锚
   登记前不可用——宁可不用，不可信未锚定包。`pe-identity.js`/
   `setup-trust.js`/`setup-trust.json` 已入 REQUIRED_CORE，缺失阻止升级。
3. **安装输入同步**：slim-stage 与 NSIS payload 同步当前源，整树
   385 = app 362 + 运行时 23，diff=0，新三模块真进两产物输入。
4. **独立 Actions 准备修正**：`workflow-u04-fix9.yml`（ubuntu+windows），
   修正 fix8 workflow 只拷 *.js 漏 setup-trust.json、且在 runner 上跑
   需要本地 stage 树的 fix8 探针的问题；runner 只跑自包含探针
   fix9/fix7/fix5/fix4/fix3，原始日志 artifact。待 GPT 装审计分支触发，
   维护者日志不冒充独立验证。

## 验证（Linux headless，真文件/哈希，非 Windows 真机）
- 新探针 `probe-v09-u04-fix9.cjs` **14/14 PASS**：合成 PE 真实解析、
  字符串拼接伪造拒绝、截断/e_lfanew 篡改拒绝、锚一致放行、无锚拒绝、
  内嵌空锚默认拒绝、exe+sidecar 一起被换拒绝、产品名/版本不符拒绝、
  锚表重复/坏摘要整表作废、必需核心含新模块。
- 回归 fix8 **24/24**（计数 382→385 适配注明）、fix7 **21/21**、
  fix5 **27/27**（S02/D03/D04 旧放行预期被锚门禁取代、探针内注明）、
  fix4 **22/22**、fix3 **31/31**、fix2 **58/58**。
- 语法 pe-identity/setup-trust/rollback-setup/rollback-manifest PASS，
  均 <500 行；index.html 冻结哈希未动。
- HASHES.csv 双实现（py+cjs）复算 mismatch=0。

## 未做/边界（如实）
- 无 Authenticode 签名证书，发布方身份验证做不到；信任靠内嵌锚摘要，
  锚表当前为空，打包登记前 Setup 兜底不可用（fail-closed）。
- 未打包（NO-GO 禁止），无最终 Velopack/NSIS 产物逐项证明；
  Windows 真机 EXE/DLL 占用、权限、杀毒、恢复中断、真实 Electron
  helper 启动仍待真机/Actions Windows runner 独立复跑。
- M03/S06、834/745 BLOCKED 未闭环，不宣称 V09 通过。

下一步：新 SHA 发 GPT 复审 U04，通过后再 M03。
