# INSTALL-ACTIONS V09 全量 fix24（瘦身包）
静态全过后：从 full-fix24 固定 SHA 建 audit/v09-full-fix24-rerun，
只新增 .github/workflows/v09-full-fix24.yml（与证据 workflow-full-fix24.yml 逐字节一致），
双 runner ubuntu-24.04 + windows-2022，fetch-depth 44，
安装上下文先显式 fetch 远端证据分支（V09-FULL-F23-01）：
git fetch --no-tags origin "+refs/heads/v09-full-fix23-evidence:refs/remotes/origin/v09-full-fix23-evidence"，
evidence_tip="$(git rev-parse refs/remotes/origin/v09-full-fix23-evidence)"，
test "$evidence_tip" = "eb1dd7830e5ce3f0db748f9952f00ae3e25ca378"，
test "$parent" = "$evidence_tip"（parent=HEAD^^=fix23；安装 fixed=HEAD^=fix24
不得与 fix23 tip 比较）；保留 F22-01：fetch refs/heads/v09-full-fix22-evidence，
evidence_tip22 精确断言 = cc92c4c1d8389317e1a3540537b028ec59ce52ef，
test "$ancestor_fullfix22" = "$evidence_tip22"；保留 F21-01：fetch
refs/heads/v09-full-fix21-evidence，evidence_tip21 精确断言 =
1a08604c76d016962485b0b746eade2745f84e2e，test "$ancestor_fullfix21" = "$evidence_tip21"；保留 F20-01：fetch
refs/heads/v09-full-fix20-evidence，evidence_tip20 精确断言 =
33b526c139c8734a08f31f6fa8eedf1885e66dd2，test "$ancestor_fullfix20" = "$evidence_tip20"；保留 F19-01：fetch
refs/heads/v09-full-fix19-evidence，evidence_tip19 精确断言 =
028d8aac2c2246f0994e198c871942b31ae65a0b，test "$ancestor_fullfix19" = "$evidence_tip19"；保留 F18-01：fetch
refs/heads/v09-full-fix18-evidence，evidence_tip18 精确断言 =
24c9dad723420c83d36379782aaff40db21283c6，test "$ancestor_fullfix18" = "$evidence_tip18"；保留 F17-01：fetch refs/heads/v09-full-fix17-evidence，evidence_tip17 精确断言 =
87ac2fcbaf7119b64f7be86fb02a7d75446cb3cf，test "$ancestor_fullfix17" = "$evidence_tip17"
（七代不混。probe 验证 fetch/ref 名/tip 比较位置顺序 + 删 fetch/
错误 ref/错误 tip/删比较/错用 parent/错用 fixed/错序负测），
parent=HEAD^^ 精确断言 fix23 自身 SHA eb1dd7830e5ce3f0db748f9952f00ae3e25ca378，
checkout fix24 后 git checkout --detach "$fixed"、
test "$(git rev-parse HEAD)" = "$fixed"（probe wfOk 精确检查两行及顺序/上下文，F14-01），
HEAD=fix24、fixed=HEAD^ 精确断言同一 SHA
（test "$fixed" = "eb1dd7830e5ce3f0db748f9952f00ae3e25ca378"），并 test "$fixed" = "$evidence_tip"，
parent=HEAD^^=fix22 并 test "$parent" = "$evidence_tip22"，
ancestor21_checkout=HEAD^^^=fix21 并 test "$ancestor21_checkout" = "$evidence_tip21"，
ancestor20_checkout=HEAD^^^^=fix20 并 test "$ancestor20_checkout" = "$evidence_tip20"，
ancestor19_checkout=HEAD^^^^^=fix19 并 test "$ancestor19_checkout" = "$evidence_tip19"，
ancestor18_checkout=HEAD^^^^^^=fix18 并 test "$ancestor18_checkout" = "$evidence_tip18"，
ancestor17_checkout=HEAD^^^^^^^=fix17 并 test "$ancestor17_checkout" = "$evidence_tip17"，
并逐级断言 HEAD^=fix23、HEAD^^=fix22、HEAD^^^=fix21
…到 42 个 ^=M03 fix1（F11-01 层级修正保留，probe 逐级检查+错位负测+顺序错置负测）。
fix23 真实同父 sibling 3bb16583a312a9dbbf82087906251386bd937561 为
v09-full-fix23-sibling-probe（父=fix22，V09-FULL-F23-02）；REFERENCES sibling_negative 与
全部历史 sibling 条目 sha/branch/parent 三字段由 probe refsOk() 精确校验
（V09-FULL-F20-03 保留，改错负测真跑）。
瘦身包不含三关原件；REFERENCES.json 引用 U04 fix67/M03 fix15/S06 fix4
固定 SHA+分支+run ID，独立复核时回读 GitHub 对应 SHA 原件。
834 映射在 mapping834/（slim csv + summary json），探针校验完整
ID 集合 R001-R025+T001-T809 与 summary 交叉数字（GPT 已核实通过）。
