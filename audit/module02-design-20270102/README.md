# 点食成金 模块02预订 设计终审证据包（fix1 修订）

日期：2027-01-02。只设计稿，未改正式/隔离代码、未真机、未换包。真支付/真短信/小程序预订未接通如实标注。登录默认磁贴主界面再选营业；浅色苹果玻璃、只是桌台毛玻璃（桌台默认黑商家可调）、中餐灰、棋牌E不动、奶茶樱花粉、烘焙奶油白加棕、零售冰川蓝、自助雾青不要绿色、品牌名前灰、单独高清不缩略图、价格/定金默认0。代码将来严格按 GPT 要求、不得巨型代码（每文件≤500行）；教程最后同步。

**中餐灰色是罗夏 2027-01-01 拍板覆盖绿色基线**：中餐原绿基线（松柏绿 #178A4C 一系）已被罗夏 2027-01-01「中餐绿色换灰色」拍板覆盖，本包中餐一律高级灰（主灰 #4B5057、结账深灰 #34383E、桌台默认黑色毛玻璃商家可调），绿色基线作废，不得按绿基线验收或回退。

## 说明
- 源包：`workspace/proactivity/module02-fix1-20270102/`（35图+REPORT/CHECKLIST/audit.json）。本包封存于 `workspace/proactivity/module02-fix1-20270102/`，fix1 重出 rule-cancel-refund/rule-charge 两图（补店长审批状态），其余图与源一致；INDEX 编号已与图内一致（取消退款 M02-ALL-04、到店转桌 M02-ALL-03）。
- INDEX.md 为 35 图逐张编号表（仿模块01 INDEX 式：编号/图文件/页面编号/业态/页面名/视口/像素/版本/源页面/SHA256前12）。
- build.py
- pages/（17 页源）
- img/（真实食物图）
- SHA256SUMS.txt 覆盖本包全部文字+图（README/INDEX/REPORT/CHECKLIST/audit.json + shots/35图），清单自身不计入自身哈希。
- 无头设计稿出图，非真机通过；弹窗/空状态/异常/权限为 CHECKLIST 规格，实施后逐项验。

## 35图清单
| # | 文件 | 字节 | SHA256 |
|---:|---|---:|---|
| 1 | shots/zhongcan-1024-native.png | 943691 | f7880b6d553a993c16b5f32bdb0cbe950a566e21008b894653b6f7d8aefa0161 |
| 2 | shots/zhongcan-150.png | 466648 | f7c40b62058b4727090298e29ef6eaa188313cb6c4c93848e5e56da21427bbe4 |
| 3 | shots/zhongcan-150-bottom.png | 237769 | 0f5c7184385495fa8e23ddc08b3c0a8b4a7c6a576c1e0888ca8404265ba1eadb |
| 4 | shots/qipai-1024-native.png | 1015921 | 9da66bcd944807cb05201842e5c878b93048b2f65c49369ca2cf9bc898e00e08 |
| 5 | shots/qipai-150.png | 512852 | 7100b8f4b3a1269a245cae563b27adb80e093601661bc50d6f49f3da69a6e242 |
| 6 | shots/qipai-150-bottom.png | 295965 | 626e1862e2ab727f580fa09733f468669751b8567a222bb0116d6aadaeaacee9 |
| 7 | shots/fast-1024-native.png | 931284 | f15a0209ed877226723fa6cf21460b6b6a4d9e7a7c034596f083ce444bb8b401 |
| 8 | shots/fast-150.png | 429347 | 446f0f77fd5bb31c0521cad8e8ef85b8b30302f0edc290d3d44530664a352109 |
| 9 | shots/fast-150-bottom.png | 227196 | 9f8c4779d098586d6fffd4d57347094ed97460a3eb51b5d78b419cc4ecd28d62 |
| 10 | shots/tea-1024-native.png | 865733 | ea73e6bde87f24a1a4aeec688c861a4624785f77754260e61f82df8ead7d326b |
| 11 | shots/tea-150.png | 400362 | cd09e098353a97b57528755c0cb055dc80d00b23331b90cd81b5e9b64347cb9d |
| 12 | shots/tea-150-bottom.png | 195378 | 88dbcec13e4b9bdf024de4cc95a13d526d3eec8f3127b027efc02e7ec8205e59 |
| 13 | shots/coffee-1024-native.png | 974536 | 03694ccd211e802cf91b84e5d5b7b4e60d018a494cd4b151ee338adbe6ed808d |
| 14 | shots/coffee-150.png | 477939 | 573199baa8814d803399c8bc57bc031cbff63a7b572fee4a766ba3e8445262e7 |
| 15 | shots/coffee-150-bottom.png | 245853 | f195905df5540cbb8911aefdef200045aad01a2841b20f797dd8422404cfb199 |
| 16 | shots/bakery-1024-native.png | 982216 | ea4659c5d193664667c15efabcd6cdaf6c17351d0073b8af1da83210fb4396d3 |
| 17 | shots/bakery-150.png | 485269 | 57354dca3f33a41df1e9675a0a11f500b4a48271e966fb3f58618b788a5c0f93 |
| 18 | shots/bakery-150-bottom.png | 259333 | 491c3aa52671746509efd504dcca7ef211dc86712d065437f7b9322f43a68e03 |
| 19 | shots/retail-1024-native.png | 980061 | 32349bb90776959f1280d418a1f36dbbd65977b0605f9f17f6fb8fa538979dc6 |
| 20 | shots/retail-150.png | 478791 | ab30806d6df1c71b7e6b2b0d4cfcd1754e6bb2529abbbecef392efb3a2afcad3 |
| 21 | shots/retail-150-bottom.png | 255472 | 3beefcfab2e94cd563cb0044fc115a5172d701c650b5754a6f3f392855118f3e |
| 22 | shots/hotpot-1024-native.png | 959335 | 4c0d2270a5e69876f89ebb7780c6c92b5fe37147e0076f46771d4804c23fccd4 |
| 23 | shots/hotpot-150.png | 465041 | 31ea83efce0ec5b587d05fa6793f4b5a601a42760524e52dde77870ee327e75b |
| 24 | shots/hotpot-150-bottom.png | 244238 | d133dfcc36fb6550c4a03c4220ea4847cc311450d07ff2b60167220b9b58d8f4 |
| 25 | shots/buffet-1024-native.png | 1002785 | 9bc5106e5c283d99d7d6534e01fb30eeb8a8714f196f5fbebee3626c65e4d929 |
| 26 | shots/buffet-150.png | 499352 | 27088ea78bdf0eaa0e2ef4d49ef57771dd8c14f390e88e0845c2e8dd8fdf4072 |
| 27 | shots/buffet-150-bottom.png | 281896 | c88d9b0ed50638e0aa210d2fb540b1b0d9f10c16531190c8e6913c4c0a9e30ea |
| 28 | shots/rule-create.png | 671886 | bf1c68047677ddbebe80fd8bf136eb0597bdcea46535d3eaba82f070cf45c918 |
| 29 | shots/rule-reschedule.png | 658887 | 5787767e60750e6512d72739bbae7c42b922c9a0277258452bc9a75ac9df0e7a |
| 30 | shots/rule-cancel-refund.png | 748141 | 20241eecae3dedd5f0c4cc1b110397ab4a68b8fab603962c9f63a4aa7263c65c |
| 31 | shots/rule-arrive-transfer.png | 713458 | 9d8f8dbfcf01fcc7e7686a41ed5231fa1d42e09c183ace9a6596c53205527cc6 |
| 32 | shots/rule-timeout.png | 715253 | f63b347d72d6f22aa1e50deed69908961032027ef0e715a0242e3712c2772546 |
| 33 | shots/rule-charge.png | 727864 | 87314a0ac14b1d961dfd7568d3f8ce7a314d742aa444e884679b2e175920e211 |
| 34 | shots/rule-conflict.png | 713463 | 1a8c43c2b71ab1e360d9ccf86592ebd486838dcc794759836eba31f9b2c82814 |
| 35 | shots/rule-status-sync.png | 733672 | 606731894407cf3af6ff45b5351638cf0d9ce370888e3679f4eefe1452cafad6 |

## 文字文件
- README.md
- INDEX.md
- REPORT.md
- CHECKLIST.md
- audit.json
- build.py
- pages/（17 页源）
- img/（真实食物图）
- SHA256SUMS.txt
