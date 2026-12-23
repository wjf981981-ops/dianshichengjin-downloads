# V09 U04 GPT 阻塞整改报告（第三十八轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。
经典 1.0.89 仍禁装。基准为 fix37 上传 SHA
`8f28ac6150b58e1f17c8d0e1b0d7f6480cea2613`（独立分支
v09-u04-fix37-evidence，父 fix36，main 固定 fix36
`3569c2c67a57abfff994e192e5375572e8990b13`）；
本轮只修 GPT fix37 五项阻塞。M03/S06 未动，正式源零改动。

## 整改（五项一次修全）

1. PATH 钉死可执行：新增 `pinned_exec.py`，删除全部
   `shutil.which`（差分/fetch/gen-digest 三处 node +
   sha256sum）。可执行只从固定系统/hosted-toolcache
   目录解析，绝对路径、拒 cwd/证据/home/tmp 下文件，
   不读 PATH/环境，找不到 fail-closed。JS 侧
   run-probes/independent-recalc 同口径 `pinnedPython()`
   绝对路径 + `fixedPath()` 固定子进程 PATH，继承
   PATH 丢弃。probe38 N01：假 node/python/sha256sum
   置 PATH 首位+cwd 真跑，标记文件未生成、真工具照常。
2. 代理凭据注入负测：fetch 下载改显式
   `ProxyHandler({})`（默认 opener 会读环境代理，
   带凭据代理可截获分片请求并泄凭据）；URL 拒
   userinfo/fragment/非 https；子进程环境无代理变量；
   workflow 三步清空六个 proxy 环境变量。新增
   `--self-test-proxy-credentials` 6 例，probe38 N02
   以带凭据代理环境真跑，输出不含凭据。
3. 21:41 失败日志差异：新增 `LOG-DIFF-2141.md`。
   21:41 probe37 16/2、probe36 11/1（组装中途），
   21:45 对齐后 18/0、12/0、wrapper 391/0/4；
   21:41 原始逐行日志已被覆盖丢失，如实承认、
   不重新生成冒充，按证据缺失计不计 PASS；
   fix38 起失败日志按轮保留不覆盖。
4. main 保护证据：新增 `MAIN-PROTECTION-EVIDENCE.md`。
   远端已核 main HEAD=fix36 未被推进、fix37 分支
   父提交=fix36、fix38 只上独立分支父提交=fix37。
   平台级分支保护（ruleset/禁强推）连接器无读取
   工具、无法核验，不宣称已开启，按 BLOCKED 计，
   需管理员开启后补设置证据。
5. 独立 Actions 准备：workflow-u04-fix38.yml
   （审计分支 audit/v09-u04-fix38-rerun 只加 workflow
   push 首跑、父提交断言=fix37、blob 逐字节绑定、
   recalc→probes→shards 三步 final gate、双 runner
   ubuntu-24.04+windows-2022、artifact 原始日志）；
   INSTALL-ACTIONS.md 同步。维护者日志不冒充独立结论。
- 新增 probe38 N01–N05；旧探针适配注明：workflow/
  审计分支/证据名改指 fix38，source-diff 期望改
  fix38 vs fix37，which 断言改 pinned 断言（probe20/
  probe37 M04），probe37 M01 父提交改 fix37。
- 安装输入：正式源零改动，整树 385=app362+运行时23，
  diff=0，index.html 冻结哈希未动。

## 验证（Linux headless，非 Windows 真机，非独立 Actions）

- 新探针 `probe-v09-u04-fix38.cjs` 见 logs/；
  回归 fix37–fix2 见 logs/ 逐探针日志；wrapper 见
  logs/runner-sim-wrapper.log；HASHES 双实现见
  logs/verify-hashes-dual.log；独立复算本地模拟见
  logs/independent-recalc.log；代理自测见
  logs/proxy-credentials-selftest.log；钉死解析见
  logs/pinned-exec.log。
- Windows 修复为根因+本地模拟，未经 Windows runner
  实测，不宣称已过。

## 未做/边界（如实）

- Actions 尚未真跑 fix38；须 GPT 从 fix38 SHA 建
  审计分支 `audit/v09-u04-fix38-rerun` 只加 workflow
  push 首跑，双 runner 原始日志/artifact 回来后再判。
- main 平台级保护未证（见 MAIN-PROTECTION-EVIDENCE.md）；
  21:41 原始日志丢失（见 LOG-DIFF-2141.md）。
- 无 Authenticode，发布方身份仍未证；Windows 真机
  安装/回滚、最终产物仍未证；M03/S06、834 BLOCKED
  未闭环，不宣称 V09 通过。

下一步：fix38 新 SHA 发 GPT 复审并请其建审计分支
push 首跑 Actions（含钉 SHA 36 片复算）；通过后再 M03。
