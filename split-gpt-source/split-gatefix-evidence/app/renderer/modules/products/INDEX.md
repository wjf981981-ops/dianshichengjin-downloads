# 商品 products

split-gpt: 顶层函数已逐字抽到本目录 from-*.js, loader 中紧贴原文件之前加载。

## 已抽取 (42)
- `modules/products/from-shared-03-topbar-search-part-03.js` ← modules/shared/03-topbar-search/part-03.js: applyMenuPools
- `modules/products/from-tables-10-home-reserve-delivery-part-03.js` ← modules/tables/10-home-reserve-delivery/part-03.js: bqDishTiming
- `modules/products/from-print-07-params-receipt-part-01.js` ← modules/print/07-params-receipt/part-01.js: dishActivityOn, dishHasSpec, dishMarketState, dishPriceNow, mkDishBindGroup
- `modules/products/from-cashier-06-order-checkout-part-01.js` ← modules/cashier/06-order-checkout/part-01.js: dishAlphaKbHtml, dishGrid, dishHwBest, dishHwCommit, dishHwDist, dishHwDraw, dishHwNorm, dishHwPts, dishImgHtml, dishImgMissingHtml, dishPyMatch, dishSearchUnitHtml, missingDishImages, missingDishImagesHtml
- `modules/products/from-staff-02-login-cloud-kds-part-03.js` ← modules/staff/02-login-cloud-kds/part-03.js: dishById
- `modules/products/from-settings-17-store-miniapp-system-part-04.js` ← modules/settings/17-store-miniapp-system/part-04.js: dishEditModal
- `modules/products/from-tables-04-biz-tables-part-03.js` ← modules/tables/04-biz-tables/part-03.js: dishHoverCfg, dishHoverGradient
- `modules/products/from-shared-01-core-state-part-01.js` ← modules/shared/01-core-state/part-01.js: dishPriceBad
- `modules/products/from-shared-26-format-nop-part-01.js` ← modules/shared/26-format-nop/part-01.js: dishSimpleDeductOn, drinkBindDishes
- `modules/products/from-staff-18-group-staff-part-01.js` ← modules/staff/18-group-staff/part-01.js: doGiftDish, doReturnDish
- `modules/products/from-cashier-21-actions-b-part-01.js` ← modules/cashier/21-actions-b/part-01.js: handleDishAct
- `modules/products/from-cashier-23-actions-d-part-01.js` ← modules/cashier/23-actions-d/part-01.js: handleOrderDishAct
- `modules/products/from-shared-19-actions-a-part-03.js` ← modules/shared/19-actions-a/part-03.js: isSeedDish
- `modules/products/from-shared-03-topbar-search-part-02.js` ← modules/shared/03-topbar-search/part-02.js: menuPoolEls, menuPoolItems, menuPoolKey
- `modules/products/from-members-13-members-part-01.js` ← modules/members/13-members/part-01.js: mpDishPrice, mpgDishFilter
- `modules/products/from-inventory-14-stock-part-02.js` ← modules/inventory/14-stock/part-02.js: refreshDishCosts
- `modules/products/from-finance-11-reports-data-part-01.js` ← modules/finance/11-reports-data/part-01.js: repDishAgg
- `modules/products/from-cashier-06-order-checkout-part-02.js` ← modules/cashier/06-order-checkout/part-02.js: tempDishModal
- `modules/products/from-shared-05-i18n-part-08.js` ← modules/shared/05-i18n/part-08.js: transferDishModal

## 未抽取 (6, 补丁闭包/非顶层, 强抽改作用域)
- `bfAddDish` — modules/cashier/patch-08-patch-76056.js (补丁闭包内, 强抽改作用域)
- `bfAddDishes` — modules/cashier/patch-08-patch-76056.js (补丁闭包内, 强抽改作用域)
- `bkDishBatchBadge` — modules/cashier/patch-09-patch-77069.js (补丁闭包内, 强抽改作用域)
- `bkIsDrinkDish` — modules/cashier/patch-09-patch-77069.js (补丁闭包内, 强抽改作用域)
- `fc2OptDish` — modules/cashier/patch-04-patch-72205.js (补丁闭包内, 强抽改作用域)
- `rtFindDish` — modules/cashier/patch-07-patch-75075.js (补丁闭包内, 强抽改作用域)
