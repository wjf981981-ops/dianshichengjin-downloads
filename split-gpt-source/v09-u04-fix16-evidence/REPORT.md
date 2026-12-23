# V09 U04 GPT 阻塞整改报告（第十六轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。经典 1.0.89 仍禁装。
基准为 fix15 上传 SHA `5727594fb48ce4327d20dde434c30d6dc053740f`；
本轮做 GPT fix15 复审阻塞中的 Setup 信任锚空表登记。
M03/S06 未动，等 U04 复审。

## 问题（fix15 状态）

- `setup-trust.json` 为空表 `{"setups":[]}`，GPT 判 BLOCKED：
  缓存上一版 Setup 兜底因无锚一律拒绝、不可用。
- Actions 仍未真跑：workflow 不在 `.github/workflows/`，
  审计分支未建，Ubuntu/Windows 均为 NOT RUN；维护者
  无 workflows 写权限，安装触发须 GPT 连接器执行
  （见 INSTALL-ACTIONS.md），本轮不冒充独立 PASS。

## 整改（正式源仅 setup-trust.json）

1. **信任锚登记真实产物**：用 `gen-setup-trust.py` 对真实
   已发布豪华版 Setup 计算 size/sha256 写入应用内锚表：
   - 1.0.88 `DianshichengjinPC-win-Setup.exe` 149810493
     sha256 `1f6e1f30…64cc`
   - 1.0.89 `DianshichengjinPC-win-Setup.exe` 149920972
     sha256 `d20ef9c4…d5d7`
   PE 身份实测两包 fileVersion=版本、productName=点食成金、
   signed=false（如实，无 Authenticode 不冒充发布方验证）。
   锚表随应用发布、受稳定清单整树哈希保护；回滚核验
   previous 在锚内且文件名/大小/摘要逐项一致才放行。
2. **探针适配（注明）**：fix5 S02/D03/D04、fix7 P01/P04、
   fix9 P07 旧预期 `no_trust_anchor`（锚为空）改为
   `trust_anchor_mismatch`（锚已登记、合成包与真实锚不符）；
   fix14/fix15 探针 workflow 文件名改指 fix16。其余断言不变。
3. **workflow/说明同步 fix16**：`workflow-u04-fix16.yml`
   输入只经 env、双 runner、artifact 不回退；
   INSTALL-ACTIONS 指向审计分支装
   `.github/workflows/v09-u04-fix16.yml` 后 dispatch
   输入 fix16 SHA 触发，不修改 main。
4. **安装输入同步**：slim-stage 与 NSIS payload 整树
   385 = app 362 + 运行时 23，diff=0，含新锚表。

## 验证（Linux headless，非 Windows 真机，非独立 Actions）

- 新探针 `probe-v09-u04-fix16.cjs` **11/11 PASS**：
  锚表非空结构合法、两条目与真实产物登记一致、版本升序、
  合成包冒充 1.0.88/1.0.89 被真实锚拒绝、未登记版本
  无锚拒绝、锚条目改坏/重复整表作废、workflow/说明指向 fix16。
- 回归 fix15 **12/12**、fix14 **13/13**、fix13 **17/17**、
  fix12 **8/8**、fix11 **15/15**、fix10 **19/19**、
  fix9 **14/14**、fix8 **24/24**、fix7 **21/21**、
  fix5 **27/27**、fix4 **22/22**、fix3 **31/31**、
  fix2 **58/58**。
- 证据镜像模拟独立 runner 自包含复跑（wrapper 全探针集）
  全过，SUMMARY PASS=207 FAIL=0 SKIP=2，日志在 logs/runner-sim/。
- HASHES.csv 双实现（py+cjs）复算 mismatch=0；
  index.html 冻结哈希 `1cc9b2f3…` 未动。

## 未做/边界（如实）

- Actions 尚未真跑：须 GPT 装审计分支
  `.github/workflows/v09-u04-fix16.yml` 后 dispatch 输入
  fix16 SHA 触发，本报告不宣称独立 PASS；Windows
  runner 结果待该次运行原始日志，SKIP 不计 PASS。
- 无 Authenticode 签名证书，发布方身份仍未证；
  锚摘要只证缓存包与已发布产物逐字节一致。
- Windows 真机 EXE/DLL 占用、权限、杀毒、真实 Electron
  helper、安装/回滚仍待真机单独验证；最终安装产物未证。
- M03/S06、834/745 BLOCKED 未闭环，不宣称 V09 通过。

下一步：新 SHA 发 GPT 复审 U04 并请其装审计分支触发
Actions（输入该 SHA），通过后再 M03。
