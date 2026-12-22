/* split-deep2: modules/cashier/21-actions-b.js 第1911-2409行 (part 4/7), 须按 loader 顺序加载, 函数体逐字未改 */
/* 巨型事件分发拆分：集团模块动作（原 switch 内 grp- 分支原样搬出） */
function handleGrpAct(act,el,id){
 switch(act){
 case "grp-sync-stores":{
   var gs0=currentGroup();if(!gs0){toast("先登录集团账号");break}
   var gkey=el.getAttribute("data-v"),gall=el.getAttribute("data-t")==="all";
   if(!gs0.syncStores)gs0.syncStores={};
   gs0.syncStores[gkey]=gall?groupStores(gs0).map(function(x){return x.id}):[];
   log("集团统一设置勾选门店",grpSyncLabel(gkey)+" 已勾选 "+gs0.syncStores[gkey].length+" 家");
   save();render();
   toast(grpSyncLabel(gkey)+(gall?"已全选门店":"已清空门店"));break}
 case "grp-item-stores":{
   var gi0=currentGroup();if(!gi0){toast("先登录集团账号");break}
   var gkind=el.getAttribute("data-t"),giall=el.getAttribute("data-v")==="all";
   var gitem=grpItemByKind(gkind,id);if(!gitem)break;
   gitem.storeIds=giall?groupStores(gi0).map(function(x){return x.id}):[];
   log("统一活动勾选门店",grpItemLabel(gkind,gitem)+" 已勾选 "+gitem.storeIds.length+" 家");
   save();render();
   toast(grpItemLabel(gkind,gitem)+(giall?"已全选门店":"已清空门店"));break}
 case "grp-person-add":{
   if(!canManagePeople()){toast("没有人员管理权限");break}
   var gpname=$("#grp-p-name").value.trim();if(!gpname){toast("填人员姓名");break}
   var comm0=cxEnsure();
   var gpPhone=$("#grp-p-phone").value.trim();
   if(gpPhone&&!/^[0-9+\- ]{7,20}$/.test(gpPhone)){toast("手机号不对，填7-20位号码");break}
   if(gpPhone&&comm0.people.some(function(x){return x.phone===gpPhone})){
    toast("这个手机号已经有人员在用，换一个号码");break}
   empNoEnsure(comm0.people);
   var gpEmpNo=(($("#grp-p-empno")||{}).value||"").trim()||nextEmpNo(comm0.people);
   if(comm0.people.some(function(x){return String(x.empNo)===gpEmpNo})){
    toast("工号 "+gpEmpNo+" 已有人在用，换一个工号");break}
   var gpPass=($("#grp-p-pass")||{}).value||"";
   if(gpPass&&gpPass.length<6){toast("登录密码至少6位");break}
   var np={id:uid("p"),name:gpname,empNo:gpEmpNo,nick:"",
    store:currentGroup()?$("#grp-p-store").value
     :((merchantLoggedStore()||currentStore()||{}).storeName||S.store.name),
    dept:$("#grp-p-dept").value,title:$("#grp-p-title").value,
    phone:gpPhone,contact:($("#grp-p-contact")||{}).value.trim(),sign:"",avatar:"",
    roleId:($("#grp-p-role")||{}).value||"",
    color:CX_COLORS[comm0.people.length%CX_COLORS.length],online:false,admin:false};
   if(gpPass)np.passHash=personPassHash(np.id,gpPass);
   [["discMin","#grp-p-discmin"],["discAmt","#grp-p-discamt"],["roundAmt","#grp-p-roundamt"]]
    .forEach(function(f){var v=limNum(($(f[1])||{}).value);if(v!=null)np[f[0]]=v});
   if(np.discMin!=null&&(np.discMin<1||np.discMin>100)){toast("最低折扣填1-100，如80=最低8折");break}
   if((np.discAmt!=null&&np.discAmt<0)||(np.roundAmt!=null&&np.roundAmt<0)){toast("折扣/抹零上限不能为负");break}
   np.waiterTables=(($("#grp-p-waitertables")||{}).value||"").split(/[,，、\s]+/).map(function(x){return x.trim()}).filter(Boolean);
   comm0.people.push(np);
   cxSyncGroups();
   log("集团人员设置","添加 "+np.name+" · "+np.store+" · "+np.title);
   save();render();toast("已添加人员："+np.name+"（工号 "+np.empNo+" · "+np.store+" · "+np.title+"）");break}
 case "grp-people-search":{
   grpPeopleQ=(($("#grp-people-q")||{}).value||"").trim();render();
   var _pq=grpPeopleQ.toLowerCase();
   var _pn=(cxEnsure().people||[]).filter(function(p){return !_pq
    ||(p.name+p.empNo+(p.phone||"")).toLowerCase().indexOf(_pq)>=0}).length;
   toast(grpPeopleQ?"搜「"+grpPeopleQ+"」找到 "+_pn+" 人":"已显示全部 "+_pn+" 人");
   break}
 case "grp-person-del":{
   if(!canManagePeople()){toast("没有人员管理权限");break}
   if(id==="me")break;
   var comm1=cxEnsure();
   var dp=comm1.people.filter(function(x){return x.id===id})[0];
   if(dp&&!currentGroup()&&dp.store&&dp.store!==
    ((merchantLoggedStore()||currentStore()||{}).storeName||S.store.name)){
    toast("只能管本店人员");break}
   comm1.people=comm1.people.filter(function(x){return x.id!==id});
   comm1.groups.forEach(function(gr){
    gr.members=gr.members.filter(function(m){return m!==id});
    gr.admins=(gr.admins||[]).filter(function(m){return m!==id})});
   (comm1.contactGroups||[]).forEach(function(cg){
    cg.members=cg.members.filter(function(m){return m!==id})});
   log("集团人员设置","离职移除 "+(dp?dp.name:id));
   save();render();toast("已移除人员："+(dp?dp.name:""));break}
 case "grp-person-disable":{
   if(!canManagePeople()){toast("没有人员管理权限");break}
   if(id==="me")break;
   var _dp=cxEnsure().people.filter(function(x){return x.id===id})[0];
   if(!_dp)break;
   if(!currentGroup()&&_dp.store&&_dp.store!==
    ((merchantLoggedStore()||currentStore()||{}).storeName||S.store.name)){
    toast("只能管本店人员");break}
   _dp.disabled=_dp.disabled?0:1;_dp.online=false;
   log("集团人员设置",(_dp.disabled?"停用账号 ":"启用账号 ")+_dp.name);
   save();try{kdsLanPush()}catch(e){}render();
   toast(_dp.disabled?("已停用 "+_dp.name+"，账号保留、不能登录、已登录设备下线"):("已启用 "+_dp.name));break}
 case "grp-region-add":{var go1=currentGroup();if(!go1){toast("先登录集团账号");break}
   var rn1=($("#grp-region-new")||{}).value.trim();if(!rn1){toast("填区域名称");break}
   if(grpOps().regions.indexOf(rn1)>=0){toast("已有这个区域");break}
   grpOps().regions.push(rn1);log("集团组织","添加区域 "+rn1);save();render();toast("已添加区域："+rn1);break}
 case "grp-region-del":{if(!currentGroup()){toast("先登录集团账号");break}
   var rd=el.getAttribute("data-v");if(rd==="总部直管"){toast("总部直管不能删");break}
   grpOps().regions=grpOps().regions.filter(function(x){return x!==rd});
   Object.keys(grpOps().storeMeta).forEach(function(k){if(grpOps().storeMeta[k].region===rd)grpOps().storeMeta[k].region="总部直管"});
   save();render();toast("已删除区域："+rd);break}
 case "grp-brand-add":{if(!currentGroup()){toast("先登录集团账号");break}
   var bn1=($("#grp-brand-new")||{}).value.trim();if(!bn1){toast("填品牌名称");break}
   if(grpOps().brands.indexOf(bn1)>=0){toast("已有这个品牌");break}
   grpOps().brands.push(bn1);log("集团组织","添加品牌 "+bn1);save();render();toast("已添加品牌："+bn1);break}
 case "grp-brand-del":{if(!currentGroup()){toast("先登录集团账号");break}
   var bd=el.getAttribute("data-v");grpOps().brands=grpOps().brands.filter(function(x){return x!==bd});
   save();render();toast("已删除品牌："+bd);break}
 case "grp-publish-create":{var gp9=currentGroup();if(!gp9){toast("先登录集团账号");break}
   var pname=($("#grp-pub-name")||{}).value.trim();if(!pname){toast("填下发名称");break}
   var tids=[].filter.call(document.querySelectorAll("[data-grp-pub-store]"),function(b){return b.checked}).map(function(b){return b.value});
   if(!tids.length){toast("勾选目标门店");break}
   var pat=($("#grp-pub-at")||{}).value||"";var future=pat&&new Date(pat)>new Date();
   var kind=$("#grp-pub-kind").value;
   var job={id:uid("pub"),kind:kind,name:pname,mode:$("#grp-pub-mode").value,
    at:pat?pat.replace("T"," "):"",status:future?"待生效":"已下发",
    createdAt:new Date().toLocaleString("zh-CN",{hour12:false}),
    payload:grpPubSnapshot(kind),before:null,appliedAt:"",
    targets:groupStores(gp9).filter(function(x){return tids.indexOf(x.id)>=0}).map(function(x){
     return{id:x.id,name:x.storeName,
      state:future?"待生效":(x.id===S.currentStoreId?"待应用":"待门店同步（无回执）")}})};
   var nPub=0,curT=job.targets.filter(function(t){return t.id===S.currentStoreId})[0];
   if(!future&&curT){nPub=grpPubApply(job);curT.state="已生效（本机）"}
   grpOps().publish.unshift(job);
   log("集团下发",job.kind+" "+job.name+" → "+tids.length+" 家，本机变更 "+nPub+" 类数据");
   save();render();
   toast(future?"已登记，到时在本机生效；其他门店待同步"
    :"已下发：本机已应用（变更 "+nPub+" 类），其他门店待同步（云同步未接通）");break}
 case "grp-publish-retry":{if(!currentGroup()){toast("先登录集团账号");break}
   var pj=grpOps().publish.filter(function(x){return x.id===id})[0];if(!pj)break;
   if(pj.status==="已取消"){toast("已取消的下发不能重新下发，请新建");break}
   if(!pj.payload){toast("旧记录无内容，未应用，请新建下发");break}
   if(pj.at&&new Date(pj.at.replace(" ","T"))>new Date()){
    toast("未到生效时间（"+pj.at+"），到时自动生效");break}
   var cur2=(pj.targets||[]).filter(function(t){return t.id===S.currentStoreId})[0];
   if(cur2&&cur2.state.indexOf("已生效")<0){grpPubApply(pj);cur2.state="已生效（本机）"}
   pj.status="已下发";save();render();toast("已重新下发："+pj.name);break}
 case "grp-publish-cancel":{if(!currentGroup()){toast("先登录集团账号");break}
   var pc=grpOps().publish.filter(function(x){return x.id===id})[0];if(!pc)break;
   if(pc.status==="已取消")break;
   var skipped=pc.appliedAt?grpPubRollback(pc):[];
   pc.status="已取消";
   (pc.targets||[]).forEach(function(t){
    t.state=t.id===S.currentStoreId?(pc.appliedAt?"已回滚（本机）":"已取消")
     :"已取消（未同步）"});
   log("集团下发","取消 "+pc.name+(skipped.length?"，本地已改未回滚："+skipped.join("、"):""));
   save();render();
   toast("已取消下发："+pc.name+(skipped.length
    ?"；"+skipped.join("、")+" 下发后本地改过，未硬覆盖":""));break}
 case "grp-alert-save":{if(!currentGroup()){toast("先登录集团账号");break}
   var al=grpOps().alert;al.returnRate=+($("#grp-al-ret")||{}).value||0;al.giftRate=+($("#grp-al-gift")||{}).value||0;
   al.voidCount=+($("#grp-al-void")||{}).value||0;al.expireDays=+($("#grp-al-exp")||{}).value||0;
   save();render();toast("预警阈值已保存");break}
 case "grp-inspect-create":{var gi9=currentGroup();if(!gi9){toast("先登录集团账号");break}
   var iname=($("#grp-ins-name")||{}).value.trim();if(!iname){toast("填巡检名称");break}
   var ist=groupStores(gi9).filter(function(x){return x.id===($("#grp-ins-store")||{}).value})[0];
   if(!ist){toast("选巡检门店");break}
   var iitems=[].filter.call(document.querySelectorAll("[data-grp-ins-item]"),function(b){return b.checked}).map(function(b){return b.value});
   if(!iitems.length){toast("勾选巡检项");break}
   grpOps().inspect.unshift({id:uid("ins"),storeId:ist.id,storeName:ist.storeName,name:iname,
    items:iitems,due:($("#grp-ins-due")||{}).value||"",status:"待巡检",note:"",
    createdAt:new Date().toLocaleString("zh-CN",{hour12:false})});
   log("集团巡检",ist.storeName+" "+iname);save();render();toast("已派发巡检："+ist.storeName);break}
 case "grp-inspect-rectify":{if(!currentGroup()){toast("先登录集团账号");break}
   var ir=grpOps().inspect.filter(function(x){return x.id===id})[0];if(!ir)break;
   ir.note=(($("#grp-ins-note-"+id)||{}).value||"").trim();ir.status="待整改";
   save();render();toast("整改说明已提交");break}
 case "grp-inspect-done":{if(!currentGroup()){toast("先登录集团账号");break}
   var idn=grpOps().inspect.filter(function(x){return x.id===id})[0];if(!idn)break;
   idn.status="已完成";log("集团巡检",idn.storeName+" "+idn.name+" 验收完成");
   save();render();toast("巡检已验收完成");break}
 case "grp-settle-save":{if(!currentGroup()){toast("先登录集团账号");break}
   var vals={brandRate:+($("#grp-set-brand")||{}).value,
    supplyRate:+($("#grp-set-supply")||{}).value,
    profitRate:+($("#grp-set-profit")||{}).value,
    approveAmt:+($("#grp-set-approve")||{}).value};
   var bad=Object.keys(vals).filter(function(k){return isNaN(vals[k])})[0];
   if(bad){toast("分账规则填数字");break}
   var over=["brandRate","supplyRate","profitRate"].filter(function(k){
    return vals[k]<0||vals[k]>100})[0];
   if(over){toast("比例只能填 0–100");break}
   if(vals.brandRate+vals.supplyRate+vals.profitRate>100){
    toast("三项比例合计不能超过 100%");break}
   if(vals.approveAmt<0){toast("审批线不能为负");break}
   Object.assign(grpOps().settle,vals);save();render();toast("分账规则已保存");break}
 case "grp-settle-gen":{var gs9=currentGroup();if(!gs9){toast("先登录集团账号");break}
   var mon=today().slice(0,7),se2=grpOps().settle;
   var cross=grpCrossClear(mon),madeN=0,recalcN=0,pendN=0,paidSkip=0;
   groupStores(gs9).forEach(function(x){
    var rev=grpSettleRev(mon,x.id);
    if(rev===null){pendN++;return}
    var exist=grpOps().settlements.filter(function(y){
     return y.month===mon&&y.storeId===x.id&&y.status!=="已作废"})[0];
    if(exist&&exist.status==="已付款"){paidSkip++;return}
    var brand=Math.round(rev*se2.brandRate)/100,
     supply=Math.round(rev*se2.supplyRate)/100,
     profit=Math.round(rev*se2.profitRate)/100;
    var cc=cross[x.id]||{principalIn:0,principalOut:0,couponIn:0,couponOut:0,giftBear:0};
    var crossIn=Math.round((cc.principalIn+cc.couponIn)*100)/100,
     crossOut=Math.round((cc.principalOut+cc.couponOut)*100)/100,
     crossNet=Math.round((crossIn-crossOut)*100)/100;
    var total=Math.round((brand+supply+profit+crossNet)*100)/100;
    var fields={rev:rev,brand:brand,supply:supply,profit:profit,
     crossIn:crossIn,crossOut:crossOut,crossNet:crossNet,
     giftBear:cc.giftBear||0,total:total,
     status:total>se2.approveAmt?"待审批":"待付款"};
    if(exist){Object.assign(exist,fields);
     exist.recalcAt=new Date().toLocaleString("zh-CN",{hour12:false});recalcN++}
    else{grpOps().settlements.unshift(Object.assign(
     {id:uid("set"),month:mon,storeId:x.id,storeName:x.storeName},fields));madeN++}});
   log("集团结算","生成 "+mon+" 结算单 新建"+madeN+" 重算"+recalcN+" 待同步"+pendN);
   save();render();
   toast("本月结算单：新建 "+madeN+"，重算 "+recalcN
    +(pendN?"，"+pendN+" 家待同步（本机无账单，未生成）":"")
    +(paidSkip?"，已付款 "+paidSkip+" 张不重算":""));break}
 case "grp-settle-void":{if(!currentGroup()){toast("先登录集团账号");break}
   var sv=grpOps().settlements.filter(function(x){return x.id===id})[0];if(!sv)break;
   if(sv.status!=="待审批"&&sv.status!=="待付款"){
    toast("只有待审批/待付款的结算单能作废");break}
   sv.status="已作废";log("集团结算",sv.storeName+" "+sv.month+" 结算单作废");
   save();render();toast("结算单已作废，可重新生成");break}
 case "grp-settle-approve":{if(!currentGroup()){toast("先登录集团账号");break}
   var sa=grpOps().settlements.filter(function(x){return x.id===id})[0];if(!sa)break;
   if(sa.status!=="待审批"){toast("只有待审批的结算单能审批（当前 "+sa.status+"）");break}
   sa.status="待付款";save();render();toast("结算单已审批");break}
 case "grp-settle-pay":{if(!currentGroup()){toast("先登录集团账号");break}
   var sp=grpOps().settlements.filter(function(x){return x.id===id})[0];if(!sp)break;
   if(sp.status!=="待付款"){toast("只有待付款的结算单能记已付（当前 "+sp.status+"）");break}
   sp.status="已付款";log("集团结算",sp.storeName+" "+sp.month+" 已记付款");
   save();render();toast("已记付款");break}
 case "grp-report-export":{var gr=window._grpReport;
   if(!gr){toast("先打开集团报表再导出");break}
   var grows=[["集团报表",today()],
    ["本店与上期对比","订单","营业额","客单价","上期营业额","涨跌%"]];
   gr.cmpRows.forEach(function(r){
    var ch=r[2].rev?((r[1].rev-r[2].rev)/r[2].rev*100):(r[1].rev?100:0);
    grows.push([r[0],r[1].n,Math.round(r[1].rev*100)/100,
     Math.round(r[1].avg*100)/100,Math.round(r[2].rev*100)/100,ch.toFixed(1)])});
   grows.push(["门店对比","状态","到期","今日营收","近7天营收","近30天营收"]);
   gr.stores.forEach(function(x){
    grows.push([x.name,x.state==="active"?"营业中":x.state==="expired"?"已到期":"已停用",
     x.expire||"",x.cur?Math.round(gr.today.rev*100)/100:"",
     x.cur?Math.round(gr.week.rev*100)/100:"",
     x.cur?Math.round(gr.month.rev*100)/100:""])});
   impDownloadXlsx(grows,"集团报表-"+today()+".xlsx","集团报表");
   toast("集团报表已导出（只含统计）");break}
 case "grp-report-print":{var gr2=window._grpReport;
   if(!gr2){toast("先打开集团报表再打印");break}
   var glines=["集团报表 "+today(),"------------------------------"];
   gr2.cmpRows.forEach(function(r){
    var ch=r[2].rev?((r[1].rev-r[2].rev)/r[2].rev*100):(r[1].rev?100:0);
    glines.push(r[0]+" "+money(r[1].rev)+" · "+r[1].n+" 单 · 客单 "
     +money(r[1].avg)+" · 较"+r[3]+" "+(ch>=0?"涨 ":"跌 ")
     +Math.abs(ch).toFixed(1)+"%")});
   glines.push("------------------------------","门店对比");
   gr2.stores.forEach(function(x){
    glines.push(x.name+" "+(x.state==="active"?"营业中":x.state==="expired"?"已到期":"已停用")
     +(x.cur?" · 今日 "+money(gr2.today.rev)+" · 近30天 "+money(gr2.month.rev):""))});
   enqueuePrint("集团报表",glines.join("\n"),"前台","");
   toast("集团报表已送打印");break}
 }
}
/* 巨型事件分发拆分：外卖模块动作（原 switch 内 dl- 分支原样搬出） */
