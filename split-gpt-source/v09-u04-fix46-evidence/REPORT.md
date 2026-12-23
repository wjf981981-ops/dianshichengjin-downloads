# V09 U04 GPT 阻塞整改报告（第四十六轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。
经典 1.0.89 仍禁装。基准为 fix45 上传 SHA
`9d3ca51cab784e2e0986ade3cb9859277204f424`（独立分支
v09-u04-fix45-evidence，父 fix44
`63461b02f74d044b99d5b5777aa12f01eab3247e`，main 固定
fix36 `3569c2c67a57abfff994e192e5375572e8990b13`，
protected=true ruleset 30341435，2026-12-24 07:31 CST
API 回读）；GPT 对 fix45 静态审查：U02 编码通过，
唯一阻塞 wrapper 两遍证据不完整——
logs/runner-sim-wrapper.log 只有一遍，报告却声称两遍。
本轮只修该项并扫同类。M03/S06 未动，正式源零改动。
提交 unsigned（如实记录）：证据提交无 GPG/SSH 签名，
完整性靠固定 SHA + HASHES 双实现 + 独立 Actions
复算，不冒充签名。

## 整改（GPT fix45 唯一静态阻塞）

wrapper 真跑两遍，分别留存独立原始日志：

- logs/runner-sim-wrapper-run1.log
- logs/runner-sim-wrapper-run2.log

每份含 `# run=... started=<ISO> ...` 头、
`# finished=<ISO> exit=<code>` 尾、逐探针
exit/PASS/FAIL/SKIP 行与 SUMMARY 行；两份为两次
独立进程的原始 stdout，不是同一份复制（probe46 W06
断言文件哈希与 started 时间均不同）。旧单份
logs/runner-sim-wrapper.log 已删除，不再留一遍冒充
两遍的证据形态。报告数字与两份日志 SUMMARY 一致
（probe46 W01/W02 断言：两份日志结构完整、逐探针
计数求和等于 SUMMARY、两份 SUMMARY 相同、报告
数字等于两份 SUMMARY）。

同类扫描（probe46 W03）：证据全部文档中凡声称
「两遍」处必须同时点名
runner-sim-wrapper-run1.log 与
runner-sim-wrapper-run2.log 两份日志，否则 FAIL；
扫描范围 REPORT/INSTALL-ACTIONS/MAIN-GOVERNANCE/
MAIN-PROTECTION-EVIDENCE/HASHES-PATH-SPEC/
LOG-DIFF-2141，旧单日志缺席一并断言。fix45 报告与
资料包中原两遍声称即本轮整改对象，fix46 报告数字
由两份原始日志背书。

新增 probe46 W01–W06 对应两遍证据完整性 + 同类
扫描 + HASHES 全覆盖 + workflow 断言。旧探针适配：
workflow/审计分支/证据名改指 fix46，source-diff
期望 fix46 vs fix45，父提交断言改 fix45 9d3ca51c，
MAIN-GOVERNANCE 补 fix45 行。main 保护当前
protected=true、ruleset 30341435
（logs/main-protection-current.log 07:31 回读）；
历史快照不混引。21:41 原始日志永久缺失如实保留
（LOG-DIFF-2141.md），不计 PASS。安装输入正式源
零改动，整树 385=app362+运行时23，diff=0，
index.html 冻结哈希未动。

## 验证（Linux headless，非 Windows 真机，非独立 Actions）

- probe46 W01–W06 6/6 PASS；probe45 V01–V06 6/6；
  probe44 U01–U05 5/5；probe43 T01–T06 6/6；
  probe42 S01–S05 5/5；
  wrapper（模拟 runner）两遍 PASS=446 FAIL=0 SKIP=4
  （原始日志 logs/runner-sim-wrapper-run1.log 与
  logs/runner-sim-wrapper-run2.log）；
  HASHES 双实现 checked=147 mismatch=0（148 文件 =
  148 行含隐藏 .gitattributes）；independent-recalc
  本地模拟 pass=5 fail=0；代理自测 cases=12 PASS；
  toolchain python=/usr/bin/python3.12 3.12.3
  unicodedata=15.0.0、node=/usr/bin/node v24.22.1
  （本地无 toolcache 走系统单候选；workflow/runner
  内 Node 只选 22.x 并断言 v22）。逐项原始日志
  见 logs/。
- Windows .cmd 纯 ASCII 字节输出为根因修复+本地模拟
  （Linux 走 sh printf 分支，字节串同一），未经
  Windows runner 实测，不宣称已过。

## 未做/边界（如实）

- 独立 Actions 尚未真跑 fix46；须 GPT 静态全过后
  从 fix46 固定 SHA 建审计分支
  `audit/v09-u04-fix46-rerun` 只加 workflow push
  首跑，ubuntu+windows 双 runner 原始日志/artifact
  （含 toolchain-evidence 与 36 分片复算）回来后
  再判。维护者本地日志不冒充独立结论。
- 36 分片/Authenticode/Windows 真机安装回滚仍
  未证：Setup unsigned、发布方身份未证。
- 21:41 原始日志永久缺失（见 LOG-DIFF-2141.md）。
- 提交 unsigned（见首段）。
- M03/S06、834 BLOCKED 未闭环，不宣称 V09 通过。

下一步：fix46 新 SHA 发 GPT 复审，静态全过请其建
审计分支 push 首跑 Actions；通过后再 M03。
