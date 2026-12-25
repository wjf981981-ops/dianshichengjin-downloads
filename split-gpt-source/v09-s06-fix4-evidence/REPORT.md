# V09-S06 fix4 整改报告（本地，未上传）

结论：**NO-GO 维持，不打包、不部署、不合并 main。** 经典版 1.0.89 禁装。
父提交拟 = S06 fix3 `39ae26a30f3d6bb087313a45eaf610cb8fe9fc23`
（其父 S06 fix2 `31fb9937ee08948ee0e90f2bbb5129774ab90d6f`，再父 S06 fix1
`12ba2edfe57534d5a2fe2863eb8ee97437488b04`，再父 M03 fix15
`3e271d76443d16a3f67d992bb1f29e77ac173530`）。
自身 SHA 以远端回读为准，不自引用。

## GPT fix3 结论与本轮修复（只修 S06-F3-01，业务源码不动）

GPT 唯一阻塞 S06-F3-01：安装上下文没精确锁定 fix3 自身
SHA。本轮只改 workflow + 探针：

- workflow-s06-fix4.yml：审计安装上下文 HEAD=install、
  HEAD^=fix4、parent=HEAD^^ 精确断言 = fix3 自身 SHA
  `39ae26a30f3d6bb087313a45eaf610cb8fe9fc23`，HEAD^^^ = fix2，
  HEAD^^^^ = fix1，HEAD^^^^^ = M03 fix15，祖先 fix14..fix1
  全精确断言，fetch-depth 20，双 runner（ubuntu-24.04 +
  windows-2022）同一步断言。checkout fix4 后
  fixed=HEAD^ 精确断言 = fix3 自身 SHA `39ae26a30f3d6bb087313a45eaf610cb8fe9fc23`，
  parent=HEAD^^ = fix2 `31fb9937ee08948ee0e90f2bbb5129774ab90d6f`，
  HEAD^^^ = fix1，HEAD^^^^ = M03 fix15。
- 探针 W01：正向查 fix3 自身 SHA 绑定；负测含错 SHA、
  真实同父 sibling `33d34f57550bb8a292ebfd312098f18007de37bb`
  （分支 v09-s06-fix3-sibling-probe，父 = fix2，与 fix3
  同父）替换 fix3 绑定被拒、旧 sibling c088a0b6 替换 fix2
  绑定被拒、真实 sibling b8616def 替换 fix13 绑定被拒、
  fix2/fix1/fix15..fix1 冒充 fix3、删 parent/fixed 断言、
  单 runner、浅 fetch，全部保留。
- 业务源码不动：source/app 三文件与 fix3 逐字节一致
  （main.js c5c092a7…，rollback-guard.js 309d712f…，
  rollback-manifest.js d7e68506…）；db.js 未动 e3d9d529…。

## 本地验证（Linux headless 模拟，非真机、非独立 Actions）

- wrapper 两遍均 PASS=70 FAIL=0 SKIP=0
  （logs/runner-sim-wrapper-run1.log / run2.log）。
- HASHES 双验见 logs/verify-hashes-dual.log（checked=18）。
- 负向对照 logs/old-code-negative.log 为 fix2 整改前历史
  对照，已标注，非本轮结果。
- 画圈截图 shots/v09-s06-fix4-circled.svg（红圈标 fix3
  自身 SHA 绑定行）。

## 未闭合 BLOCKED

独立 Actions 未跑；Windows 真机/Electron 真崩溃循环、真实
商家旧库、断电中断未验；unsigned；21:41 原始日志缺失；
834 BLOCKED。静态全过前不建 audit 分支、不跑 Actions。
