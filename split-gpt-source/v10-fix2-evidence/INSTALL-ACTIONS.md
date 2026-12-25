# 安装 / Actions 说明（V10 fix2）

静态复审全过后：从 v10-fix2 固定 SHA 建 audit/v10-fix2-rerun，
只新增 .github/workflows/v10-fix2.yml（与证据内 workflow-v10-fix2.yml
逐字节一致），双 runner ubuntu-24.04 + windows-2022 自动跑：
绑定 v10-fix1 与祖先全链（fetch-depth 51）、checkout 五步、
probe wrapper、HASHES 双验，上传 rerun.log artifact。
不得改 main、不得打包/部署。
本地 wrapper 是 Linux headless 模拟，不是独立 Actions、不是真机。
V10 缺口（生成器/依赖/输入/三版真机）不因 Actions 绿而闭合。
