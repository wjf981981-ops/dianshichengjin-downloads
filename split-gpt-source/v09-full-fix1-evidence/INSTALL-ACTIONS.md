# INSTALL-ACTIONS V09 全量 fix1（瘦身包）
静态全过后：从 full-fix1 固定 SHA 建 audit/v09-full-fix1-rerun，
只新增 .github/workflows/v09-full-fix1.yml（与证据 workflow-full-fix1.yml 逐字节一致），
双 runner ubuntu-24.04 + windows-2022，fetch-depth 21，
parent=HEAD^^ 精确断言 S06 fix4 1c225a473fc590cc1f150503fa8092910e20044f。
瘦身包不含三关原件；REFERENCES.json 引用 U04 fix67/M03 fix15/S06 fix4
固定 SHA+分支+run ID，独立复核时回读 GitHub 对应 SHA 原件。
