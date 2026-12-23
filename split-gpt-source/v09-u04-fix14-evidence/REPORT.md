# V09 U04 GPT 阻塞整改报告（第十四轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。经典 1.0.89 仍禁装。
基准为 fix13 上传 SHA `b936de0cd709b48d55aae32cc0ff7148272823da`；
本轮做 GPT fix13 复审唯一优先：独立 Actions 真跑的全部前置件。
M03/S06 未动，等 U04 复审。

## 问题（fix13 状态）

- workflow 只在证据目录，未进 `.github/workflows/`，该 SHA
  push/dispatch/PR Actions 记录为 0，维护者自测不算独立验证。
- 旧 workflow 无固定 SHA 输入、无 HEAD 断言、无 PASS/FAIL/SKIP
  计数 summary，artifact 只有散日志。
- 探针集在 Windows runner 有假失败点：fix5 符号链接指向
  `/etc/hostname`，fix3/fix4 硬编码 `python3`（Windows runner
  为 `python`），fix3 目录符号链接未用 junction 且无权限时
  直接抛错而非如实 SKIP。

## 整改（探针/workflow 层，正式源 app 无改动）

1. **独立复跑 wrapper**（`run-probes.cjs`）：干净 runner 上组装
   探针 app（证据 source/app + 占位）、verify-hashes 双实现、
   逐探针运行计数 PASS/FAIL/SKIP；非零退出无 FAIL 行也计
   FAIL 不吞；SKIP 如实计数不计 PASS；写 summary.txt/json 与
   逐探针原始日志；任一 FAIL 退出 1。
2. **workflow**（`workflow-u04-fix14.yml`）：workflow_dispatch
   输入固定 SHA（40 位 hex 校验），checkout 该 SHA 并断言
   `git rev-parse HEAD` 一致；ubuntu-24.04 + windows-2022 双
   runner；setup-node 20 / setup-python 3.12 固定版本；
   job summary 写计数；artifact 含 summary 与全部原始日志，
   `if-no-files-found: error`。
3. **安装说明**（`INSTALL-ACTIONS.md`）：维护者集成无 workflows
   写权限，须复审方把 workflow 原样装到审计分支
   `.github/workflows/v09-u04-fix14.yml` 后 dispatch 输入
   fix14 SHA 触发；不修改 main。
4. **Windows 假失败修复**：fix5 S08 符号链接改指临时真文件，
   创建失败如实 SKIP；fix3 H11 用 junction、失败 SKIP；
   fix3/fix4 python 改 `DSCJ_PYTHON` 环境变量（workflow 设
   `python`，本地默认 `python3`）。
5. **安装输入同步**：slim-stage 与 NSIS payload 整树
   385 = app 362 + 运行时 23，diff=0（正式源未改，复核一致）。

## 验证（Linux headless，非 Windows 真机，非独立 Actions）

- 新探针 `probe-v09-u04-fix14.cjs` **13/13 PASS**：假探针真跑
  wrapper 计数/退出码（全过 0、FAIL/崩溃 1、崩溃计 FAIL、
  HASHES 篡改失败、SKIP 不计 PASS、summary/日志落盘）；
  workflow 固定 SHA 输入/HEAD 断言/双 runner/固定版本/
  artifact 静态核；安装说明核。
- 回归 fix13 **17/17**、fix12 **8/8**、fix11 **15/15**、
  fix10 **19/19**、fix9 **14/14**、fix8 **24/24**、
  fix7 **21/21**、fix5 **27/27**、fix4 **22/22**、
  fix3 **31/31**、fix2 **58/58**。
- 证据镜像模拟独立 runner 自包含复跑（wrapper 全探针集）全过，
  SUMMARY PASS=184 FAIL=0 SKIP=2，日志在 logs/runner-sim/。
- HASHES.csv 双实现（py+cjs）复算 mismatch=0；
  index.html 冻结哈希 `1cc9b2f3…` 未动。

## 未做/边界（如实）

- Actions 尚未真跑：workflow 须复审方装审计分支触发，本报告
  不宣称独立 PASS；Windows runner 结果待该次运行原始日志。
- Windows 真机 EXE/DLL 占用、权限、杀毒、真实 Electron
  helper、安装/回滚仍待真机单独验证。
- fix9 遗留不变：信任锚表为空 Setup 兜底不可用、无
  Authenticode 发布方验证、最终安装产物未证。
- M03/S06、834/745 BLOCKED 未闭环，不宣称 V09 通过。

下一步：新 SHA 发 GPT 复审 U04 并请其装审计分支触发
Actions（输入该 SHA），通过后再 M03。
