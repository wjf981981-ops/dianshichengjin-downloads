# V09 U04 GPT 阻塞整改报告（第四十五轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。
经典 1.0.89 仍禁装。基准为 fix44 上传 SHA
`63461b02f74d044b99d5b5777aa12f01eab3247e`（独立分支
v09-u04-fix44-evidence，父 fix43
`186f9bd7c32fd88f1a6bcc0ea4480b4114c65bc5`，main 固定
fix36 `3569c2c67a57abfff994e192e5375572e8990b13`，
protected=true ruleset 30341435，2026-12-24 07:20 CST
API 回读）；GPT 对 fix44 静态不通过唯一项：U02 Windows
非 ASCII fake 编码不可靠。本轮只修该项并扫同类。
M03/S06 未动，正式源零改动。提交 unsigned（如实
记录）：证据提交无 GPG/SSH 签名，完整性靠固定 SHA +
HASHES 双实现 + 独立 Actions 复算，不冒充签名。

## 整改（GPT fix44 唯一静态阻塞）

U02 fake 编码：probe42 S04 / probe44 U02 的 fake 原把
阿拉伯数字串（v22.١٠.0 / 3.12.١٠ 15.0.0）以 UTF-8
写进 .cmd，cmd.exe /c 未设代码页，Node 以 utf8 宽松
解码、Python text 模式以 locale 解码，两端不一致，
Windows 上精确输出断言可能乱码，拒绝可能源于编码
噪声而非版本格式。现三处同修、同一路径验证：

1. fake 源码双平台纯 ASCII、字节级输出：Windows
   .cmd 只含 ASCII，以绝对路径调用 pinned python
   `sys.stdout.buffer.write(bytes((...)))` 写出确切
   UTF-8 字节元组（cmd 代码页无从乱码）；POSIX sh
   `printf` 八进制转义同一字节串。输出以字节捕获、
   与期望 UTF-8 字节逐字节比对，并严格 UTF-8 解码
   断言确切非 ASCII 串（probe45 V02，probe42 S04 /
   probe44 U02 同步同一构造）。
2. pinned 双模块字节捕获 + 严格 UTF-8 解码：
   pinned-exec.cjs runCandidate 不再 `encoding:'utf8'`
   （宽松 U+FFFD 替换），stdout 为 Buffer，
   decodeUtf8Strict 以 TextDecoder fatal 解码，无效
   即 null；pinned_exec.py _run_candidate 不再 text
   模式（locale 解码），_decode_utf8_strict 以
   bytes.decode('utf-8') 严格解码，无效即 None/False。
   两端规则一致、fail-closed。
3. 同一 verify 路径证明：ASCII 正对照 Node
   v22.10.0 + Python 3.12.10 15.0.0 双 fake 经同一
   verify 函数（JS+Python）双接受；非 ASCII 双拒绝
   源于版本格式；无效 UTF-8 字节（0xff 0xfe）精确
   输出证明后双拒绝；启动失败（候选缺失）单独证明
   与格式拒绝分离，不计拒绝（probe45 V03/V04）。
同类扫描（probe45 V01）：证据全部 .py 的 text 模式
调用均钉 `encoding='utf-8'`（sync-install-inputs.py
原未钉已补 strict）；无 raw `echo + output` fake 模板
残留；pinned 双模块无宽松/locale 解码路径。

新增 probe45 V01–V06 对应编码项 + 同类扫描 + HASHES
全覆盖 + workflow 断言。旧探针适配：workflow/审计
分支/证据名改指 fix45，source-diff 期望 fix45 vs
fix44，父提交断言改 fix44 63461b02，MAIN-GOVERNANCE
补 fix44 行。main 保护当前 protected=true、ruleset
30341435（logs/main-protection-current.log 07:20 回读）；
历史快照不混引。21:41 原始日志永久缺失如实保留
（LOG-DIFF-2141.md），不计 PASS。安装输入正式源
零改动，整树 385=app362+运行时23，diff=0，
index.html 冻结哈希未动。

## 验证（Linux headless，非 Windows 真机，非独立 Actions）

- probe45 V01–V06 6/6 PASS；probe44 U01–U05 5/5；
  probe43 T01–T06 6/6；probe42 S01–S05 5/5；
  wrapper（模拟 runner）两遍 PASS=440 FAIL=0 SKIP=4；
  HASHES 双实现 checked=144 mismatch=0（145 文件 =
  145 行含隐藏 .gitattributes）；independent-recalc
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

- 独立 Actions 尚未真跑 fix45；须 GPT 静态全过后
  从 fix45 固定 SHA 建审计分支
  `audit/v09-u04-fix45-rerun` 只加 workflow push
  首跑，ubuntu+windows 双 runner 原始日志/artifact
  （含 toolchain-evidence 与 36 分片复算）回来后
  再判。维护者本地日志不冒充独立结论。
- 36 分片/Authenticode/Windows 真机安装回滚仍
  未证：Setup unsigned、发布方身份未证。
- 21:41 原始日志永久缺失（见 LOG-DIFF-2141.md）。
- 提交 unsigned（见首段）。
- M03/S06、834 BLOCKED 未闭环，不宣称 V09 通过。

下一步：fix45 新 SHA 发 GPT 复审，静态全过请其建
审计分支 push 首跑 Actions；通过后再 M03。
