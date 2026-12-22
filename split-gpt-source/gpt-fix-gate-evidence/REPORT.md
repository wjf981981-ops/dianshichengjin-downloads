# GPT整改：门禁证据 / 例外校验 / acorn回退 / 差分测试（2026-12-22）

基座 e160a32（gpt-fix-cx4），副本 gpt-fix-gate。正式源码未集成、未打包、未部署，NO-GO维持，待GPT复核+独立Actions。

## 1. 文件规模门禁证据（check-file-size.cjs，logs/file-gate.log + file-gate.csv）
- 扫描 app/ 全部 430 文件（js331/html3/css56/md40），逐文件输出 path/type/lines/limit/verdict。
- 阈值 js≤500 html≤500 css≤600；checked=390，excluded=40（.md 非代码资产，逐项列明理由），failures=0，退出码0。
- 负测：501行js、601行css 均 exit1 并列 FAILURE（logs/gate-neg.log）。

## 2. 第三方例外校验（check-ast.cjs loadExceptions）
- 不再按路径自动豁免：读取 CODE_EXCEPTIONS.json，逐项核对路径/sha256/字节数/license，任一不符 exit2 fail-closed。
- qrcode 例外补 license=MIT、version=1.0.0；实测 EXCEPTION-OK bytes=20052 sha256=92fe6d86… license=MIT（logs/ast.log）。
- AST gate PASS：331文件、25214函数、parse_failures=0、max_lines=90、own over_limit_own=0（仅第三方qrcode 3项）。
- 负测：sha篡改/大小篡改/license缺失/文件内容同尺寸篡改 均 exit2（logs/gate-neg.log）。

## 3. engine.cjs acorn 回退
- 加载顺序 ACORN_PATH → require('acorn') → 仓库内 vendor/acorn/dist/acorn.js（相对 __dirname）。
- 负测：干净环境（无NODE_PATH、cwd=/tmp、全局acorn不可达）engine.parse 成功（logs/gate-neg.log INFO no-global-acorn）。
- 顺带 probe-db.cjs 硬编码 HOME 路径改相对 dist（PROBE_DB_APP 可覆盖）；脚本 grep /home/ 与 process.env.HOME 零命中（app/diff 除外）。

## 4. 4函数差分测试（diff-test.cjs，logs/diff-test.log，62/62 PASS）
- 原件 diff/original-images-big.js、diff/original-assistant-input.js（cx4前 gpt-fix-final）；源码差异 diff/*.patch。
- 映射：__fsc901+writeTx回调 → __bigField/__bigLoadCache/__bigLoadExisting/__bigPrepare/__bigSkip/__bigRow/__bigRunMember/Bill/Ledger/__bigDelete；sanitizeImport回调 → __sanImportA/B/Img；__fsc102027谓词 → __importDataBad/__badArr/__badObj。
- sanitizeImport 10例（含__proto__/constructor、数值字符串、status、shape/id/color、data:image、外部图、嵌套数组/对象）新旧输出一致、无原型污染。
- __importDataBad 13例分支一致。__fsc901 8场景（会员/账单/流水、已删/空id、归档cutoff、hash未变更跳过+删旧、changedFields跳过、cache路径、截断、空）stats/SQL run/select/cache 全一致；db异常传播一致。
- 闭包：L/F 对象显式传递；this/arguments 经原 dispatcher 未改；4函数均非 async/generator（AST核验）。

## 回归（Linux headless，非真机）
- build三版 merged116/files277；verify各6/6；probe-db 67/67；probe-equiv EQUIV PASS；probe-renderer 21/21。
- hash负测 10/10；gate负测 9/9；HASHES.csv verify 见 logs/hash-verify.log。
- workflow-gate.yml 已备（fail-closed+artifact），需GPT装到审计分支 .github/workflows/ 后独立复跑；本包无Actions记录，不宣称独立通过。
