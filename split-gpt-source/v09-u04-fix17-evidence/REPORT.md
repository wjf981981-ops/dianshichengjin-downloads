# V09 U04 GPT 阻塞整改报告（第十七轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。经典 1.0.89 仍禁装。
基准为 fix16 上传 SHA `d37d8c532abd748c13e09a103f0bde921e22440b`；
本轮做 GPT fix16 复审唯一优先：真实 Setup 摘要独立复算证据。
M03/S06 未动，等 U04 复审。

## 问题（fix16 状态）

- GPT 认定信任锚登记是有效进展，但真实 1.0.88/1.0.89
  Setup 摘要未独立复算；Actions 双 runner NOT RUN，
  Windows 真机 NOT RUN，Authenticode/最终产物 BLOCKED。
- 维护者集成无 workflows 写权限，Actions 安装触发须
  GPT 连接器在审计分支执行（见 INSTALL-ACTIONS.md），
  本轮不冒充独立 PASS。

## 整改（正式源无改动）

1. **三实现复算真实产物**：`recalc-setup-digests.py`
   (Python hashlib)、`recalc-setup-digests.cjs` (Node crypto)、
   coreutils `sha256sum` 对真实已发布豪华版 Setup 原始文件
   流式复算，三者摘要一致：
   - 1.0.88 149810493
     sha256 `1f6e1f30c814019cee61e204a6b13dddcf32a134cc155fd69392e5386bce64cc`
   - 1.0.89 149920972
     sha256 `d20ef9c48cdf40f3574b2d061b2a5702b20582cd03db511dac117e26a91db5d7`
   与应用内锚表 `setup-trust.json` 逐项一致。
2. **分片清单**：`setup-digest-manifest.json` 含每包
   sha256/sha512、22MB 分片逐片 size/sha256（每包 7 片）、
   PE 身份（fileVersion=版本、productName=点食成金、
   signed=false 如实）。分片已与下载 `setup-parts`
   逐片 sha256 核对一致，GPT 可从下载分片逐片复算
   或整包复算，无需信任维护者单实现。
3. **复算脚本随证据交付**：双实现脚本 + 生成脚本
   `gen-digest-manifest.py` 入证据，任一不一致退出非零
   不写清单；篡改一字节摘要必变（探针 D08）。
4. **workflow/说明同步 fix17**：双 runner、输入只经 env、
   artifact 不回退；INSTALL-ACTIONS 指向审计分支装
   `.github/workflows/v09-u04-fix17.yml` 后 dispatch
   输入 fix17 SHA 触发，不修改 main。
5. **安装输入同步**：slim-stage 与 NSIS payload 整树
   385 = app 362 + 运行时 23，diff=0。

## 验证（Linux headless，非 Windows 真机，非独立 Actions）

- 新探针 `probe-v09-u04-fix17.cjs` **11/11 PASS**：
  清单两条、与锚表逐项一致、分片合计/上限、摘要格式、
  PE 身份未签名如实、三实现声明、复算脚本双实现合成
  文件一致、篡改可检、缺文件退出 2、workflow/说明指向 fix17。
- 回归 fix16 **11/11**、fix15 **12/12**、fix14 **13/13**、
  fix13 **17/17**、fix12 **8/8**、fix11 **15/15**、
  fix10 **19/19**、fix9 **14/14**、fix8 **24/24**、
  fix7 **21/21**、fix5 **27/27**、fix4 **22/22**、
  fix3 **31/31**、fix2 **58/58**。
- 真包复算日志 `logs/recalc-setup-digests.log`：
  三实现一致、分片逐片一致。
- 证据镜像模拟独立 runner 自包含复跑（wrapper 全探针集）
  全过，日志在 logs/runner-sim/。
- HASHES.csv 双实现（py+cjs）复算 mismatch=0；
  index.html 冻结哈希 `1cc9b2f3…` 未动。

## 未做/边界（如实）

- Actions 尚未真跑：须 GPT 装审计分支
  `.github/workflows/v09-u04-fix17.yml` 后 dispatch 输入
  fix17 SHA 触发，本报告不宣称独立 PASS；Windows
  runner 结果待该次运行原始日志，SKIP 不计 PASS。
- 无 Authenticode 签名证书，发布方身份仍未证；
  锚摘要只证缓存包与已发布产物逐字节一致。
- Windows 真机 EXE/DLL 占用、权限、杀毒、真实 Electron
  helper、安装/回滚仍待真机单独验证；最终安装产物未证。
- M03/S06、834/745 BLOCKED 未闭环，不宣称 V09 通过。

下一步：新 SHA 发 GPT 复审 U04 并请其装审计分支触发
Actions（输入该 SHA），通过后再 M03。
