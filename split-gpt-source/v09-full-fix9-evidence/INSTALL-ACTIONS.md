# INSTALL-ACTIONS V09 全量 fix9（瘦身包）
静态全过后：从 full-fix9 固定 SHA 建 audit/v09-full-fix9-rerun，
只新增 .github/workflows/v09-full-fix9.yml（与证据 workflow-full-fix9.yml 逐字节一致），
双 runner ubuntu-24.04 + windows-2022，fetch-depth 29，
parent=HEAD^^ 精确断言 fix8 自身 SHA ebf744d2b8138c28d2f85d877b6d856d5b0dd83b，
checkout fix9 后 HEAD=fix9、fixed=HEAD^ 精确断言同一 SHA
（test "$fixed" = "ebf744d2b8138c28d2f85d877b6d856d5b0dd83b"），
并断言 HEAD^=fix8、HEAD^^=fix7、HEAD^^^=fix6。
瘦身包不含三关原件；REFERENCES.json 引用 U04 fix67/M03 fix15/S06 fix4
固定 SHA+分支+run ID，独立复核时回读 GitHub 对应 SHA 原件。
834 映射在 mapping834/（slim csv + summary json），探针校验完整
ID 集合 R001-R025+T001-T809 与 summary 交叉数字（GPT 已核实通过）。
