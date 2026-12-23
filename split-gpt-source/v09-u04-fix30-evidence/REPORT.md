# V09 U04 GPT 阻塞整改报告（第三十轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。
经典 1.0.89 仍禁装。基准为 fix29 上传 SHA
`3e59678f0ace2abd72ef624d7c8b9b8926bdebaf`；本轮只修
GPT fix29 复审两项阻塞 A+B。M03/S06 未动，正式源零改动。

## A：分片计数报错文字与断言

- fetch-recalc-setup-shards.py 校验为 18 片/版本，但报错
  文字仍写 `shard count must be 7`。改
  `shard count must be 18 per version (36 total)`。
- 新增总数显式断言：两版本 shards 合计与 parts 合计
  必须各为 36，否则同文字报错退出。
- 探针 F01/F02 功能核：真实 sources/manifest
  validate 通过（18+18=36），截到 17 片被拒且报错
  文字正确。36 分片 URL 仍钉 fix26 SHA，不变。

## B：Unicode 路径规则正式定版 + 共享向量

- 新增 `HASHES-PATH-SPEC.md`：HASHES.csv 路径验收
  正式规格。定版 ASCII-only：非 ASCII 路径双实现一律
  `non-ascii` 拒绝（重复检测前）；不做 NFC+完整
  Unicode casefold（Python casefold 与 Node
  toLowerCase 不等价，µ/μ 反例 fix24 已证；NFC 表随
  Unicode 版本不同）。重复检测只用显式 ASCII A-Z
  折叠，双实现逐字节同算法。checked 由实际
  HASHES.csv 非自行行数推导、不得写死。
- 新增 `unicode-path-vectors.json` 共享跨实现向量
  20 例：µ/μ、ß/ss、ẞ/ss、ς/σ、ΟΣ/ος、K/k、Å/Å、
  İ、切罗基、全角、ﬀ/ff、é NFC/NFD、非 ASCII
  单列/未列、ASCII 大小写/精确重复、自行大小写变体、
  DOS 保留名、合法 ASCII 好例×2。探针 F04 逐例跑
  双校验器，同判定同 checked/mismatch 计数且与
  期望一致。
- workflow/INSTALL/run-probes/assemble 同步 fix30，
  默认探针集加入 fix30；旧探针适配（注明）：
  workflow/审计分支/证据名改指 fix30，source-diff
  期望改 fix30 vs fix29。
- 安装输入：正式源零改动，整树 385=app362+运行时23，
  diff=0，index.html 冻结哈希未动。

## 验证（Linux headless，非 Windows 真机，非独立 Actions）

- 新探针 `probe-v09-u04-fix30.cjs` **7/7 PASS**
  （A 文字+功能、规格、20 向量双实现 parity、
  无折叠残留、fix30 分支、source-diff）。
- 回归 fix29–fix2 全过，见 logs/ 逐探针日志；
  wrapper 见 logs/runner-sim-wrapper.log；HASHES
  双实现见 logs/verify-hashes-dual.log。
- 在线 36 片复算未跑，不冒充通过；Windows 修复
  （fix29）仍未经 Windows runner 实测，不宣称已过。

## 未做/边界（如实）

- Actions 尚未真跑 fix30；须 GPT 从 fix30 SHA 建
  审计分支 `audit/v09-u04-fix30-rerun` 只加 workflow
  push 首跑（不用 workflow_dispatch 首跑），双
  runner 原始日志/artifact 回来后再判。Actions 过
  不等于 Windows 真机安装/回滚过。
- 无 Authenticode，发布方身份仍未证；Windows 真机
  安装/回滚、最终产物仍未证；M03/S06、834 BLOCKED
  未闭环，不宣称 V09 通过。

下一步：fix30 新 SHA 发 GPT 复审并请其建审计分支
push 首跑 Actions（含钉 SHA 36 片复算）；通过后再 M03。
