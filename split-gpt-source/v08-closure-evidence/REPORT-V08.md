# V08 上游锁定/重建映射证据报告

老公已批准运行 clone 脚本。NO-GO 维持，不自称 V08 通过，不打包；证据已上传待GPT复核。

- 基准：8e831bf9387c0915377b1dc1798beefd52ab0761（sparse clone 直接 checkout detach，HEAD 一致，porcelain 0）
- 路径：split-gpt-source/v08-closure-evidence/（本地 ~/workspace/proactivity/v08-closure/staging/ 下）

## 逐项结果（实际运行）

| 项 | 结果 | 证据 |
|---|---|---|
| V08-01 clone baseline HEAD+clean | PASS | HEAD=8e831bf9387c0915377b1dc1798beefd52ab0761 porcelain=0 |
| V08-02a input lock record created (per-file SHA, tree SHA) | PASS | inputs=258 files deep2app_tree=36034d2fa1cd6620 audit_tree=9a812477d84f3045 acorn=8.19.2 |
| V08-02b build inputs pinned to commit in baseline repo | FAIL | split-deep2-source present at baseline but build expects ../split-deep2; audit-fail-fix absent; no lockfile; manifest base has no SHA |
| V08-02c acorn dependency pinned | FAIL | actual acorn 8.19.2 via absolute local fallback; no package.json/lockfile in split-gpt-source |
| V08-03 original->split per-file SHA mapping | PASS | 286 rows (app271+tests6+root9); build script=1; build-generated=5; generated/extracted by build-gpt.cjs (products from-*)=19; identical-to-audit-fail-fix=5; identical-to-deep2=227; modified-from-deep2 (probe path rewrite)=3; modified-from-deep2 (products extraction/loader/INDEX/mm/CTX)=22; new probe=1; push artifact (not build output)=3 |
| V08-03b monolith original locked to commit | FAIL | not in repo; index match=False main match=False db match=True (local original drifted since split) |
| V08-04a rebuild from baseline clone alone | BLOCKED | exit=1 missing ../split-deep2 (and audit-fail-fix); see logs/rebuild-A-repo-only.log |
| V08-04b rebuild with deep2 renamed, no audit input | BLOCKED | exit=1 missing ../audit-fail-fix; see logs/rebuild-B-deep2-only.log |
| V08-04c independent rebuild (build-generated scope) vs clone | PASS | exit=0 compared=281 mismatch=0 (app271+tests5+root-generated5) |
| V08-04d full tree reproducible by build alone | FAIL | tests/probe-boundaries.cjs present in clone, absent after rebuild, 0 references in build-gpt.cjs: manual post-build addition, not generated |

| V08-05 gate+neg-test rerun | PASS | gate 21/21 exit 0 自洽且 FAIL/BLOCKED 未藏；负测 7/7 篡改被拒；rerun_v08.py 全新 sparse clone 直接 checkout 基准复跑，原始日志 logs/rerun-entry-raw.log |

## 缺口结论（如实）

1. **build 输入未锁 commit（FAIL）**：build-gpt.cjs 写死 `../split-deep2` + `../audit-fail-fix`；
   基准仓库里是 `split-deep2-source/`（改名可达），`audit-fail-fix` 6 个输入文件（mm 四分+入口+CTX.md）
   **不在仓库**，只有本地 ~/workspace/proactivity/audit-fail-fix；manifest.json 的 base 只有
   "split-deep2" 无 SHA；无 lockfile。本包 INPUT-LOCK.json + input-files.csv（258 文件逐文件 SHA、
   tree SHA）是锁定记录，但尚未提交进仓库，GPT 凭基准 clone 仍无法独立重建（04a/04b BLOCKED，原始日志在 logs/）。
2. **acorn 未锁（FAIL）**：实际 8.19.2，经绝对路径回退 code-scan-20261221/node_modules 解析；
   split-gpt-source 无 package.json/lockfile。
3. **原版→拆分逐文件映射已做（PASS）**：mapping-original-to-split.csv 286 行
   （app 271 + tests 6 + 根 9）：与 deep2 逐字相同 227、由 deep2 修改 22（products 抽取源文件 19
   + loader + products/INDEX + multi-machine 被 audit 版覆盖）、与 audit-fail-fix 相同 5
   （mm 四文件 + CTX.md）、build 新生成 products/from-* 19、根生成文件 5、探针改写 3、
   新探针 1、构建脚本 1、推送产物 3；ancestor 列追到 split-deep-source/split20-source 同名文件 SHA。
4. **单体原版未锁（FAIL）**：.dscj-build 原版不在仓库；拆分时报告哈希 index c2935480…/main 281c87c7…
   与当前本地原版已不一致（db 4c7ce757… 仍一致），见 monolith-original.json。原版已漂移，不能拿当前原版冒充拆分输入。
5. **独立重建（生成范围 PASS / 全树 FAIL）**：隔离目录实跑 build-gpt.cjs（deep2 取自 clone、
   audit 6 文件取本地、acorn 本地回退）exit 0，生成范围 281 文件与 clone 逐字节一致、0 不一致
   （rebuild-diff.csv）；但 tests/probe-boundaries.cjs 是构建后手工加入（build 脚本 0 引用），
   重建缺失——全树不可由 build 单独复现。

## GPT 复跑

sparse clone 后 checkout 基准（须含 split-gpt-source + split-deep2-source），然后：
  python3 gate-v08.py --clone <repo>
  python3 neg-test.py --clone <repo>
  python3 verify-hashes.py
gate PASS 只证明证据自洽；V08 本身含 FAIL/BLOCKED，正式放行维持 NO-GO。
下一步（须父级/老公定）：把 audit-fail-fix 6 文件 + INPUT-LOCK 提交进仓库、build 输入路径与仓库名对齐、
acorn 锁版本、probe-boundaries 纳入 build 或登记为手工文件，再谈独立重建闭环。

Rerun: python3 rerun_v08.py --out rerun-out
