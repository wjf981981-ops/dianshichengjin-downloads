# S0 最后补证报告（2027-01-02）

只证据，不改代码，不自称 S0 通过、不授权 S1。834 仍 NO-GO：PASS 74 / FAIL 14 / EXPECTED_REJECTION 1 / BLOCKED 745，正式关闭增量 +0。补 s0-fix-20270102 四项：六原件独立复算明细、T408 映射、T415 401 根因定域、「其他」s0 P0 五项判定。

## 1. 六原件独立复算（源文件 vs s0-fix originals/ 副本 vs impl-plan §5.0 期望）

| 源文件 | 字节 | wc -l | 逻辑行 | 实算 SHA256 | 副本一致 | 期望一致 |
|---|---:|---:|---:|---|---|---|
| blocked745-mapping/BLOCKED745-EVIDENCE-MAPPING.csv | 878379 | 746 | 746 | `9f9ea88cb7eb87d03b60b8e686f6113af2d564df0d011d7e9a4c7a52bc77d91d` | 是 | 是 |
| blocked745-mapping/MAPPING-STATS.json | 1969 | 114 | 115 | `c864f844c74bd4d26a73e041681ac5a06b6b66813612a44d244d2c3a66423885` | 是 | 是 |
| blocked745-unified-ledger/BLOCKED745-UNIFIED-LEDGER.csv | 1070748 | 746 | 746 | `721cb5a363bd5ab15d5b3c6ade857438bd964116ad21f24132b54e846038505c` | 是 | 是 |
| blocked745-unified-ledger/LEDGER-STATS.json | 3814 | 95 | 96 | `1dc0de107ad7b1e6ef7c2cdd98702c37203fc6a7d30bd34ceda40614cfb91bb6` | 是 | 是 |
| blocked745-gap-priority-plan/BLOCKED745-GAP-PRIORITY-PLAN.csv | 666174 | 746 | 746 | `2e525625314138d1a0b46ac5371af2bb4d536e5962431ea49397e7ea920db7b6` | 是 | 是 |
| 834-blocked745-list/BLOCKED745-LIST.csv | 546846 | 746 | 746 | `fb7beab5091c7ee96bacfe220b9e97a9718b452f92f0df70932e748332c32879` | 是 | 是 |

六份源/副本/期望三方全一致。行数口径：`wc -l` 只数换行符，两份 JSON 末尾无换行，逻辑行 = wc -l +1（MAPPING-STATS 114→115、LEDGER-STATS 95→96）；此前包报 wc -l 值，字节与 SHA 不受影响。原件只证明逐项执行与证据指向，不等于清零。

## 2. T408 映射核实：映射无误，非错位

原始证据：`full-test-table-20261221/retest/R3-http.cjs`（SHA 见 audit.json）中 T408 共四条断言——done 回退 cooking 409、served 回退 pending 409、读回仍 served、重启后状态仍 served（DB 持久）；重跑日志 `vpack19-834-item/probe-out/R3-http.cjs.stdout.log` 前三条 PASS，第四条 FAIL（login401 orders401）。
判定：四条同属 T408（乱序事件 rank 守卫 + 重启持久延伸），明细名与断言指向一致，s0-fix 所标「映射疑点」解除。第四条 FAIL 是登录 401 连锁（见 §3），未证 DB 状态丢失，不得据此判持久化缺陷。
定域建议：营业主链 P0（KDS 订单状态）主域 + 底座 P0 次级（DB 持久/登录）；s0-fix 原标底座 P0，主次请 GPT 确认。门禁 S2 出口，受 S1 底座 PIN 根因前置阻塞。

## 3. T415 401 根因核实：底座连锁，本体保持其他

重跑日志同文件顺序：T398 改 PIN 后旧 token 仍 200、旧 PIN（3333）仍可登录、新 PIN（4444）登录 401——员工名册/PIN 推送未生效；紧接着 T415 用新 PIN 登录得到的无效 token 查 `/kds/history` 得 401 unauthorized。
对照：`FB-http.cjs` 独立 probe 用有效 token 时 T415 全过（无鉴权 401 为预期、history 含已结单+checked_out_at、分页、since、档口过滤均 PASS，日志 TOTAL 25 PASS / 0 FAIL）。
判定：401 非 history 接口缺失、非 history 自身鉴权缺陷，而是底座名册/PIN 同步未生效的连锁。T415 本体保持「其他」（KDS 历史查询次链路），根因域底座 P0，排期随 T398 修复后复测，不单独升域。名册推送未生效的代码级根因（快照字段/合并/缓存）本地证据未定位，标**未证**，S1 修复时查。

## 4. 「其他」s0 P0 五项判定（T784 + 其余 4 项）

| ID | 名称 | 判定 | 理由 |
|---|---|---|---|
| T784 | 盘点期间并发出入库 | 建议升资金P0 | 与已标资金P0的T272同族同包:库存流水seq修正账面、差异-1/diffVal-2、盘点调整流水,属账务对平/防重复记账;仅因名称未含流水关键词被标其他,分类不一致 |
| T273 | 盘点重复确认不重复调整 | 建议升资金P0 | 盘点确认幂等防重复调整流水(盘点调整:-2只落1条),与T784/T272同族;重复调整即账面重复记账 |
| T067 | 批量导入(菜品) | 保持其他 | 菜品主数据导入/导出落库,含价格会员价字段但无交易记账/支付/退款;属商品模块S3,非资金/底座/主链P0 |
| T068 | 导入重复(菜品) | 保持其他 | 导入预览去重防重复建菜、已有价格不覆盖;数据质量面,非重复记账 |
| T693 | 旧版xls/损坏文件 | 保持其他 | 文件格式拒绝/编码回退健壮性,不导入不落库;非三域 |

证据：pack07 groupA/groupB results.json 与 REPORT-A/B（SHA 见 audit.json），均为隔离/合成 PASS 候选，非真机、非正式关闭；升域建议不改 s0_level 与 BLOCKED 状态，请 GPT 裁定。

## 5. 未决

- GPT S0 出口审查：T408 主次域、T784/T273 升资金 P0 与否。
- T398 名册/PIN 推送未生效代码级根因未证。
- 员工实收金额可见待罗夏拍板（默认隐藏）。
