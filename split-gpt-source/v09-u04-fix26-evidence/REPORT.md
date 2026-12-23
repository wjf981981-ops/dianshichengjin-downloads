# V09 U04 GPT 阻塞整改报告（第二十六轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。
经典 1.0.89 仍禁装。基准为 fix25 上传 SHA
`4ad087719857b48177bd62a87a04b88eec784874`；本轮修 fix25
独立 Actions 首跑失败，正式源无改动。M03/S06 未动。

## 失败（fix25 Actions Run 51283672034）

审计分支 `audit/v09-u04-fix25-rerun` 安装提交
`ec1ade4bee2dbd3cb49c6507a8217e9134191921` push 首跑，
ubuntu-24.04 与 windows-2022 双 job 均 failure：探针步与
真实分片步都失败，final gate 失败。维护者无 Actions 日志
读取权限（API 403），根因以本地复现为准，如下。

## 根因（本地复现，确定信息）

1. **1.0.88 分片源已下线**：逐片核查 14 个源
   （logs/shard-source-check.log，2026-12-23T08:41Z）：
   1.0.89 七片正常（Content-Length 22000000/17920972，
   MZ 头）；1.0.88 七片全部只回 35 字节 SPA fallback 页
   `<!doctype html><title>setup</title>`（text/html，
   无 Content-Length）。即 setup1..7 Pages 项目现部署只含
   1.0.89 分片，1.0.88 分片被后部署覆盖。旧脚本 3 次
   重试 2/4 秒即耗尽，双 runner 分片步约 7 秒失败，
   与此一致。本地 1.0.88 Setup 本体仍在且 SHA-256
   `1f6e1f30…64cc` 与清单一致，七片本地副本逐片哈希
   与 manifest 一致；恢复部署包（每项目
   _headers+index.html+1.0.88 片+1.0.89 片）已备好，
   维护者 Cloudflare 连接器无 page.read 权限
   （insufficient_scope），须有权限方把恢复包重传
   dianshichengjin-setup1..7 后分片步才能真跑。
   在恢复前不宣称分片复算通过，也不删 1.0.88 降标准。
2. **Windows 探针崩溃点**：fix24/fix25 校验器等严用例
   在 win32 上试图创建 DOS 保留名文件
   （CONIN$.txt / CoN.txt），Windows 无法创建，探针
   崩溃。ubuntu 探针失败项维护者本地非 root 模拟
   全过（309 PASS），未能复现，疑 runner 负载时序；
   fix10 时序余量已加大，workflow job summary 新增
   FAIL 行直出，下轮失败可直接定位。

## 整改（正式源无改动）

1. **分片下载重试**：3 次→12 次，指数退避 5→60 秒，
   尊重 Retry-After，分片间暂停 2 秒；小响应在重试
   日志里打印 body 前缀（如 35 字节 fallback 页）；
   Accept-Encoding identity。精确大小/SHA-256 接受
   标准不变，小/错 body 永不接受（probe26 B03 单测：
   两次 35 字节后好体成功、全小体 12 次后拒绝）。
2. **Windows 保留名用例**：fix24/fix25 探针 caseDir 在
   win32 跳过保留名文件创建，清单行仍须被双校验器
   拒绝，等严断言不变。
3. **fix10 时序**：合成 exe sleep 10→30 秒，好例
   verify 窗口 8000→20000ms（fix22 探针断言同步）。
4. **workflow**：node 20→22（fix14/fix15 探针断言
   同步注明）；job summary 直出 FAIL 行。
5. workflow/INSTALL/run-probes/assemble 同步 fix26，
   默认探针集加入 fix25；旧探针适配（注明）：探针
   workflow/审计分支/证据目录名改指 fix26，
   fix18 S05 重试次数断言 3→12 次。
6. 安装输入：正式源未改，整树 385=app362+运行时23，
   清单 diff=0（沿用 fix25 同步日志，正式源未动，
   index.html 冻结哈希 `1cc9b2f3…` 未动）。

## 验证（Linux headless，非 Windows 真机，非独立 Actions）

- 新探针 `probe-v09-u04-fix26.cjs` **6/6 PASS**
  （workflow/node22、重试参数、下载单测、保留名
  跳过、fix10 余量、FAIL 直出）。
- 回归 fix25 **4/4+2 SKIP**（root）、fix24 **8/8**、
  fix23 **10/10**、fix22 **18/18**、fix21–fix18 各
  **12/12**、fix17/fix16 **11/11**、fix15 **12/12**、
  fix14 **13/13**、fix13 **17/17**、fix12 **8/8**、
  fix11 **15/15**、fix10 **19/19**、fix9 **14/14**、
  fix8 **24/24**、fix7 **21/21**、fix5 **27/27**、
  fix4 **22/22**、fix3 **30/30**、fix2 **58/58**
  （logs/ 逐探针日志）。
- 证据镜像模拟 runner wrapper 全集见
  logs/runner-sim-wrapper.log；HASHES 双实现见
  logs/verify-hashes-dual.log。
- 真实分片在线状态见 logs/shard-source-check.log：
  1.0.89 七片在线，1.0.88 七片 fallback（未恢复
  前在线复算必然失败，如实记录，不冒充通过）。

## 未做/边界（如实）

- **1.0.88 分片恢复部署未做**：维护者 Cloudflare
  连接器权限不足（page.read insufficient_scope）；
  恢复包已备（setup1..7-both.zip，每包双版本分片
  逐片哈希已核），须有权限方重传后，再装 fix26
  workflow 双 runner 真跑。顺序不可颠倒：源未恢复
  先跑 Actions 分片步必失败。
- Actions 尚未真跑 fix26；须 GPT 从 fix26 SHA 建
  审计分支 `audit/v09-u04-fix26-rerun`、只加 workflow
  文件提交 push 首跑；不宣称独立 PASS。
- workflow_dispatch 重跑路径不做 blob 绑定（同前）。
- 无 Authenticode 签名证书，发布方身份仍未证。
- Windows 真机安装/回滚、最终安装产物仍未证；
  M03/S06、834/745 BLOCKED 未闭环，不宣称 V09 通过。

下一步：先恢复 1.0.88 分片部署并逐片验活，再把
fix26 新 SHA 发 GPT 复审并请其建审计分支 push 首跑
Actions，双 runner 原始日志/artifact 回来后再判；
通过后再 M03。
