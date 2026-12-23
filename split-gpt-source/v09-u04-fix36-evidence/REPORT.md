# V09 U04 GPT 阻塞整改报告（第三十六轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。
经典 1.0.89 仍禁装。基准为 fix35 上传 SHA
`342b142c29949ae906666ae90702efd451370204`；本轮只修 GPT
fix35 阻塞。M03/S06 未动，正式源零改动。

## 整改（全部阻塞一次修全）

- Node 输出顺序/唯一/总数/类别严格：差分驱动新增严格
  解析器，只接受恰好 12 行 LF（header + 9 类 + semantics
  + dupkeys），类别顺序与集合钉死、重复/缺失/多余/重排
  全拒绝；每类 count 必须为精确整数期望值，总数断言
  2244448；键集与键序钉死，重复 JSON 键拒绝；count 的
  float/string/bool/负数/NaN/Infinity/前导零拒绝；
  sha256 必须 64 位小写 hex；字符串 lone surrogate/
  非法 scalar/控制字符拒绝；整份输出非法 UTF-8（含
  代理字节序列）/BOM/CRLF/NUL/无末尾换行/空行拒绝；
  stderr 非空拒绝。
- 子进程 timeout fail-closed：差分 Node helper 硬超时
  （默认 600s，DSCJ_NODE_TIMEOUT_SECONDS 1..3600 校验），
  超时/spawn 失败打印 FAIL 非零退出，永不跳过；probe36
  与 run-probes wrapper 全部 spawnSync 带 timeout +
  maxBuffer，r.error 显式记 FAIL subprocess-ETIMEDOUT；
  workflow job timeout-minutes 40，recalc/probes/shards
  步分别 10/25/15。
- 故障注入：`--self-test-node-parser` 内置 32 类 Node
  输出变异（重排/重复类别/缺行/多行/多类别/semantics
  重排/header 缺失/count 五种坏 number+NaN/Infinity/
  前导零/重复键/键序/多键/缺键/sha 大写/短/非 hex/
  代理转义/非法 scalar/非法 UTF-8/代理字节/BOM/CRLF/
  无末尾换行/空行/semantics 错值/float）全部必须拒绝，
  合法样本必须接受；`--self-test-node-timeout` 真跑
  sleep 子进程证明超时 FAIL。
- 非法 scalar/代理/UTF-8/重复键/键序/number 负例（向量）：
  unicode-path-vectors.json 双实现严格 loader（Python
  差分驱动 + Node unicode-full-test.cjs 自写严格 JSON
  解析器，不靠 JSON.parse）：fatal UTF-8、重复键、顶层与
  每例键序钉死、lone surrogate 转义、expectChecked 等
  必须非负整数（float/string/bool/负数拒绝）、26 例
  45 路径总数钉死、name 唯一。向量文件 6 例键序已规范化
  为统一顺序（内容不变）。probe36 L03 对双 loader 各注入
  6 类变异全拒绝。
- 独立 runner HASHES/向量复算：新增 independent-recalc.cjs，
  workflow 独立步在双 runner 上先跑：HASHES.csv 严格解析
  （UTF-8/唯一/排序/self 行末尾/行格式）+ 双实现精确
  checked 计数；向量双严格 loader；全部 26 向量逐例经
  双实现功能复算精确计数。final gate 要求 recalc +
  probes + shards 三步全 success。维护者日志不冒充独立。
- 新增 probe36 L01-L05（K01-K07 保留）；旧探针适配注明：
  workflow/审计分支/证据名改指 fix36，source-diff 期望
  改 fix36 vs fix35。
- 安装输入：正式源零改动，整树 385=app362+运行时23，
  diff=0，index.html 冻结哈希未动。

## 验证（Linux headless，非 Windows 真机，非独立 Actions）

- 新探针 `probe-v09-u04-fix36.cjs` 见 logs/；
  回归 fix34–fix2 见 logs/ 逐探针日志；wrapper 见
  logs/runner-sim-wrapper.log；HASHES 双实现见
  logs/verify-hashes-dual.log；独立复算本地模拟见
  logs/independent-recalc.log；差分原始输出见
  logs/unicode-full-differential.log。
- Windows 修复为根因+本地模拟，未经 Windows runner
  实测，不宣称已过。

## 未做/边界（如实）

- Actions 尚未真跑 fix36；须 GPT 从 fix36 SHA 建
  审计分支 `audit/v09-u04-fix36-rerun` 只加 workflow
  push 首跑，双 runner 原始日志/artifact 回来后再判。
- 无 Authenticode，发布方身份仍未证；Windows 真机
  安装/回滚、最终产物仍未证；M03/S06、834 BLOCKED
  未闭环，不宣称 V09 通过。

下一步：fix36 新 SHA 发 GPT 复审并请其建审计分支
push 首跑 Actions（含钉 SHA 36 片复算）；通过后再 M03。
