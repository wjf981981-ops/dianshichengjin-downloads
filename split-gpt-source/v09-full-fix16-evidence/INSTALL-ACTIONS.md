# INSTALL-ACTIONS V09 全量 fix16（瘦身包）
静态全过后：从 full-fix16 固定 SHA 建 audit/v09-full-fix16-rerun，
只新增 .github/workflows/v09-full-fix16.yml（与证据 workflow-full-fix16.yml 逐字节一致），
双 runner ubuntu-24.04 + windows-2022，fetch-depth 36，
parent=HEAD^^ 精确断言 fix15 自身 SHA 0b75c08209b081d5df9e9502782518373389a5c0，
checkout fix16 后 git checkout --detach "$fixed"、
test "$(git rev-parse HEAD)" = "$fixed"（probe wfOk 精确检查两行及顺序/上下文，F14-01），
HEAD=fix16、fixed=HEAD^ 精确断言同一 SHA
（test "$fixed" = "0b75c08209b081d5df9e9502782518373389a5c0"），
并逐级断言 HEAD^=fix15、HEAD^^=fix14、HEAD^^^=fix13、HEAD^^^^=fix12
…到 34 个 ^=M03 fix1（F11-01 层级修正保留，probe 逐级检查+错位负测+顺序错置负测）。
瘦身包不含三关原件；REFERENCES.json 引用 U04 fix67/M03 fix15/S06 fix4
固定 SHA+分支+run ID，独立复核时回读 GitHub 对应 SHA 原件。
834 映射在 mapping834/（slim csv + summary json），探针校验完整
ID 集合 R001-R025+T001-T809 与 summary 交叉数字（GPT 已核实通过）。
