# Stage0 安全证据汇总（security）

- 时间：2026-12-22 20:05–20:07 CST（探针日志内含各自 started_cst）
- 对象：正式源码 `~/workspace/.dscj-build/app/` 当前文件（只读，未改源码/数据，未打包，未部署）
- 边界：headless Node 复跑 + 静态核查，**非真机**；隔离临时 DB（探针副本放 `/tmp/stage0-sec-run/`，其 `__dirname/work`、`data-` 及 `os.tmpdir()` 临时库均为合成数据）；不泄露任何密钥值，日志中合成测试值已替换为 `<DUMMY-TEST-VALUE>`，只报脱敏/哨兵是否生效。
- 源码哈希（跑前=跑后一致，复核于日志头与跑后 sha256sum）：
  - main.js `5c6fa559791ac5b597759d02684411acd480605184d9010547e7d62802c6855b`（281235 B）
  - db.js `9a50182c017baec34714c95f6e7eaa685ae3e8d36873fdd58705836745256589`（253789 B）
  - preload.js `1d3539b4afa39cb4c833f6816caa1c9e5fa36485c7a4460658a1b749fcfddfed`（13848 B）
  - index.html `1cc9b2f3dd7b11178fecf8bfdd14112a3e05994c1b54116841a7e633548d83c8`（5672140 B）
  - tools-agent.js `e8ae2b2860c60a2e96fabcb7f43297d1eaf920e00cd82fd0170784a76eecdaec`（42976 B，仅静态）

## 探针复跑结果

| 探针（原路径） | 用法/隔离方式 | 结果 | exit | 日志 |
|---|---|---|---|---|
| admin-secret/probe.cjs | `node probe.cjs <main.js> <index.html>`，抽真代码段 eval，合成值，无 DB 写 | **PASS 18/18** | 0 | logs/security-admin-secret.log |
| gemini-fix/probe-preload.cjs | electron stub（副本同目录），只读加载正式 preload.js | **PASS 10/10** | 0 | logs/security-gemini-preload.log |
| backup-restore/probe.cjs | APP 指正式 app 只读 require db.js；WORK=`__dirname/work`→/tmp 副本，临时合成库 | **PASS 16/16** | 0 | logs/security-backup-restore.log |
| audit189/probe.cjs | `os.tmpdir()` 临时库，合成数据 | **PASS 67/67**（TOTAL pass=67 fail=0） | 0 | logs/security-audit189.log |
| gemini-fix/probe2.cjs | `__dirname/data-`→/tmp 副本（探针自删），10万账单+10万会员合成 | **FAIL 19 pass / 3 fail** | 1 | logs/security-gemini-probe2.log |
| gemini-fix/probe.js | `os.tmpdir()` 临时库，10万+10万合成；无断言、观察型 | 完成无崩溃（exit 0 仅代表没崩）；备份头 `DSCJENC1`；`secret in payload true` 是 db.load 原始载荷含合成值（脱敏在主进程 IPC 层、非 db 层，不等于下发渲染层） | 0 | logs/security-gemini-probe.log |

### 失败原文（probe2，exit=1，未修源码）

```
FAIL restore encrypted "backup_corrupt:点石成金备份-2026-12-22-120548-128.db"
FAIL restored tables A4 [{"id":"t1","name":"ZZZ"}]
FAIL first-load passHash kept for login
19 pass / 3 fail
```

登记说明（不猜根因）：
1. `restore encrypted` + `restored tables A4`：10万级加密备份恢复报 `backup_corrupt`、数据未恢复（仍 ZZZ）。同轮 backup-restore 探针小数据加密备份/恢复/篡改拒绝 16/16 全过，audit189 备份/恢复相关项亦过——即失败只在 probe2 的 10万级场景复现，根因未查（本阶段只登记不修）。
2. `first-load passHash kept for login`：探针旧预期「首载保留 passHash」，现行代码已改为首载也哨兵化（main.js:1920 `keepAuth=ipcIsAdmin()`，注释「登录走主进程验真」），属探针预期过时、非脱敏失效；同探针 `staff passHash redacted` PASS、admin-secret 探针 `cashier load: passHash scrubbed` PASS。另 main.js:1913-1915 旧注释仍写「首载与管理员保留」，与代码不一致，已登记（以代码为准）。

## 静态核查（logs/security-static.log，38/38 项存在性确认）

- **pay secret 脱敏：生效。** 哨兵 `__DSCJ_SECRET_SAVED__`（main.js:1889）；密钥键表含 secret/appSecret/miniSecret/mpSecret/mpToken/apiKey/privateKey/mchKey/unlockCode/password/token/passHash/pass/pinHash/kdsPin（1890-1893）+ `*Secret` 后缀规则（1894-1895）；`redactStatePayload` 对所有角色哨兵化、仅已验真管理员保留登录哈希（1920），bossAI.key 单独哨兵（1921-1922）；`redactBigRows` 全角色删键（1925-1928）；保存时 `restoreSentinels`/`dbSaveGuard` 还原、哨兵不落库（1932-1949、1951+）。探针侧 admin 18/18、probe2 首载 pay/wx/AI 脱敏 3 项 PASS 互证。
- **备份 AES-256-GCM 标记：存在。** db.js:117 `DSCJENC1` 魔数，173 `createCipheriv('aes-256-gcm')`、189-191 解密+`setAuthTag`，密钥 32B 随机、`.dscj-backup-key` 0600（147-161）；main.js 迁移前备份同算法+魔数（560-564）；身份备份排除 `remember-login.enc`（db.js:119）。探针侧备份头/无明文/篡改拒绝 PASS（probe2 10万级恢复失败见上）。
- **passHash 哨兵：生效（首载/非管理员）。** passHash 在密钥键表内，keepAuth 例外仅管理员（main.js:1902、1920）；已验真管理员仍保留哈希（设计残余，注释 1913-1915 称待校验全走主进程；该注释「首载保留」部分已过时）。
- **remember-get 不下发密码：未登录成立，已登录有条件。** remember-set 走 Electron safeStorage 加密落 `remember-login.enc` 0600、无明文回退（main.js:479-497）；remember-get 在 `!ipcProofOk()` 时 `d.pw=''` 只回商户/账号（498-506），`ipcProofOk`=已验真+有角色+未过期（181-184）——即已验真会话可拿到明文 pw，不是「永不下发」；preload `dscjRemember.get` 无参（preload.js:220-224）。按「未登录不下发」判 PASS，按「永不下发」判不成立，如实登记。
- **LAN 明文现状：已接受风险登记（非已修复、非新失败）。** 打印助手 HTTP `0.0.0.0:18080`（main.js:3247、3307）、KDS/多机 HTTP `0.0.0.0:17888`（3418、4442、4452）、点菜宝 TCP 明文 `0.0.0.0`（tools-agent.js:584、593）；工具 HTTP 仅 `127.0.0.1`（724、754）。源码注释明示「老板已确认接受局域网明文」（main.js:4588-4592），兜底为令牌只存哈希、绑配对网段+设备ID、90天过期轮换可撤销、Host/Origin 跨站防护（3142-3146）；残余风险同注释：同网段嗅探令牌可冒充副机至过期/撤销。

## pass / fail / blocked 汇总

- PASS：admin-secret 18/18、gemini-preload 10/10、backup-restore 16/16、audit189 67/67、静态 38/38（LAN 项为「明文存在性确认」）；gemini probe.js 观察完成（备份头 DSCJENC1）。
- FAIL：gemini probe2 3 项（10万级加密备份恢复 `backup_corrupt` 及连带 1 项；首载 passHash 旧预期 1 项），exit=1，原文如上，未修源码。
- BLOCKED：真机项全部未验（真机登录/真支付签名验签/换机恢复/DPAPI safeStorage 实机/经典版与 Android 同步）——本阶段 headless 证据不能替代；LAN 明文为已接受风险，不计 blocked 也不计 pass。

## 产物

- logs/security-admin-secret.log、security-gemini-preload.log、security-backup-restore.log、security-audit189.log、security-gemini-probe2.log、security-gemini-probe.log、security-static.log（均含命令、隔离方式、源码哈希、exit code、时长）
- 本文件 summary-security.md
