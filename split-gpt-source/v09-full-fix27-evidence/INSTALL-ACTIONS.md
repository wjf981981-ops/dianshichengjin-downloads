# INSTALL-ACTIONS V09 全量 fix27（瘦身包）
静态全过后：从 full-fix27 固定 SHA 建 audit/v09-full-fix27-rerun，
只新增 .github/workflows/v09-full-fix27.yml（与证据 workflow-full-fix27.yml 逐字节一致），
双 runner ubuntu-24.04 + windows-2022，fetch-depth 47，
probe 内部 F23-01/F24-01 注释说明已修正并自查（F26-DOC-01，
ancestor_fullfix23/ancestor23_checkout；evidence 路径
HEAD^:split-gpt-source/v09-full-fix27-evidence/workflow-full-fix27.yml，
错误变量/错误路径负测真跑）：
evidence branch refs/heads/v09-full-fix26-evidence; its tip is asserted
EXACTLY = full-fix26 SHA 704607e5f48b87964f21459ac37792e26df1764f；
full-fix26 sibling 569f1763dc69cd5e4995629df1e1321e70aae6cd branch v09-full-fix26-sibling-probe（父=fix25）。
evidence_blob 路径为本包文件（F24-01 保留）：
installed_blob="$(git rev-parse "HEAD:.github/workflows/v09-full-fix27.yml")"
evidence_blob="$(git rev-parse "HEAD^:split-gpt-source/v09-full-fix27-evidence/workflow-full-fix27.yml")"
test "$installed_blob" = "$evidence_blob"（probe 精确检查两路径与顺序，
错误文件名/删 blob 检查负测真跑），
安装上下文先显式 fetch 远端证据分支（fix26 身份）：
git fetch --no-tags origin "+refs/heads/v09-full-fix26-evidence:refs/remotes/origin/v09-full-fix26-evidence"，
evidence_tip="$(git rev-parse refs/remotes/origin/v09-full-fix26-evidence)"，
test "$evidence_tip" = "704607e5f48b87964f21459ac37792e26df1764f"，
test "$parent" = "$evidence_tip"（parent=HEAD^^=fix26；安装 fixed=HEAD^=fix27
不得与 fix26 tip 比较）；保留 fix25 身份：fetch refs/heads/v09-full-fix25-evidence，
evidence_tip25 精确断言 = 7a3b8d7431c5105ff62596ddabc83a1915df7cad，
test "$ancestor_fullfix25" = "$evidence_tip25"；保留 F24-01：
fetch refs/heads/v09-full-fix24-evidence，evidence_tip24 精确断言 = 39bbfaa1b007fdb7fc5b52e73d7c39c23615fb92，
test "$ancestor_fullfix24" = "$evidence_tip24"；保留 F23-01..F17-01：
fix23..fix17 证据分支同样 fetch、tip 精确断言，安装与
ancestor_fullfix23..ancestor_fullfix17 比较（十代不混。probe 验证
fetch/ref 名/tip 比较位置顺序 + 删 fetch/错误 ref/错误 tip/删比较/
错用 parent/错用 fixed/错序负测），
parent=HEAD^^ 精确断言 fix26 自身 SHA 704607e5f48b87964f21459ac37792e26df1764f，
checkout fix27 后 git checkout --detach "$fixed"、
test "$(git rev-parse HEAD)" = "$fixed"（probe wfOk 精确检查两行及顺序/上下文，F14-01），
HEAD=fix27、fixed=HEAD^ 精确断言同一 SHA
（test "$fixed" = "704607e5f48b87964f21459ac37792e26df1764f"），并 test "$fixed" = "$evidence_tip"，
parent=HEAD^^=fix25 并 test "$parent" = "$evidence_tip25"，
ancestor24_checkout=HEAD^^^=fix24 并 test "$ancestor24_checkout" = "$evidence_tip24"，
ancestor23_checkout=HEAD^^^^=fix23 并 test "$ancestor23_checkout" = "$evidence_tip23"，
ancestor22_checkout=HEAD^^^^^=fix22 并 test "$ancestor22_checkout" = "$evidence_tip22"，
ancestor21_checkout=HEAD^^^^^^=fix21 并 test "$ancestor21_checkout" = "$evidence_tip21"，
ancestor20_checkout=HEAD^^^^^^^=fix20 并 test "$ancestor20_checkout" = "$evidence_tip20"，
ancestor19_checkout=HEAD^^^^^^^^=fix19 并 test "$ancestor19_checkout" = "$evidence_tip19"，
ancestor18_checkout=HEAD^^^^^^^^^=fix18 并 test "$ancestor18_checkout" = "$evidence_tip18"，
ancestor17_checkout=HEAD^^^^^^^^^^=fix17 并 test "$ancestor17_checkout" = "$evidence_tip17"，
并逐级断言 HEAD^=fix26、HEAD^^=fix25、HEAD^^^=fix24
…到 45 个 ^=M03 fix1（F11-01 层级修正保留，probe 逐级检查+错位负测+顺序错置负测）。
fix26 真实同父 sibling 569f1763dc69cd5e4995629df1e1321e70aae6cd 为
v09-full-fix26-sibling-probe（父=fix25）；REFERENCES sibling_negative 与
全部历史 sibling 条目 sha/branch/parent 三字段由 probe refsOk() 精确校验
（V09-FULL-F20-03 保留，改错负测真跑）。
瘦身包不含三关原件；REFERENCES.json 引用 U04 fix67/M03 fix15/S06 fix4
固定 SHA+分支+run ID，独立复核时回读 GitHub 对应 SHA 原件。
834 映射在 mapping834/（slim csv + summary json），探针校验完整
ID 集合 R001-R025+T001-T809 与 summary 交叉数字（GPT 已核实通过）。
