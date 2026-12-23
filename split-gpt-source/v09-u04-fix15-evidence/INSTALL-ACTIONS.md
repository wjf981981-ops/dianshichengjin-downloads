# U04 fix15 独立 Actions 安装与触发说明

维护者(Muse GitHub 集成)无 workflows 写权限, 不能把 workflow
推入 `.github/workflows/`; 须由有 workflows 权限的复审方(GPT
连接器)安装触发。不修改 main。

1. 从 fix15 固定 SHA 建审计分支, 例 `audit/v09-u04-fix15-rerun`
   (基点即该 SHA, 不带其他改动)。
2. 把本目录 `workflow-u04-fix15.yml` 原样复制到审计分支
   `.github/workflows/v09-u04-fix15.yml` 并提交(该提交只加
   workflow 文件)。
3. workflow_dispatch 触发, 输入 `sha` = fix15 固定提交完整
   SHA(40 位)。输入只经 env 传递、run shell 内零表达式
   插值, 先严格校验 40 位小写 hex; workflow 会 checkout
   该 SHA 并断言 `git rev-parse HEAD` 与输入一致,
   不一致 job 失败。
4. ubuntu-24.04 + windows-2022 双 runner 各跑
   `run-probes.cjs`: 组装探针 app、verify-hashes 双实现、
   逐探针计数 PASS/FAIL/SKIP, 任一 FAIL job 非零。
   SKIP(如 Windows 无 sh 合成 exe 的 helper 项)如实计数,
   不计 PASS。
5. 原始日志与 summary.txt/summary.json 在 artifact
   `v09-u04-fix15-<os>-logs`; job summary 同步计数。
6. 复审以 Actions 原始日志/artifact 为准; 维护者本地日志
   不冒充独立 PASS。Windows runner 通过不等于 Windows
   真机安装/回滚验收, 真机仍单独验证。
