# V09 U04 GPT 阻塞整改报告（第二十轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。经典 1.0.89 仍禁装。
基准为 fix19 上传 SHA `9056706545a2864300efdc9860c2f4545f60abcf`；
本轮硬加固真实分片获取链剩余信任面（fix19 之后同类横扫），
正式源无改动。M03/S06 未动，等 U04 复审。

## 问题（fix19 状态）

- `fetch-recalc-setup-shards.py` 仍可经 `DSCJ_NODE` 环境变量
  替换 node 可执行文件（与 fix19 钉死 PE 解析器同类）；
  sources/manifest/trust 额外字段、信任锚重复版本条目
  （dict 折叠）未拒绝；清单 `pe` 期望与 sha512 格式、
  分片大小模式（6×22MB+尾片）与分片和未在校验期钉死；
  下载/组装的 tmp/dest 符号链接会被跟随写入；离线分片
  只查文件本身符号链接，父目录符号链接与根外逃逸未查；
  响应 Content-Length/Content-Encoding 未核；node 子进程
  无超时。
- Actions 双 runner 仍须 GPT 装审计分支真跑；Authenticode
  发布方身份 BLOCKED（两包未签名）；Windows 真机 NOT RUN。

## 整改（正式源无改动）

1. **node 钉死**：删除 `DSCJ_NODE` 覆盖，只用 PATH 的 node；
   node 复算与 PE 解析子进程加 300s 超时。
2. **精确字段集**：sources/manifest 顶层、每版 source/
   manifest、shard、信任锚条目字段集逐项恰等；信任锚
   恰两条，重复版本不再折叠通过。
3. **期望钉死**：清单 `pe` 恰为
   {fileVersion=版本, productName=点食成金, signed=false}；
   sha256/sha512/分片摘要格式严格 hex；partSize=22000000，
   分片大小恰为 6×22MB+尾片且和=整包 size；size 拒绝 bool。
   （格式合法但伪造的 sha512 由整包复算比对拒绝，且整包
   sha256 已被信任锚钉死，内容不可替换。）
4. **符号链接目标拒绝**：下载 dest/tmp、组装 setup/tmp/
   work 为 symlink 直接失败，不跟随写入。
5. **离线 containment**：离线根/版本/分片父目录任一
   symlink 拒绝，解析后路径必须在离线根内。
6. **响应头核对**：Content-Length 存在时必须等于清单
   大小；出现 Content-Encoding 直接拒绝（不解压冒充）。
7. workflow/INSTALL/run-probes 同步 fix20；旧探针适配
   （注明）：fix14–fix19 探针 workflow/审计分支名改指
   fix20；fix18 探针 S10/S11 假清单现被精确字段集更早
   拒绝，期望改之，其余断言不变。
8. 安装输入：正式源未改，整树 385=app362+运行时23，
   清单 diff=0 沿用（logs/install-list-*.txt）。

## 验证（Linux headless，非 Windows 真机，非独立 Actions）

- 新探针 `probe-v09-u04-fix20.cjs` **12/12 PASS**：
  node 钉死/字段集/PE+sha512 钉死/分片模式/symlink 目标/
  离线 containment/响应头+超时静态核，加 validator 真跑
  负测——真实 sources+清单+锚接受，额外字段、重复锚、
  伪造 PE、坏 sha512 格式、坏分片大小、bool size 全拒绝。
- 回归 fix19 **12/12**、fix18 **12/12**、fix17 **11/11**、
  fix16 **11/11**、fix15 **12/12**、fix14 **13/13**、
  fix13 **17/17**、fix12 **8/8**、fix11 **15/15**、
  fix10 **19/19**、fix9 **14/14**、fix8 **24/24**、
  fix7 **21/21**、fix5 **27/27**、fix4 **22/22**、
  fix3 **31/31**、fix2 **58/58**（本地逐探针日志在 logs/）。
- 真实分片离线全量日志沿用 fix18
  （`logs/fetch-recalc-offline.log`，14/14）；fix20 未重跑
  真实分片下载，在线复算以双 runner 原始日志为准，
  不冒充独立证据。
- 证据镜像模拟 runner wrapper 全集 **SUMMARY PASS=254 FAIL=0 SKIP=2**
  （本地模拟，非独立 Actions，logs/runner-sim-wrapper.log）；
- HASHES.csv 双实现复算 checked=68 mismatch=0；
  index.html 冻结哈希 `1cc9b2f3…` 未动。

## 未做/边界（如实）

- Actions 尚未真跑：须 GPT 从 fix20 SHA 建审计分支装
  workflow 后 dispatch 触发；本报告不宣称独立 PASS。
- 无 Authenticode 签名证书，发布方身份仍未证；
  锚摘要只证缓存包与已发布产物逐字节一致。
- Windows 真机 EXE/DLL 占用、权限、杀毒、真实 Electron
  helper、安装/回滚仍待真机单独验证；最终安装产物未证。
- M03/S06、834/745 BLOCKED 未闭环，不宣称 V09 通过。

下一步：新 SHA 发 GPT 复审 U04 并请其装审计分支触发
Actions（输入该 SHA），双 runner 原始日志/artifact 回来后
再判；通过后再 M03。
