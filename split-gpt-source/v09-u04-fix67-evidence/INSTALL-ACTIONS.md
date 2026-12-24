# U04 fix67 独立 Actions 安装与触发说明

维护者(Muse GitHub 集成)无 workflows 写权限, 不能把 workflow
推入 `.github/workflows/`; 须由有 workflows 权限的复审方(GPT
连接器)安装触发。不修改 main。main 治理见 MAIN-GOVERNANCE.md:
main 固定 fix36 不强退, fix67 证据在独立分支
v09-u04-fix67-evidence, 父轮 fix66 c9632069fdd7d00f36a43cbf8aac7c7095dca050;
workflow fetch-depth 12, 上传单提交全文本, fix67 父提交必须是 `c9632069fdd7d00f36a43cbf8aac7c7095dca050`, 祖先 fix65 f209c4387f117ace76b74ff8fd5c441cb336f5ff、fix64 2412b423af7f7b8ca840a1b55c6c9cb99ce57c1f、fix63 25282a89、fix62 881dd1d5, 其后 99522700/b1bf78e5/0eec6569/fix60 `34446040ae6118b59cd534ef5b3db91acd9ea751`。

1. 从 fix67 固定 SHA 建审计分支, 例 `audit/v09-u04-fix67-rerun`
   (基点即该 SHA, 不带其他改动)。
2. 把本目录 `workflow-u04-fix67.yml` 原样复制到审计分支
   `.github/workflows/v09-u04-fix67.yml` 并提交(该提交只加
   workflow 文件)。
3. 首跑靠 push 触发, 不要等 workflow_dispatch: dispatch
   只在 workflow 位于默认分支时可触发, 审计分支装 workflow
   后无法 dispatch 首跑(fix29 首次触发路径整改)。第 2 步
   提交 push 到 `audit/v09-u04-fix67-rerun` 即触发(push
   branches+paths 已钉死该分支与 workflow 路径)。workflow
   派生固定 SHA = 安装提交父提交, 断言安装提交为单父
   提交、diff(--no-renames)仅
   `.github/workflows/v09-u04-fix67.yml`, 且安装副本 blob
   与证据 workflow blob 逐字节一致(fix29: 装的必须就是
   证据那份, 改过即失败), 再 checkout 父提交并断言
   HEAD 一致; 带其他改动的安装提交 job 失败。
   workflow_dispatch 保留作默认分支重跑, 输入 `sha` 只经
   env 传递、run shell 内零表达式插值, 严格校验 40 位
   小写 hex 后 checkout 并断言 HEAD。
4. checkout 前 workflow 先关 core.autocrlf(core.eol=lf),
   证据目录另有 .gitattributes `* -text`: HASHES 是逐字节
   证据, Windows CRLF 转换会造成整表 mismatch(fix20
   Actions 67/68 根因), 不改期望哈希。ubuntu-24.04 +
   windows-2022 双 runner 先各跑独立复算步
   `independent-recalc.cjs` (HASHES 严格解析+双实现精确
   checked、向量双严格 loader、全部 35 向量双实现功能
   复算; 子进程硬超时, 超时即 FAIL), 再跑
   `run-probes.cjs`: 组装探针 app、verify-hashes 双实现
   并断言双 checked == HASHES.csv 非自行行数(fix29)、
   逐探针计数 PASS/FAIL/SKIP, 任一 FAIL job 非零。
   SKIP(如 Windows 无 sh 合成 exe 的 helper 项)如实计数,
   不计 PASS。run-probes.cjs 自身输出唯一 # run 首行与
   # finished 尾行(DSCJ_RUN_NAME=actions-wrapper);
   探针步后 validate 步跑 probe46 --validate-log,
   以 probe46 同一 validateRun 校验实际
   u04-runner-out/wrapper.log 完整 schema, 拒绝 job 失败。
5. 双 runner 随后各跑 `fetch-recalc-setup-shards.py`
   (独立步: 探针步失败不跳过分片复算, 证据照收; 末尾
   final gate 步要求 recalc、probes、validate 与 shards 四步 outcome 均为
   success, 任一失败 job 仍失败; job/步均有 timeout-minutes 硬上限): 按
   `setup-sources.json` 下载 1.0.88/1.0.89 共 36 个真实
   8MB 原始分片, 逐片大小/SHA-256、合并整包 Python/Node
   SHA-256/SHA-512、严格 PE 身份全部与清单核对; 任一
   HTTP/大小/摘要/PE 不符 job 失败。下载的约 300MB 二进制
   只在 runner 工作区, 不进 artifact。
6. 原始日志与 summary.txt/summary.json 在 artifact
   `v09-u04-fix67-<os>-logs`; job summary 同步计数。
7. 复审以 Actions 原始日志/artifact 为准; 维护者本地日志
   不冒充独立 PASS。Windows runner 通过不等于 Windows
   真机安装/回滚验收, 真机仍单独验证。

8. fix60 双 runner 成功（Ubuntu 454/0/2、Windows
   440/0/16）；fix61 补 SKIP 覆盖：合成 PE/slim-stage
   确定性断言（真实材料 BLOCKED）、Git Bash 定位、
   root 降权双验证器、Windows 合成 exe；W04 仍
   BLOCKED。规格/向量/REPORT 一致（35 例/61 paths）。
   fix67 只修 GPT 静态一项(MAIN-PROTECTION 父 SHA 矛盾统一为父轮 fix66 c9632069, 全文件统一, X06 负断言负测; 截图仍 SVG 纯文本,
   fetch-depth 12、c9632069 起全链),
   其余不变。
