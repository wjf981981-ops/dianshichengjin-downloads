# GPT packet V09 全量 fix10 瘦身包（本地未上传）
父=全量 fix9 5892bb1010b29e9d4582cc15d04079e3b304904e，unsigned，main fix36 不动，NO-GO。
瘦身包（胖包 HTTP 413）：不复制三关原件，REFERENCES.json 引用固定 SHA+分支+run ID：U04 fix67 b59e00810ef498c689b4764f8aeb8b99cca0a31d / v09-u04-fix67-evidence / run51593712131；M03 fix15 3e271d76443d16a3f67d992bb1f29e77ac173530 / v09-m03-fix15-evidence / run51686634906；S06 fix4 1c225a473fc590cc1f150503fa8092910e20044f / v09-s06-fix4-evidence / run51702638894。原件在 GitHub 对应 SHA，请独立回读核验。
修复 V09-FULL-F9-01/F9-02 fix9自身SHA绑定：workflow parent=HEAD^^ 与 checkout 后 fixed=HEAD^ 双精确断言 fix9 5892bb1010b29e9d4582cc15d04079e3b304904e（test "$fixed" = "5892bb1010b29e9d4582cc15d04079e3b304904e"），checkout 后 HEAD=fix10、HEAD^=fix9、HEAD^^=fix8、HEAD^^^=fix7 断言，fetch-depth 30。真实同父 sibling 0d76674320afdd5fb02c97727a9c81bbfeabed31（分支 v09-full-fix9-sibling-probe，父=全量fix8 ebf744d2）负测真跑，旧 sibling 6f6ce24f/79c986fa/da61ce20/ba2b0970/93966de1/c329d719/c0f5f5f9/f95be2fb/eb8e36be 负测保留。
834 修复 GPT 已核实通过不回退：完整ID集合 R001-R025+T001-T809 双向校验、伪ID变异负测、summary JSON 历史/严格四类逐项与 CSV 交叉验证、改数字负测。
834：严格 74/14/1/745=834；历史 749/5/75/5=834；两口径并列不合并，BLOCKED 745 不宣称通过。
本地合并跑日志保留 logs/merged-local-run1.log / run2.log（457+71+70+32=630/0/0，Linux 模拟非真机）。wrapper 两遍与 HASHES 双验数字见 logs/（Linux 模拟，非真机）。
请一次列全静态阻塞；全过才建 audit/v09-full-fix10-rerun 只加 .github/workflows/v09-full-fix10.yml 双 runner，真实 run ID 不许编。
