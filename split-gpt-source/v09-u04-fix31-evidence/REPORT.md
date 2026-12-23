# V09 U04 GPT 阻塞整改报告（第三十一轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。
经典 1.0.89 仍禁装。基准为 fix30 上传 SHA
`82b89af46d515e3a945c4c3e16af079dd9f1af5e`；本轮只修
GPT fix30 复审条件 A+B 的实证缺口。M03/S06 未动，
正式源零改动。

## A：分片计数不平衡/缺版本功能矩阵

- 新增 probe31 G01 功能矩阵，逐例真跑
  `validate_sources`：18+18 通过；shards 17+18、
  18+17、17+19（总数仍 36）全部拒绝；parts
  17+18、17+19（总数仍 36）全部拒绝；manifest
  缺一版本、sources 缺一版本全部拒绝。不再只靠
  总数断言或单例 17 片。

## B：共享向量显式期望 + 精确对数

- `unicode-path-vectors.json` 20 例每例加显式
  `expectChecked`/`expectMismatch`（DOS 保留名含
  win32 变体 `expectMismatchWin32`，保留名在
  win32 无法建文件、无 EXTRA）。
- probe31 G02 逐例跑双校验器，checked/mismatch
  必须与显式期望精确一致（真实执行得出，不写死
  总数）；非 ASCII 列名行须被双实现点名
  `non-ascii` 拒绝，证明是拒绝而非仅去重；
  é NFC/NFD 各自被拒。同一共享向量文件供双实现
  对照。
- workflow/INSTALL/run-probes/assemble 同步
  fix31，默认探针集加入 fix31；旧探针适配
  （注明）：workflow/审计分支/证据名改指 fix31，
  source-diff 期望改 fix31 vs fix30。
- 安装输入：正式源零改动，整树 385=app362+运行时23，
  diff=0，index.html 冻结哈希未动。

## 验证（Linux headless，非 Windows 真机，非独立 Actions）

- 新探针 `probe-v09-u04-fix31.cjs` **4/4 PASS**
  （A 矩阵 8 例、B 20 向量精确对数+点名拒绝、
  workflow fix31、source-diff）。
- 回归 fix30–fix2 见 logs/ 逐探针日志；wrapper
  见 logs/runner-sim-wrapper.log；HASHES 双实现
  见 logs/verify-hashes-dual.log。
- 在线 36 片复算未跑，不冒充通过；Windows 修复
  仍未经 Windows runner 实测，不宣称已过。

## 未做/边界（如实）

- Actions 尚未真跑 fix31；须 GPT 从 fix31 SHA 建
  审计分支 `audit/v09-u04-fix31-rerun` 只加 workflow
  push 首跑（不用 workflow_dispatch 首跑），双
  runner 原始日志/artifact 回来后再判。Actions 过
  不等于 Windows 真机安装/回滚过。
- 无 Authenticode，发布方身份仍未证；Windows 真机
  安装/回滚、最终产物仍未证；M03/S06、834 BLOCKED
  未闭环，不宣称 V09 通过。

下一步：fix31 新 SHA 发 GPT 复审并请其建审计分支
push 首跑 Actions（含钉 SHA 36 片复算）；通过后再 M03。
