# V09 U04 GPT 阻塞整改报告（第十一轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。经典 1.0.89 仍禁装。
基准为 fix10 上传 SHA `e642bd3a8f9ebb36748a9a3031865161dbe3eed7`；
本轮做 GPT fix10 复审新发现 P0+P1。M03/S06 未动，等 U04 复审。

## 问题（fix10 状态）

- P0：`stageDeferredRollback()` 旧 journal 为 SWAPPING/DONE/
  FAILED/损坏/目标不匹配等不可复用状态时仍生成新
  transactionId 并覆盖旧 journal，旧事务恢复证据丢失、
  staging/failed 树成孤儿。
- P1：main.js 写 `rollback-verified.json` 失败被空 catch
  吞掉后仍 `clearJournal`，helper 等不到标记且恢复证据
  被删，事务无从重试。

## 整改（正式源 `.dscj-build/app`，备份 backup-pre/ 两文件）

1. **旧 journal 未终结拒绝新 stage**（`rollback-deferred.js`）：
   stage 前先读已有 journal。损坏/不可读/符号链接/目标
   不匹配，或 phase 为 SWAPPING/DONE/FAILED，或 STAGED
   但与本次目标/备份/摘要/版本任一不一致，一律返回
   `existing_journal_unresolved`（带 phase/transactionId），
   不生成新 ID、不覆盖 journal、不清标记、不建 staging、
   不碰目标树。旧事务必须先经明确恢复/终结流程：
   SWAPPING 走 recover 续完、DONE 走稳定版复验标记终结、
   FAILED/损坏 fail-closed 联系售后。唯一例外：合法
   STAGED 且全一致 = 同一事务续跑，复用原 transactionId。
   `readJournal` 同时拒绝符号链接/非普通文件 journal。
2. **标记可靠写入+终结唯一入口**（`rollback-deferred.js`）：
   新增 `writeVerifiedMarker`（原子写+fsync+回读逐字段
   核对，任一步失败抛错）和 `finalizeVerifiedRollback`
   （标记 transactionId+version+digest 与 journal 三项
   全一致才写标记，写入回读成功后才清 journal；无
   journal 的 Setup 路径标记 transactionId 必须为空，
   非空冒充事务拒绝）。`clearJournal` 删除后复查，
   失败抛错不假报终结。
3. **main 不再吞错**（`main.js`）：稳定版复验后经
   `finalizeVerifiedRollback` 写标记终结，journal 摘要与
   稳定清单摘要不一致也拒绝；任一步失败记
   `version-rollback-marker-failed`、保留 journal、
   fail-closed 阻止启动，不清 journal、不清 Setup 尝试
   记录。启动检出 DONE journal 强制走复验终结重试
   （不等守卫状态，守卫可能已 COMMITTED），终结成功
   才放行；版本不符落 Setup 兜底/fail-closed，journal
   不被新 stage 覆盖。
4. **安装输入同步**：slim-stage 与 NSIS payload 同步当前
   源，整树 385 = app 362 + 运行时 23，diff=0。
5. **独立 Actions 准备**：`workflow-u04-fix11.yml`
   （ubuntu+windows），探针 app 改建在 workspace 内
   （修 Windows runner /tmp 路径 node 解析不一致），
   runner 跑 fix11/fix10/fix9/fix7/fix5/fix4/fix3 自包含
   探针，原始日志 artifact；fix10 helper 真跑依赖 POSIX
   sh 合成 exe，Windows 上如实 SKIP 不计 PASS。待 GPT
   装审计分支触发，维护者日志不冒充独立验证。

## 验证（Linux headless，真文件/真 helper 进程，非 Windows 真机）

- 新探针 `probe-v09-u04-fix11.cjs` **15/15 PASS**：
  SWAPPING/DONE/FAILED/损坏/坏 transactionId/目标不匹配/
  STAGED 不一致拒绝新 stage 且 journal 字节不变、标记
  不被清、目标树原样；STAGED 全一致续跑同 ID、终结后
  新事务新 ID；标记三项一致写入回读后清 journal；
  标记任一项不一致拒绝且 journal 保留；标记写失败
  （非空目录冒充）抛错保 journal、排除故障后同事务
  终结重试成功；无 journal 空 ID 可写非空冒充拒绝；
  clearJournal 失败抛错；main/boot 接线静态。
- 回归 fix10 **19/19**、fix9 **14/14**、fix8 **24/24**
  （fix10/fix8 标记静态预期适配 finalize 封装，探针内
  注明）、fix7 **21/21**、fix5 **27/27**、fix4 **22/22**、
  fix3 **31/31**、fix2 **58/58**。
- 语法 rollback-deferred/main PASS；deferred 371 行 <500。
- HASHES.csv 双实现（py+cjs）复算 mismatch=0。

## 未做/边界（如实）

- FAILED/损坏 journal 仍需售后人工处理（fail-closed，
  不自动丢弃证据）；无 Windows 真机验证此路径。
- 标记写失败时稳定版被 fail-closed 阻止启动（保证据
  优先），下次启动 DONE 终结自动重试；真机未验。
- 未打包（NO-GO 禁止）；Windows 真机 EXE/DLL 占用、
  权限、杀毒、真实 Electron helper、独立 Actions 复跑
  仍待 GPT/真机。
- fix9 遗留边界不变：PE 严格边界、信任锚表为空时
  Setup 兜底不可用、无 Authenticode 发布方验证、
  最终安装产物未证。
- M03/S06、834/745 BLOCKED 未闭环，不宣称 V09 通过。

下一步：新 SHA 发 GPT 复审 U04，通过后再 M03。
