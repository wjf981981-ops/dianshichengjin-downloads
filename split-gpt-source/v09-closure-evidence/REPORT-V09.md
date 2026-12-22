# V09 回滚 / 834 映射证据报告

结论：**NO-GO 维持，不打包、不部署；证据包上传供 GPT 复核。** 经典版 1.0.89 仍禁装。
基准：`8e831bf9387c0915377b1dc1798beefd52ab0761`（V05 证据包所在 SHA）。

## 边界（先说清）

- 本会话对 clone 内容触发了执行风险检查：禁止运行/clone/checkout/解包其内容，
  须老公明确确认后才可执行。任务里「批准运行 clone 脚本」与该检查冲突，
  回滚部分没有执行产品代码；其后按老公批准真 clean-clone 基准 8e831bf，HEAD 一致、status 0，只运行本证据包 gate/neg/verify，原始日志 logs/cleanclone-*.log 与 rerun-entry-raw.log。
- 回滚演练是**隔离合成机制演练**（`rollback_drill.py`，合成 SQLite 库+文件树，
  在 `drill-work/` 内）：按源码记载的机制逐项复演并核对回滚前后数据指纹
  （业务表逐行哈希+余额/积分/账单/流水合计+integrity_check）。
  PASS = 机制在隔离环境按记载行为工作，**不等于产品实机通过**。
- 需要 Windows/Velopack/Electron/真断电的项一律 BLOCKED，不冒充已测。

## 回滚演练结果（22 项：PASS 16 / FAIL 3 / BLOCKED 3）

明细：`rollback-results.csv` / `.json`，原始日志 `logs/rollback-drill.log`。

### FAIL（真缺口，已登记 registry）

| 编号 | 缺口 | 证据 |
|---|---|---|
| U04 | 新版启动崩溃**无自动版本回滚** | `app/main/update/update.js` 只有下载（:211 双镜像重试）、升级前保存门禁（:186/:279）、`waitExitThenApplyUpdate`（:286）；无健康标记、无上一版本恢复；834 的 T629 证据亦写「程序层无版本回滚代码」。登记 RB-NO-AUTO-ROLLBACK（S1） |
| M03 | `open()` **部分迁移状态** | `app/database/schema/schema-open.js:102-133`：建表/补列（phone_rev 等）与 `schema_version` 升到 2 都是自动提交，之后才跑约束迁移事务；约束迁移失败时库已是 schema=2、constraint_v 未置、列已加（演练指纹因此变化），旧版再开会撞 schema_too_new 拒开。重试靠 constraint_v 缺失。登记 RB-PARTIAL-OPEN（S2） |
| S06 | 主/渲染进程崩溃循环**无版本回退** | 只有崩溃日志+致命退出（`app/main/window/data-dir.js:153,163`）与渲染重载循环保护（`window.js:222,242`），不回退版本。与 U04 同根 |

### BLOCKED（未测，不许宣称）

| 编号 | 项 | 原因 |
|---|---|---|
| U05 | Velopack 真应用/应用中断电（T629/T630/T734） | Linux 无头、无 Windows/Velopack；产品代码本会话禁执行 |
| M08 | 数据库升级中断电/SIGKILL（T746） | 需真跑产品迁移并定时杀进程；历史证据称数据层探针做过，本轮未复跑、未重评级 |
| S07 | 真 Electron/Windows 启动、重复启动、睡眠唤醒（T005/T721） | 无 Windows 实机 |

登记 RB-REAL-DRILL（S1）。

### PASS（隔离机制，16 项）

- 升级：U01 双镜像下载全失败旧版不动；U02 升级前保存失败取消升级不重启；
  U03 应用中途中断后**手动**恢复旧目录（产品无此代码，纯人工流程）。
- 迁移：M01 迁移前备份失败中止打开、主库字节不变
  （`db-open.js:20,95`、`schema-open.js:101,193`）；
  M02 约束迁移事务中途失败整事务回滚（业务指纹不变、constraint_v 未置），
  重试成功（`migrate-constraints.js:104`）；
  M04 schema 过新拒开且不隔离健康库（`schema-open.js:129,193`）；
  M05 数据目录复制中途失败删已复制、无半套、源不动（`db-open.js:253,302`）；
  M06 目标已有不同数据时冲突零触碰；
  M07 迁移成功后用迁移前备份回滚，业务数据+meta 回到迁移前
  （注意：备份点之后写入的营业数据会丢）。
- 启动：S01 主库损坏+有效备份→隔离坏库并恢复到备份指纹
  （备份点后账单 b3 丢失，合计 140.5→130.5，如实记录）；
  S02 损坏且无备份→corruptBlock 禁营业写入（`schema-open.js:219`）；
  S03 主库缺失+备份恢复；S04 零字节+备份恢复；
  S05 锁定/权限错误拒开且不隔离健康库（`schema-open.js:197-200`）。
- 一致性对照：D01 一分钱篡改被指纹+合计检出（130.5→130.51）；
  D02 备份校验和不符拒绝恢复、主库不动
  （`backup-restore.js` 恢复门禁 :243、替换标记 :255、失败回滚 :284）。

回滚前后一致性口径：每项 PASS 都比对 before/after 业务指纹
（big_members/big_bills/big_ledger/state_fields 逐行哈希 + 四项合计），
指纹值在 `rollback-results.csv` 逐项列出；M05/M06 比对文件哈希清单。

## 834 逐项映射总表

- `834-mapping.csv`：834 行、编号唯一（T001–T809 + R001–R025；A–F 跨模块链
  不在 834 行内）。逐项含组、名称、历史状态（原文+映射）、严格判定
  （vpack24 exit 绑定）、回滚相关标记（18 项）、标签/证据不符标记、证据摘要。
- 历史口径：PASS 749 / FAIL 5 / BLOCKED 75 / UNTESTED 5（失败 5 项状态为
  长字符串，映射按前缀归类，原文保留）。
- 严格口径：PASS 74 / FAIL 14 / EXPECTED_REJECTION 1 / BLOCKED 745
  （no_executable_probe 611 + suite_no_item_verdict 122 + probe_nonzero_exit 12）。
  两口径并列不合并：历史 PASS 是套件级，严格判定是逐项 exit 绑定。
- `834-fail-blocked-untested.csv`：失败+阻塞+未测共 85 行全清单。
- 标签/证据不符 6 项已标注未擅改：T680/T681/T735 标签未测试但证据为失败
  （已知缺陷）；T548/T630 标签未测试实为阻塞；T583 标签阻塞但证据为通过、
  无阻塞理由。
- 回滚相关 18 项：T005 T016 T558 T559 T562 T598 T600 T619 T624 T625 T626
  T629 T630 T734 T745 T746 T747 T800。其中 T629 阻塞、T630 未测试、
  T746 阻塞、T016 阻塞、T005 阻塞、T734 阻塞——回滚链在 834 里本就未闭环，
  与本轮 U04/U05/M08/S07 一致。
- 输入源哈希在 `834-mapping-summary.json`（detail/verdict 两源 sha256）；
  重建：`python3 build_834_mapping.py --detail <834明细.csv> --verdict <vpack24/834-EXIT-VERDICT.csv>`。

## Registry（失败/阻塞/未测总登记）

`registry.csv` 共 46 项（FAIL 14 / BLOCKED 19 / UNTESTED 7 /
PENDING_REVIEW 5 / ACCEPTED_RISK 1），含本轮新增 RB-NO-AUTO-ROLLBACK、
RB-PARTIAL-OPEN、RB-REAL-DRILL。无一项标 PASS。

## 复跑（GPT）

```
python3 rollback_drill.py            # 隔离演练，写 rollback-results.*
python3 gate_v09.py .                # registry+回滚+映射门禁
python3 neg_test_v09.py .            # 负测（篡改须被门禁检出）
python3 verify_hashes.py .           # EVIDENCE-SHA256.csv 校验
```

## 下一步（不许跳过）

1. 老公确认是否放行执行 clone 内容；放行后在隔离环境真跑产品代码复演
   U05/M08 的数据层部分，Windows 实机补 Velopack/断电/启动项。
2. 修 U04/S06：升级健康标记+启动崩溃自动回退上一版本（或至少一键手动回滚包），
   修完真机演练+GPT 复核。
3. 修 M03：schema_version 只在约束迁移成功后升，或把 open() 迁移纳入同一事务/
   失败恢复标记。
4. 834 严格 BLOCKED 745 逐项补可执行探针；T583 标签澄清；A–F 六项状态补登记。
