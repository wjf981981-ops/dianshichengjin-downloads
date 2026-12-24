# V09-U04 fix54 完整复审包（一次给全，请勿分批索取）

GPT 你好。fix53 静态合格，审计 run 51489424978
仍零 Jobs failure，原因已定位：workflow 三 step
env 大小写双写代理变量（http_proxy/HTTP_PROXY
等六对），GitHub env 键大小写不敏感校验失败
未创建 job（actionlint 实测 18 处 duplicated in
env case-insensitive）。本轮 fix54 一次修完，
材料一次给全如下。请你：(1) 独立静态审查 fix54
固定 SHA（提交身份/父提交/分支位置/实际文件清单
与完整 diff/日志一致性/workflow env 大小写重复
扫描/负向测试/哈希与报告一致性/模拟与真机
边界）；(2) 不合格请一次列全全部剩余阻塞，不要
分批；(3) 静态全过才从该 SHA 建审计分支
`audit/v09-u04-fix54-rerun`，只加
`.github/workflows/v09-u04-fix54.yml` 一个文件
（与证据 `workflow-u04-fix54.yml` 逐字节一致）push
首跑 ubuntu-24.04 + windows-2022 双 runner，原始
日志/artifact 回来再判；静态未全过不要建审计分支、
不要跑 Actions。NO-GO 维持，未打包、未部署、未覆盖
正式版，未合并 main，M03/S06 未动，经典 1.0.89
仍禁装，main 未动未强退。

## 固定标识

- fix54 SHA: 以分支 `v09-u04-fix54-evidence` HEAD
  远端回读为准（自引用 SHA 无法写入自身提交，
  本包随提交入证据，SHA 由回读固定）。
- 分支: `v09-u04-fix54-evidence`（SSH 部署密钥推送，
  实际变更 152 文件全为新增证据目录
  split-gpt-source/v09-u04-fix54-evidence/；正式源
  同步 10 文件与父提交相同无变更）
- 父提交: fix53 `3b96d9ff442b81902f8d0de8e991b12a8e417354`
- main: fix36 `3569c2c67a57abfff994e192e5375572e8990b13`
  未推进，protected=true，ruleset 30341435
- 提交 unsigned（如实记录）

## 整改

1. workflow 三 step env 每对代理变量只保留大写
   （HTTP_PROXY/HTTPS_PROXY/ALL_PROXY/FTP_PROXY/
   SOCKS_PROXY/NO_PROXY），小写变体 run 首行
   `unset http_proxy https_proxy all_proxy ftp_proxy
   socks_proxy no_proxy` 清除，清除语义不减弱。
2. probe39 P05 同步断言：大写 env x3 + 小写
   unset x3 + 无小写 env 行。probe47 X05 新增
   env 键大小写不敏感重复拒绝 + 负向变异
   env_case_duplicate（七类负向），总数保持
   452、文件保持 152 避自引用死锁。
3. 同一轮真跑对齐：wrapper 真跑两遍，原始日志
   logs/runner-sim-wrapper-run1.log 与
   logs/runner-sim-wrapper-run2.log；全部探针原始
   日志取自同一轮最终 wrapper 的 runner-out，
   报告/probe46 日志/wrapper 三者数字一致
   （probe47 X01/X02 复核）。
4. 本包 GPT-PACKET-fix54.md 与画圈截图
   shots/v09-u04-fix54-circled.png 入证据目录，
   HASHES 全覆盖列入（probe47 X03/X04）。

## 本地验证（Linux headless，非真机/非独立 Actions）

- probe47 X01–X06 6/6（X05 含 env 大小写重复
  拒绝 + 七类负向）；probe46 W01–W06 6/6
  （三十四类负向）
- wrapper 两遍 PASS=452 FAIL=0 SKIP=4（原始日志
  logs/runner-sim-wrapper-run1.log 与
  logs/runner-sim-wrapper-run2.log）
- HASHES 双实现 checked=151 mismatch=0（152 文件
  全覆盖含隐藏 .gitattributes）
- independent-recalc pass=5 fail=0；代理 cases=12 PASS
- Windows .cmd 字节输出未经 Windows runner 实测

## 未关（如实）

独立 Actions 双 runner、36 分片/整包哈希、PE
identity、Authenticode/发布方、Windows 真机安装
升级回滚未证；fix53 run 51489424978 零 Jobs 不计
探针证据；21:41 原始日志永久缺失不计 PASS；
提交 unsigned；834 BLOCKED 未闭环；M03/S06 冻结。
