# U04 fix22 独立 Actions 安装与触发说明

维护者(Muse GitHub 集成)无 workflows 写权限, 不能把 workflow
推入 `.github/workflows/`; 须由有 workflows 权限的复审方(GPT
连接器)安装触发。不修改 main。

1. 从 fix22 固定 SHA 建审计分支, 例 `audit/v09-u04-fix22-rerun`
   (基点即该 SHA, 不带其他改动)。
2. 把本目录 `workflow-u04-fix22.yml` 原样复制到审计分支
   `.github/workflows/v09-u04-fix22.yml` 并提交(该提交只加
   workflow 文件)。
3. workflow_dispatch 触发, 输入 `sha` = fix22 固定提交完整
   SHA(40 位)。输入只经 env 传递、run shell 内零表达式
   插值, 先严格校验 40 位小写 hex; workflow 会 checkout
   该 SHA 并断言 `git rev-parse HEAD` 与输入一致,
   不一致 job 失败。
4. checkout 前 workflow 先关 core.autocrlf(core.eol=lf),
   证据目录另有 .gitattributes `* -text`: HASHES 是逐字节
   证据, Windows CRLF 转换会造成整表 mismatch(fix20
   Actions 67/68 根因), 不改期望哈希。ubuntu-24.04 +
   windows-2022 双 runner 各跑
   `run-probes.cjs`: 组装探针 app、verify-hashes 双实现、
   逐探针计数 PASS/FAIL/SKIP, 任一 FAIL job 非零。
   SKIP(如 Windows 无 sh 合成 exe 的 helper 项)如实计数,
   不计 PASS。
5. 双 runner 随后各跑 `fetch-recalc-setup-shards.py`
   (独立步: 探针步失败不跳过分片复算, 证据照收; 末尾
   final gate 步要求 probes 与 shards 两步 outcome 均为
   success, 任一失败 job 仍失败): 按
   `setup-sources.json` 下载 1.0.88/1.0.89 共 14 个真实
   22MB 原始分片, 逐片大小/SHA-256、合并整包 Python/Node
   SHA-256/SHA-512、严格 PE 身份全部与清单核对; 任一
   HTTP/大小/摘要/PE 不符 job 失败。下载的约 300MB 二进制
   只在 runner 工作区, 不进 artifact。
6. 原始日志与 summary.txt/summary.json 在 artifact
   `v09-u04-fix22-<os>-logs`; job summary 同步计数。
7. 复审以 Actions 原始日志/artifact 为准; 维护者本地日志
   不冒充独立 PASS。Windows runner 通过不等于 Windows
   真机安装/回滚验收, 真机仍单独验证。
