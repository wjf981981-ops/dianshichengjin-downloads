# V09 U04 GPT 阻塞整改报告（第十二轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。经典 1.0.89 仍禁装。
基准为 fix11 上传 SHA `1c05f2f5e09aa0cfda7ca02e77f2179bc2ae328d`；
本轮做 GPT fix11 复审唯一优先 P0。M03/S06 未动，等 U04 复审。

## 问题（fix11 状态）

- P0：`finalizeVerifiedRollback()` 只核标记与 journal
  transactionId+version+digest 三项一致，未要求 journal
  phase=DONE。STAGED（交换未执行）/SWAPPING（交换未
  判定）/FAILED（已判定失败）三项全匹配时也能写入
  verified 标记并删除 journal，未回滚或已失败事务被
  误报成功且恢复证据被删。fix11 探针 T-resume 甚至
  以 STAGED 直接终结认可了该错误转换。

## 整改（正式源 `.dscj-build/app`，备份 backup-pre/）

1. **终结阶段门禁**（`rollback-deferred.js`）：
   `finalizeVerifiedRollback` 有 journal 时先核
   `phase === 'DONE'`（整树交换已完成并复验），否则抛
   `journal_phase_not_done:<phase>`，不写标记、不清
   journal、journal 字节原样。DONE 后仍须三项身份全
   一致、标记写入+回读核验成功才清 journal（fix11
   逻辑不变）。无 journal 的 Setup 覆盖路径空 ID 标记
   不变，非空冒充仍拒绝。main 调用点失败仍走
   `version-rollback-marker-failed` fail-closed 保
   journal，不吞错。
2. **探针纠正**：fix11 探针 T-resume 改为续跑后先置
   DONE 再终结（探针内注明 fix12 适配），不再认可
   STAGED 直接终结。
3. **安装输入同步**：slim-stage 与 NSIS payload 同步
   当前源，整树 385 = app 362 + 运行时 23，diff=0。
4. **独立 Actions 准备**：`workflow-u04-fix12.yml`
   （ubuntu+windows），runner 跑 fix12/fix11/fix10/
   fix9/fix7/fix5/fix4/fix3 自包含探针，原始日志
   artifact；fix10 helper 真跑依赖 POSIX sh 合成 exe，
   Windows 上如实 SKIP 不计 PASS。待 GPT 装审计分支
   触发，维护者日志不冒充独立验证。

## 验证（Linux headless，真文件/真 helper 进程，非 Windows 真机）

- 新探针 `probe-v09-u04-fix12.cjs` **8/8 PASS**：
  STAGED/SWAPPING/FAILED 三项全匹配拒绝终结且不写
  标记、journal 字节不变、目标树原样；已有 stale
  标记不被覆盖；STAGED 拒绝后推进 DONE 同标记终结
  重试成功；真 stage->commit 交换 DONE 后终结目标为
  稳定版；无 journal 空 ID 可写非空冒充拒绝；DONE
  身份不一致仍拒绝保 journal。
- 回归 fix11 **15/15**（T-resume 适配注明）、fix10
  **19/19**、fix9 **14/14**、fix8 **24/24**、fix7
  **21/21**、fix5 **27/27**、fix4 **22/22**、fix3
  **31/31**、fix2 **58/58**。
- 语法 rollback-deferred PASS；deferred 380 行 <500；
  index.html 冻结哈希 `1cc9b2f3…` 未动。
- HASHES.csv 双实现（py+cjs）复算 mismatch=0。

## 未做/边界（如实）

- 未打包（NO-GO 禁止）；Windows 真机 EXE/DLL 占用、
  权限、杀毒、真实 Electron helper、独立 Actions 复跑
  仍待 GPT/真机。
- fix9 遗留边界不变：PE 严格边界、信任锚表为空时
  Setup 兜底不可用、无 Authenticode 发布方验证、
  最终安装产物未证。
- M03/S06、834/745 BLOCKED 未闭环，不宣称 V09 通过。

下一步：新 SHA 发 GPT 复审 U04，通过后再 M03。
