# GPT修复：文件门禁90 / 残9 AST / 占位 / 绝对路径 / functions.csv / hash（2026-12-22）

副本 gpt-fix-final（基座 func-split-622 SHA130c1f4 后第二轮），正式版未覆盖、未打包、NO-GO维持。

- 文件门禁：90超限文件全拆，oversize=0（JS/HTML≤500、CSS≤600，logs/file-gate.log）；merges 116组。
- 占位分片：28个43/47B占位删除并摘merges引用，build三版merged116/files277，verify各6/6。
- 绝对路径：engine/recount/check-ast的绝对路径清零，acorn走ACORN_PATH/require/vendor相对路径。
- 残9 AST：functions.csv全25198函数（check-ast.cjs可复跑，parse_failures=0，max_lines=90）；误报lanBlocked/safeLink（qrGenContent拆分后旧checker不再报）、第三方qrcode5入CODE_EXCEPTIONS.json（带sha256）、真残images-big __fsc901 cx64。
- AST新发现漏报：assistant part-03回调cx_own25、__fsc102027 cx_own18，及images-big内嵌回调cx41——自有own超限共4行，未宣称清零，下一批拆。
- probe-db 67/67、probe-equiv EQUIV PASS、probe-renderer 21/21（Linux headless非真机）。
- HASHES.csv + verify-hashes.py（跳自引用行）实测见logs/hash-verify.log。
