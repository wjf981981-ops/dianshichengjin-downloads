# V09-S06 fix1 整改报告（本地，未上传）

结论：**NO-GO 维持，不打包、不部署、不合并 main。** 经典版 1.0.89 禁装。
父提交拟 = M03 fix15 `3e271d76443d16a3f67d992bb1f29e77ac173530`
（静态+双 runner 已过，run 51686634906 success）。自身 SHA 以远端回读为准，不自引用。

## S06 缺口（整改前，logs/old-code-negative.log 实证）

U04 健康守卫只覆盖未确认新版（pending）：已 COMMITTED 健康版
崩溃时 `noteCrash` 无 pending 直接空转；`markGood` 覆盖 stable
锚点且不落 backup，上一版无锚点可回；渲染崩溃循环只有弹框
手动按钮。整改前探针：健康版崩溃 x3 后 checkBoot=ok，无回退。

## 整改（只修 S06，正式源码 2 文件，改前已备份 .bak-pre-v09-s06-fix1）

- `rollback-guard.js`（sha256 8cbe6dd7…）：上一稳定锚点与崩溃
  计数放独立文件 `version-prev-stable.json` /
  `version-crash-loop.json`，不改 version-health.json schema
  （回退旧版读状态不因新字段判损坏）；旧版无此二文件=无标记
  兼容。`markGood` 提交前保留上一锚点并给新版落稳定备份。
  `noteCrash` 对已提交健康版按 30 分钟窗口计数；`checkBoot`
  窗口内 >=3 次且上一锚点备份存在 -> 恢复上一锚点进既有
  真实回滚链（restore/completeRollback 复验）；无锚点/备份
  缺失不回退不 fail-closed、不碰商家数据。`forceRollback`
  手动入口同样恢复上一锚点。计数文件损坏只重新计数。
- `main.js`（sha256 51db6be9…）：渲染崩溃循环超限也计数；
  健康运行满 10 分钟才清计数（防加载后崩溃每轮清零）；
  主进程致命崩溃原有计数、弹框「回退上一版」手动入口保留。
- `rollback-manifest.js`、`db.js` 未动（db.js e3d9d529…）。

## 本地验证（Linux headless 模拟，非真机、非独立 Actions）

- wrapper 两遍均 PASS=47 FAIL=0 SKIP=0
  （logs/runner-sim-wrapper-run1.log / run2.log）：健康标记+
  上一锚点、单次崩溃不回退、循环触发回退、回退恢复不丢
  商家数据、旧版无标记兼容、窗口过期、健康清计数、手动
  回退、计数文件损坏、main.js 接线、workflow 父 SHA 绑定
  正测+负测（含真实同父 sibling b8616def 替换 fix13 绑定）。
- HASHES 双验见 logs/verify-hashes-dual.log。
- 画圈截图 shots/v09-s06-fix1-circled.svg。

## 未闭合 BLOCKED

独立 Actions 未跑；Windows 真机/Electron 真崩溃循环、真实
商家旧库、断电中断未验；unsigned；21:41 原始日志缺失；
834 BLOCKED。静态全过前不建 audit 分支、不跑 Actions。
