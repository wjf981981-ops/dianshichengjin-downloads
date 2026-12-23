# V09 U04 GPT 阻塞整改报告（第三十九轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。
经典 1.0.89 仍禁装。基准为 fix38 上传 SHA
`e4e098bd340b2f19318ab4d8fc43ad26a6e1fc9d`（独立分支
v09-u04-fix38-evidence，父 fix37，main 固定 fix36
`3569c2c67a57abfff994e192e5375572e8990b13`）；
本轮只修 GPT fix38 NO-GO：main 保护主阻塞 +
PATH/代理/日志一次补全。M03/S06 未动，正式源零改动。

## 整改（一次补全）

1. main 保护（主阻塞）：`list_branches` 远端回读
   64 分支无一 protected，main protected=false
   （logs/main-protection-readback.log）。现有授权
   逐项查过启用不了：MCP 47 工具无 branch-protection/
   ruleset 工具；部署密钥只覆盖 dianshichengjin 私有仓
   且 git 传输改不了设置；gh 未登录且禁止另起登录。
   不冒充已开启，按 BLOCKED 计；管理员最小 ruleset
   步骤（Restrict deletions + Block force pushes，
   不要求 PR）写在 MAIN-PROTECTION-EVIDENCE.md，
   开启后回读 protected=true 再补证据关闭。
2. PATH 补强：JS pinnedPython（run-probes +
   independent-recalc）新增 realpath 禁区校验
   （cwd/证据/home/tmp）+ 可执行位，堵固定目录
   符号链接指向可写树；旧探针 fix3/fix4 裸
   python/python3 改钉死绝对路径（Windows cwd
   优先搜索 + PATH 影子）；sync-install-inputs
   裸 node 改 pinned_executable + 固定 PATH。
   probe39 P02/P03 全证据扫裸名 spawn 为零。
3. 代理补强：URL 凭据脱敏（重定向/失败信息不泄
   userinfo/query/fragment）；下载 URL 收紧为
   raw.githubusercontent.com 主机白名单、拒 query、
   非 443 端口、百分号 netloc；build_opener 前清
   SSL_CERT_FILE/DIR 等注入 CA 环境；workflow 三步
   清全部代理变量（含 ftp/socks/no_proxy 大小写）
   + NODE_OPTIONS/NODE_PATH/PYTHONPATH/PYTHONHOME/
   PYTHONSTARTUP/SSL_CERT_*。自测扩到 12 例。
4. 日志补强：runner 逐项日志加头（check/started/
   platform）尾（exit/signal），旧日志轮转改名
   不覆盖（21:41 丢失不在 runner 重演），
   summary.json 含 startedAt/evidence/逐项
   logSha256。21:41 原始日志丢失仍如实按缺失计。
5. 独立 Actions：workflow-u04-fix39.yml（审计分支
   audit/v09-u04-fix39-rerun 只加 workflow push 首跑、
   父提交断言=fix38、blob 逐字节绑定、recalc→
   probes→shards final gate、双 runner、artifact）；
   INSTALL-ACTIONS.md 同步。维护者日志不冒充独立结论。
- 新增 probe39 P01–P06；旧探针适配注明：workflow/
  审计分支/证据名改指 fix39，source-diff 期望改
  fix39 vs fix38，父提交断言改 fix38，probe38 代理
  自测期望 cases=12，fix3/fix4 裸 python 改钉死。
- 安装输入：正式源零改动，整树 385=app362+运行时23，
  diff=0，index.html 冻结哈希未动。

## 验证（Linux headless，非 Windows 真机，非独立 Actions）

- 新探针 `probe-v09-u04-fix39.cjs` 见 logs/；
  回归 fix38–fix2 见 logs/ 逐探针日志；wrapper 见
  logs/runner-sim-wrapper.log；HASHES 双实现见
  logs/verify-hashes-dual.log；独立复算本地模拟见
  logs/independent-recalc.log；代理自测见
  logs/proxy-credentials-selftest.log；main 回读见
  logs/main-protection-readback.log。
- Windows 修复为根因+本地模拟，未经 Windows runner
  实测，不宣称已过。

## 未做/边界（如实）

- main 平台级保护未开启（protected=false 已取证，
  现有授权启用不了）；须管理员按
  MAIN-PROTECTION-EVIDENCE.md 建 ruleset 后回读。
  在此之前 U04 该项 BLOCKED，不计 PASS。
- Actions 尚未真跑 fix39；须 GPT 从 fix39 SHA 建
  审计分支 `audit/v09-u04-fix39-rerun` 只加 workflow
  push 首跑，双 runner 原始日志/artifact 回来后再判。
- 21:41 原始日志丢失（见 LOG-DIFF-2141.md）。
- 无 Authenticode，发布方身份仍未证；Windows 真机
  安装/回滚、最终产物仍未证；M03/S06、834 BLOCKED
  未闭环，不宣称 V09 通过。

下一步：fix39 新 SHA 发 GPT 复审并请其建审计分支
push 首跑 Actions；main ruleset 开启回读后补证据；
通过后再 M03。
