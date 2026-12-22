# Stage0 账务/安全/IPC 证据（2026-12-22）

老公 20:04 CST 批准按 Gemini Stage0 先行。本包只取证：不改正式源码、
不打包、不部署、不合并 main，NO-GO 维持，不自称通过，等 GPT 独立复核。
契约冻结见 CONTRACT-FREEZE.md（正式源码六文件 sha256 锁定）。

## 账务（summary-finance.md，logs/finance-*.log）
5 探针全 exit 0，合计 116 pass / 0 fail / 0 blocked：
fund-compliance 29、deposit-flow 25、transfer-batch 23、
checkout-actual0 19（pageerrors=0）、pay-refund 20。
对象为正式 index.html/db.js 当前文件，假通道/假环境/隔离临时 DB；
真支付/真退款/真机范围外，未计 pass 也不计 blocked。

## 安全（summary-security.md，logs/security-*.log）
- admin-secret 18/18、gemini preload 10/10、backup-restore 16/16、
  audit189 67/67，全 exit 0；静态核查 38/38。
- gemini probe2 FAIL：19 pass / 3 fail，exit 1。10 万级加密备份恢复
  backup_corrupt + 连带失败（根因未查，只登记）；first-load passHash
  为探针旧预期过时（现行已哨兵化）。小数据备份恢复全过。
- pay secret 哨兵脱敏、备份 AES-256-GCM、passHash 哨兵、
  remember-get 未登录不下发均生效；已验真会话可取明文 pw、
  已验真管理员保留 passHash、LAN 明文已接受风险，均如实登记。
- 日志无任何密钥值。

## IPC（summary-ipc.md，logs/ipc-*.log）
- 探针 548 PASS / 0 FAIL / 15 BLOCKED（exit 0，判定以 TALLY 为准）。
  测的是 V06 修复后拆分源码等价重组（拼装方式 summary 明示），
  非已发布产物；正式版靠静态核查 13/13 锚定。
- 正式 main 90 通道 0 重复、preload 106/95/18 bridges 无通用透传、
  sender 钉死、pay-sign/verify 与钱箱验真会话。
- 15 BLOCKED 为真硬件/真网络/真 Windows，清单见 summary。
- 观察项 dscj-print-agent-token-rotate preload 无引用，登记未修。

## 独立复跑
workflow-stage0.yml 供 GPT 装审计分支：固定 SHA checkout 断言 →
verify-hashes fail-closed → tally 断言（账务 116/0、安全失败项在场、
IPC 548/0/15）→ artifact 上传日志。探针全量复跑需正式源码快照，
本包未含，不宣称 Actions 已复跑探针。

## 边界
Linux headless / mock Electron / node:sqlite，非真机、非真支付、
非 better-sqlite3。Stage1（equiv/renderer Actions）与 Stage2 正式集成
不在本包范围，未提前开始。
