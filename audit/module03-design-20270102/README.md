# 点食成金 模块03等位 设计终审证据包

日期：2027-01-02。只设计稿，未改正式/隔离代码、未真机、未换包。834 整体仍 NO-GO（PASS74/FAIL14/预期拒绝1/BLOCKED745，正式关闭+0），本包不改变834、不授权实施。

## 口径（定版，不得回退）
- 登录默认磁贴主界面，再点营业进对应业态营业工作台（罗夏2027-01-02拍板）。
- 浅色苹果玻璃；只是桌台毛玻璃，桌台默认黑色毛玻璃、商家可调色；其余按键普通玻璃感/立体感。
- **中餐高级灰是罗夏2027-01-01拍板覆盖旧绿基线**：中餐原绿基线（松柏绿 #178A4C 一系）已作废，本包中餐一律高级灰（主灰 #4B5057、结账深灰 #34383E、桌台默认黑色毛玻璃商家可调），不得按绿基线验收或回退。
- 棋牌E浅灰蓝不动；奶茶樱花粉；烘焙奶油白加棕；零售冰川蓝；自助雾青、不要绿色；品牌名前灰标记。
- 价格默认0/未设置、商家自己填，图内金额为演示数据、非默认价。
- 等位不收费、取消无退款；自助押金到店收取、与定金分开、押金不计收入。
- 真短信/叫号器播报/小程序取号/真打印未接通，如实标注、不装成功（只屏显大号+人工喊号兜底）。
- 无头设计稿出图，非真机通过；弹窗/空状态/异常/权限为 CHECKLIST 规格，实施后逐项真机验。
- 代码将来严格按 GPT 要求写、不得巨型代码（每文件≤500行）；操作教程最后同步。

## 说明
- 源包：`workspace/proactivity/module03-final-gaps-20270102/`（35图+REPORT/CHECKLIST/audit.json）。本包 `workspace/proactivity/module03-github-20270102/` 的 shots/35图与源包逐个 cmp 一致，REPORT/CHECKLIST/audit.json 原样复制。
- INDEX.md 为35图逐张编号表，编号已逐张亲眼核对图内文字（详见 INDEX 头注：8张规则图图内均有编号且与目录一致（送审前补缺补印5张），九业态27图图内无编号文字、按目录归属登记）。
- SHA256SUMS.txt 覆盖本包全部文件（README/INDEX/REPORT/CHECKLIST/audit.json + shots/35图，共40项），清单自身不计入自身哈希。

## 35图清单
| # | 文件 | 字节 | SHA256 |
|---:|---|---:|---|
| 1 | shots/zhongcan-1024-native.png | 937624 | 549951f2f929325f967e825bb57649f603d9284fd21282adba7f76c90193d800 |
| 2 | shots/zhongcan-150.png | 464080 | 3b903fdea920b01a3171ef1eff51b75cf03b72b016ebd8a9a112dddc42a2e780 |
| 3 | shots/zhongcan-150-bottom.png | 223207 | dbfc2767c81b94824bf562004e59ce9e7fbee384ccf9a2201fd7a53e7e3ae33a |
| 4 | shots/qipai-1024-native.png | 1002912 | 6cc8260f16c30f6b5b179c5050a8e88ef11de50cdfaa2f678e45be1b8a5001c1 |
| 5 | shots/qipai-150.png | 503807 | 16955ba5d4fa46014e34dcfa2a1faf1e1b3fe459bceff994c35b022a8c8d8fe2 |
| 6 | shots/qipai-150-bottom.png | 285898 | 3613d00e2781d2f264512cd1f4e5896ef2670d9cda99695a5c7c4bf71ac0c08e |
| 7 | shots/fast-1024-native.png | 931257 | 2fbdb0077ef838c603dc8f8b7b28cabd1b0d93e89746734f06875f661a626c71 |
| 8 | shots/fast-150.png | 424366 | 57be2e7ed4b5efbcedbc25a9de38297cc73f2d63b4214aa8103f33b2d90319b8 |
| 9 | shots/fast-150-bottom.png | 232203 | 958e8473d6c972daaad56559674aab7289629b2f15fc6b32cc0a725bd5f96168 |
| 10 | shots/tea-1024-native.png | 852976 | ba84264e5b4f499ff09ec04a51c50271402c2b9f517cafbf797264e18bf3f44a |
| 11 | shots/tea-150.png | 388981 | 224b0a22a1a7aae36acb6e93402e6e4fe39ab6b8d074896d91da3bdaee79b133 |
| 12 | shots/tea-150-bottom.png | 205207 | 046d4e5333bd3a0b1396d8b80afdfad29628340a8484ac87bcc365587e8a0839 |
| 13 | shots/coffee-1024-native.png | 981295 | 8e59a2589cbc6376ccbd77d73e3512351de48529c666d8b785a7d0ddc0b3ea0a |
| 14 | shots/coffee-150.png | 477033 | d49620d7703a78ff83b7e7174a156ce55eaff7ba0b1a8ed974f314d22f87916a |
| 15 | shots/coffee-150-bottom.png | 257453 | cc5a18cf231241f8d02bbc91427f6ffa95978f781b34baba0ee8d80132af4085 |
| 16 | shots/bakery-1024-native.png | 1005890 | ab8b621b49b68a90ea3a432930b2232cf6a9cf3ed38d0c2afa292365d91d7a2c |
| 17 | shots/bakery-150.png | 481690 | b4a7b9bd63414badfcb88fbac9a5364f56c6a1efb881261b16ae5649d77973f2 |
| 18 | shots/bakery-150-bottom.png | 259139 | d71e3575c4dc3b1fed68a04c159651cf98c69837a69dfc6ab2dfc906c927b625 |
| 19 | shots/retail-1024-native.png | 981326 | 8d3535a1fd2829a6c6c3948bb756ca7bba33978b3fd3a72754dda0c6988ffd35 |
| 20 | shots/retail-150.png | 474719 | 7818650323cc7b5270a9e2b5c15d16d56d7d6dfbe35b2a476426d7556c804243 |
| 21 | shots/retail-150-bottom.png | 259838 | 943948d1cb37adc876931b9ea410ace07ab7a9c322475046fbe83ac39876459d |
| 22 | shots/hotpot-1024-native.png | 954302 | 19f74412db8f9daaf228ecdebf75557557193cf6be90c3f5663f3f867573c58a |
| 23 | shots/hotpot-150.png | 463507 | c4a12d039e1e5dcd5f91ad8ad0e720579e7e36d9ab67845ebab53dfffdf93aeb |
| 24 | shots/hotpot-150-bottom.png | 232718 | 9dec21e4fd8eefad7e2e22f1fb76ef68cfbd68682f3b9430277f1030eb322da7 |
| 25 | shots/buffet-1024-native.png | 1001089 | ccfcdabeda8cc6a19211dd7bf5c6db515995e551be7b0b4171ab85fe44066f1d |
| 26 | shots/buffet-150.png | 497067 | ac88fab4e728e206dd9ed7411daaf38345cdda3fd30651b7697a620af704f1df |
| 27 | shots/buffet-150-bottom.png | 266920 | a286551c8f7159d509aa464af7f47b408d2004b7492fa10c2997c0e5264afe15 |
| 28 | shots/rule-take.png | 754556 | 45b95b0f4f27fa85c79194bfd9751b05023793863555e549aebb664aa41ee998 |
| 29 | shots/rule-call.png | 721404 | 68a219f66f05b0672cac5f62d4d268b5a20c8b59c72deaf917976a71cbe26284 |
| 30 | shots/rule-missed-recover.png | 746969 | 406de76c4498664103c612b52b2ba02d819fd1f58703d698fc951f491c404215 |
| 31 | shots/rule-cancel.png | 673956 | b0e6000233a90d32976bd211183b4f44d62530f41e3d8c5eb75c7bd94725d86c |
| 32 | shots/rule-estimate.png | 634954 | 83e1346ca9f84e11c6c094df42e8c933be6e4027c467105bca83da264221e881 |
| 33 | shots/rule-duplicate.png | 725672 | 031bf71300d4d0fb5fc6437d4b039893a7c2e9c4e84f262b10b4f7b56e2ec8cc |
| 34 | shots/rule-call-fail.png | 706690 | 83b9ec3ae571f2fe64523fdc95aed937892d2ef5555ce1f8e848e268ce6a9fb7 |
| 35 | shots/rule-release-match.png | 816580 | 5f16d2f3f0e4ba0fbfaf90897e5fa17801880072b1b45d6ce4069a30a2c8427f |

## 文字文件
- README.md
- INDEX.md
- REPORT.md
- CHECKLIST.md
- audit.json
- SHA256SUMS.txt
