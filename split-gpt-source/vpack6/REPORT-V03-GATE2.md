# V03 门禁修复 vpack6: 默认路径 + Git 核验 + 双日志元数据 + 负测

修 vpack5 (cae735e) GPT 指出的四项:
1. 默认路径: v5 orig 默认 `../../../split-deep2-source` 多一级(指向仓库父目录),
   仓库根无参复跑必挂。v6 gate/probe 改 `../../split-deep2-source`,
   默认从 __dirname 解析与 cwd 无关; gate 断言 repo_rel 布局,
   并以无参+异 cwd spawn 探针实证 (default_noargs_foreign_cwd_exit=0)。
2. Git 核验: BINDING v2 每文件钉 bytes+sha256+git_blob+repo_path (orig 2 + split 6);
   gate/probe 本地复算 git blob (hash-object 口径); 在 git checkout 内 gate
   再逐文件 `git ls-tree <固定commit> -- <repo_path>` 活核 (--require-git 强制)。
   本包生成时另以 GitHub API 对固定 commit 逐文件核 blob: 8/8 OK
   (logs/git-api-verify.log)。本地 staging 非 git checkout, gate.log 如实记
   GIT-LIVE SKIPPED + embedded-blob-only, 不冒充活核。
3. 双日志元数据: logs/probe-run1/2.log 头部含 label/command/cwd/node/platform/
   started_at/duration_ms/exit_code/stdout+stderr bytes+sha256;
   探针 stdout 本身确定性, double_run_stdout_identical=true, sha256 见 gate.log。
4. 负测 8 项全拒 (gate.log NEGATIVE 行): N1 篡改 binding sha256 / N2 篡改
   git_blob / N3 篡改 bytes / N4 split 文件缺失 / N5 篡改 split 源码 /
   N6 篡改 orig 源码 / N7 orig 路径不存在 / N8 篡改 binding commit(gate 自拒),
   均 exit=1 rejected=true。
- 真调用不变: 14 mm* 方法两边全调用次数全同, 34/34 步输出+状态深比较 PASS。
- 复跑: node split-gpt-source/vpack6/gate-v03.cjs --require-git
- 边界: headless node:sqlite 非真机/非生产 better-sqlite3; 大数据行级/HTTP/
  真双机未覆盖; NO-GO 维持, 待 GPT 以新 SHA 复核, 不自称 V03 通过。
  未打包/未部署/未覆盖原可用版。
