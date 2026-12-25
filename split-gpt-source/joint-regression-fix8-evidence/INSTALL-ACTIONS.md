# 安装 / Actions 说明（联合回归 fix8）

静态复审全过后：从联合回归 fix8 固定 SHA 建
audit/joint-regression-fix8-rerun，只新增
.github/workflows/joint-regression-fix8.yml（与证据内
workflow-joint-regression-fix8.yml 逐字节一致），双 runner
ubuntu-24.04 + windows-2022 自动跑：setup-python 固定 3.12.7、
V10_PYTHON=python 单一入口、绑定联合回归 fix7
4a6d3a87828a2c3833d334c7b1d0bb60db8aa915 与祖先全链
（fetch-depth 76）、sibling e3d4f6a4/c1ceb8e3/427d1183/2b171533/92265df8/f912f6c7/70c81de4/c6a68d84/35ee8d25/96468b80/5dfd1f65/
075b98d1/4f86cfb8/7d2814b6/9df4d098/bf0a93c1/e4764b07/3b6523f4/
5c9fc8de/c4bf0913/66ac0c25/9ad9e068/af35c1e3/de6f1f95/29dfbc43/
bb7790d5/ca1d8a6c 实际拒绝路径、checkout 五步 + checkout tip HEAD=tip/父 e4d0 独立断言、probe wrapper
（含五基准精确绑定、JR-01..JR-05 合成真跑+负测、JR-02 严格十进制字符串金额转分（Number 拒绝、
原始 JSON 词法扫描、禁 String(Number) 冒充）、JR-03 healthy 严格布尔、V01-V08/TS
排除记录、DOC_BANNED 规范清单、诊断负测）、HASHES 双验，
上传 rerun.log。不得改 main、不得打包/部署。本地 wrapper 是
Linux headless 模拟，不是独立 Actions、不是真机。合成不替代
真材料；834/真材料/unsigned/真机/21:41 阻塞不因 Actions 绿
而闭合。NO-GO。
