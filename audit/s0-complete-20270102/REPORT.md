# S0完整出口固化报告（2027-01-02）

只证据，不改代码、不关闭、不授权S1。834仍NO-GO（PASS 74/FAIL 14/EXPECTED_REJECTION 1/BLOCKED 745，正式关闭增量+0）。

## 同一基线绑定
- 745分类：s0-classify纠正版，底座233/资金186/营业主链44/其他282。
- P0–P3：s0-evidence清单，P0 50/P1 86/P2 517/P3 92。
- 一致性修订：s0-consistency版FAIL14 CSV+ERRATA（T365/T398/T408/T415同步，R3计数口径统一）。
- 原始来源：745六文件（mapping/ledger/gap-priority/834-list及两STATS）+T408六原件，逐字节复制，来源映射见MANIFEST.csv。
- 模块01签署HEAD 544b3ad08672d485d3a1012ca09ca750e5735e80；计划v3 HEAD 71491a7920889fe9ddc90190cc3c13e8fe176dfd。

## 复核（本机实算）
- 745行、ID唯一745；分类与P0P3 ID集差0，s0_level逐项不一致0。
- 四份745原始CSV各745行、ID唯一745、与完整清单ID集差0。
- 六原始来源SHA逐份与impl-plan §5.0期望一致（6/6）；全部复制件与源逐字节一致。
- 域×级别：底座25/33/153/22、资金20/30/120/16、营业2/5/34/3、其他3/18/210/51。
- FAIL14+EXPECTED1共15行（R005…T747）。
- `S0-745-COMPLETE.csv`为分类字段+P0P3独有字段（level_basis/priority_rank/domain_batch/batch_name/subclass/formal_ledger_status）按id连接，未改任一源值。

## 未决
- 营业44/底座233与GPT目标45/232差1未凑数（T408在745外属FAIL14）。
- 员工实收可见待罗夏拍板，默认隐藏。
- S0出口与S1授权待GPT裁定，本包不自称通过。
