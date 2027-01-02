# 点食成金 模块04会员 设计终审证据包

日期：2027-01-02。只设计稿，未改正式/隔离代码、未真机、未换包。834 整体仍 NO-GO（PASS74/FAIL14/预期拒绝1/BLOCKED745，正式关闭+0），本包不改变834、不授权实施。

## 口径（定版，不得回退）
- 登录默认磁贴主界面，再点营业进对应业态营业工作台（罗夏2027-01-02拍板）。
- 浅色苹果玻璃；会员页无桌台不用毛玻璃，其余按键普通玻璃感/立体感。
- **中餐高级灰是罗夏2027-01-01拍板覆盖旧绿基线**：中餐原绿基线（松柏绿 #178A4C 一系）已作废，本包中餐一律高级灰（主灰 #4B5057、结账深灰 #34383E），不得按绿基线验收或回退。
- 棋牌E浅灰蓝不动；奶茶樱花粉；烘焙奶油白加棕；零售冰川蓝；自助雾青、不要绿色；品牌名前灰标记。
- **FT10实收底栏定版（罗夏2027-01-02拍板）**：顶栏不放交班（办会员保留），交班只在底部实收底栏右端；底栏深灰条高92、今日实收金额44大字，九业态显示项：中餐¥12,846/128单/待结账3桌、棋牌¥4,286/86台次/计时中6桌、快餐¥6,932/214单/制作中3单、奶茶¥3,486/286杯/制作中5杯、咖啡¥2,874/176单/待取4杯、烘焙¥4,618/158单/待取蛋糕2个、零售¥5,274/342单、火锅¥15,682/98桌/待结账4桌、自助¥11,436/286人/计时中12桌；规则8图底栏用中餐口径。业态切换退登录界面选择，顶栏不展示全业态导航。
- **涉钱店长审批定版**：储值赠送/余额调整、积分改分/超额抵现、券次卡冲销补发、冻结/注销、退款回补，员工申请、店长审批（申请人收银员小李、审批人王店长、授权码、批准/驳回、驳回原因必填回申请人、审批时间批准驳回都记、审计记录写日志不可删）；无权限拦截：员工不能直接操作，未审批前不落账、不改余额/权益。
- 会员导出只总后台、商家端无导出入口只导入、备份不带会员数据。
- 价格默认0/未设置、商家自己填，图内金额为演示数据、非默认价；储值负债单列不计收入，结账扣储值才计收入；余额=流水合计，负余额阻断。
- 真支付/真短信/小程序会员/真打印未接通，如实标注、不装成功（微信/支付宝不可选）。
- 无头设计稿出图，非真机通过；弹窗/空状态/异常/权限为 CHECKLIST 规格，实施后逐项真机验。
- 代码将来严格按 GPT 要求写、不得巨型代码（每文件≤500行）；操作教程最后同步。

## 说明
- 源包：`workspace/proactivity/module04-final-gaps-20270102/`（35图+REPORT/CHECKLIST/audit.json）。本包 shots/35图与源包逐个 cmp 一致，REPORT/CHECKLIST 原文加送审前补缺说明，audit.json 原样复制。
- INDEX.md 为35图逐张编号表，规则8图编号已逐张亲眼核对图内文字，九业态27图按目录归属登记。
- SHA256SUMS.txt 覆盖本包全部文件（README/INDEX/REPORT/CHECKLIST/audit.json + shots/35图，共40项），清单自身不计入自身哈希。

## 35图清单
| # | 文件 | 字节 | SHA256 |
|---:|---|---:|---|
| 1 | shots/zhongcan-1024-native.png | 892528 | 96d193b206ab0e1111b21da4efbce467d5a828f9f0aa47477b1820a74c5cc178 |
| 2 | shots/zhongcan-150.png | 414842 | 6891812c30535b189ea8f97853ed87ee6ec24a5797523c85e76998b28ffaaf44 |
| 3 | shots/zhongcan-150-bottom.png | 289410 | 89b028d5af9e374004efc97ebf0daf9d59f163ef96a667d5d97ac7312bad5cc1 |
| 4 | shots/qipai-1024-native.png | 1026580 | 0a361728abbcc09b88a99c8ebb496705d24aa45172489342d4f578ef90cf4522 |
| 5 | shots/qipai-150.png | 481422 | 0969cc5b72a74d6641e2e79dff6e86ae727d729dfa1565f7a59a3dcde76f8da5 |
| 6 | shots/qipai-150-bottom.png | 347427 | 4190c4d913c8552fa730b525d8972ae0585464022370612dd85cf757f6017079 |
| 7 | shots/fast-1024-native.png | 903560 | 87e0227cb2156554b78aadb3d7ddb1c17d10a141d47c0456a2736d0ced598f72 |
| 8 | shots/fast-150.png | 412670 | 6895adb998b4a452633c0b451d53d5a760b9e7c49d2996d4e48d3e8e3d21bc39 |
| 9 | shots/fast-150-bottom.png | 271329 | ae0ac32c4f442d5cf191925408539ba90335d485b40a958b2c51fd77d0cb17cc |
| 10 | shots/tea-1024-native.png | 846553 | 88c6e059af3c853a0ceca883ea87208ed25c09468aa2c6bf53ad60d079e4e7e4 |
| 11 | shots/tea-150.png | 380952 | f17e610ae3d09d1a8975f962c65843fa42a5ae31c2f741f515eb5447d974f18d |
| 12 | shots/tea-150-bottom.png | 238807 | 46e3745a347404bdb6f9ae3d74c206f196f6b811990e4bbbd08a77f87b6a6075 |
| 13 | shots/coffee-1024-native.png | 940184 | c2d99c92afa4e1f0f513c2a076d335f7011f8f60870dc1dd1c5f6e17026e86e1 |
| 14 | shots/coffee-150.png | 444304 | 8d65187f0303e2b26f9c5e75ac0dd47ffafcd20346969dac09b128be0b3bdf1c |
| 15 | shots/coffee-150-bottom.png | 302932 | 9418e74bba556bb43673141a0d70c398f3ac1b4ca19a820ad281afa46520eaf7 |
| 16 | shots/bakery-1024-native.png | 965510 | 913bee4799f78a50e493d99f913e51622e26eacdb625df12305adaffb627dc72 |
| 17 | shots/bakery-150.png | 455231 | 22c232fa27ef287e7a31beb3de26877bf05ae7857239368a56c7502fa8d04eba |
| 18 | shots/bakery-150-bottom.png | 311107 | dc040d8a62c3e881382c63803f502e839bcaac558b1c19a94978f109b530b702 |
| 19 | shots/retail-1024-native.png | 960710 | ff738a80f2790013d47a8f58975010d0ed6739bc703fd32ad97ef4fc6418cc06 |
| 20 | shots/retail-150.png | 450513 | 3bee29564ef71fa6c0ec3114fbd046ce5962144dfb0235181461f1bface012be |
| 21 | shots/retail-150-bottom.png | 307375 | 0a16c903eaff2bc7b7f51a4d4abcf57693bded718bff5eb3410e9e16a1a77102 |
| 22 | shots/hotpot-1024-native.png | 946804 | f34e4dfbae904228b44777c17dbf06341b9e0b4173af0d78ee00ee8386105421 |
| 23 | shots/hotpot-150.png | 445374 | 6c2da385d851f6fd1c78ad91a1bda16e9e54fb96408eb345a70e6c3aacb32358 |
| 24 | shots/hotpot-150-bottom.png | 303064 | 7d68f000ba15c772e17e4f13efa3d07806bfb509d5704760a6c4124abb210966 |
| 25 | shots/buffet-1024-native.png | 985746 | 05f41dc42f34e5f3c63ce0814d17eb850ed6f36602441b685b0363b40afcf789 |
| 26 | shots/buffet-150.png | 468367 | b0175e17f28acaae6eb19be29cf4d566887d79440bd1cd3894185a9567b90d68 |
| 27 | shots/buffet-150-bottom.png | 320925 | be6bd38e3e72566c87edeb8ea009fa7a74c3f3cb94b8f8fd2fedbc69ca9682a1 |
| 28 | shots/rule-profile.png | 700381 | 77baeefbaa1345c8a8e9c901ba913f39f674e2e35b8cce4c5d76ccb439bace80 |
| 29 | shots/rule-stored.png | 712327 | 656d6185e3ecb8e3cdc0215e99181b3098d71bcac789b601edc4a36321943e93 |
| 30 | shots/rule-points.png | 695152 | 6618186c3411832a697143d5cf58c058eae4a14deb438a0071c5f4f99899c683 |
| 31 | shots/rule-coupons.png | 691345 | d5136c48360365a97c4b7d2d355b56419cec628b8c9172cf121d44dd1b197642 |
| 32 | shots/rule-consumption.png | 642499 | 5634663f31acac381ecc2f5761720bbf03b038d946ed6e630d34901dd9df4104 |
| 33 | shots/rule-freeze.png | 690445 | 4249570322154b3a84ee52cbe179c273e1bef4e5b92a5b2f0974a7428f6c7ee3 |
| 34 | shots/rule-refund.png | 697652 | c3acb51b9b54a3b76d3245caf662ad4bde79272ff702b1d74126eb9c3ec23c14 |
| 35 | shots/rule-ledger.png | 666967 | 4b29588a725a1a1d19b9dddff000ecf1af2d9356902d1cee17ca5de9498c1ad3 |

## 文字文件
- README.md
- INDEX.md
- REPORT.md
- CHECKLIST.md
- audit.json
- SHA256SUMS.txt
