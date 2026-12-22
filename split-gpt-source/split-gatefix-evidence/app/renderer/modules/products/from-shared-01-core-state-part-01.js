/* split-gpt products 抽取: 原 modules/shared/01-core-state/part-01.js 顶层函数逐字移入, loader 中紧贴原文件之前加载, 定义时点不晚于原版 */
function dishPriceBad(d){return validPrice(d&&d.price)==null
 ||(d&&d.member!=null&&d.member!==0&&validPrice(d.member)==null)}
