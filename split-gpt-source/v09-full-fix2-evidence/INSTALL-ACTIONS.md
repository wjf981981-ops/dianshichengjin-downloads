# INSTALL-ACTIONS V09 全量 fix2（瘦身包）
静态全过后：从 full-fix2 固定 SHA 建 audit/v09-full-fix2-rerun，
只新增 .github/workflows/v09-full-fix2.yml（与证据 workflow-full-fix2.yml 逐字节一致），
双 runner ubuntu-24.04 + windows-2022，fetch-depth 22，
parent=HEAD^^ 精确断言 fix1 自身 SHA e05aa94df7981d0268c32c9e385494de77f0c583，
checkout fix2 后 fixed=HEAD^ 精确断言同一 SHA。
瘦身包不含三关原件；REFERENCES.json 引用 U04 fix67/M03 fix15/S06 fix4
固定 SHA+分支+run ID，独立复核时回读 GitHub 对应 SHA 原件。
834 映射在 mapping834/（slim csv + summary json）。
