# kdsReject + V06 断言修复（2026-12-22）

基线 f775c5b1d1833535d248a8a44b08a32282275a3d。NO-GO 维持，未打包、未部署、正式版不覆盖。

## 缺陷（实测复现）
kds_local_devices.token 为 NOT NULL DEFAULT ''，但 db.js 有 6 处写 NULL：
1. kdsRejectDevice INSERT VALUES(?,?,NULL,'rejected',...)（db.js:2842）
2. kdsRejectDevice ON CONFLICT DO UPDATE token=NULL（2844）
3. kdsUpsertEmployees 停用/改PIN/清PIN 踢 token：token=NULL（2807）
4. kdsUpsertEmployees 移除员工设备 rejected+token=NULL（2815、2819）
5. kdsRevokeDeviceToken token=NULL（2854）
后果：管理员拒绝设备恒失败（NOT NULL constraint failed），设备仍 approved、旧 token 仍有效（byToken 仍命中）；退出注销、停用员工踢下线同样失效。
sender/验真无缺失：approve/reject/list 三通道均在 IPC_ADMIN_ONLY，ipcAllowed 统一 sender 钉死+管理员验真（V06 伪造 sender/未登录用例 PASS）。

## V06 断言口径错误
原探针 admin 用例 reject 'no-such' 期望 ok:false，实际靠上述约束错误假 PASS（V06-522 旧日志 error=NOT NULL constraint failed），掩盖真 bug。
reject 语义为墓碑封禁（INSERT ... ON CONFLICT，预封未知 device_id、防重新 PIN 登录 device_rejected），与 approve 只批准已存在（device_not_found）不对称是原设计。
修订：期望 ok:true status=rejected；新增 3 项（墓碑进 list 且无 token/token_hash 字段、重复 reject 幂等、空 id 失败）。

## 修复
6 处 NULL 改 ''（单引号 JS 字符串内转义 \'\')，同步三处：
- 正式源 ~/workspace/.dscj-build/app/db.js（备份 db.js.bak-pre-kds-reject-fix，快照 source-snapshot/db.js，diff logs/db-diff.txt）
- 拆分 gpt-fix-gate/app/database/repositories/kds.parts/part-02.js（快照 source-snapshot/kds-part-02.js）
- 拆分 split-integrated/app/database/repositories/kds.js
dist 组装产物未重建，集成时随 build 更新（如实登记）。

## 验证（headless node:sqlite，非真机）
- probes/kds-reject-db.cjs（正式 db.js）：18 PASS / 0 FAIL（logs/kds-reject-db.log）
  含 reject 已批准设备后旧 token 失效、墓碑、approve 横扫、revoke、停用/移除员工踢 token、list。
- probes/ipc-v06.cjs 修订版（dist 组装克隆+V06 overlay 7 文件+同等 token 修复于临时克隆 kds.js）：
  551 PASS / 0 FAIL / 15 BLOCKED，total=566（原 548/0/15 + 新增 3）；preload 13/13（logs/ipc-v06.log）
- 边界：非真机、非 better-sqlite3、15 BLOCKED 不变；不自称 V06 整体通过，待 GPT/Gemini 独立复核。
