# 永久代码规模门禁
JS>500/CSS>600/HTML>500/函数>100/复杂度>15 硬失败禁止合并。
历史基线冻结：80文件+664函数登记，不得增长，新增违规失败。例外须审批，维护者不得自批。
实跑：integrated app checked=299 baseline=80 fails=0 PASS；负测7/7（超限JS/CSS/长函数/复杂度/基线增长均失败）。
workflow 在 .github/workflows/code-quality-gate.yml（包内副本，待GPT audit分支启用到仓库根 .github/workflows/ 后Actions独立复跑）。
边界：函数/复杂度为静态近似（括号匹配+关键词计数）；模块职责/循环依赖为架构审核级未自动化。
