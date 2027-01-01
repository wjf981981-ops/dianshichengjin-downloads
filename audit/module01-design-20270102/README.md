# 模块01营业设计稿 fix2（2027-01-02，含fix1闭环）

只设计稿：未改正式/隔离代码、未真机、未换包。源包 `module01-final-gaps-20270102/` + 跳转图源 `module01-review-evidence-20270102/`。

## fix1 定向修订（只改受影响页）
1. 火锅桌台：绝对定位地图改 3 列网格独立单元，6 桌卡互不重叠（hotpot 三图重出）。
2. 快餐商品卡：名称完整单行、说明整宽最多 2 行省略、价格与加号下置一行，不再逐字断行（fast 三图重出）。
3. 自助桌卡：`B01 · 2人` 等标题与状态标签不可拆行（buffet 三图重出）。
4. INDEX 补 3 张跳转图，路径统一 `shots/nav-*.png`（实际GitHub路径）；本 README 路径同此口径。
5. 中餐底部六操作（加菜/转台/并台/退菜/预结单/催菜）emoji/字形图标全换矢量 SVG 线图标（zhongcan 三图重出）。

## 图清单（37张，单独高清）
- `shots/zhongcan-1024-native.png`
- `shots/zhongcan-150.png`
- `shots/zhongcan-150-bottom.png`
- `shots/qipai-1024-native.png`
- `shots/qipai-150.png`
- `shots/qipai-150-bottom.png`
- `shots/fast-1024-native.png`
- `shots/fast-150.png`
- `shots/fast-150-bottom.png`
- `shots/tea-1024-native.png`
- `shots/tea-150.png`
- `shots/tea-150-bottom.png`
- `shots/coffee-1024-native.png`
- `shots/coffee-150.png`
- `shots/coffee-150-bottom.png`
- `shots/bakery-1024-native.png`
- `shots/bakery-150.png`
- `shots/bakery-150-bottom.png`
- `shots/retail-1024-native.png`
- `shots/retail-150.png`
- `shots/retail-150-bottom.png`
- `shots/hotpot-1024-native.png`
- `shots/hotpot-150.png`
- `shots/hotpot-150-bottom.png`
- `shots/buffet-1024-native.png`
- `shots/buffet-150.png`
- `shots/buffet-150-bottom.png`
- `shots/rule-coffee-ops.png`
- `shots/rule-discount-rounding.png`
- `shots/rule-bakery-weighing.png`
- `shots/rule-coffee-member.png`
- `shots/rule-retail-three.png`
- `shots/rule-hotpot-half-urge.png`
- `shots/rule-buffet-deposit.png`
- `shots/nav-01-login-to-business.png`
- `shots/nav-02-switch-module.png`
- `shots/nav-03-return-tiles.png`

## 审计
- `audit-fix1.json`：受影响四页 1024+150% 横向溢出0、小触控0、截断0；火锅重叠0；快餐名称不截断、说明≤2行；自助标题单行；中餐底部 SVG=6。
- 原九业态审计见 `audit.json` / `CHECKLIST.md`。重出脚本 `build_fix.py`。

## 边界
- 无头设计稿，非真机通过；FT05/FT06/FT10 待罗夏拍板；真通道未接通如实标注。

## fix2 闭环（2027-01-02）
- 中餐顶部/侧导航六项（收银/桌台/订单/菜品/报表/设置）emoji/字形全换矢量 SVG 线图标，顶栏搜索/刷新/网格同换 SVG；zhongcan 三图重出，其余 34 图不变。
- INDEX 37 条含 `shots/nav-*.png`（实际 GitHub 路径），12 张修订图（中餐/快餐/火锅/自助×3）SHA 按实际文件登记；README 路径同口径。
- `SHA256SUMS.txt` 覆盖 11 文字 + 37 图共 48 项；`audit-fix2.json` 中餐 1024/150% 横向溢出0、小触控0、截断0。
