# INSTALL-ACTIONS V09 全量 fix11（瘦身包）
静态全过后：从 full-fix11 固定 SHA 建 audit/v09-full-fix11-rerun，
只新增 .github/workflows/v09-full-fix11.yml（与证据 workflow-full-fix11.yml 逐字节一致），
双 runner ubuntu-24.04 + windows-2022，fetch-depth 31，
parent=HEAD^^ 精确断言 fix10 自身 SHA 20c26e88e985706b1be9d74fa10055ba54eb04e4，
checkout fix11 后 git checkout --detach "$fixed"、
test "$(git rev-parse HEAD)" = "$fixed"（V09-FULL-F10-01，probe wfOk 精确检查两行），
HEAD=fix11、fixed=HEAD^ 精确断言同一 SHA
（test "$fixed" = "20c26e88e985706b1be9d74fa10055ba54eb04e4"），
并断言 HEAD^=fix10、HEAD^^=fix9、HEAD^^^=fix8。
瘦身包不含三关原件；REFERENCES.json 引用 U04 fix67/M03 fix15/S06 fix4
固定 SHA+分支+run ID，独立复核时回读 GitHub 对应 SHA 原件。
834 映射在 mapping834/（slim csv + summary json），探针校验完整
ID 集合 R001-R025+T001-T809 与 summary 交叉数字（GPT 已核实通过）。
