# 点食成金 模块03等位 设计终审证据包

日期：2027-01-02。只设计稿，未改正式/隔离代码、未真机、未换包。834 整体仍 NO-GO（PASS74/FAIL14/预期拒绝1/BLOCKED745，正式关闭+0），本包不改变834、不授权实施。

## 口径（定版，不得回退）
- 登录默认磁贴主界面，再点营业进对应业态营业工作台（罗夏2027-01-02拍板）。
- 浅色苹果玻璃；只是桌台毛玻璃，桌台默认黑色毛玻璃、商家可调色；其余按键普通玻璃感/立体感。
- **中餐高级灰是罗夏2027-01-01拍板覆盖旧绿基线**：中餐原绿基线（松柏绿 #178A4C 一系）已作废，本包中餐一律高级灰（主灰 #4B5057、结账深灰 #34383E、桌台默认黑色毛玻璃商家可调），不得按绿基线验收或回退。
- 棋牌E浅灰蓝不动；奶茶樱花粉；烘焙奶油白加棕；零售冰川蓝；自助雾青、不要绿色；品牌名前灰标记。
- **FT10实收底栏定版（罗夏2027-01-02拍板）**：顶栏不放交班（办会员保留），交班只在底部实收底栏右端；底栏深灰条高92、今日实收金额44大字，九业态显示项：中餐¥12,846/128单/待结账3桌、棋牌¥4,286/86台次/计时中6桌、快餐¥6,932/214单/制作中3单、奶茶¥3,486/286杯/制作中5杯、咖啡¥2,874/176单/待取4杯、烘焙¥4,618/158单/待取蛋糕2个、零售¥5,274/342单、火锅¥15,682/98桌/待结账4桌、自助¥11,436/286人/计时中12桌；规则8图底栏用中餐口径。业态切换退登录界面选择，顶栏不展示全业态导航。
- **取消/作废店长审批定版**：员工申请、店长审批（申请人收银员小李、审批人王店长、授权码、批准/驳回、驳回原因必填回申请人、审批时间批准驳回都记、审计记录写日志不可删）；无权限拦截：员工不能直接取消/作废，未审批前状态不变。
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
| 1 | shots/zhongcan-1024-native.png | 867088 | 2108a0307191cdc5898a533a89c53a9f1af1e3ced4ac33ca889c84d3e017648c |
| 2 | shots/zhongcan-150.png | 355985 | 824d206d0cbb6919fe7d14deb3e3471e708209a547d8463050a5cd369fe7087c |
| 3 | shots/zhongcan-150-bottom.png | 246276 | a5cfc50a738f456f32fbd51f4ded24a924b3c27c0016f8083c787771a5a2a751 |
| 4 | shots/qipai-1024-native.png | 915679 | d8180ab4b012c5fad8db0a99861e02d76270ccf9be55c03e99f9702399da5d23 |
| 5 | shots/qipai-150.png | 415075 | dd3554c30a80c0303864a3b07c8abf2d4d08175fa751f091f49728f62ea31264 |
| 6 | shots/qipai-150-bottom.png | 294214 | 33ee0f18892c89bd54aab662a6e1467f6290858e228eb6f0ab308f5f4119597a |
| 7 | shots/fast-1024-native.png | 821509 | 1ad4d65eb5fec67a4229136e55fae5b102240c921cb212cca27fad354782669f |
| 8 | shots/fast-150.png | 358841 | f056f7f13a655b604b51a62e25a434f2473f7478e55c72d466cbe9a12524e0e3 |
| 9 | shots/fast-150-bottom.png | 238049 | 12fdf426fd91617b5adc8a38f9aa7edcb3796a7b28f1cfaea35840248c1abc4d |
| 10 | shots/tea-1024-native.png | 760502 | 2aa9730997c00750447abb9ec20de3b2f13ce38779b6d31adc555309dab08237 |
| 11 | shots/tea-150.png | 332537 | 4e5aeb107190d5e06dd054f77e6557dcf9f49a95916d0ff1e9c15e2688c90e9a |
| 12 | shots/tea-150-bottom.png | 216595 | 67bcc3b030f7819ca1a9a5f604e46a83fb46ce2b81819d72353d241548832ec7 |
| 13 | shots/coffee-1024-native.png | 877551 | 938337ce1c762187094546b05eebe1e2be048e4d9562b6c930572c98b925b689 |
| 14 | shots/coffee-150.png | 400502 | e4b311f7e267b45183cf57822ea89b04f3ec36c172add7242a0999880d0a0da1 |
| 15 | shots/coffee-150-bottom.png | 269726 | a8992f2e521a48619d42388fb4a55bb9e8df559de82f02261f6d02d1be9c7e01 |
| 16 | shots/bakery-1024-native.png | 890550 | e581f105d276cb0ad01aeb645a590cb688e36d15dd89de4678980fd4c3447d88 |
| 17 | shots/bakery-150.png | 404910 | 1a12a4d26eaf297b9ad2e2ac6b5e2cbf87eed61bdbf17acaa9d9bd977ce3bd88 |
| 18 | shots/bakery-150-bottom.png | 265539 | d95a627fa3833655e7c4424d6fb0aca998b6acdbc7188189596be6c3c969c97d |
| 19 | shots/retail-1024-native.png | 865928 | 3bf1f2fc7a1fe1f8b50dd83c3a516b28e24935ccddaac67d47c0ad6188c2781c |
| 20 | shots/retail-150.png | 396134 | 0eee749f584dac2557c2f5d631a4301fa4c4a5a715b9ffb20cbdc6cbf0b7af14 |
| 21 | shots/retail-150-bottom.png | 261569 | 5ed6e996d8c312695806d82d94b59e281da13d54daff974ef11d42973430d988 |
| 22 | shots/hotpot-1024-native.png | 864990 | ad681d0fd46fc503e66a8dd7da1fb88177589b341896a6e170bd9dd0ff76b019 |
| 23 | shots/hotpot-150.png | 383045 | 8b2fbb859f65ce1a5600fb340d28f2af4ccc17ad41d73c3ffc7cc5f61aad8161 |
| 24 | shots/hotpot-150-bottom.png | 255115 | 5ee3121e4126b0ab1966c5188a5a2ba588bf44d8037e3da4ec2e5bc206ffdd52 |
| 25 | shots/buffet-1024-native.png | 907181 | 08ac951a4f6e26b30bfb0b3bbb60a5e90619844e0d2ca09c3259be2d557b6035 |
| 26 | shots/buffet-150.png | 409943 | 632d16386f1912e27fd9c95ee8356a8adb8f530c0ca97c28b3b585684090cab2 |
| 27 | shots/buffet-150-bottom.png | 274463 | 2769dfbe01c9aabda6da923dc0dfaf9a1ba2901ab773c6cdeb94a4076acbc7bd |
| 28 | shots/rule-take.png | 749218 | a2d6f6792bc44cba4749c999659cabd48191eee27616126b13b54abfd62c83c8 |
| 29 | shots/rule-call.png | 715285 | 13327008ffc6ed1d44f177a173acba4330ad91a185ad5e1b7bf59642440830bc |
| 30 | shots/rule-missed-recover.png | 776840 | 0df1977a8902ea1ec760e30b54b050f5d193460e418c603441a54b5490cc4297 |
| 31 | shots/rule-cancel.png | 707713 | d18b23fa95c4946554882c0955280176160517e4a8de0fe256dd543bd95affd6 |
| 32 | shots/rule-estimate.png | 628408 | ca98ea367e2cb044301247028569327ee468155d962e16c0cfd3aa726ee3d7fc |
| 33 | shots/rule-duplicate.png | 715203 | 8a008b382225f054840f8914b4bb8526c10cc7cac4ef3364c15429844148c348 |
| 34 | shots/rule-call-fail.png | 701656 | 8dea6a55d540377e509639f7a223dfb9b61df3e8b089f5f8e4427ef38365fc9c |
| 35 | shots/rule-release-match.png | 811228 | c3db330115bffba8d47caa7d58ce931f87242556d54828233f02e01075c7480a |

## 文字文件
- README.md
- INDEX.md
- REPORT.md
- CHECKLIST.md
- audit.json
- SHA256SUMS.txt
