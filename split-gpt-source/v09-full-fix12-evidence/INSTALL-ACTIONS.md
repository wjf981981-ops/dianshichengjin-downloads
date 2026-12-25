# INSTALL-ACTIONS V09 全量 fix12（瘦身包）
静态全过后：从 full-fix12 固定 SHA 建 audit/v09-full-fix12-rerun，
只新增 .github/workflows/v09-full-fix12.yml（与证据 workflow-full-fix12.yml 逐字节一致），
双 runner ubuntu-24.04 + windows-2022，fetch-depth 32，
parent=HEAD^^ 精确断言 fix11 自身 SHA ed1e6e4e8ff43738c4a6c8f76d964467c5447f57，
checkout fix12 后 git checkout --detach "$fixed"、
test "$(git rev-parse HEAD)" = "$fixed"（probe wfOk 精确检查两行），
HEAD=fix12、fixed=HEAD^ 精确断言同一 SHA
（test "$fixed" = "ed1e6e4e8ff43738c4a6c8f76d964467c5447f57"），
并逐级断言 HEAD^=fix11、HEAD^^=fix10、HEAD^^^=fix9、HEAD^^^^=fix8
…到 30 个 ^=M03 fix1（V09-FULL-F11-01 层级修正，probe 逐级检查+错位负测）。
瘦身包不含三关原件；REFERENCES.json 引用 U04 fix67/M03 fix15/S06 fix4
固定 SHA+分支+run ID，独立复核时回读 GitHub 对应 SHA 原件。
834 映射在 mapping834/（slim csv + summary json），探针校验完整
ID 集合 R001-R025+T001-T809 与 summary 交叉数字（GPT 已核实通过）。
