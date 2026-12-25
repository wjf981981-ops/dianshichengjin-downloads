# INSTALL-ACTIONS V09 全量 fix14（瘦身包）
静态全过后：从 full-fix14 固定 SHA 建 audit/v09-full-fix14-rerun，
只新增 .github/workflows/v09-full-fix14.yml（与证据 workflow-full-fix14.yml 逐字节一致），
双 runner ubuntu-24.04 + windows-2022，fetch-depth 34，
parent=HEAD^^ 精确断言 fix13 自身 SHA ba6085767515af4c1cbe695560397a88cd220fe9，
checkout fix14 后 git checkout --detach "$fixed"、
test "$(git rev-parse HEAD)" = "$fixed"（probe wfOk 精确检查两行），
HEAD=fix14、fixed=HEAD^ 精确断言同一 SHA
（test "$fixed" = "ba6085767515af4c1cbe695560397a88cd220fe9"），
并逐级断言 HEAD^=fix13、HEAD^^=fix12、HEAD^^^=fix11、HEAD^^^^=fix10
…到 32 个 ^=M03 fix1（F11-01 层级修正保留，probe 逐级检查+错位负测）。
瘦身包不含三关原件；REFERENCES.json 引用 U04 fix67/M03 fix15/S06 fix4
固定 SHA+分支+run ID，独立复核时回读 GitHub 对应 SHA 原件。
834 映射在 mapping834/（slim csv + summary json），探针校验完整
ID 集合 R001-R025+T001-T809 与 summary 交叉数字（GPT 已核实通过）。
