function cxSeedPeople(){
 var gname=(S.groups&&S.groups[0]&&S.groups[0].name)||"餐饮集团";
 var people=[{id:"me",name:"罗夏",nick:"罗夏",store:gname+"总部",dept:"集团总部",title:"集团总经理",
   phone:"",sign:"集团大小事，群里说。",avatar:"",color:"#141519",online:true,admin:true}];
 var roles=[["店长","门店管理"],["前厅主管","前厅"],["后厨主管","后厨"],["收银员","前厅"],["服务员","前厅"],["厨师","后厨"]];
 var names=[["李建国","王小梅","张大厨","刘芳","陈强","赵磊"],["周敏","吴刚","郑师傅","孙丽","钱进","冯雪"],["何勇","褚兰","卫东","蒋欣","沈括","韩梅"]];
 var signs=["把服务做到客人心里","出品稳定是底线","有事直接@我","今日事今日毕","微笑服务每一天","后厨卫生第一"];
 cxStores().forEach(function(st,si){
  roles.forEach(function(r,ri){
   people.push({id:"p"+si+"_"+ri,name:(names[si]&&names[si][ri])||("员工"+(si+1)+"-"+(ri+1)),
    nick:"",store:st,dept:r[1],title:r[0],phone:"13"+(si+8)+"0000"+(1000+si*100+ri*7),
    sign:signs[ri],avatar:"",color:CX_COLORS[(si*3+ri)%CX_COLORS.length],
    online:ri<4,admin:ri===0})})});
 people.push({id:"hq1",name:"王总",nick:"王总",store:gname+"总部",dept:"集团总部",title:"运营总监",
  phone:"13800002222",sign:"盯数据，抓执行。",avatar:"",color:"#8a5a2b",online:true,admin:true});
 people.push({id:"hq2",name:"林财务",nick:"小林",store:gname+"总部",dept:"财务部",title:"财务主管",
  phone:"13900005555",sign:"对账找我，月底别拖。",avatar:"",color:"#3f5f7a",online:true,admin:false});
 people.push({id:"hq3",name:"高采购",nick:"老高",store:gname+"总部",dept:"供应链部",title:"采购经理",
  phone:"13700006666",sign:"中央厨房配送我负责。",avatar:"",color:"#5b7553",online:false,admin:false});
 return people}
