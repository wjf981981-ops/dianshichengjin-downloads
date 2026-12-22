/* split-gpt products 抽取: 原 modules/tables/04-biz-tables/part-03.js 顶层函数逐字移入, loader 中紧贴原文件之前加载, 定义时点不晚于原版 */
function dishHoverCfg(){
 var c=(S.theme&&S.theme.dishHover)||{};
 var cols=Array.isArray(c.colors)?c.colors.filter(function(x){
  return /^#[0-9a-fA-F]{6}$/.test(x||"")}):[];
 if(cols.length<2)cols=DISH_HOVER_DEF.slice();
 return{on:c.on!==false,preset:c.preset||"rainbow",colors:cols}}
function dishHoverGradient(cfg){
 var cols=(cfg||dishHoverCfg()).colors;
 return cols.concat([cols[0]]).join(",")}
