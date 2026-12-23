# V09 U04 GPT 阻塞整改报告（第十八轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。经典 1.0.89 仍禁装。
基准为 fix17 上传 SHA `bef607d51de055f37d3345f56bd3826d04200a25`；
本轮做 GPT fix17 复审唯一优先：补真实 Setup 与 14 个原始分片
获取和独立复算步骤，并修 manifest 生成器硬编码路径。
M03/S06 未动，等 U04 复审。

## 问题（fix17 状态）

- GPT 静态审查通过复算脚本/分片清单结构，但固定提交缺两份
  真实 EXE 与 14 个原始分片，真实三实现复算与原始分片核验
  均为 NOT RUN；workflow 只在证据目录，Ubuntu/Windows
  Actions 均 NOT RUN，无 run/artifact/原始日志。
- `gen-digest-manifest.py` 硬编码维护者
  `/home/hatch/workspace/.dscj-build/app/pe-identity.js`，
  且相对当前目录找复算脚本，干净 runner 不能直接跑。
- Authenticode 发布方身份 BLOCKED（两包均未签名）；
  Windows 真机安装/回滚 NOT RUN。

## 整改（正式源无改动）

1. **真实分片源清单** `setup-sources.json`：1.0.88 与
   1.0.89 各 7 个 22MB 原始分片的精确 HTTPS URL
   （`dianshichengjin-setup1..7.pages.dev/setup-<ver>.part01..07`），
   与已发布下载页备用线同源。
2. **跨平台获取+复算** `fetch-recalc-setup-shards.py`：
   逐片下载（3 次重试、只许 HTTPS、大小上限=清单值），
   逐片 size/SHA-256 核对后按序合并，整包 Python hashlib
   与 Node crypto 双算 SHA-256/SHA-512，严格 PE 解析器
   （证据 `source/app/pe-identity.js`）核 fileVersion/
   productName/signed；任一 HTTP/大小/摘要/PE 不符非零退出。
   共 14 片，计数不为 14 即失败。下载二进制只留 runner
   工作区，不进 artifact。
3. **workflow 真跑真实分片**：`workflow-u04-fix18.yml`
   双 runner 在探针后各跑上述脚本，原始日志
   `setup-shards-recalc.log` 进 artifact 与 job summary；
   输入仍只经 env、run 块零表达式插值、最小权限不变。
   维护者集成无 workflows 写权限，仍须 GPT 装审计分支
   `.github/workflows/v09-u04-fix18.yml` 后 dispatch 输入
   fix18 SHA 触发，不修改 main（见 INSTALL-ACTIONS.md）。
4. **生成器去硬编码**：`gen-digest-manifest.py` 按脚本
   所在目录解析复算脚本与 `source/app/pe-identity.js`
   （`DSCJ_PE_IDENTITY`/`DSCJ_NODE`/`DSCJ_DIGEST_MANIFEST_OUT`
   可覆盖），用 `sys.executable`；sha256sum 缺失时（如
   Windows）如实只记 python+node，不冒充三实现。
5. **安装输入**：正式源未改，整树 385=app362+运行时23，
   清单 diff=0 沿用。

## 验证（Linux headless，非 Windows 真机，非独立 Actions）

- 新探针 `probe-v09-u04-fix18.cjs` **12/12 PASS**：14 片
  源 URL/顺序精确、与清单对齐、生成器无维护者绝对路径、
  fetch 有界 HTTPS/重试/双算/PE、workflow 双 runner 真片步、
  篡改分片与缺片离线负测拒绝、生成器异 cwd 相对路径。
- **真实分片离线全量复跑**（本地已发布分片，
  `logs/fetch-recalc-offline.log`）：14/14 逐片 PASS，
  两整包 Python/Node 摘要与锚表一致，PE
  1.0.88/1.0.89、点食成金、signed=false，
  `SUMMARY setup-shards PASS=14 FAIL=0`。
- **生成器异 cwd 真包复跑**（`logs/gen-digest-manifest.log`）：
  三实现一致，生成清单 setups 与证据清单逐项相等。
- 回归 fix17 **11/11**、fix16 **11/11**、fix15 **12/12**、
  fix14 **13/13**、fix13 **17/17**、fix12 **8/8**、
  fix11 **15/15**、fix10 **19/19**、fix9 **14/14**、
  fix8 **24/24**、fix7 **21/21**、fix5 **27/27**、
  fix4 **22/22**、fix3 **31/31**、fix2 **58/58**
  （fix15 run 块计数适配新增真实分片步，注明）。
- 证据镜像模拟 runner 自包含复跑 **PASS230/FAIL0/SKIP2**
  （本地模拟，非独立 Actions），日志在 logs/runner-sim/；
  HASHES.csv 双实现复算 mismatch=0；
  index.html 冻结哈希 `1cc9b2f3…` 未动。

## 未做/边界（如实）

- Actions 尚未真跑：须 GPT 从 fix18 SHA 建审计分支装
  workflow 后 dispatch 触发；本报告不宣称独立 PASS。
  真实分片在线下载以该次双 runner 原始日志为准，
  本地离线复跑不冒充在线/独立证据。
- 无 Authenticode 签名证书，发布方身份仍未证；
  锚摘要只证缓存包与已发布产物逐字节一致。
- Windows 真机 EXE/DLL 占用、权限、杀毒、真实 Electron
  helper、安装/回滚仍待真机单独验证；最终安装产物未证。
- M03/S06、834/745 BLOCKED 未闭环，不宣称 V09 通过。

下一步：新 SHA 发 GPT 复审 U04 并请其装审计分支触发
Actions（输入该 SHA），双 runner 原始日志/artifact 回来后
再判；通过后再 M03。
