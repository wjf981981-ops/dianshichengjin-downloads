/* split-gpt products 抽取: 原 modules/tables/10-home-reserve-delivery/part-03.js 顶层函数逐字移入, loader 中紧贴原文件之前加载, 定义时点不晚于原版 */
function bqDishTiming(id,k,v){bqCaptureForm();var d=bqDraft();
 if(k==="mode"){if(v==="table")delete d.timing[id];
  else d.timing[id]={mode:v,mins:(d.timing[id]&&d.timing[id].mins)||20,
   clock:(d.timing[id]&&d.timing[id].clock)||bqAddMins(d.serve,20)}}
 else{var t=d.timing[id]||{mode:"after",mins:20,clock:bqAddMins(d.serve,20)};
  if(k==="mins"){t.mode="after";t.mins=Math.max(0,parseInt(v,10)||0)}
  if(k==="clock"){t.mode="clock";t.clock=v||d.serve}
  d.timing[id]=t}
 render()}
