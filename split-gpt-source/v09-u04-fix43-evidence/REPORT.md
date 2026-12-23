# V09 U04 GPT 阻塞整改报告（第四十三轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。
经典 1.0.89 仍禁装。基准为 fix42 上传 SHA
`cc2d96001c91f382bddc1807630329ab3f10079e`（独立分支
v09-u04-fix42-evidence，父 fix41
`3108c54396c8f9863d38cb6b85790f793464b6c0`，main 固定
fix36 `3569c2c67a57abfff994e192e5375572e8990b13`，
protected=true ruleset 30341435）；GPT 对 fix42 静态
不通过四项。本轮只修该四项。M03/S06 未动，正式源
零改动。提交 unsigned（如实记录）：证据提交无
GPG/SSH 签名，完整性靠固定 SHA + HASHES 双实现 +
独立 Actions 复算，不冒充签名。

## 整改（GPT fix42 四项阻塞）

1. S04 fake executable 双平台真执行：原 `#!/bin/sh`
   fake 在 Windows 无法执行，verify 拒绝可能只是
   spawn 失败假阳性。现 Windows 写 `.cmd`、POSIX 写
   sh 脚本；探针先真执行 fake（Windows 经
   cmd.exe /c、POSIX 直跑）断言退出 0 且输出确切
   为非 ASCII 版本串（v22.١٠.0 / 3.12.١٠ 15.0.0），
   并断言该确切字符串被 JS 与 Python 双 verify
   正则拒绝，之后才要求 verifyNode/verifyPython/
   _verify 拒绝——执行失败不得算拒绝。ASCII fake
   （v22.10.0）正对照证明 harness 本身可执行。
2. S01 递归扫描全部 .py/.cjs（含 probes/ 子目录），
   只排除自身探针中 scan-pattern 标记的测试字符串
   行，不排除整个探针；扫描中发现的 probe15 残留
   `\w` 已改显式 [A-Za-z0-9_]。Windows 路径
   `\windows` 的 \w 后跟小写字母不误报。
3. S02 新增 Python `_pick_candidate` 与 JS
   `pickCandidate` 同输入同候选来源同最终结果断言，
   5 情形：仅 Unicode 目录、混合目录、无匹配大
   版本、空目录、Python 混合目录；候选路径与
   source（toolcache/system）逐一相等。
4. MAIN-GOVERNANCE.md 父 SHA 误写纠正：fix42 父
   提交由误写的 fix40 d5ffa628 改为 fix41
   3108c54396c8f9863d38cb6b85790f793464b6c0；
   fix43 父断言 fix42 cc2d9600（workflow 同步）。
新增 probe43 T01–T06 对应四项 + workflow 断言 +
ASCII 回归。旧探针适配：workflow/审计分支/证据名
改指 fix43，source-diff 期望 fix43 vs fix42，父
提交断言改 fix42 cc2d9600，probe39 扫描排除 fix43。
main 保护当前 protected=true、ruleset 30341435
（logs/main-protection-current.log）；历史快照不
混引。21:41 原始日志永久缺失如实保留
（LOG-DIFF-2141.md），不计 PASS。安装输入正式源
零改动，整树 385=app362+运行时23，diff=0，
index.html 冻结哈希未动。

## 验证（Linux headless，非 Windows 真机，非独立 Actions）

- probe43 T01–T06 6/6 PASS；probe42 S01–S05 5/5；
  wrapper（模拟 runner）两遍 PASS=429 FAIL=0
  SKIP=4；HASHES 双实现 checked=140 mismatch=0；
  independent-recalc 本地模拟 pass=5 fail=0；代理
  自测 cases=12 PASS；toolchain
  python=/usr/bin/python3.12 3.12.3
  unicodedata=15.0.0、node=/usr/bin/node v24.22.1
  （本地无 toolcache 走系统单候选；workflow/runner
  内 Node 只选 22.x 并断言 v22）。逐项原始日志
  见 logs/。
- Windows .cmd fake 为根因修复+本地模拟（Linux
  走 sh 分支），未经 Windows runner 实测，
  不宣称已过。

## 未做/边界（如实）

- 独立 Actions 尚未真跑 fix43；须 GPT 静态全过后
  从 fix43 固定 SHA 建审计分支
  `audit/v09-u04-fix43-rerun` 只加 workflow push
  首跑，ubuntu+windows 双 runner 原始日志/artifact
  （含 toolchain-evidence 与 36 分片复算）回来后
  再判。维护者本地日志不冒充独立结论。
- 36 分片/Authenticode/Windows 真机安装回滚仍
  未证：Setup unsigned、发布方身份未证。
- 21:41 原始日志永久缺失（见 LOG-DIFF-2141.md）。
- 提交 unsigned（见首段）。
- M03/S06、834 BLOCKED 未闭环，不宣称 V09 通过。

下一步：fix43 新 SHA 发 GPT 复审，静态全过请其建
审计分支 push 首跑 Actions；通过后再 M03。
