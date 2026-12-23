# V09 U04 GPT 阻塞整改报告（第十九轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。经典 1.0.89 仍禁装。
基准为 fix18 上传 SHA `8854920c1eaeceaf9f9c9d7c4ca44e7acef3bd56`；
本轮硬加固真实分片获取链（fix18 复算脚本的信任边界），
正式源无改动。M03/S06 未动，等 U04 复审。

## 问题（fix18 状态）

- `fetch-recalc-setup-shards.py` 只校验 URL 以 https:// 开头，
  urllib 默认跟随重定向，篡改的 setup-sources.json 可把下载
  引到任意主机/路径；分片名/版本/文件名未经白名单校验，
  存在路径穿越面；清单与正式源信任锚表
  `source/app/setup-trust.json` 未交叉核对，清单被改即可
  自洽通过；PE 解析器路径可经 `DSCJ_PE_IDENTITY` 环境变量
  替换；离线分片未拒绝符号链接。
- Actions 双 runner 仍须 GPT 装审计分支真跑；Authenticode
  发布方身份 BLOCKED（两包未签名）；Windows 真机 NOT RUN。

## 整改（正式源无改动）

1. **精确白名单** `validate_sources()`：版本恰为
   1.0.88/1.0.89、每版恰 7 片、index/name/URL 逐项等于
   `https://dianshichengjin-setup<i>.pages.dev/setup-<ver>.part0<i>`，
   文件名恰为 `DianshichengjinPC-win-Setup.exe`，清单 parts
   字段集恰为 {sha256,size}；任一不符非零退出。
2. **禁重定向**：自定义 opener 拒绝一切重定向，并断言
   最终 URL 与请求 URL 逐字一致。
3. **锚表交叉核**：清单每版 filename/size/sha256 必须与
   证据内 `source/app/setup-trust.json` 信任锚逐项一致，
   锚版本集恰为两版；改清单或改锚任一即失败。
4. **PE 解析器钉死**：删除 `DSCJ_PE_IDENTITY` 覆盖，
   只用证据 `source/app/pe-identity.js`。
5. **离线符号链接拒绝**：离线分片为 symlink 直接失败。
6. workflow/INSTALL/run-probes 同步 fix19；旧探针适配
   （注明）：fix14/16/17 workflow 文件名改指 fix19；
   fix18 探针 S10/S11 假清单现被信任锚更早拒绝，期望
   改为锚不符拒绝，其余断言不变。
7. 安装输入：正式源未改，整树 385=app362+运行时23，
   清单 diff=0 沿用（logs/install-list-*.txt）。

## 验证（Linux headless，非 Windows 真机，非独立 Actions）

- 新探针 `probe-v09-u04-fix19.cjs` **12/12 PASS**：
  白名单/禁重定向/锚交叉/解析器钉死/符号链接静态核，
  加 validator 真跑负测——真实 sources+清单+锚接受，
  恶意主机、路径穿越名、锚篡改、多余版本、改文件名
  全部拒绝。
- 回归 fix18 **12/12**、fix17 **11/11**、fix16 **11/11**、
  fix15 **12/12**、fix14 **13/13**、fix13 **17/17**、
  fix12 **8/8**、fix11 **15/15**、fix10 **19/19**、
  fix9 **14/14**、fix8 **24/24**、fix7 **21/21**、
  fix5 **27/27**、fix4 **22/22**、fix3 **31/31**、
  fix2 **58/58**（本地逐探针日志在 logs/）。
- 真实分片离线全量日志沿用 fix18
  （`logs/fetch-recalc-offline.log`，14/14）；fix19 未重跑
  真实分片下载，在线复算以双 runner 原始日志为准，
  不冒充独立证据。
- 证据镜像模拟 runner wrapper 全集 **SUMMARY PASS=242 FAIL=0 SKIP=2**
  （本地模拟，非独立 Actions，logs/runner-sim-wrapper.log）；
- HASHES.csv 双实现复算 checked=66 mismatch=0；
  index.html 冻结哈希 `1cc9b2f3…` 未动。

## 未做/边界（如实）

- Actions 尚未真跑：须 GPT 从 fix19 SHA 建审计分支装
  workflow 后 dispatch 触发；本报告不宣称独立 PASS。
- 无 Authenticode 签名证书，发布方身份仍未证；
  锚摘要只证缓存包与已发布产物逐字节一致。
- Windows 真机 EXE/DLL 占用、权限、杀毒、真实 Electron
  helper、安装/回滚仍待真机单独验证；最终安装产物未证。
- M03/S06、834/745 BLOCKED 未闭环，不宣称 V09 通过。

下一步：新 SHA 发 GPT 复审 U04 并请其装审计分支触发
Actions（输入该 SHA），双 runner 原始日志/artifact 回来后
再判；通过后再 M03。
