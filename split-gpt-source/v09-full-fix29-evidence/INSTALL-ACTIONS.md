# INSTALL-ACTIONS V09 全量 fix29（瘦身包）
静态全过后：从 full-fix29 固定 SHA 建 audit/v09-full-fix29-rerun，
只新增 .github/workflows/v09-full-fix29.yml（与证据 workflow-full-fix29.yml 逐字节一致），
双 runner ubuntu-24.04 + windows-2022，fetch-depth 49，
F28-PROBE-01：probe wfOk() 约束 checkout 后五步顺序
HEAD 检查 → fixed 重赋值 → fixed 精确 SHA → fixed=tip → HEAD^ 精确断言，
4 条相邻交换移位负测真跑。
fix28 自身身份绑定（惯例顺延）：
refs/heads/v09-full-fix28-evidence; its tip is asserted EXACTLY =
full-fix28 SHA 9ddbd113358362a40890dc050406d330579db535；
full-fix28 sibling ca1d8a6cfba5f977813078b7619a10f802331fd4 branch v09-full-fix28-sibling-probe（父=fix27）。
evidence_blob 路径为本包文件（F24-01 保留）：
installed_blob="$(git rev-parse "HEAD:.github/workflows/v09-full-fix29.yml")"
evidence_blob="$(git rev-parse "HEAD^:split-gpt-source/v09-full-fix29-evidence/workflow-full-fix29.yml")"
test "$installed_blob" = "$evidence_blob"（probe 精确检查两路径与顺序，
错误文件名/删 blob 检查负测真跑），
安装上下文先显式 fetch 远端证据分支（fix28 身份）：
git fetch --no-tags origin "+refs/heads/v09-full-fix28-evidence:refs/remotes/origin/v09-full-fix28-evidence"，
evidence_tip="$(git rev-parse refs/remotes/origin/v09-full-fix28-evidence)"，
test "$evidence_tip" = "9ddbd113358362a40890dc050406d330579db535"，
test "$parent" = "$evidence_tip"（parent=HEAD^^=fix28；安装 fixed=HEAD^=fix29
不得与 fix28 tip 比较）；保留 fix27 身份：fetch refs/heads/v09-full-fix27-evidence，
evidence_tip27 精确断言 = 6d998b9a0d2ab8b87cef7091cfa618f5dcba6955，
test "$ancestor_fullfix27" = "$evidence_tip27"；保留 fix26 身份：
fetch refs/heads/v09-full-fix26-evidence，
evidence_tip26 精确断言 = 704607e5f48b87964f21459ac37792e26df1764f，
test "$ancestor_fullfix26" = "$evidence_tip26"；保留 fix25 身份与 F24-01..F17-01：
fix25..fix17 证据分支同样 fetch、tip 精确断言，安装与
ancestor_fullfix25..ancestor_fullfix17 比较（十二代不混。probe 验证
fetch/ref 名/tip 比较位置顺序 + 删 fetch/错误 ref/错误 tip/删比较/
错用 parent/错用 fixed/错序负测），
parent=HEAD^^ 精确断言 fix28 自身 SHA 9ddbd113358362a40890dc050406d330579db535，
checkout fix29 后五步顺序（F28-PROBE-01，probe wfOk 按位置严格约束）：
git checkout --detach "$fixed"、
test "$(git rev-parse HEAD)" = "$fixed"（HEAD 检查）、
fixed="$(git rev-parse HEAD^)"（fixed 重赋值，HEAD=fix29）、
test "$fixed" = "9ddbd113358362a40890dc050406d330579db535"（fixed 精确 SHA）、
test "$fixed" = "$evidence_tip"（fixed=tip）、
test "$(git rev-parse HEAD^)" = "9ddbd113358362a40890dc050406d330579db535"（HEAD^ 精确断言），
parent=HEAD^^=fix27 并 test "$parent" = "$evidence_tip27"，
ancestor26_checkout=HEAD^^^=fix26 并 test "$ancestor26_checkout" = "$evidence_tip26"，
ancestor25_checkout=HEAD^^^^=fix25 并 test "$ancestor25_checkout" = "$evidence_tip25"，
ancestor24_checkout=HEAD^^^^^=fix24 并 test "$ancestor24_checkout" = "$evidence_tip24"，
ancestor23_checkout=HEAD^^^^^^=fix23 并 test "$ancestor23_checkout" = "$evidence_tip23"，
ancestor22_checkout=HEAD^^^^^^^=fix22 并 test "$ancestor22_checkout" = "$evidence_tip22"，
ancestor21_checkout=HEAD^^^^^^^^=fix21 并 test "$ancestor21_checkout" = "$evidence_tip21"，
ancestor20_checkout=HEAD^^^^^^^^^=fix20 并 test "$ancestor20_checkout" = "$evidence_tip20"，
ancestor19_checkout=HEAD^^^^^^^^^^=fix19 并 test "$ancestor19_checkout" = "$evidence_tip19"，
ancestor18_checkout=HEAD^^^^^^^^^^^=fix18 并 test "$ancestor18_checkout" = "$evidence_tip18"，
ancestor17_checkout=HEAD^^^^^^^^^^^^=fix17 并 test "$ancestor17_checkout" = "$evidence_tip17"，
并逐级断言 HEAD^=fix28、HEAD^^=fix27、HEAD^^^=fix26
…到 47 个 ^=M03 fix1（F11-01 层级修正保留，probe 逐级检查+错位负测+顺序错置负测）。
fix28 真实同父 sibling ca1d8a6cfba5f977813078b7619a10f802331fd4 为
v09-full-fix28-sibling-probe（父=fix27）；REFERENCES sibling_negative 与
全部历史 sibling 条目（含 fix25_sibling_negative、fix26_sibling_negative、
fix27_sibling_negative，F27-REF-01）sha/branch/parent 三字段由 probe refsOk() 精确校验
（V09-FULL-F20-03 保留，改错负测真跑）。
瘦身包不含三关原件；REFERENCES.json 引用 U04 fix67/M03 fix15/S06 fix4
固定 SHA+分支+run ID，独立复核时回读 GitHub 对应 SHA 原件。
834 映射在 mapping834/（slim csv + summary json），探针校验完整
ID 集合 R001-R025+T001-T809 与 summary 交叉数字（GPT 已核实通过）。
