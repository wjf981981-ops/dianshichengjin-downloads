/* 点食成金补丁层 patch-19-patch-80222.js（原 index.html 80222 行，须在主脚本后按序加载） */
/* 余额抵扣在会员框内,换会员后新勾选框也要重算 */
document.addEventListener("change",function(e){if(e.target&&e.target.id==="co-use-balance"&&typeof coRecalc==="function")coRecalc()});
