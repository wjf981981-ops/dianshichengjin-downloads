# INSTALL-ACTIONS V09 全量 fix13（瘦身包）
静态全过后：从 full-fix13 固定 SHA 建 audit/v09-full-fix13-rerun，
只新增 .github/workflows/v09-full-fix13.yml（与证据 workflow-full-fix13.yml 逐字节一致），
双 runner ubuntu-24.04 + windows-2022，fetch-depth 33，
parent=HEAD^^ 精确断言 fix12 自身 SHA 95f04bfa31e6af13fd99dcbfca2a6b45552b0ac2，
checkout fix13 后 git checkout --detach "$fixed"、
test "$(git rev-parse HEAD)" = "$fixed"（probe wfOk 精确检查两行），
HEAD=fix13、fixed=HEAD^ 精确断言同一 SHA
（test "$fixed" = "95f04bfa31e6af13fd99dcbfca2a6b45552b0ac2"），
并逐级断言 HEAD^=fix12、HEAD^^=fix11、HEAD^^^=fix10、HEAD^^^^=fix9
…到 31 个 ^=M03 fix1（F11-01 层级修正保留，probe 逐级检查+错位负测）。
瘦身包不含三关原件；REFERENCES.json 引用 U04 fix67/M03 fix15/S06 fix4
固定 SHA+分支+run ID，独立复核时回读 GitHub 对应 SHA 原件。
834 映射在 mapping834/（slim csv + summary json），探针校验完整
ID 集合 R001-R025+T001-T809 与 summary 交叉数字（GPT 已核实通过）。
