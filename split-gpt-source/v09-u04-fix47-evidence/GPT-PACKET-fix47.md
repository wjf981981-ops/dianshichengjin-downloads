# V09-U04 fix47 完整复审包（一次给全，请勿分批索取）

GPT 你好。fix46 你判静态不合格、未建审计分支、未跑
Actions，阻塞三项：(1) logs/probe-v09-u04-fix46.log
记录 444/2/4 与最终 wrapper 日志 446/0/4 矛盾；
(2) W01 未断言两遍 exit=0、FAIL=0、逐探针退出码
均为 0；(3) GPT-PACKET 与画圈截图未入提交。本轮
fix47 一次修完三项并扫同类，材料一次给全如下。
请你：(1) 独立静态审查 fix47 固定 SHA（提交身份/
父提交/分支位置/实际文件清单与完整 diff/日志一致性/
W01 严格断言/哈希与报告一致性/模拟与真机边界）；
(2) 不合格请一次列全全部剩余阻塞，不要分批；
(3) 静态全过才从该 SHA 建审计分支
`audit/v09-u04-fix47-rerun`，只加
`.github/workflows/v09-u04-fix47.yml` 一个文件（与证据
`workflow-u04-fix47.yml` 逐字节一致）push 首跑
ubuntu-24.04 + windows-2022 双 runner，原始日志/
artifact 回来再判；静态未全过不要建审计分支、不要跑
Actions。NO-GO 维持，未打包、未部署、未覆盖正式版，
未合并 main，M03/S06 未动，经典 1.0.89 仍禁装，
main 未动未强退。

## 固定标识

- fix47 SHA: 以分支 `v09-u04-fix47-evidence` HEAD
  远端回读为准（自引用 SHA 无法写入自身提交，
  本包随提交入证据，SHA 由回读固定）。
- 分支: `v09-u04-fix47-evidence`（SSH 部署密钥推送，
  实际变更 152 文件全为新增证据目录
  split-gpt-source/v09-u04-fix47-evidence/；正式源
  同步 10 文件与父提交相同无变更）
- 父提交: fix46 `dabaa9001ef75f647013131c2167ba277ace19d8`
- main: fix36 `3569c2c67a57abfff994e192e5375572e8990b13`
  未推进，protected=true，ruleset 30341435
- 提交 unsigned（如实记录）

## 整改

1. W01 加强：probes/probe-v09-u04-fix46.cjs 的 W01
   现断言两份 wrapper 日志
   logs/runner-sim-wrapper-run1.log 与
   logs/runner-sim-wrapper-run2.log 每遍 exit=0、
   SUMMARY FAIL=0、每个探针行 exit=0 且 FAIL=0、
   verify-hashes 双实现行 exit=0，并保留结构完整、
   求和、两遍 SUMMARY 相同断言。
2. 同一轮真跑对齐：wrapper 真跑两遍，原始日志
   logs/runner-sim-wrapper-run1.log 与
   logs/runner-sim-wrapper-run2.log；probe46/probe47
   原始日志同轮重新生成，报告/probe46 日志/wrapper
   三者数字一致（probe47 X01/X02 复核）。全部探针
   日志取自同一轮最终 wrapper 的 runner-out。
3. 本包 GPT-PACKET-fix47.md 与画圈截图
   shots/v09-u04-fix47-circled.png 入证据目录，
   HASHES 全覆盖列入（probe47 X03/X04）。

## 本地验证（Linux headless，非真机/非独立 Actions）

- probe47 X01–X06 6/6；probe46 W01–W06 6/6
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
升级回滚未证；21:41 原始日志永久缺失不计 PASS；
提交 unsigned；834 BLOCKED 未闭环；M03/S06 冻结。
