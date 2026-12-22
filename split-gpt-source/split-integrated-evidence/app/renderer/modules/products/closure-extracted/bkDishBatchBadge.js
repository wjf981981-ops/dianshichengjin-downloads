function bkDishBatchBadge(d){
 var bs=bkBatchesOf(d.name);if(!bs.length)return"";
 var keys=bs.map(function(x){return bkBatchState(x).key});
 if(keys.indexOf("near")>=0)return"临期 "+bkCfg().nearDisc+" 折";
 if(keys.indexOf("today")>=0)return"当日出炉";
 if(keys.every(function(k){return k==="expired"}))return"批次已过期";
 return""}
