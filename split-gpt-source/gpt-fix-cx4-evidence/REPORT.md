# GPT修复：4复杂度 / HOME路径 / hash负测（2026-12-22）

副本 gpt-fix-cx4（基座 gpt-fix-final），正式版未覆盖、未打包、NO-GO维持。

- 4复杂度清零：images-big __fsc901(cx_own22)+内嵌writeTx回调(cx41) 抽 __bigField/__bigLoadCache/__bigLoadExisting/__bigPrepare/__bigSkip/__bigRow/__bigRunMember/Bill/Ledger/__bigDelete；assistant sanitizeImport回调(cx25) 抽 __sanImportA/B/Img，__fsc102027(cx18) 抽 __badArr/__badObj/__importDataBad。AST gate PASS：own over_limit_own=0（仅第三方qrcode 3项白名单），max_lines=90，logs/ast.log。
- HOME路径清零：split-files.cjs acorn改 ACORN_PATH/require/vendor相对路径（vendor/acorn入包）；probe-equiv改 ORIG_DB/SPLIT_DB环境变量+相对默认；probe-renderer改 PLAYWRIGHT_CORE_PATH/CHROMIUM_PATH环境变量。grep process.env.HOME 与 /home/ 零命中（HASHES/functions除外）。
- hash负测：verify-hashes.py 改 fail-closed（malformed/duplicate/traversal/bad字段/缺失/内容尺寸不符/范围内extra文件全拒，checked=0拒）；neg-test-hashes.py 10/10 PASS（baseline exit0，篡改/同尺寸篡改/删除/extra/重复行/malformed/bad-sha/traversal/缺manifest 全exit1），logs/hash-neg.log。
- 回归：build三版 merged116/files277，verify各6/6，probe-db 67/67，probe-equiv EQUIV PASS，probe-renderer 21/21（Linux headless非真机），文件门禁 oversize=0。
- HASHES.csv 重生成，verify-hashes 实测见 logs/hash-verify.log。
