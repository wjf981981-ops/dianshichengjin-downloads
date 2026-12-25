# INSTALL-ACTIONS V09 全量 fix5（瘦身包）
静态全过后：从 full-fix5 固定 SHA 建 audit/v09-full-fix5-rerun，
只新增 .github/workflows/v09-full-fix5.yml（与证据 workflow-full-fix5.yml 逐字节一致），
双 runner ubuntu-24.04 + windows-2022，fetch-depth 25，
parent=HEAD^^ 精确断言 fix4 自身 SHA 3ceb0499f5a4d9ab61a7107cc89fbb636f11ef39，
checkout fix5 后 fixed=HEAD^ 精确断言同一 SHA
（test "$fixed" = "3ceb0499f5a4d9ab61a7107cc89fbb636f11ef39"）。
瘦身包不含三关原件；REFERENCES.json 引用 U04 fix67/M03 fix15/S06 fix4
固定 SHA+分支+run ID，独立复核时回读 GitHub 对应 SHA 原件。
834 映射在 mapping834/（slim csv + summary json），探针校验完整
ID 集合 R001-R025+T001-T809 与 summary 交叉数字（GPT 已核实通过）。
