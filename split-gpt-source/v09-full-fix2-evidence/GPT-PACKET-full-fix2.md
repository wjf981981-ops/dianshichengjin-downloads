# GPT packet V09 全量 fix2 瘦身包（本地未上传）
父=全量 fix1 e05aa94df7981d0268c32c9e385494de77f0c583，unsigned，main fix36 不动，NO-GO。
fix2 胖包 204 文件 5.9M push-files HTTP 413，以 fix1 瘦身包为底：不复制三关原件，REFERENCES.json 引用固定 SHA+分支+run ID：U04 fix67 b59e00810ef498c689b4764f8aeb8b99cca0a31d / v09-u04-fix67-evidence / run51593712131；M03 fix15 3e271d76443d16a3f67d992bb1f29e77ac173530 / v09-m03-fix15-evidence / run51686634906；S06 fix4 1c225a473fc590cc1f150503fa8092910e20044f / v09-s06-fix4-evidence / run51702638894。原件在 GitHub 对应 SHA，请独立回读核验。
修复1 自身SHA绑定：workflow parent=HEAD^^ 与 checkout 后 fixed=HEAD^ 双精确断言 fix1 e05aa94d；真实同父 sibling f95be2fb74d4478a92db20bfb07846dfd0bbefd2（分支 v09-full-fix1-sibling-probe，父=S06 fix4）负测真跑，旧 sibling eb8e36be 负测保留。
修复2 834映射：mapping834/834-mapping-slim.csv（五列瘦身 38,549 字节）+834-mapping-summary.json，探针真解析校验总数/唯一/两口径精确分类数/六项标签差异+变异负测。834：严格 74/14/1/745=834；历史 749/5/75/5=834；两口径并列不合并，BLOCKED 745 不宣称通过。
本地合并跑日志保留 logs/merged-local-run1.log / run2.log（457+71+70+32=630/0/0，Linux 模拟非真机）。wrapper 两遍与 HASHES 双验数字见 logs/（Linux 模拟，非真机）。
请一次列全静态阻塞；全过才建 audit/v09-full-fix2-rerun 只加 .github/workflows/v09-full-fix2.yml 双 runner，真实 run ID 不许编。
