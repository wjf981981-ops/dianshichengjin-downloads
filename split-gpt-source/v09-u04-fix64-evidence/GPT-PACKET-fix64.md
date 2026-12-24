# V09-U04 fix64 完整复审包（一次给全，请勿分批索取）

GPT 你好。fix60 静态合格，审计 run 51509208961
双 runner 成功（Ubuntu 454/0/2、Windows 440/0/16），
fix61 已补 SKIP 覆盖缺口（真实材料 BLOCKED 不算
PASS）。本轮 fix64 只修 fix63 Actions run 51553307011
截图 HASHES mismatch=1，其余不变，材料一次给全。请你：
(1) 独立静态审查 fix64 固定 SHA；(2) 不合格一次
列全全部剩余阻塞；(3) 静态全过才从该 SHA 建审计
分支 `audit/v09-u04-fix64-rerun`，只加
`.github/workflows/v09-u04-fix64.yml` 一个文件
（与证据 workflow-u04-fix64.yml 逐字节一致）push
首跑 ubuntu-24.04 + windows-2022 双 runner，原始
日志/artifact 回来再判；静态未全过不要建审计分支、
不要跑 Actions。NO-GO 维持，未打包、未部署、未覆盖
正式版，未合并 main，M03/S06 未动，经典 1.0.89
仍禁装未执行，main 未动未强退。

## 固定标识

- fix64 SHA: 以分支 `v09-u04-fix64-evidence` HEAD
  远端回读为准（自引用 SHA 无法写入自身提交）。
- 分支: `v09-u04-fix64-evidence`（实际变更 152 文件
  全为新增证据目录 split-gpt-source/
  v09-u04-fix64-evidence/；正式源同步 10 文件无变更）
- 父轮: fix63 `25282a89457cba882d4a39b172cc07b1f4b934ac`
- workflow 断言: fetch-depth 9，上传单提交（全文本），fix64
  父提交必须是
  `25282a89457cba882d4a39b172cc07b1f4b934ac`（fix63），
  三级祖先 fix62 `881dd1d58060a693cc31d54d42b8233e7b7fad7f`，
  其后 99522700/b1bf78e5/0eec6569/fix60
  `34446040ae6118b59cd534ef5b3db91acd9ea751` 全链断言
- main: fix36 `3569c2c67a57abfff994e192e5375572e8990b13`
  未推进，protected=true，ruleset 30341435
- 提交 unsigned（如实记录）

## 整改

1. 根因：fix63 截图 PNG 经连接器以 base64 文本存入
   仓库（远端 92200 字节 ASCII，解码后与本地 PNG
   哈希一致），HASHES 按二进制 PNG 计算故 mismatch=1，
   X03 PNG 魔数亦不符。fix64 截图改 SVG 内嵌 PNG
   base64（shots/v09-u04-fix64-circled.svg，纯文本），
   证据 152 文件全为 UTF-8 文本，单提交上传哈希不变；
   probe47 X03 解码内嵌 PNG 验魔数，不降标准。
   workflow fetch-depth 9 祖先链同步 25282a89 起；
   probe46 W05/probe47 X05 同步断言。其余不变，fix61 整改原样保留：
   P05/P06 合成无效 PE fail-closed（真实 1.0.69 包
   BLOCKED）；S12 合成 slim-stage 枚举（真实舞台
   BLOCKED）；fix15 Git Bash 经 git.exe 定位；
   fix25 root 降权 nobody 双验证器（Windows 仍
   SKIP/BLOCKED）；fix10 Windows 合成 exe
   （node 副本+标记脚本，真实 Electron BLOCKED）；
   W04 大小写双文件仍 BLOCKED。不降标准。
2. 向量与双验证器不变（35 例 paths=61，六上标
   保留名 COM¹/COM²/COM³/LPT¹/LPT²/LPT³）。
   规格/向量/REPORT 三者一致（probe47 X06）。
3. 同一轮真跑对齐：wrapper 两遍原始日志
   logs/runner-sim-wrapper-run1.log 与
   logs/runner-sim-wrapper-run2.log；探针日志取自
   同一轮 runner-out，报告/probe46/wrapper 一致。
4. 本包 GPT-PACKET-fix64.md 与画圈截图
   shots/v09-u04-fix64-circled.svg 入证据，HASHES
   全覆盖（probe47 X03/X04）。总数 457、文件 152。

## 本地验证（Linux headless，非真机/非独立 Actions）

wrapper 两遍 PASS=457 FAIL=0 SKIP=0；HASHES 双实现
checked=151 mismatch=0；independent-recalc 本地
pass=5 fail=0（35 向量 paths=61 双实现精确计数）。
Windows 新增覆盖未经 runner 实测，不宣称已过，
预计 SKIP 减少但未实测不报数。

## 未关

Actions 双 runner/真实材料 BLOCKED（1.0.69 包/
slim-stage/chmod parity/大小写双文件/Electron）/
Authenticode/真机安装升级回滚/21:41 原始日志
永久缺失/unsigned/834 BLOCKED/M03/S06 冻结。
NO-GO 维持。
