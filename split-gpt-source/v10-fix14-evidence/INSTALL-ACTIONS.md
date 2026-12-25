# 安装 / Actions 说明（V10 fix14）

静态复审全过后：从 v10-fix14 固定 SHA 建 audit/v10-fix14-rerun，
只新增 .github/workflows/v10-fix14.yml（与证据内 workflow-v10-fix14.yml
逐字节一致），双 runner ubuntu-24.04 + windows-2022 自动跑：
绑定 v10-fix13（身份绑定顺延）与祖先全链（fetch-depth 63）、
sibling 7d2814b6/9df4d098/bf0a93c1/e4764b07/3b6523f4/5c9fc8de/c4bf0913/66ac0c25/9ad9e068/af35c1e3/de6f1f95/29dfbc43/bb7790d5/ca1d8a6c 实际拒绝路径、
checkout 五步、probe wrapper（含 DOC_BANNED 独立规范清单精确校验）、HASHES 双验，上传 rerun.log artifact。
不得改 main、不得打包/部署。
本地 wrapper 是 Linux headless 模拟，不是独立 Actions、不是真机。
V10 缺口（生成器/依赖/输入/三版真机）不因 Actions 绿而闭合。
