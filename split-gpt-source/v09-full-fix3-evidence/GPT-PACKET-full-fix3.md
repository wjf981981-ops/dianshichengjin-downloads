# GPT packet V09 全量 fix3 瘦身包（本地未上传）
父=全量 fix2 cd98b835bff23ee8090b0a9b5054e3c969c779c0，unsigned，main fix36 不动，NO-GO。
瘦身包（胖包 HTTP 413）：不复制三关原件，REFERENCES.json 引用固定 SHA+分支+run ID：U04 fix67 b59e00810ef498c689b4764f8aeb8b99cca0a31d / v09-u04-fix67-evidence / run51593712131；M03 fix15 3e271d76443d16a3f67d992bb1f29e77ac173530 / v09-m03-fix15-evidence / run51686634906；S06 fix4 1c225a473fc590cc1f150503fa8092910e20044f / v09-s06-fix4-evidence / run51702638894。原件在 GitHub 对应 SHA，请独立回读核验。
修复1 fix2自身SHA绑定：workflow parent=HEAD^^ 与 checkout 后 fixed=HEAD^ 双精确断言 fix2 cd98b835；真实同父 sibling c0f5f5f9204745d45374d2f550f41521da8764e9（分支 v09-full-fix2-sibling-probe，父=全量fix1 e05aa94）负测真跑，旧 sibling f95be2fb/eb8e36be 负测保留，fetch-depth 23。
修复2 834完整ID集合 R001-R025+T001-T809 双向校验，伪ID变异负测。
修复3 summary JSON 历史/严格四类逐项与 CSV 交叉验证，改数字负测。
834：严格 74/14/1/745=834；历史 749/5/75/5=834；两口径并列不合并，BLOCKED 745 不宣称通过。
本地合并跑日志保留 logs/merged-local-run1.log / run2.log（457+71+70+32=630/0/0，Linux 模拟非真机）。wrapper 两遍与 HASHES 双验数字见 logs/（Linux 模拟，非真机）。
请一次列全静态阻塞；全过才建 audit/v09-full-fix3-rerun 只加 .github/workflows/v09-full-fix3.yml 双 runner，真实 run ID 不许编。
