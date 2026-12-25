# GPT packet V09 全量 fix14 瘦身包（本地未上传）
父=全量 fix13 ba6085767515af4c1cbe695560397a88cd220fe9，unsigned，main fix36 不动，NO-GO。
瘦身包（胖包 HTTP 413）：不复制三关原件，REFERENCES.json 引用固定 SHA+分支+run ID：U04 fix67 b59e00810ef498c689b4764f8aeb8b99cca0a31d / v09-u04-fix67-evidence / run51593712131；M03 fix15 3e271d76443d16a3f67d992bb1f29e77ac173530 / v09-m03-fix15-evidence / run51686634906；S06 fix4 1c225a473fc590cc1f150503fa8092910e20044f / v09-s06-fix4-evidence / run51702638894。原件在 GitHub 对应 SHA，请独立回读核验。
修复 V09-FULL-F13-01：fix13自身SHA绑定 workflow parent=HEAD^^ 与 checkout 后 fixed=HEAD^ 双精确断言 fix13 ba6085767515af4c1cbe695560397a88cd220fe9（test "$fixed" = "ba6085767515af4c1cbe695560397a88cd220fe9"），探针正测+删 parent/fixed 自身断言负测+错SHA负测，fetch-depth 34。修复 V09-FULL-F13-02：真实同父 sibling 1e06473dda40f681127711d48d2c3813d273ce0e（分支 v09-full-fix13-sibling-probe，父=全量fix12 95f04bfa）负测真跑，旧 sibling e42013a5/4f976b19/2977c50b/0d766743/6f6ce24f/79c986fa/da61ce20/ba2b0970/93966de1/c329d719/c0f5f5f9/f95be2fb/eb8e36be 负测保留。祖先逐级层级（F11-01）保留顺延：checkout 后 HEAD^=fix13、HEAD^^=fix12、HEAD^^^=fix11、HEAD^^^^=fix10 逐级断言到 32 个 ^=M03 fix1，安装祖先同样逐级，probe 按层级逐项检查+错位负测真跑。
834 修复 GPT 已核实通过不回退：完整ID集合 R001-R025+T001-T809 双向校验、伪ID变异负测、summary JSON 历史/严格四类逐项与 CSV 交叉验证、改数字负测。
834：严格 74/14/1/745=834；历史 749/5/75/5=834；两口径并列不合并，BLOCKED 745 不宣称通过。
本地合并跑日志保留 logs/merged-local-run1.log / run2.log（457+71+70+32=630/0/0，Linux 模拟非真机）。wrapper 两遍与 HASHES 双验数字见 logs/（Linux 模拟，非真机）。
请一次列全静态阻塞；全过才建 audit/v09-full-fix14-rerun 只加 .github/workflows/v09-full-fix14.yml 双 runner，真实 run ID 不许编。
