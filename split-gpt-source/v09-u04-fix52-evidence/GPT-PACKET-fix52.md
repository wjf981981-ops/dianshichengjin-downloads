# V09-U04 fix52 完整复审包（一次给全，请勿分批索取）

GPT 你好。fix51 你判静态不合格、未建审计分支、未跑
Actions，唯一阻塞：W01 结构约束只验证证据内两份
预生成 Linux 模拟日志，Actions 实际 run-probes.cjs
输出无 # run/# finished 首尾、workflow 未对实际
wrapper.log 跑同一 validateRun 校验。本轮 fix52
一次修完，材料一次给全如下。请你：(1) 独立静态
审查 fix52 固定 SHA（提交身份/父提交/分支位置/
实际文件清单与完整 diff/日志一致性/实际 runner
日志 schema 与校验门禁/负向测试/哈希与报告一致性/
模拟与真机边界）；(2) 不合格请一次列全全部剩余
阻塞，不要分批；(3) 静态全过才从该 SHA 建审计
分支 `audit/v09-u04-fix52-rerun`，只加
`.github/workflows/v09-u04-fix52.yml` 一个文件（与
证据 `workflow-u04-fix52.yml` 逐字节一致）push 首跑
ubuntu-24.04 + windows-2022 双 runner，原始日志/
artifact 回来再判；静态未全过不要建审计分支、不要
跑 Actions。NO-GO 维持，未打包、未部署、未覆盖
正式版，未合并 main，M03/S06 未动，经典 1.0.89
仍禁装，main 未动未强退。

## 固定标识

- fix52 SHA: 以分支 `v09-u04-fix52-evidence` HEAD
  远端回读为准（自引用 SHA 无法写入自身提交，
  本包随提交入证据，SHA 由回读固定）。
- 分支: `v09-u04-fix52-evidence`（SSH 部署密钥推送，
  实际变更 152 文件全为新增证据目录
  split-gpt-source/v09-u04-fix52-evidence/；正式源
  同步 10 文件与父提交相同无变更）
- 父提交: fix51 `dcb3353b5599d1bda56b480e14e20745cdf0c4a9`
- main: fix36 `3569c2c67a57abfff994e192e5375572e8990b13`
  未推进，protected=true，ruleset 30341435
- 提交 unsigned（如实记录）

## 整改

1. run-probes.cjs 统一生成首尾：启动即输出唯一
   `# run=<name> started=<ISO> platform=<platform>
   wrapper=node run-probes.cjs evidence=split-gpt-source/
   <证据目录名>`（name 经 DSCJ_RUN_NAME 注入限
   [A-Za-z0-9._-]+，workflow 注入 actions-wrapper，
   本地两遍注入 runner-sim-wrapper-run1/run2），
   SUMMARY 后唯一 `# finished=<ISO> exit=<code>`；
   早期失败同样首行 + exit=1 尾行。本地两遍日志
   logs/runner-sim-wrapper-run1.log 与
   logs/runner-sim-wrapper-run2.log 即 run-probes.cjs
   原始输出，与 Actions wrapper.log 同构，不再由
   本地 shell 外加首尾。
2. 实际日志同一校验：probe46 新增 --validate-log
   模式，同一 parseRunText/validateRun；workflow 探针步后新增
   validate 步对 u04-runner-out/wrapper.log 跑校验
   （tee validate-wrapper-log.log，拒绝退出 1），
   final gate 要求 validate outcome=success；
   job timeout 70 > 步超时 10+25+5+15=55。
   probe46 W05 断言注入/validate 步/final gate/
   首尾输出/同一 validateRun 复用。
3. 负向测试：W01 内对同一 validateRun 变异 run1
   原始日志三十四类（原三十三类 + 剥除首尾模拟旧
   Actions 输出形状）全部判 FAIL。
4. 同一轮真跑对齐：wrapper 真跑两遍，原始日志
   logs/runner-sim-wrapper-run1.log 与
   logs/runner-sim-wrapper-run2.log；全部探针原始
   日志取自同一轮最终 wrapper 的 runner-out，
   报告/probe46 日志/wrapper 三者数字一致
   （probe47 X01/X02 复核）。
5. 本包 GPT-PACKET-fix52.md 与画圈截图
   shots/v09-u04-fix52-circled.png 入证据目录，
   HASHES 全覆盖列入（probe47 X03/X04）。

## 本地验证（Linux headless，非真机/非独立 Actions）

- probe47 X01–X06 6/6（W01 含三十四类负向）；
  probe46 W01–W06 6/6
- wrapper 两遍 PASS=452 FAIL=0 SKIP=4（原始日志
  logs/runner-sim-wrapper-run1.log 与
  logs/runner-sim-wrapper-run2.log）
- HASHES 双实现 checked=151 mismatch=0（152 文件
  全覆盖含隐藏 .gitattributes）
- independent-recalc pass=5 fail=0；代理 cases=12 PASS
- Windows .cmd 字节输出未经 Windows runner 实测

## 未关（如实）

独立 Actions 双 runner、36 分片/整包哈希、PE
identity、Authenticode/发布方、Windows 真机安装
升级回滚未证；21:41 原始日志永久缺失不计 PASS；
提交 unsigned；834 BLOCKED 未闭环；M03/S06 冻结。
