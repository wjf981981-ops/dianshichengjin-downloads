# INSTALL-ACTIONS V09 全量 fix18（瘦身包）
静态全过后：从 full-fix18 固定 SHA 建 audit/v09-full-fix18-rerun，
只新增 .github/workflows/v09-full-fix18.yml（与证据 workflow-full-fix18.yml 逐字节一致），
双 runner ubuntu-24.04 + windows-2022，fetch-depth 38，
安装上下文先显式 fetch 远端证据分支（V09-FULL-F17-01）：
git fetch --no-tags origin "+refs/heads/v09-full-fix17-evidence:refs/remotes/origin/v09-full-fix17-evidence"，
evidence_tip="$(git rev-parse refs/remotes/origin/v09-full-fix17-evidence)"，
test "$evidence_tip" = "87ac2fcbaf7119b64f7be86fb02a7d75446cb3cf"，
test "$parent" = "$evidence_tip"（parent=HEAD^^=fix17；安装 fixed=HEAD^=fix18
不得与 fix17 tip 比较。probe 验证 fetch/ref 名/parent=tip 位置顺序 +
删比较/错用 fixed/错误 ref/错误 tip 负测），
parent=HEAD^^ 精确断言 fix17 自身 SHA 87ac2fcbaf7119b64f7be86fb02a7d75446cb3cf，
checkout fix18 后 git checkout --detach "$fixed"、
test "$(git rev-parse HEAD)" = "$fixed"（probe wfOk 精确检查两行及顺序/上下文，F14-01），
HEAD=fix18、fixed=HEAD^ 精确断言同一 SHA
（test "$fixed" = "87ac2fcbaf7119b64f7be86fb02a7d75446cb3cf"），并 test "$fixed" = "$evidence_tip"，
并逐级断言 HEAD^=fix17、HEAD^^=fix16、HEAD^^^=fix15、HEAD^^^^=fix14
…到 36 个 ^=M03 fix1（F11-01 层级修正保留，probe 逐级检查+错位负测+顺序错置负测）。
瘦身包不含三关原件；REFERENCES.json 引用 U04 fix67/M03 fix15/S06 fix4
固定 SHA+分支+run ID，独立复核时回读 GitHub 对应 SHA 原件。
834 映射在 mapping834/（slim csv + summary json），探针校验完整
ID 集合 R001-R025+T001-T809 与 summary 交叉数字（GPT 已核实通过）。
