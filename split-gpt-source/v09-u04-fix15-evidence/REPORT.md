# V09 U04 GPT 阻塞整改报告（第十五轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。经典 1.0.89 仍禁装。
基准为 fix14 上传 SHA `402c1e9ea84408fe7f11736d6e8aae2959b9a07e`；
本轮做 GPT fix14 复审新发现的 workflow 输入处理风险整改。
M03/S06 未动，等 U04 复审。

## 问题（fix14 状态）

- workflow 在 `run:` shell 内直接插值 dispatch 输入
  （校验步、HEAD 断言步、summary 步均有表达式插值），
  输入在 shell 解析前展开，属脚本注入面；即使有 40 位
  hex 校验，校验本身也在被注入的 shell 里执行。
- Actions 仍未真跑：workflow 不在 `.github/workflows/`，
  审计分支未建，Ubuntu/Windows 均为 NOT RUN；维护者
  自测不算独立验证（安装触发须有 workflows 权限的
  复审方执行，见 INSTALL-ACTIONS.md）。

## 整改（workflow/探针层，正式源 app 无改动）

1. **输入只经 env 传递**：`inputs.sha` 仅出现在三处
   `env: FIXED_SHA` 与 checkout 的 `ref:`（非 shell）；
   全部 `run:` 块内零表达式插值，matrix.os 同样改 env。
2. **先校验再用**：校验步与 HEAD 断言步均以引号变量
   `"$FIXED_SHA"` 做 bash 严格正则 `^[0-9a-f]{40}$`，
   不用 echo 管道；summary 用 printf 引号变量。
3. **最小权限**：顶层 `permissions: contents: read`，
   checkout `persist-credentials: false`。
4. **fix14 回归探针适配**：workflow 文件名改指 fix15，
   其余断言不变（source-diff.txt 注明）；run-probes
   默认集加入 fix15 探针；INSTALL-ACTIONS 同步 fix15
   与 env 输入说明。
5. **安装输入同步**：slim-stage 与 NSIS payload 整树
   385 = app 362 + 运行时 23，diff=0（正式源未改，
   复核一致）。

## 验证（Linux headless，非 Windows 真机，非独立 Actions）

- 新探针 `probe-v09-u04-fix15.cjs` **12/12 PASS**：
  run 块零插值、inputs.sha 只在 env/ref、两步先校验、
  变量全引号、最小权限、双 runner/artifact 不回退；
  校验片段真跑负测——合法 SHA 放行，命令替换/反引号/
  分号/引号注入拒绝且标记文件未创建，大写/长度不对/
  空/换行拒绝。
- 回归 fix14 **13/13**、fix13 **17/17**、fix12 **8/8**、
  fix11 **15/15**、fix10 **19/19**、fix9 **14/14**、
  fix8 **24/24**、fix7 **21/21**、fix5 **27/27**、
  fix4 **22/22**、fix3 **31/31**、fix2 **58/58**。
- 证据镜像模拟独立 runner 自包含复跑（wrapper 全探针集）
  全过，SUMMARY PASS=196 FAIL=0 SKIP=2，日志在
  logs/runner-sim/。
- HASHES.csv 双实现（py+cjs）复算 mismatch=0；
  index.html 冻结哈希 `1cc9b2f3…` 未动。

## 未做/边界（如实）

- Actions 尚未真跑：workflow 须复审方装审计分支
  `.github/workflows/v09-u04-fix15.yml` 后 dispatch 输入
  fix15 SHA 触发，本报告不宣称独立 PASS；Windows
  runner 结果待该次运行原始日志，SKIP 不计 PASS。
- Windows 真机 EXE/DLL 占用、权限、杀毒、真实 Electron
  helper、安装/回滚仍待真机单独验证。
- fix9 遗留不变：信任锚表为空 Setup 兜底不可用、无
  Authenticode 发布方验证、最终安装产物未证。
- M03/S06、834/745 BLOCKED 未闭环，不宣称 V09 通过。

下一步：新 SHA 发 GPT 复审 U04 并请其装审计分支触发
Actions（输入该 SHA），通过后再 M03。


## GPT 独立集成补丁（基于 fix15）

- 基线：main fix15 `5727594fb48ce4327d20dde434c30d6dc053740f`。全部改动位于独立审计分支，未修改 main。
- `rollback-guard.js`：`prepareStableBackup` 与 `restoreStableFiles` 的文件 fsync 句柄改为 `r+`。
- `rollback-deferred.js`：`stageDeferredRollback` 复制 staging 文件后的 fsync 句柄改为 `r+`。Windows runner 曾实测原代码在此返回 `EPERM`。
- fix4 探针：W04 采用 Linux 真大小写双文件 / Windows NTFS readdir 别名注入；新增 F01/F02/F03，分别模拟只读句柄 fsync 拒绝并实跑备份、恢复、暂存三条路径。
- fix10 探针：Linux runner 用 shell wrapper 调用当前 Node，不复制正在运行的 ELF，避免 `ETXTBSY`。
- 待在本 fix15 集成 SHA 上通过 Ubuntu 24.04 与 Windows 2022 的 fix15 `run-probes.cjs` 全套独立复跑。Actions 通过仍不等同于 Windows 真机安装/回滚验收。
