# V09-S06 fix3 整改报告（本地，未上传）

结论：**NO-GO 维持，不打包、不部署、不合并 main。** 经典版 1.0.89 禁装。
父提交拟 = S06 fix2 `31fb9937ee08948ee0e90f2bbb5129774ab90d6f`
（其父 S06 fix1 `12ba2edfe57534d5a2fe2863eb8ee97437488b04`，再父 M03 fix15 `3e271d76443d16a3f67d992bb1f29e77ac173530`）。
自身 SHA 以远端回读为准，不自引用。

## GPT fix2 结论与本轮修复（只修 S06-F2-01，业务源码不动）

GPT 确认 fix2 三代码阻塞（S06-F1-01/02/03）已修，唯一阻塞
S06-F2-01：workflow 断言错位一级、缺 fix2 自身 SHA 绑定，
W01 同错。本轮只改 workflow + 探针：

- workflow-s06-fix3.yml：审计安装上下文 HEAD=install、
  HEAD^=fix3、parent=HEAD^^ 精确断言 = fix2 自身 SHA
  `31fb9937ee08948ee0e90f2bbb5129774ab90d6f`，ancestor_s06fix1=HEAD^^^ = fix1，HEAD^^^^ =
  M03 fix15，祖先 fix14..fix1 全精确断言，fetch-depth 19，
  双 runner（ubuntu-24.04 + windows-2022）同一步断言；
  删除错位断言。checkout fix3 后 fixed=HEAD^ 精确断言 =
  fix2 SHA，parent=HEAD^^ = fix1，HEAD^^^ = M03 fix15。
- 探针 W01：正向查 fix2 自身 SHA 绑定；负测含错 SHA、
  真实同父 sibling `c088a0b683bb1ca5c9a334e7a1660223474420d4`（分支
  v09-s06-sibling-probe，父 = fix1，与 fix2 同父）替换
  fix2 绑定被拒、真实 sibling b8616def 替换 fix13 绑定
  被拒、fix1/fix15..fix1 冒充 fix2、删 parent/fixed
  断言、单 runner、浅 fetch，全部保留。
- 业务源码不动：source/app 三文件与 fix2 逐字节一致
  （main.js c5c092a7…，rollback-guard.js 309d712f…，
  rollback-manifest.js d7e68506…）；db.js 未动 e3d9d529…。

## 本地验证（Linux headless 模拟，非真机、非独立 Actions）

- wrapper 两遍均 PASS=68 FAIL=0 SKIP=0
  （logs/runner-sim-wrapper-run1.log / run2.log）。
- HASHES 双验见 logs/verify-hashes-dual.log（checked=18）。
- 负向对照 logs/old-code-negative.log 为 fix2 整改前历史
  对照，已标注，非本轮结果。
- 画圈截图 shots/v09-s06-fix3-circled.svg（红圈标 fix2
  自身 SHA 绑定行）。

## 未闭合 BLOCKED

独立 Actions 未跑；Windows 真机/Electron 真崩溃循环、真实
商家旧库、断电中断未验；unsigned；21:41 原始日志缺失；
834 BLOCKED。静态全过前不建 audit 分支、不跑 Actions。
