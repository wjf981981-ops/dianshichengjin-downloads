# 安装 / Actions 说明（V10 fix18）

静态复审全过后：从 v10-fix18 固定 SHA 建 audit/v10-fix18-rerun，
只新增 .github/workflows/v10-fix18.yml（与证据内 workflow-v10-fix18.yml
逐字节一致），双 runner ubuntu-24.04 + windows-2022 自动跑：
actions/setup-python@v5 固定 Python 3.12.7、V10_PYTHON=python
单一解释器入口（F10-FIX14-WIN-01 保留；F10-FIX15-DIAG-01：
rerun 子进程失败完整输出不截断、七诊断字段负测；
F10-FIX16-DIAG-01：fail_full 七字段完整确认才不追加、
不完整无条件追加完整 DIAG，文件名伪装/逐字段删除负测；
F10-FIX17-PROBE-01：diagCompleteOk 锁定 diag_complete
实际逻辑 splitlines/pos/line.find(field, pos)/推进，
拆两行/换序/删推进/全局 out.find 语义变异全拒绝）、
绑定 v10-fix17（身份绑定顺延）与祖先全链（fetch-depth 67）、
sibling 96468b80/5dfd1f65/075b98d1/4f86cfb8/7d2814b6/9df4d098/bf0a93c1/e4764b07/3b6523f4/5c9fc8de/c4bf0913/66ac0c25/9ad9e068/af35c1e3/de6f1f95/29dfbc43/bb7790d5/ca1d8a6c 实际拒绝路径、
checkout 五步、probe wrapper（含 DOC_BANNED 独立规范清单精确校验、
Windows UTF-8/缺 Python/全量诊断负测）、HASHES 双验，上传 rerun.log artifact。
不得改 main、不得打包/部署。
本地 wrapper 是 Linux headless 模拟，不是独立 Actions、不是真机。
V10 缺口（生成器/依赖/输入/三版真机）不因 Actions 绿而闭合。
