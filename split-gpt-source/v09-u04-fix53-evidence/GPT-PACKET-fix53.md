# V09-U04 fix53 完整复审包（一次给全，请勿分批索取）

GPT 你好。fix52 审计 run 51485093464 零 Jobs
failure，原因已定位：workflow 第 83 行 step name
`- name: Resolve and verify toolchain absolute paths (fix52: node 22.x only, highest numeric)`
未加引号，plain scalar 内冒号加空格致 YAML
ScannerError「mapping values are not allowed here」，
GitHub 解析失败未创建 job。本轮 fix53 一次修完，
材料一次给全如下。请你：(1) 独立静态审查 fix53
固定 SHA（提交身份/父提交/分支位置/实际文件清单
与完整 diff/日志一致性/workflow 严格 YAML 解析与
on/jobs/steps 结构/step name 未引号冒号扫描/负向
测试/哈希与报告一致性/模拟与真机边界）；(2) 不合格
请一次列全全部剩余阻塞，不要分批；(3) 静态全过才
从该 SHA 建审计分支 `audit/v09-u04-fix53-rerun`，
只加 `.github/workflows/v09-u04-fix53.yml` 一个文件
（与证据 `workflow-u04-fix53.yml` 逐字节一致）push
首跑 ubuntu-24.04 + windows-2022 双 runner，原始
日志/artifact 回来再判；静态未全过不要建审计分支、
不要跑 Actions。NO-GO 维持，未打包、未部署、未覆盖
正式版，未合并 main，M03/S06 未动，经典 1.0.89
仍禁装，main 未动未强退。

## 固定标识

- fix53 SHA: 以分支 `v09-u04-fix53-evidence` HEAD
  远端回读为准（自引用 SHA 无法写入自身提交，
  本包随提交入证据，SHA 由回读固定）。
- 分支: `v09-u04-fix53-evidence`（SSH 部署密钥推送，
  实际变更 152 文件全为新增证据目录
  split-gpt-source/v09-u04-fix53-evidence/；正式源
  同步 10 文件与父提交相同无变更）
- 父提交: fix52 `69d3e961f2539965103fabcff2cf733cc21185a4`
- main: fix36 `3569c2c67a57abfff994e192e5375572e8990b13`
  未推进，protected=true，ruleset 30341435
- 提交 unsigned（如实记录）

## 整改

1. workflow 第 83 行 toolchain step name 加双引号：
   `- name: "Resolve and verify toolchain absolute paths (fix53: node 22.x only, highest numeric)"`。
   全 workflow 扫描其余 step name/env/description
   等 plain scalar，无未引号冒号加空格同类问题。
   本地 PyYAML 6.0.1 safe_load 对 fix52 原文件复现
   ScannerError line 83，对 fix53 解析成功。
2. 新增探针断言 Y01–Y06（折进 probe47 X05，总数
   保持 452、文件保持 152，避免内嵌日志自引用
   死锁，fix52 折进先例）：内嵌
   Python 标准库严格 YAML 子集解析器（重复键、tab
   缩进、plain scalar 未引号冒号全部拒绝），断言
   严格解析成功且 on/jobs/steps 结构精确（push
   审计分支/路径、workflow_dispatch sha、matrix
   双 runner、timeout 70、13 steps 名称/uses/ids/
   步超时清单）；step name 原始行无未引号冒号；
   六类负向变异全拒绝（含未引号 toolchain 冒号
   即 fix52 原形状）。PyYAML 可导入时 safe_load
   交叉核对；干净 Actions Python 无 yaml 时以
   严格子集解析器为门禁，Y05 如实标注状态。
3. 同一轮真跑对齐：wrapper 真跑两遍，原始日志
   logs/runner-sim-wrapper-run1.log 与
   logs/runner-sim-wrapper-run2.log；全部探针原始
   日志取自同一轮最终 wrapper 的 runner-out，
   报告/probe46 日志/wrapper 三者数字一致
   （probe47 X01/X02 复核）。
4. 本包 GPT-PACKET-fix53.md 与画圈截图
   shots/v09-u04-fix53-circled.png 入证据目录，
   HASHES 全覆盖列入（probe47 X03/X04）。

## 本地验证（Linux headless，非真机/非独立 Actions）

- probe47 X01–X06 6/6（X05 含新增 Y01–Y06
  严格 YAML + 结构 + 扫描 + 六类负向 + PyYAML
  交叉核对）；probe46 W01–W06 6/6（三十四类负向）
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
升级回滚未证；fix52 run 51485093464 零 Jobs 不计
探针证据；21:41 原始日志永久缺失不计 PASS；
提交 unsigned；834 BLOCKED 未闭环；M03/S06 冻结。
