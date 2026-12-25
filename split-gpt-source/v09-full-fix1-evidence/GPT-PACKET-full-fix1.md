# GPT packet V09 全量 fix1 瘦身包（本地未上传）
父=S06 fix4 1c225a473fc590cc1f150503fa8092910e20044f，unsigned，main fix36 不动，NO-GO。
原全量包 202 文件 5.9M push-files HTTP 413 上传失败，改瘦身包：不复制三关原件，REFERENCES.json 引用固定 SHA+分支+run ID：U04 fix67 b59e00810ef498c689b4764f8aeb8b99cca0a31d / v09-u04-fix67-evidence / run51593712131；M03 fix15 3e271d76443d16a3f67d992bb1f29e77ac173530 / v09-m03-fix15-evidence / run51686634906；S06 fix4 1c225a473fc590cc1f150503fa8092910e20044f / v09-s06-fix4-evidence / run51702638894。原件在 GitHub 对应 SHA，请独立回读核验。
本地合并跑日志保留 logs/merged-local-run1.log / run2.log（457+71+70+32=630/0/0，Linux 模拟非真机）。
834：严格 74/14/1/745=834；历史 749/5/75/5=834；两口径并列不合并，逐项映射见 v09-closure。
真实同父 sibling eb8e36beb5452adb6d40f3f57ba45d965d197ed2（分支 v09-s06-fix4-sibling-probe，父=S06 fix3 39ae26a3）探针 F01 负测真跑。
本地 wrapper 两遍 PASS=38 FAIL=0 SKIP=0，HASHES 双验 checked=16 mismatch=0（Linux 模拟，非真机）。
请一次列全静态阻塞；全过才建 audit/v09-full-fix1-rerun 只加 .github/workflows/v09-full-fix1.yml 双 runner，真实 run ID 不许编。
