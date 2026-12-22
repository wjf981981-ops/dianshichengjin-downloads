# passHash 旧预期修复 + probe2 复跑

- 时间：2026-12-22 21:17 CST
- 结论：**probe2 22 pass / 0 fail，exit 0**（Stage0 时 19/3）。NO-GO 维持，未打包、未部署、正式源码未改。
- 边界：headless Node，隔离临时 DB（10万账单+10万会员合成），正式源码只读；非真机、非真支付、非 better-sqlite3。

## 修了什么（只改探针预期，不改正式源码）

Stage0 失败项 `FAIL first-load passHash kept for login` 是探针旧预期：
旧探针断言首载保留 passHash（`out.includes('h:abc')`），但现行正式代码
main.js `redactStatePayload` 已改为 `scrubSecrets(obj,0,'sentinel',ipcIsAdmin())`
——首载/非管理员 passHash 哨兵化，登录走主进程验真，仅已验真管理员保留
（设计残余，Stage0 已登记）。

修复（`gemini-fix/probe2.cjs` 原件 + 本包 `probe2.cjs` 副本，同一改动）：

```diff
- ok('first-load passHash kept for login',out.includes('h:abc'));
+ // 登录走主进程验真, 首载 passHash 也哨兵化(旧预期"首载保留"已过时, 2026-12-22 修)
+ ok('first-load passHash redacted',!out.includes('h:abc')&&out.includes('__DSCJ_SECRET_SAVED__'));
```

新断言比旧的更严：哈希真值不得出现，且必须换成哨兵 `__DSCJ_SECRET_SAVED__`，
不是简单删键蒙混。

登记未改：main.js:1913-1915 旧注释仍写「首载与管理员保留」，与代码不一致；
本轮只修探针预期，注释以代码为准，留待正式集成时一并改（改注释会动正式源码哈希）。

## 复跑结果（logs/probe2-rerun.log）

- `PASS first-load passHash redacted`、`PASS staff passHash redacted`；
  首载 pay/wx/AI 密钥脱敏 3 项 PASS。
- 全探针 **22 pass / 0 fail，exit 0**。
- 附带观察：Stage0 另两项失败 `restore encrypted backup_corrupt` +
  `restored tables A4` 本轮也 PASS。复跑时正式 db.js 哈希已不同于 Stage0
  （Stage0 `9a50182c…` → 本轮 `4b8bb17f…`，并行备份修复所致，非本任务改动）；
  本报告只登记复跑事实，备份修复本身另行审查，不在此宣称闭环。
- 源码哈希（复跑日志头）：main.js `5c6fa559791ac5b597759d02684411acd480605184d9010547e7d62802c6855b`
  （与 Stage0 一致）；db.js `4b8bb17fec0d42822a652962cd4ddb3d6305f01b26f8041958b9f90ad54d30f4`。

## 包内容

- `probe2.cjs`：修复后探针（与 gemini-fix 原件一致）
- `logs/probe2-rerun.log`：复跑原始日志（含命令/边界/源码哈希/exit code）
- `verify-hashes.py` + `HASHES.csv`：fail-closed 哈希校验
- `REPORT.md`：本文件
