# INSTALL-ACTIONS V09 全量 fix20（瘦身包）
静态全过后：从 full-fix20 固定 SHA 建 audit/v09-full-fix20-rerun，
只新增 .github/workflows/v09-full-fix20.yml（与证据 workflow-full-fix20.yml 逐字节一致），
双 runner ubuntu-24.04 + windows-2022，fetch-depth 40，
安装上下文先显式 fetch 远端证据分支（V09-FULL-F19-01）：
git fetch --no-tags origin "+refs/heads/v09-full-fix19-evidence:refs/remotes/origin/v09-full-fix19-evidence"，
evidence_tip="$(git rev-parse refs/remotes/origin/v09-full-fix19-evidence)"，
test "$evidence_tip" = "028d8aac2c2246f0994e198c871942b31ae65a0b"，
test "$parent" = "$evidence_tip"（parent=HEAD^^=fix19；安装 fixed=HEAD^=fix20
不得与 fix19 tip 比较）；保留 F18-01：fetch refs/heads/v09-full-fix18-evidence，
evidence_tip18 精确断言 = 24c9dad723420c83d36379782aaff40db21283c6，
test "$ancestor_fullfix18" = "$evidence_tip18"；保留 F17-01：fetch
refs/heads/v09-full-fix17-evidence，evidence_tip17 精确断言 =
87ac2fcbaf7119b64f7be86fb02a7d75446cb3cf，test "$ancestor_fullfix17" = "$evidence_tip17"
（三代不混。probe 验证 fetch/ref 名/tip 比较位置顺序 + 删 fetch/
错误 ref/错误 tip/删比较/错用 parent/错用 fixed/错序负测），
parent=HEAD^^ 精确断言 fix19 自身 SHA 028d8aac2c2246f0994e198c871942b31ae65a0b，
checkout fix20 后 git checkout --detach "$fixed"、
test "$(git rev-parse HEAD)" = "$fixed"（probe wfOk 精确检查两行及顺序/上下文，F14-01），
HEAD=fix20、fixed=HEAD^ 精确断言同一 SHA
（test "$fixed" = "028d8aac2c2246f0994e198c871942b31ae65a0b"），并 test "$fixed" = "$evidence_tip"，
parent=HEAD^^=fix18 并 test "$parent" = "$evidence_tip18"，
ancestor17_checkout=HEAD^^^=fix17 并 test "$ancestor17_checkout" = "$evidence_tip17"，
并逐级断言 HEAD^=fix19、HEAD^^=fix18、HEAD^^^=fix17
…到 38 个 ^=M03 fix1（F11-01 层级修正保留，probe 逐级检查+错位负测+顺序错置负测）。
sibling 注释更正：6517c0a6610908f07793a88302dff95fed624abc 为
v09-full-fix18-sibling-probe（父=fix17）；fix19 真实同父 sibling
8cb7416c2bfc031f8710f1b2e3e31639f4736a19 为 v09-full-fix19-sibling-probe（父=fix18）。
瘦身包不含三关原件；REFERENCES.json 引用 U04 fix67/M03 fix15/S06 fix4
固定 SHA+分支+run ID，独立复核时回读 GitHub 对应 SHA 原件。
834 映射在 mapping834/（slim csv + summary json），探针校验完整
ID 集合 R001-R025+T001-T809 与 summary 交叉数字（GPT 已核实通过）。
