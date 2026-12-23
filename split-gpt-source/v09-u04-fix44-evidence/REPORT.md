# V09 U04 GPT 阻塞整改报告（第四十四轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。
经典 1.0.89 仍禁装。基准为 fix43 上传 SHA
`186f9bd7c32fd88f1a6bcc0ea4480b4114c65bc5`（独立分支
v09-u04-fix43-evidence，父 fix42
`cc2d96001c91f382bddc1807630329ab3f10079e`，main 固定
fix36 `3569c2c67a57abfff994e192e5375572e8990b13`，
protected=true ruleset 30341435）；GPT 对 fix43 静态
不通过两项。本轮只修该两项并扫同类。M03/S06 未动，
正式源零改动。提交 unsigned（如实记录）：证据提交无
GPG/SSH 签名，完整性靠固定 SHA + HASHES 双实现 +
独立 Actions 复算，不冒充签名。

## 整改（GPT fix43 两项阻塞）

1. S04 verify 内部直接 spawn .cmd 假阳性：
   verifyNode/verifyPython（pinned-exec.cjs）与
   _verify（pinned_exec.py）原直接 spawn 候选路径，
   Windows 上 .cmd/.bat 无法被 CreateProcess 直接
   启动，拒绝可能只是启动失败。现两模块统一
   runCandidate/_run_candidate：win32 且扩展名
   .cmd/.bat 时经固定
   `C:\Windows\System32\cmd.exe /c` 执行（env 只加
   SystemRoot=C:\Windows），其余直跑不变。S04 与
   probe44 U02 证明：fake 先真执行输出确切非 ASCII
   版本串，ASCII 正对照补齐 Node（v22.10.0）与
   Python（3.12.10 15.0.0）双 fake 经同一 verify
   函数（JS+Python）接受，非 ASCII 被拒绝——拒绝
   源于版本内容，不是启动失败。同类扫描
   （probe44 U01）：全部 57 个 .py/.cjs 无其它直接
   spawn .cmd/.bat 路径，batch fake 只经 cmd.exe /c。
2. HASHES.csv 隐藏文件全覆盖：.gitattributes 及
   全部隐藏文件入 HASHES；组装断言 HASHES 行集合
   == 证据文件集合（143 文件 = 143 行，checked=
   142 除自身行），probe44 U03 在证据内断言
   .gitattributes 在列、隐藏文件无一遗漏、行数=
   文件数、自身行唯一。双实现重算 checked=142
   mismatch=0。
新增 probe44 U01–U05 对应两项 + 同类扫描 + workflow
断言 + ASCII 回归。旧探针适配：workflow/审计分支/
证据名改指 fix44，source-diff 期望 fix44 vs fix43，
父提交断言改 fix43 186f9bd7，MAIN-GOVERNANCE 补
fix43 行。main 保护当前 protected=true、ruleset
30341435（logs/main-protection-current.log）；历史
快照不混引。21:41 原始日志永久缺失如实保留
（LOG-DIFF-2141.md），不计 PASS。安装输入正式源
零改动，整树 385=app362+运行时23，diff=0，
index.html 冻结哈希未动。

## 验证（Linux headless，非 Windows 真机，非独立 Actions）

- probe44 U01–U05 5/5 PASS；probe43 T01–T06 6/6；
  probe42 S01–S05 5/5；wrapper（模拟 runner）两遍
  PASS=434 FAIL=0 SKIP=4；HASHES 双实现
  checked=142 mismatch=0；independent-recalc 本地
  模拟 pass=5 fail=0；代理自测 cases=12 PASS；
  toolchain python=/usr/bin/python3.12 3.12.3
  unicodedata=15.0.0、node=/usr/bin/node v24.22.1
  （本地无 toolcache 走系统单候选；workflow/runner
  内 Node 只选 22.x 并断言 v22）。逐项原始日志
  见 logs/。
- Windows .cmd 经 cmd.exe /c 为根因修复+本地模拟
  （Linux 走 sh 分支），未经 Windows runner 实测，
  不宣称已过。

## 未做/边界（如实）

- 独立 Actions 尚未真跑 fix44；须 GPT 静态全过后
  从 fix44 固定 SHA 建审计分支
  `audit/v09-u04-fix44-rerun` 只加 workflow push
  首跑，ubuntu+windows 双 runner 原始日志/artifact
  （含 toolchain-evidence 与 36 分片复算）回来后
  再判。维护者本地日志不冒充独立结论。
- 36 分片/Authenticode/Windows 真机安装回滚仍
  未证：Setup unsigned、发布方身份未证。
- 21:41 原始日志永久缺失（见 LOG-DIFF-2141.md）。
- 提交 unsigned（见首段）。
- M03/S06、834 BLOCKED 未闭环，不宣称 V09 通过。

下一步：fix44 新 SHA 发 GPT 复审，静态全过请其建
审计分支 push 首跑 Actions；通过后再 M03。
