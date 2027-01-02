# S0 定点修订报告（2027-01-02）

只证据，不改代码，不自称 S0 通过、不授权 S1。834 仍 NO-GO：PASS 74 / FAIL 14 / EXPECTED_REJECTION 1 / BLOCKED 745，正式关闭增量 +0。本包补 s0-evidence-20270102 三缺：745 功能风险域、六份原件入包、FAIL14/EXPECTED1 定性。

## 1. 745 功能风险域（S0-745-RISK-DOMAIN.csv，745行 ID唯一）

判定规则：名称关键词，优先级 资金P0 > 底座P0 > 营业主链P0 > 其他；通用名以组别辅助（G06资金；G18/G02/G20/G14底座）标置信度「中」，余为「高」。多域命中全记 `matched_domains`，主域取最高优先级。每行含 ID/名称/组别/s0_level/原tier/risk_domain/gate_stage/matched_domains/domain_basis/confidence/类别/初判/正式状态/证据包/候选与结果及详情文件+SHA/剩余缺口/缺失证据/放行条件。

域定义（impl-plan §4/§4.1）：底座P0=隔离 fail-closed/权限判权/审批禁用/审计只追加/DB完整（备份迁移同步冲突）；资金P0=支付未知查原交易/重复记账/退款关联原单/账务对平/涉钱审批（含账单流水余额券核销）；营业主链P0=开单/结账/交班/订单状态（含桌台 KDS 日结）；其他=三域外（库存/打印/报表/设置/体验等）。

| 风险域 | 合计 | s0 P0 | P1 | P2 | P3 | 门禁 |
|---|---:|---:|---:|---:|---:|---|
| 底座P0 | 233 | 25 | 33 | 153 | 22 | S1出口 |
| 资金P0 | 184 | 18 | 30 | 120 | 16 | S2开工前置+S2出口 |
| 营业主链P0 | 44 | 2 | 5 | 34 | 3 | S2出口 |
| 其他 | 284 | 5 | 18 | 210 | 51 | S3及以后 |

合计 745。含次级命中的域计数：{'资金P0': 184, '底座P0': 241, '营业主链P0': 72}（主域计数见上表，次级不重复计入主域）。

口径保留：风险域分类不改 s0_level（证据缺口优先级 P0 50/P1 86/P2 517/P3 92）与正式 BLOCKED 状态。域内含各 s0_level，S1/S2 硬门禁圈域内全量还是域内 s0_level=P0 子集，须 GPT 在 S0 出口审查裁定；本包两口径数字都给（上表），不自行放行、不带 P0 跨阶段。

「其他」中 s0 P0 共 5 项（批量导入/导入重复/盘点重复确认/旧版xls/盘点并发出入库）为导入与库存账面类，未硬塞三域，待 GPT 裁定是否升域。

## 2. 六份原始文件入包（originals/，逐字节复制 SHA 复算 6/6 一致）

| 包内路径 | 字节 | SHA256 |
|---|---:|---|
| originals/blocked745-mapping__BLOCKED745-EVIDENCE-MAPPING.csv | 878379 | `9f9ea88cb7eb87d03b60b8e686f6113af2d564df0d011d7e9a4c7a52bc77d91d` |
| originals/blocked745-mapping__MAPPING-STATS.json | 1969 | `c864f844c74bd4d26a73e041681ac5a06b6b66813612a44d244d2c3a66423885` |
| originals/blocked745-unified-ledger__BLOCKED745-UNIFIED-LEDGER.csv | 1070748 | `721cb5a363bd5ab15d5b3c6ade857438bd964116ad21f24132b54e846038505c` |
| originals/blocked745-unified-ledger__LEDGER-STATS.json | 3814 | `1dc0de107ad7b1e6ef7c2cdd98702c37203fc6a7d30bd34ceda40614cfb91bb6` |
| originals/blocked745-gap-priority-plan__BLOCKED745-GAP-PRIORITY-PLAN.csv | 666174 | `2e525625314138d1a0b46ac5371af2bb4d536e5962431ea49397e7ea920db7b6` |
| originals/834-blocked745-list__BLOCKED745-LIST.csv | 546846 | `fb7beab5091c7ee96bacfe220b9e97a9718b452f92f0df70932e748332c32879` |

源路径与期望 SHA 见 audit.json `originals`。原件只证明逐项执行与证据指向，不等于清零。

## 3. FAIL 14 / EXPECTED_REJECTION 1 定性（S0-FAIL14-EXPECTED1.csv，15行）

证据源：`vpack24-stderr-cleanclone/staging/split-gpt-source/vpack24/834-EXIT-VERDICT.csv` SHA256 `86556315e42cad0311bcc92e1c28fd7d575c18b8eb9dadf77d59f757c6e7aa12`（vpack24 834 EXIT VERDICT，74/14/1/745）；名称与证据摘要源 `accept-pack/03-tests/834-明细.csv` SHA256 `82c09f8d390fa631af5e8502f5f23aa5d28fc84ce6ddbe904d3d3bf2d3c876e2`。每行含 ID/组别/名称/verdict/风险域/定性/排期/历史状态/pass-fail行数/probe/断言原文/证据指向/正式状态。

- FAIL14：R005, R009, R018, R019, R021, T010, T029, T041, T060, T077, T365, T398, T408, T415。定性：底座P0 9项（R009/R018/T010/T029/T041/T060/T365/T398/T408）、资金P0 1项（R005 退款幂等）、营业主链P0 3项（R019/R021/T077）、其他 1项（T415 历史查询）。均为真 FAIL 正式未关闭，按域排 S1/S2/S3，修复后单项正式关闭申请，不批量清零。
- EXPECTED_REJECTION 1：T747 旧版本降级保护，schema v99>支持 v2 须拒绝 schema_too_new 且保库，ok:false 为正确拒绝，非产品 FAIL；不排修复，保留登记，迁移门禁回归复验。
- 映射疑点如实标：T408 明细名「乱序事件」与 vpack24 断言「重启后状态 served/DB持久」指向不一致，修复前先核 ID-断言映射；T415 的 401 若为权限根因则应升底座，待核。

## 4. 未决

- GPT S0 出口审查：域门禁圈定口径（全量 vs s0 P0 子集）、「其他」P0 5项是否升域。
- 员工实收金额可见：待罗夏拍板（默认隐藏）。
