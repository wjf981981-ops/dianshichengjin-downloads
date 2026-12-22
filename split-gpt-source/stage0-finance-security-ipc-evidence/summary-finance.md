# Stage0 账务证据汇总（finance）

- 运行时间：2026-12-22 20:05 CST（Asia/Shanghai）
- 对象：正式源码 `~/workspace/.dscj-build/app/` 当前文件
  - `index.html` sha256 `1cc9b2f3dd7b11178fecf8bfdd14112a3e05994c1b54116841a7e633548d83c8`（5,672,140 字节，mtime 2026-12-22 08:49 UTC）
  - `db.js` sha256 `9a50182c017baec34714c95f6e7eaa685ae3e8d36873fdd58705836745256589`（253,789 字节）
  - `main.js` sha256 `5c6fa559791ac5b597759d02684411acd480605184d9010547e7d62802c6855b`（运行前后哈希一致，未改正式源码/数据；未打包、未部署）
- 环境：Linux headless，Node v24.22.1；checkout 用 headless Chromium 打开 `file://` 正式 `index.html`
- 边界：非真机（非 Windows/Android 实机）、非真支付/真退款/真打印；fund/deposit/pay 为假环境抽真实函数 eval，transfer 为抽函数 + 临时 sqlite 库，checkout 为浏览器内模拟结账。探针内无 blocked 项；真支付/真机属探针范围外，未计入 blocked，也不计 pass。

## 结果总表

| 探针 | pass | fail | blocked | exit code | 日志 |
|---|---|---|---|---|---|
| fund-compliance | 29 | 0 | 0 | 0 | logs/finance-fund-compliance.log |
| deposit-flow | 25 | 0 | 0 | 0 | logs/finance-deposit-flow.log |
| transfer-batch | 23 | 0 | 0 | 0 | logs/finance-transfer-batch.log |
| checkout-actual0 | 19 | 0 | 0 | 0 | logs/finance-checkout-actual0.log |
| pay-refund | 20 | 0 | 0 | 0 | logs/finance-pay-refund.log |
| **合计** | **116** | **0** | **0** | 全部 0 | |

各探针汇总行原文：fund `RESULT 29/29`；deposit `RESULT 25/25 pass, 0 fail`；transfer `TOTAL 23/23`；checkout `TOTAL pass=19 fail=0`（另 `pageerrors=0`）；pay-refund `20/20`。与各探针 2026-12-21 的 probe-post.log 项数一致（29/25/23/19/20），本次对当前正式源码复跑仍全过。

## 失败项

无。5 份日志均无 `FAIL` 行，本阶段未修任何源码（只取证）。

## 用法与隔离方式（逐探针）

- fund-compliance `probe.cjs [index.html路径]`（默认即正式路径）：显式传参正式 `index.html`，只读抽函数 eval，假通道/假云端响应。
- deposit-flow `probe.cjs [index.html路径]`（默认即正式路径）：显式传参正式 `index.html`，只读抽函数 eval + 调用点静态核查。
- pay-refund `probe.cjs [index.html路径]`（默认即正式路径）：显式传参正式 `index.html`，只读抽函数 eval，假通道可控响应。
- transfer-batch `probe.cjs` 无参数，硬编码 `APP=$HOME/workspace/.dscj-build/app`（正式源码），临时 DB 用 `mkdtemp` 建在探针所在目录。为不污染原探针目录，未改动地复制到 `/tmp/stage0-finance-45J9qe/transfer-batch/` 运行（复制件与原件 sha256 一致，记在日志头），临时 DB 落在该 /tmp 副本目录，跑完已清理；原目录无 `tmpdb-*` 残留。
- checkout-actual0 `probe.mjs` 无参数，经 `../final-accept-20261219/run.mjs` 用 headless Chromium 打开 `$HOME/workspace/.dscj-build/app/index.html`，且会把截图与 `probe-<TAG>.log` 写回探针目录。为不覆盖原有截图/log，未改动地复制 probe 与 run.mjs 到 /tmp 假 HOME（`index.html` 符号链接指向正式文件，Chromium 取自真实 `~/.cache` 符号链接；复制件与原件 sha256 一致，记在日志头），`TAG=stage0` 运行；浏览器 profile `/tmp/prof-actual0-*`、截图（176,776 字节）与 probe-stage0.log 均在 /tmp 隔离区，跑完已清理，原探针目录截图/log 的 mtime 仍为 2026-12-21，未被触碰。

## 说明

- 本汇总只证明上述 116 项探针断言在当前正式源码、Linux headless 隔离环境下通过；不证明真机、真支付通道、真打印、多机并发等范围外事项。
- 每份 `logs/finance-*.log` 头部记录了命令、源码哈希、隔离方式与边界，尾部记录 exit code，中间为探针原始输出。
