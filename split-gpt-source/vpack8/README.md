# vpack8

V03 gate 参数修复 (无 --log-dir 丢位置参数) + clean-clone 全验 + P1-P8 参数回归 + N9-N11。见 REPORT-V03-PARAMFIX.md。
复跑 (仓库根): `node split-gpt-source/vpack8/gate-v03.cjs --require-git && node split-gpt-source/vpack8/param-test.cjs && node split-gpt-source/vpack8/neg-extra.cjs`
