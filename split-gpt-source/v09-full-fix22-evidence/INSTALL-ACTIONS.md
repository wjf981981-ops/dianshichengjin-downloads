# INSTALL-ACTIONS V09 全量 fix22（瘦身包）
静态全过后：从 full-fix22 固定 SHA 建 audit/v09-full-fix22-rerun，
只新增 .github/workflows/v09-full-fix22.yml（与证据 workflow-full-fix22.yml 逐字节一致），
双 runner ubuntu-24.04 + windows-2022，fetch-depth 42，
安装上下文先显式 fetch 远端证据分支（V09-FULL-F21-01）：
git fetch --no-tags origin "+refs/heads/v09-full-fix21-evidence:refs/remotes/origin/v09-full-fix21-evidence"，
evidence_tip="$(git rev-parse refs/remotes/origin/v09-full-fix21-evidence)"，
test "$evidence_tip" = "1a08604c76d016962485b0b746eade2745f84e2e"，
test "$parent" = "$evidence_tip"（parent=HEAD^^=fix21；安装 fixed=HEAD^=fix22
不得与 fix21 tip 比较）；保留 F20-01：fetch refs/heads/v09-full-fix20-evidence，
evidence_tip20 精确断言 = 33b526c139c8734a08f31f6fa8eedf1885e66dd2，
test "$ancestor_fullfix20" = "$evidence_tip20"；保留 F19-01：fetch
refs/heads/v09-full-fix19-evidence，evidence_tip19 精确断言 =
028d8aac2c2246f0994e198c871942b31ae65a0b，test "$ancestor_fullfix19" = "$evidence_tip19"；保留 F18-01：fetch
refs/heads/v09-full-fix18-evidence，evidence_tip18 精确断言 =
24c9dad723420c83d36379782aaff40db21283c6，test "$ancestor_fullfix18" = "$evidence_tip18"；
保留 F17-01：fetch refs/heads/v09-full-fix17-evidence，evidence_tip17 精确断言 =
87ac2fcbaf7119b64f7be86fb02a7d75446cb3cf，test "$ancestor_fullfix17" = "$evidence_tip17"
（五代不混。probe 验证 fetch/ref 名/tip 比较位置顺序 + 删 fetch/
错误 ref/错误 tip/删比较/错用 parent/错用 fixed/错序负测），
parent=HEAD^^ 精确断言 fix21 自身 SHA 1a08604c76d016962485b0b746eade2745f84e2e，
checkout fix22 后 git checkout --detach "$fixed"、
test "$(git rev-parse HEAD)" = "$fixed"（probe wfOk 精确检查两行及顺序/上下文，F14-01），
HEAD=fix22、fixed=HEAD^ 精确断言同一 SHA
（test "$fixed" = "1a08604c76d016962485b0b746eade2745f84e2e"），并 test "$fixed" = "$evidence_tip"，
parent=HEAD^^=fix20 并 test "$parent" = "$evidence_tip20"，
ancestor19_checkout=HEAD^^^=fix19 并 test "$ancestor19_checkout" = "$evidence_tip19"，
ancestor18_checkout=HEAD^^^^=fix18 并 test "$ancestor18_checkout" = "$evidence_tip18"，
ancestor17_checkout=HEAD^^^^^=fix17 并 test "$ancestor17_checkout" = "$evidence_tip17"，
并逐级断言 HEAD^=fix21、HEAD^^=fix20、HEAD^^^=fix19
…到 40 个 ^=M03 fix1（F11-01 层级修正保留，probe 逐级检查+错位负测+顺序错置负测）。
fix21 真实同父 sibling 45849b5151e7e4451e8ad234991a63b92de51ab9 为
v09-full-fix21-sibling-probe（父=fix20，V09-FULL-F21-02）；REFERENCES sibling_negative 与
全部历史 sibling 条目 sha/branch/parent 三字段由 probe refsOk() 精确校验
（V09-FULL-F20-03 保留，改错负测真跑）。
瘦身包不含三关原件；REFERENCES.json 引用 U04 fix67/M03 fix15/S06 fix4
固定 SHA+分支+run ID，独立复核时回读 GitHub 对应 SHA 原件。
834 映射在 mapping834/（slim csv + summary json），探针校验完整
ID 集合 R001-R025+T001-T809 与 summary 交叉数字（GPT 已核实通过）。
