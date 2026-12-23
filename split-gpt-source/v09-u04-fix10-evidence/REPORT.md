# V09 U04 GPT 阻塞整改报告（第十轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。经典 1.0.89 仍禁装。
基准为 fix9 上传 SHA `eddfc706912e69efc7beaa809d0540ac70f339c3`
（上传前已核 GitHub HEAD 与之一致、远端 app 与 fix9 staging 逐文件一致）；
本轮做 GPT fix8 复审新阻塞 P0：stale `rollback-verified.json` 跨事务复用。
M03/S06 未动，等 U04 复审。

## 问题（fix9 状态）

journal 无 transactionId、stage/helper 前不清旧标记、标记只核
version+digest：上一事务同版本同摘要的旧标记会被新事务 helper
直接接受报回滚成功，哪怕本事务稳定版根本没写过标记。

## 整改（正式源 `.dscj-build/app`，备份 backup-pre/ 三文件）

1. **journal 唯一 transactionId**（`rollback-deferred.js`）：
   stage 时 `crypto.randomBytes(16)` 生成 32 位小写 hex 写入
   journal；`readJournal` 严格校验格式（缺失/空/大写/非 hex/
   非字符串一律 `journal_corrupt` fail-closed，旧版无 ID journal
   不放行），同时严格校验 `stableVersion` 版本格式；stage 无
   合法 stableVersion 直接拒绝（`invalid_stable_version`）。
   唯一复用例外：已有合法 STAGED journal 与本次目标/备份/摘要/
   版本全一致时复用原 ID（STAGED 续跑同一事务）；DONE/FAILED/
   损坏/不一致一律新随机 ID。
2. **stage 清旧标记**：stage 前清除 `rollback-verified.json`
   并复查不存在；清除失败（如标记被目录冒充）返回
   `stale_verified_marker_clear_failed`，不 stage、不写 journal、
   不建 staging、不碰目标树（fail-closed）。
3. **main 写标记带 transactionId**（`main.js`）：只从合法 journal
   读 ID（journal stableVersion 须与 previous 一致）；无 journal/
   journal 损坏/版本不符时写空 ID 覆盖 stale 标记，helper 不
   接受空 ID。标记原子写（tmp+rename）防 helper 读半截。
4. **helper 三项全一致**（`rollback-helper.js`）：poll 要求标记
   transactionId+version+digest 与 journal 全一致才报
   `relaunch-verified`；同版本同摘要异 ID、缺/空/篡改 ID、
   version/digest 篡改一律不接受，超时非零退出、journal DONE
   保留不假报成功。纵深防御：relaunch 前再清与本事务不匹配的
   标记（stage 后被塞入的 stale），三项全一致的标记保留
   （helper 重启时 main 已写好）；清除失败仍由 poll fail-closed。
5. **安装输入同步**：slim-stage 与 NSIS payload 同步当前源，
   整树 385 = app 362 + 运行时 23，slim/payload 整树 diff=0，
   三改动文件逐字节进两产物输入。
6. **独立 Actions 准备**：`workflow-u04-fix10.yml`
   （ubuntu+windows），runner 只跑自包含探针
   fix10/fix9/fix7/fix5/fix4/fix3，原始日志 artifact；fix10
   helper 真跑依赖 POSIX sh 合成稳定版 exe，Windows runner 上
   该部分如实 SKIP 不计 PASS（事务单测/静态仍跑）。待 GPT 装
   审计分支触发，维护者日志不冒充独立验证。

## 验证（Linux headless，真文件/真 helper 进程，非 Windows 真机）

- 新探针 `probe-v09-u04-fix10.cjs` **19/19 PASS**：ID 生成/入
  journal、readJournal 拒绝缺失/空/坏格式 ID 与空 stableVersion、
  新事务 ID 不同、stage 清同 version 同 digest 旧标记、清除
  失败 fail-closed 不 stage 不建 staging、stage 后塞 stale
  标记（同 version 同 digest 异 ID）helper 超时非零不报成功
  且 DONE 保留、本事务三项一致 helper 成功、无 ID 旧格式/空
  ID 标记拒绝、标记篡改 ID/version/digest 均拒绝、STAGED
  resume 同 ID 且清 stale 后 helper 同事务完成、helper 重启
  同事务标记可完成、main/helper 接线静态。
- 回归 fix9 **14/14**、fix8 **24/24**（标记带 transactionId
  适配注明）、fix7 **21/21**、fix5 **27/27**、fix4 **22/22**
  （stage 传 stableVersion 适配注明）、fix3 **31/31**、
  fix2 **58/58**。
- 语法 rollback-deferred/rollback-helper/main PASS；
  deferred 282 行、helper 158 行（均 <500）。
- HASHES.csv 双实现（py+cjs）复算 mismatch=0。

## 未做/边界（如实）

- transactionId 防的是 stale/跨事务复用，不是签名：能写
  userData 的攻击者读 journal 后仍可伪造本事务标记（与
  journal 本身同信任域），不冒充防篡改证明。
- 旧版无 transactionId 的 journal 升级后会被判 corrupt
  fail-closed（宁可阻止启动联系售后，不放行无事务身份的
  交换）；无 Windows 真机验证此升级路径。
- 未打包（NO-GO 禁止）；Windows 真机 EXE/DLL 占用、权限、
  杀毒、真实 Electron helper 启动、独立 Actions 复跑仍待。
- fix9 遗留边界不变：无 Authenticode 证书、信任锚表为空时
  Setup 兜底不可用（fail-closed）。
- M03/S06、834/745 BLOCKED 未闭环，不宣称 V09 通过。

下一步：新 SHA 发 GPT 复审 U04，通过后再 M03。
