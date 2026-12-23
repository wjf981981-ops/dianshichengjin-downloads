# V09 U04 GPT 阻塞整改报告（第二十一轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。经典 1.0.89 仍禁装。
基准为 fix20 上传 SHA `0409d7e0aa2f91f785a0b8b502f17c6aaa1d7a3a`；
本轮硬加固真实分片获取链剩余信任面（fix20 之后同类横扫），
正式源无改动。M03/S06 未动，等 U04 复审。

## 问题（fix20 状态）

- `fetch-recalc-setup-shards.py` 的 sources/manifest 路径可经
  `--sources/--manifest` 任意替换；JSON 重复键静默后赢、
  钉死 JSON 本身可为符号链接；清单 `generatedBy`/
  `implementations`/`note` 未钉死；`--out`/work/离线 dest
  符号链接会被跟随写入（离线 copyfile 写穿 dest 链接）；
  下载/组装 tmp 先查后开存在竞态跟随；TLS 校验靠默认；
  node/PE 子进程继承全部环境且输出字段未精确校验。
- Actions 双 runner 仍须 GPT 装审计分支真跑；Authenticode
  发布方身份 BLOCKED（两包未签名）；Windows 真机 NOT RUN。

## 整改（正式源无改动）

1. **严格 JSON**：`load_json_strict` 拒绝重复键与符号链接
   JSON；`--sources/--manifest` 解析后必须恰为证据内
   `setup-sources.json`/`setup-digest-manifest.json`。
2. **期望钉死补齐**：`generatedBy` 逐字、`implementations`
   恰为三实现清单、note 必须文本、setups 必须列表、锚
   size 整数/digest 格式校验。
3. **写入目标拒绝**：out 根/work 目录/离线 dest/下载父目录
   任一 symlink 直接失败，不跟随写入。
4. **tmp 独占创建**：下载与组装 tmp 用 O_EXCL（+O_NOFOLLOW
   如可用）创建，预置 tmp/链接不被跟随截断。
5. **TLS/子进程**：显式 `ssl.create_default_context()` 校验；
   node 复算与 PE 解析子进程环境只留 PATH/SystemRoot/
   TEMP/TMP/HOME，脚本本身拒绝 symlink。
6. **输出精确 schema**：node 复算与 PE 身份输出字段集/
   类型/版本/文件名/partSize 逐项校验，signed 必须 false、
   certSize 必须 0。
7. workflow/INSTALL/run-probes 同步 fix21；旧探针适配
   （注明）：fix14–fix20 探针 workflow/审计分支名改指
   fix21；fix18 探针 S10/S11 假清单现被路径钉死更早
   拒绝，期望改之，其余断言不变。
8. 安装输入：正式源未改，整树 385=app362+运行时23，
   清单 diff=0 沿用（logs/install-list-*.txt）。

## 验证（Linux headless，非 Windows 真机，非独立 Actions）

- 新探针 `probe-v09-u04-fix21.cjs` **12/12 PASS**：
  严格 JSON/路径钉死/期望钉死/symlink 目标/tmp 独占/
  TLS+环境清洗/输出 schema 静态核，加 unit 真跑负测——
  真实 sources+清单+锚接受，伪造 generatedBy/
  implementations/note 类型/锚 bool size/setups 非列表、
  重复 JSON 键、symlink JSON、独占 tmp 链接目标全拒绝
  且受害文件完好。
- 回归 fix20 **12/12**、fix19 **12/12**、fix18 **12/12**、
  fix17 **11/11**、fix16 **11/11**、fix15 **12/12**、
  fix14 **13/13**、fix13 **17/17**、fix12 **8/8**、
  fix11 **15/15**、fix10 **19/19**、fix9 **14/14**、
  fix8 **24/24**、fix7 **21/21**、fix5 **27/27**、
  fix4 **22/22**、fix3 **31/31**、fix2 **58/58**
  （本地逐探针日志在 logs/）。
- 真实分片离线全量日志沿用 fix18
  （`logs/fetch-recalc-offline.log`，14/14）；fix21 未重跑
  真实分片下载，在线复算以双 runner 原始日志为准，
  不冒充独立证据。
- 证据镜像模拟 runner wrapper 全集 **SUMMARY PASS=266 FAIL=0 SKIP=2**
  （本地模拟，非独立 Actions，logs/runner-sim-wrapper.log）；
- HASHES.csv 双实现复算 checked=70 mismatch=0；
  index.html 冻结哈希 `1cc9b2f3…` 未动。

## 未做/边界（如实）

- Actions 尚未真跑：须 GPT 从 fix21 SHA 建审计分支装
  workflow 后 dispatch 触发；本报告不宣称独立 PASS。
- 无 Authenticode 签名证书，发布方身份仍未证；
  锚摘要只证缓存包与已发布产物逐字节一致。
- Windows 真机 EXE/DLL 占用、权限、杀毒、真实 Electron
  helper、安装/回滚仍待真机单独验证；最终安装产物未证。
- M03/S06、834/745 BLOCKED 未闭环，不宣称 V09 通过。

下一步：新 SHA 发 GPT 复审 U04 并请其装审计分支触发
Actions（输入该 SHA），双 runner 原始日志/artifact 回来后
再判；通过后再 M03。
