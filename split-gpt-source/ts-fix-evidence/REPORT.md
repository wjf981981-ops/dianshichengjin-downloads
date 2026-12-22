# 点食成金 TS 缺陷修复证据（库存/支付/金额/IPC）
- 基线 cdce2b7；旧版 index.html sha256 1cc9b2f3... 未动；NO-GO维持，未打包未部署
- 库存：重复SKU先聚合再扣（3+3对库存5不再扣成负数）、负数/小数qty拒、upsert校验、返回副本
- 支付：同幂等键不同金额/订单/方式报idempotency_conflict（不再静默回旧单）、重复payment id拒、小数金额拒、退款幂等键（重放不重复退、异额冲突）、非paid状态拒退
- 金额：percentOf负金额/NaN/超2位小数pct拒、BigInt防溢出、formatYuan整数运算、会员价>原价拒（不再反向加价）
- IPC：全部通道运行时校验（类型擦除后不信任req）、sender钉死本地renderer主框架（远程/子框架/缺失拒）、桌台持久board（伪造快照不能重置占用桌）、charge重放复用原id、refund必填幂等键
- 验证 Linux headless：tsc typecheck PASS；node:test 23/23 PASS（原18+新增5组负向）；diff.patch 7文件
- 未做：UI全模块、SQLite、Electron/Windows真机、真支付/真打印、打包。待GPT复核
