# V09 U04 GPT 阻塞整改报告（第二十二轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。经典 1.0.89 仍禁装。
基准为 fix21 上传 SHA `ba342251992a978bdfceeb9dc697af8e7620c3cc`；
本轮折入 GPT fix20 Actions Run 51255835742 FAILURE 的跨平台
失败（GPT 13:34/13:43 唯一优先），正式源无改动。M03/S06 未动。

## 问题（fix20 Actions 实测失败）

- Windows hash 68 checked / 67 mismatch：Windows runner
  checkout 默认 core.autocrlf 把证据文本 LF 转 CRLF，
  逐字节 HASHES 整表 mismatch（1 个无换行文件幸免）。
- Windows fix20 U10-U12、fix19 T08-T12 FAIL：探针 unit
  脚本 `read_text()` 无 encoding，Windows Python 默认
  cp1252 读含中文（点食成金）的 JSON 直接
  UnicodeDecodeError，real-ok 永不输出。
- Windows 历史 153/16/1 其余：probe15 X08-X11 直接
  spawn 'bash'（Windows PATH 无 Git bash / WSL stub）、
  verify-hashes 双实现随 CRLF 失败。
- Ubuntu 历史 251/1/2，fix10 16/1：helper verify 窗口
  900ms 对满载 runner 太紧，且负例窗口与合成 exe
  sleep 2 时序相撞（本地 2500ms 窗口复现 T10 FAIL）。
- 探针步失败后真实分片步被跳过：14 分片/整包/PE
  双平台 NOT RUN，证据没收全。

## 整改（正式源无改动）

1. **编码钉死**：probe19/20/21/22 unit 与 verify-hashes.py
   全部 `read_text(encoding='utf-8')`；fetch PE 日志
   `ensure_ascii=True`，cp1252 stdout 不崩。本地以
   LC_ALL=C/PYTHONUTF8=0（默认 ascii）复现旧写法
   UnicodeDecodeError、新写法通过
   （logs/cross-platform-repro.log）。
2. **CRLF 防护**：workflow checkout 前
   `git config --global core.autocrlf false` + core.eol=lf
   并打印配置；证据目录 `.gitattributes` `* -text`。
   不改期望哈希、不跳过校验。
3. **probe15 bash 解析**：win32 显式找 Git bash
   （ProgramFiles\Git\bin\bash.exe 等），无则 X08-X11
   如实 SKIP 不计 PASS；marker 路径转正斜杠。
4. **probe10 时序**：好例 verify 窗口 900→8000ms，
   负例 2500ms，合成 exe sleep 2→10（须长于负例窗口，
   否则 exe 先退出误判，本地已复现）。
5. **分片步独立 + final gate**：shards 步
   `if: !cancelled() && steps.assert.outcome == 'success'`，
   探针失败不跳过真实分片复算；final gate 步要求
   probes 与 shards 两步 outcome 均为 success（经 env
   传递，run shell 零表达式插值），任一失败 job 仍失败。
6. workflow/INSTALL/run-probes 同步 fix22；旧探针适配
   （注明）：fix14-fix21 探针 workflow/审计分支名改指
   fix22；fix15 X01 run 块数 5→7；fix18 S08 表达式
   计数上限 8→12。其余断言不变。
7. 安装输入：正式源未改，整树 385=app362+运行时23，
   清单 diff=0 沿用（logs/install-list-*.txt）。

## 验证（Linux headless，非 Windows 真机，非独立 Actions）

- 新探针 `probe-v09-u04-fix22.cjs` **18/18 PASS**：
  fix21 硬化回归 V01-V12 + Y01-Y06（编码静态核、
  CRLF 防护、独立步+gate、bash 解析/时序、非 UTF-8
  locale 真跑 validator、LF 过/CRLF 必 mismatch 根因模拟）。
- 回归 fix21 **12/12**、fix20 **12/12**、fix19 **12/12**、
  fix18 **12/12**、fix17 **11/11**、fix16 **11/11**、
  fix15 **12/12**、fix14 **13/13**、fix13 **17/17**、
  fix12 **8/8**、fix11 **15/15**、fix10 **19/19**、
  fix9 **14/14**、fix7 **21/21**、fix5 **27/27**、
  fix4 **22/22**、fix3 **31/31**、fix2 **58/58**、
  fix8 **24/24**（本地逐探针日志在 logs/）。
- 真实分片离线全量日志沿用 fix18
  （`logs/fetch-recalc-offline.log`，14/14）；fix22 未重跑
  真实分片下载，在线复算以双 runner 原始日志为准。
- 证据镜像模拟 runner wrapper 全集
  **SUMMARY PASS=284 FAIL=0 SKIP=2**
  （本地模拟，非独立 Actions，logs/runner-sim-wrapper.log）；
- HASHES.csv 双实现复算见 logs/verify-hashes-dual.log；
  index.html 冻结哈希 `1cc9b2f3…` 未动。

## 未做/边界（如实）

- Actions 尚未真跑：须 GPT 从 fix22 SHA 建审计分支装
  workflow 后 dispatch 触发；本报告不宣称独立 PASS。
  Windows 修复为根因定位+本地模拟，未经 Windows
  runner 实测前不宣称已过。
- 无 Authenticode 签名证书，发布方身份仍未证；
  锚摘要只证缓存包与已发布产物逐字节一致。
- Windows 真机 EXE/DLL 占用、权限、杀毒、真实 Electron
  helper、安装/回滚仍待真机单独验证；最终安装产物未证。
- M03/S06、834/745 BLOCKED 未闭环，不宣称 V09 通过。

下一步：新 SHA 发 GPT 复审 U04 并请其装审计分支触发
Actions（输入该 SHA），双 runner 原始日志/artifact 回来后
再判；通过后再 M03。
