# V09-S06 fix2 整改报告（本地，未上传）

结论：**NO-GO 维持，不打包、不部署、不合并 main。** 经典版 1.0.89 禁装。
父提交拟 = S06 fix1 `12ba2edfe57534d5a2fe2863eb8ee97437488b04`
（其父 M03 fix15 `3e271d76443d16a3f67d992bb1f29e77ac173530`）。
自身 SHA 以远端回读为准，不自引用。

## GPT fix1 三阻塞与本轮修复（正式源码 2 文件，改前备份 .bak-pre-v09-s06-fix2）

- S06-F1-01 渲染崩溃计数没接入自动回退：`rollback-guard.js`
  新增纯逻辑 `createCrashLoopMonitor`（计时器可注入），
  `main.js` 每次 render-process-gone（非 clean-exit）经监控器
  取消健康计时并计数，达阈值（30 分钟窗口 >=3）立即调用
  `rbBootCheck(false)` 自动回退判定，不只计数弹框等手动；
  判定已回退/阻止不再 reload/弹框。弹框选「重新打开」先经
  `checkBeforeReopen()` 走同一判定，判定阻止不直接 reload。
- S06-F1-02 健康 10 分钟清计数没验证持续健康：只有持续健康
  满 10 分钟才清计数；渲染/致命崩溃取消计时，reload 后
  did-finish-load 重新安排满 10 分钟；计时结束先复位
  `_rbHealthyTimer`（onTimer 同步）再清计数，可再次安排；
  计时进行中重复安排拒绝。探针用假计时器行为级模拟
  崩溃-reload-计时交错（T01/T02/T03），不只查字符串。
- S06-F1-03 无上一锚点手动回退仍进 ROLLBACK：新增
  `rollbackTarget/prevAnchor` 有效锚点判定（版本不同、备份
  存在且与锚点清单完整集合复验一致）。`forceRollback` 无
  有效 prevStable/备份（无锚点、锚点损坏、备份缺失或内容
  不符）明确返回 `no-rollback-target`，保持 COMMITTED，
  不启动回滚事务、不清崩溃计数、不写 rollback-request；
  `rbBootCheck` 对该结果照常启动不 fail-closed。弹框按钮
  先检查锚点：无有效锚点不显示「回退上一版」并明示没有
  可回退的上一版本，点击时再复查。自动判定（checkBoot）
  同步改用有效锚点，备份损坏不进 ROLLBACK。
- `rollback-manifest.js`、`db.js` 未动（db.js e3d9d529…）。
  main.js sha256 c5c092a7…，rollback-guard.js 309d712f…。

## 本地验证（Linux headless 模拟，非真机、非独立 Actions）

- wrapper 两遍均 PASS=65 FAIL=0 SKIP=0
  （logs/runner-sim-wrapper-run1.log / run2.log）：连续渲染
  崩溃+reload 交错达阈值自动判定回退、健康计时中再崩溃
  取消不清计数、计时结束复位可再安排、计时结束后再崩溃
  从零计数、重新打开走判定、无锚点/锚点损坏/备份缺失/
  备份内容损坏手动回退拒绝且 COMMITTED 保持、有效锚点
  手动回退+恢复不丢商家数据、main.js 接线、workflow
  父 SHA（S06 fix1 12ba2edf）绑定正测+负测（含真实同父
  sibling b8616def 替换 fix13 绑定）。
- HASHES 双验见 logs/verify-hashes-dual.log（checked=18）。
- 整改前负向对照 logs/old-code-negative.log：旧代码无监控器/
  无锚点预查，无锚点 forceRollback 进 ROLLBACK 且目标为空。
- 画圈截图 shots/v09-s06-fix2-circled.svg（红圈标自动判定行）。

## 未闭合 BLOCKED

独立 Actions 未跑；Windows 真机/Electron 真崩溃循环、真实
商家旧库、断电中断未验；unsigned；21:41 原始日志缺失；
834 BLOCKED。静态全过前不建 audit 分支、不跑 Actions。
