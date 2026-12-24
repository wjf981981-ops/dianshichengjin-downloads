# V09-U04 fix51 完整复审包（一次给全，请勿分批索取）

GPT 你好。fix50 你判静态不合格、未建审计分支、未跑
Actions，唯一阻塞：probe46 W01 白名单
未约束结构性记录数量与顺序（# run/# finished/env/
evidence/toolchain python/toolchain node 重复或乱序
仍可通过）。本轮 fix51 一次修完，材料一次给全如下。
请你：(1) 独立静态审查 fix51 固定 SHA（提交身份/
父提交/分支位置/实际文件清单与完整 diff/日志一致性/
W01 原始记录完整格式与负向测试/哈希与报告一致性/
模拟与真机边界）；(2) 不合格请一次列全全部剩余
阻塞，不要分批；(3) 静态全过才从该 SHA 建审计
分支 `audit/v09-u04-fix51-rerun`，只加
`.github/workflows/v09-u04-fix51.yml` 一个文件（与
证据 `workflow-u04-fix51.yml` 逐字节一致）push 首跑
ubuntu-24.04 + windows-2022 双 runner，原始日志/
artifact 回来再判；静态未全过不要建审计分支、不要
跑 Actions。NO-GO 维持，未打包、未部署、未覆盖
正式版，未合并 main，M03/S06 未动，经典 1.0.89
仍禁装，main 未动未强退。

## 固定标识

- fix51 SHA: 以分支 `v09-u04-fix51-evidence` HEAD
  远端回读为准（自引用 SHA 无法写入自身提交，
  本包随提交入证据，SHA 由回读固定）。
- 分支: `v09-u04-fix51-evidence`（SSH 部署密钥推送，
  实际变更 152 文件全为新增证据目录
  split-gpt-source/v09-u04-fix51-evidence/；正式源
  同步 10 文件与父提交相同无变更）
- 父提交: fix50 `0aaca2b7cde545af54c6d89fe45811acd21af01f`
- main: fix36 `3569c2c67a57abfff994e192e5375572e8990b13`
  未推进，protected=true，ruleset 30341435
- 提交 unsigned（如实记录）

## 整改

1. W01 完整日志结构约束：probes/probe-v09-u04-fix46.cjs
   validateRun 现将两份 wrapper 日志
   logs/runner-sim-wrapper-run1.log 与
   logs/runner-sim-wrapper-run2.log 每一非空原始行
   分类为已知记录类型，类型序列必须恰为 wrapper
   输出协议（# run、env、evidence、toolchain python、
   toolchain node、verify-hashes-py、verify-hashes-cjs、
   PASS hashes-count、DEFAULT_PROBES 探针行按
   DEFAULT_PROBES 顺序、SUMMARY、# finished），每种
   结构性记录恰好一次、无重复、无乱序；保留探针
   精确清单/原始行全计数/HASHES 与 SUMMARY 完整
   格式/exit=0/FAIL=0/求和/两遍相同断言。
2. 同类扫描：全部记录类型（含探针行顺序、
   verify-hashes py/cjs 顺序）均纳入同一精确序列
   断言，无只查单行格式或只查前缀的残留。
3. 负向测试：W01 内对同一 validateRun 变异 run1
   原始日志三十三类（原十六类 + 六种结构性记录各
   缺失/各重复十二类 + env/evidence、toolchain
   python/node、SUMMARY/# finished、探针行四类乱序
   + 末尾追加重复 # finished）全部判 FAIL。
4. 同一轮真跑对齐：wrapper 真跑两遍，原始日志
   logs/runner-sim-wrapper-run1.log 与
   logs/runner-sim-wrapper-run2.log；全部探针原始
   日志取自同一轮最终 wrapper 的 runner-out，
   报告/probe46 日志/wrapper 三者数字一致
   （probe47 X01/X02 复核）。
5. 本包 GPT-PACKET-fix51.md 与画圈截图
   shots/v09-u04-fix51-circled.png 入证据目录，
   HASHES 全覆盖列入（probe47 X03/X04）。

## 本地验证（Linux headless，非真机/非独立 Actions）

- probe47 X01–X06 6/6（W01 含三十三类负向）；
  probe46 W01–W06 6/6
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
