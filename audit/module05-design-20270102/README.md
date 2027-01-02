# 点食成金 模块05库存 设计终审证据包

日期：2027-01-02。只设计稿，未改正式/隔离代码、未真机、未换包。834 整体仍 NO-GO（PASS74/FAIL14/预期拒绝1/BLOCKED745，正式关闭+0），本包不改变834、不授权实施。

## 口径（定版，不得回退）
- 登录默认磁贴主界面，再点营业进对应业态营业工作台（罗夏2027-01-02拍板）。
- 浅色苹果玻璃；库存页无桌台不用毛玻璃，其余按键普通玻璃感/立体感。
- **中餐高级灰是罗夏2027-01-01拍板覆盖旧绿基线**：中餐原绿基线（松柏绿 #178A4C 一系）已作废，本包中餐一律高级灰（主灰 #4B5057、深灰 #34383E），不得按绿基线验收或回退。
- 棋牌E浅灰蓝不动；奶茶樱花粉；烘焙奶油白加棕；零售冰川蓝；自助雾青、不要绿色；品牌名前灰标记。
- **FT10实收底栏定版（罗夏2027-01-02拍板）**：顶栏不放交班（办会员保留），交班只在底部实收底栏右端；底栏深灰条高92、今日实收金额44大字，九业态显示项：中餐¥12,846/128单/待结账3桌、棋牌¥4,286/86台次/计时中6桌、快餐¥6,932/214单/制作中3单、奶茶¥3,486/286杯/制作中5杯、咖啡¥2,874/176单/待取4杯、烘焙¥4,618/158单/待取蛋糕2个、零售¥5,274/342单/待自提4单、火锅¥15,682/98桌/待结账4桌、自助¥11,436/286人/计时中12桌；规则8图底栏用中餐口径。业态切换退登录界面选择，顶栏不展示全业态导航。内容区底部留白108px，底栏不遮挡内容、无半截行。
- **改库存店长审批定版**：入库/出库/盘点差异/报损/调拨锁定冻结/退菜回补，员工申请、店长审批（申请人收银员小李、审批人王店长、授权码、批准/驳回、驳回原因必填回申请人、审批时间批准驳回都记、审计记录写日志不可删）；无权限拦截：员工不能直接改库存，未审批前不改库存、不落流水；六规则图最终执行按钮为禁用灰态「待店长批准后执行 · …」（disabled，未批准不可点），批准/驳回可用。
- 成本价/价格默认0/未设置、商家自己填，图内数量为演示数据、非默认库存；账面=流水合计，负库存阻断不卖负数，锁定量与可用量分开显示。
- 真打印/扫码枪/电子秤/供应商对接未接通，如实标注、不装成功（条码与重量手动输入）。
- 无头设计稿出图，非真机通过；弹窗/空状态/异常/权限为 CHECKLIST 规格，实施后逐项真机验。
- 代码将来严格按 GPT 要求写、不得巨型代码（每文件≤500行）；操作教程最后同步。

## 说明
- 源包：`workspace/proactivity/module05-final-gaps-20270102/`（35图+REPORT/CHECKLIST/audit.json）。本包 shots/35图与源包逐个 cmp 一致，REPORT/CHECKLIST 原文加送审前补缺说明，audit.json 原样复制。
- INDEX.md 为35图逐张编号表，规则8图编号已逐张亲眼核对图内文字，九业态27图按目录归属登记。
- SHA256SUMS.txt 覆盖本包全部文件（README/INDEX/REPORT/CHECKLIST/audit.json + shots/35图，共40项），清单自身不计入自身哈希。

## 35图清单
| # | 文件 | 字节 | SHA256 |
|---:|---|---:|---|
| 1 | shots/zhongcan-1024-native.png | 915262 | 744237d1d00a918d3f71f721e59f471e8ccd54dd03f7d08e4a3f4647a064c7d0 |
| 2 | shots/zhongcan-150.png | 454366 | 7e18be5b0654e8d7911724edcc82fab05edad4bae604e5b00e9ba25cd3d18205 |
| 3 | shots/zhongcan-150-bottom.png | 279168 | 79c54a76990ea571a233f72f87f0e946f5e7429fc4b064b17ba854fe7d436235 |
| 4 | shots/qipai-1024-native.png | 1060274 | 29aaddd09383ea2c5e0e205271909224d8a9f7ff42b2125b26d2a990950c5dd4 |
| 5 | shots/qipai-150.png | 503908 | 0f9c82190a8515bdae760a817058ce624d0b951da63958c49f56ec6f34ad2307 |
| 6 | shots/qipai-150-bottom.png | 342405 | 298ec7b8cecbaf39b56406b930522c779b202bb8ad37713a1c506ddc3d725101 |
| 7 | shots/fast-1024-native.png | 972288 | 7cc4bffa4167ecd80ad2eae4cc23366b7cc161ba515f9c20a3283be99de37506 |
| 8 | shots/fast-150.png | 449400 | fa4830575be42791d3a478c187d1c1880a420d7b7c7ec2be0e4fe77e57b89099 |
| 9 | shots/fast-150-bottom.png | 266174 | de5a500b5cbcecb5b703c5a1fc39df20f064b807b18d97ae2d0a02eb7a71bce7 |
| 10 | shots/tea-1024-native.png | 885761 | 6172f526d014b7e56042c3801edbfaea0f1df94b4e835f2225c34112a8e6e8d4 |
| 11 | shots/tea-150.png | 418017 | 145e73ece3d13db8d14cfcfb7d852201a14e29dfcfc3226c23217db02c1057dd |
| 12 | shots/tea-150-bottom.png | 236917 | 65b3f9eb6471e9823cf3cbfcde3d216a746d8a7401575a6170e0440b871f2dc4 |
| 13 | shots/coffee-1024-native.png | 964038 | 57e28e18fcb5026f2a57167551f038a1dce5adfb47f2578fbfffad8a49d5814e |
| 14 | shots/coffee-150.png | 478781 | d1f6789cde82e1b821f600e3acd472c36d1f7e8061112db5af12ee42f96f92ce |
| 15 | shots/coffee-150-bottom.png | 300044 | 4f514d5807dba2f9ff5c07bc35eee893987e3776f1786222c17ab7cfa51bbeca |
| 16 | shots/bakery-1024-native.png | 1003095 | 96440903f1ccc97a5656f6826f7833dbd1ab9ac0819100afbd0dae46e0130495 |
| 17 | shots/bakery-150.png | 480461 | d9a2479cb7451f04e50855693c1ce66213b8b284232c6f395942991ecf7fca0f |
| 18 | shots/bakery-150-bottom.png | 306290 | 71ad23fc43cd9cf5ad632e6a573b69c8d04073b0e9500badd6d9fec9d1597900 |
| 19 | shots/retail-1024-native.png | 1018123 | 4b0ee86a75b01382ce2d0db7de725799d70092dd66bcb21de0eea50d7184adf7 |
| 20 | shots/retail-150.png | 488930 | cf68e04b6dc3edc417e4bfb0d111c77302c3a7ef015db0738a1037dcae5b2df4 |
| 21 | shots/retail-150-bottom.png | 306390 | 2a6dd215121d88d95db4feff50d6c5b3d275b7b0a538d3c9d2f0fc311e1f42cc |
| 22 | shots/hotpot-1024-native.png | 994625 | 89dae184cd7a066e5b58f13e53a92b5d8ac3844630815fed16d74f819bb42b8c |
| 23 | shots/hotpot-150.png | 483800 | 7ec20382d1e88c3544de65fab6ab701d2dbd52537d0f05528e9cfb335634f0df |
| 24 | shots/hotpot-150-bottom.png | 292930 | 3a09a13acd9889fec94c30e97003509dde19b22a17e609398a797fafc18c9aef |
| 25 | shots/buffet-1024-native.png | 1034293 | 7d3ea9b5050cda88d769d318bfa0472e172c1b43e4a5392a33a9052a02c6e41b |
| 26 | shots/buffet-150.png | 501521 | 43252f89a26656c3e0db2422e0c1f9cb0dbc9b01b79a8c9cbb8c71713308a01f |
| 27 | shots/buffet-150-bottom.png | 319103 | a8b346865a5d3a9c37a9d47331f19e4735fdc5fb3ad9d26538979a27128f3e43 |
| 28 | shots/rule-inbound.png | 731287 | 8e1a8da1cfdf4e45044c30996ad0e0ca2a6a7356bcac82361f56c8eb7004d1bf |
| 29 | shots/rule-outbound.png | 679588 | 0b4da7f66ded35c6e355ea743d7861da46e71a3dfc2090fd6cd155b037032949 |
| 30 | shots/rule-stocktake.png | 693780 | df74dcff6f45942bf83e00dc60eda59e62e3b17ee5dadb3086bf924e5215aa81 |
| 31 | shots/rule-ledger.png | 642038 | 36ae35e5ee4bde9fcb9fed52865898f1684d14c13e1fc7a754b06fdd46f6021f |
| 32 | shots/rule-negative.png | 637263 | 008bcaec81fe06b4d136b00e5ab06818321f3c2ad22be9547d85439502fc8eb5 |
| 33 | shots/rule-damage.png | 686789 | 7d364e534c96b146aa6a8cadb1f2516b78d0e72a3eb894d0b19f00fed814f75e |
| 34 | shots/rule-transfer-lock.png | 715196 | b58109b7c5c1ab6183413ebf685bc92b2ed2dbf95dc3a8f9b3a7d1e97c368a78 |
| 35 | shots/rule-sale-return.png | 698700 | 1c392567bdbcb0b4cb930ff7100f811deca34d395bc36b5f05e680239d595575 |

## 文字文件
- README.md
- INDEX.md
- REPORT.md
- CHECKLIST.md
- audit.json
- SHA256SUMS.txt
