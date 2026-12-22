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
function handleDlAct(act,el,id){
 switch(act){
 case "dl-open":{var k=el.getAttribute("data-v");
     var url=k==="pc"?"https://gitee.com/wang-jianming981/diancan-updates/releases"
      :k==="android"?(window._dlAndroid||"https://gitee.com/wang-jianming981/diancan-updates/raw/master/updates/android/version.json")
      :"https://gitee.com/wang-jianming981/diancan-updates/tree/master/updates/android";
     if(window.dscjTools&&dscjTools.openExternal)dscjTools.openExternal(url);else window.open(url,"_blank");break}
 case "dl-bind-save":{ensureDelivery();var dlc=S.delivery.platforms[id];
   var sid=($("#dl-shopid-"+id)||{}).value.trim();
   if(!sid){toast("填门店ID再保存绑定");break}
   dlc.shopId=sid;dlc.shopName=($("#dl-shopname-"+id)||{}).value.trim();
   dlc.autoAccept=!!($("#dl-auto-"+id)||{}).checked;dlc.bound=true;
   log("外卖绑定",dlPlatformName(id)+" 门店ID "+sid);
   render();flushSave();revealId("dlPlat-"+id);
   toast(dlPlatformName(id)+"绑定已保存（本机记录，平台授权未接通，订单不自动同步）");break}
 case "dl-unbind":{ensureDelivery();var dlu=S.delivery.platforms[id];
   dlu.bound=false;dlu.shopId="";dlu.shopName="";dlu.autoAccept=false;
   log("外卖解绑",dlPlatformName(id));
   render();flushSave();revealId("dlPlat-"+id);
   toast(dlPlatformName(id)+"已解绑");break}
 case "dl-self-open":{ensureDelivery();var sdo=S.delivery.self;
   sdo.on=!sdo.on;save();render();revealId("dlSelf");
   toast(sdo.on?"自营外卖开始营业":"自营外卖已打烊");break}
 case "dl-platform-open":{ensureDelivery();var dlo=S.delivery.platforms[id];
   dlo.open=!dlo.open;render();flushSave();revealId("dlPlat-"+id);
   toast(dlPlatformName(id)+(dlo.open?"开始营业":"已打烊"));break}
 case "dl-tab":dlTab=id;render();revealId("dlOrders");break;
 case "dl-cat":dlCat=(dlCat===id?"":id);render();revealId("dlDishes");break;
 case "dl-range":dlRepRange=id;render();revealId("dlReport");break;
 case "dl-order-open":dlCart=[];dlOrderModal();break;
 case "dl-cart-add":{var dld=dishById(($("#dl-o-dish")||{}).value);
   if(!dld){toast("先选菜品");break}
   var dlq=Math.max(1,parseInt(($("#dl-o-qty")||{}).value,10)||1);
   var dlp=dld.deliveryPrice!=null?dld.deliveryPrice:dld.price;
   var exist=dlCart.filter(function(i){return i.name===dld.name})[0];
   if(exist)exist.qty+=dlq;
   else dlCart.push({name:dld.name,price:dlp,qty:dlq});
   dlOrderModal();break}
 case "dl-cart-del":dlCart.splice(parseInt(id,10),1);dlOrderModal();break;
 case "dl-order-save":{ensureDelivery();
   if(!dlCart.length){toast("先加菜再保存订单");break}
   var dlPlat=($("#dl-o-platform")||{}).value||"meituan";
   var dlGoods=dlCart.reduce(function(s,i){return s+i.price*i.qty},0);
   var _sd=S.delivery.self||{};
   if(dlPlat==="self"){
    if(!_sd.on){toast("自营外卖未开启，先在自营外卖设置里开启");break}
    if(_sd.minAmt>0&&dlGoods<_sd.minAmt){
     toast("自营外卖起送价 "+money(_sd.minAmt)+"，还差 "
      +money(_sd.minAmt-dlGoods));break}
    var _hm=nowT().slice(0,5),_hrs=String(_sd.hours||"").split("-");
    if(_hrs.length===2&&_hrs[0]&&_hrs[1]
     &&!inTimeWindow(_hm,_hrs[0].trim(),_hrs[1].trim())){
     toast("不在自营外卖营业时段 "+_sd.hours);break}
    var _feeEl=$("#dl-o-fee");
    if(_feeEl)_feeEl.value=(_sd.freeAmt>0&&dlGoods>=_sd.freeAmt)
     ?0:Math.max(0,_sd.fee||0)}
   var dlOrder={id:uid("dl"),no:"WM"+String(S.delivery.seq++).padStart(4,"0"),
    platform:dlPlat,
    customer:($("#dl-o-customer")||{}).value.trim(),
    phone:($("#dl-o-phone")||{}).value.trim(),
    address:($("#dl-o-address")||{}).value.trim(),
    items:dlCart.slice(),goodsAmt:r2(dlGoods),
    deliveryFee:Math.max(0,parseFloat(($("#dl-o-fee")||{}).value)||0),
    note:($("#dl-o-note")||{}).value.trim(),
    status:(dlPlat!=="self"&&S.delivery.platforms[dlPlat]&&S.delivery.platforms[dlPlat].autoAccept)?"制作中":"待接单",
    date:localToday(),time:nowT(),source:"手工录单",
    rider:"",riderPhone:"",rejectReason:"",refundAmt:0,refundReason:""};
   S.delivery.orders.unshift(dlOrder);dlCart=[];
   dlTab=dlOrder.status;
   log("外卖录单",dlOrder.no+" "+dlPlatformName(dlPlat)+" "+money(dlOrderTotal(dlOrder)));
   closeModal();render();flushSave();revealId("dlOrders");
   toast("外卖单 "+dlOrder.no+" 已保存，"+dlOrder.status);break}
 case "dl-accept":{var dla=dlFindOrder(id);if(!dla)break;
   if(dla.status!=="待接单"){toast("这单已是"+dla.status+"，不能重复接单");break}
   dla.status="制作中";log("外卖接单",dla.no);
   var _dp=(S.delivery&&S.delivery.printer)||{};
   if(_dp.auto!==false)enqueuePrint("外卖单 "+dla.no,
    deliveryTicketText(dla),"前台","",
    {ticketType:"delivery",printerId:_dp.printerId||"",
     copies:_dp.copies||1});
   render();flushSave();revealId("dlOrders");
   toast(dla.no+" 已接单，开始制作");break}
 case "dl-ready":{var dlr=dlFindOrder(id);if(!dlr)break;
   if(dlr.status!=="制作中"){toast("这单已是"+dlr.status+"，不能重复操作");break}
   dlr.status="待取餐";log("外卖待取餐",dlr.no);
   render();flushSave();revealId("dlOrders");
   toast(dlr.no+" 制作完成，待骑手取餐");break}
 case "dl-delivered":{var dldv=dlFindOrder(id);if(!dldv)break;
   if(dldv.status!=="配送中"){
    toast("这单已是"+dldv.status+"，不能重复操作");break}
   dldv.status="已送达";log("外卖送达",dldv.no);
   render();flushSave();revealId("dlOrders");
   toast(dldv.no+" 已送达");break}
 case "dl-reject":{var dlrj=dlFindOrder(id);if(!dlrj)break;
   showModal("<h2>拒单 · "+esc(dlrj.no)+"</h2>"
    +'<label class="f"><span>拒单原因</span><select id="dl-reject-reason" aria-label="拒单原因">'
    +"<option>菜品售罄</option><option>后厨忙不过来</option><option>超出配送范围</option>"
    +"<option>客人联系不上</option><option>其他</option></select></label>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="dl-reject-save" data-id="'+id
    +'">确认拒单</button></div>',true);break}
 case "dl-reject-save":{var dlrs=dlFindOrder(id);if(!dlrs)break;
   if(dlrs.status!=="待接单"){toast("这单已是"+dlrs.status+"，不能拒单");break}
   dlrs.status="已拒单";
   dlrs.rejectReason=($("#dl-reject-reason")||{}).value||"";
   log("外卖拒单",dlrs.no+" "+dlrs.rejectReason);
   closeModal();render();flushSave();revealId("dlOrders");
   toast(dlrs.no+" 已拒单");break}
 case "dl-pickup":{var dlpk=dlFindOrder(id);if(!dlpk)break;
   showModal("<h2>骑手取餐 · "+esc(dlpk.no)+"</h2>"
    +'<div class="mp-form">'
    +'<label class="f"><span>骑手姓名</span><input id="dl-rider" aria-label="骑手姓名" placeholder="骑手姓名"></label>'
    +'<label class="f"><span>骑手手机号</span><input id="dl-rider-phone" aria-label="骑手手机号" placeholder="骑手手机号"></label></div>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="dl-pickup-save" data-id="'+id
    +'">确认取餐 · 配送中</button></div>',true);break}
 case "dl-pickup-save":{var dlps=dlFindOrder(id);if(!dlps)break;
   if(dlps.status!=="待取餐"){toast("这单已是"+dlps.status+"，不能取餐");break}
   dlps.rider=($("#dl-rider")||{}).value.trim();
   dlps.riderPhone=($("#dl-rider-phone")||{}).value.trim();
   dlps.status="配送中";
   log("外卖取餐",dlps.no+" 骑手 "+(dlps.rider||"未填"));
   closeModal();render();flushSave();revealId("dlOrders");
   toast(dlps.no+" 骑手已取餐，配送中");break}
 case "dl-refund":{var dlrf=dlFindOrder(id);if(!dlrf)break;
   var dlLeft=r2(dlOrderTotal(dlrf)-(dlrf.refundAmt||0));
   showModal("<h2>外卖退款 · "+esc(dlrf.no)+"</h2>"
    +'<p class="muted">订单总额 '+money(dlOrderTotal(dlrf))
    +" · 已退款 "+money(dlrf.refundAmt||0)+" · 还可退 "+money(dlLeft)
    +"。平台订单的退款要在美团/饿了么商家后台操作，这里记录退款结果。</p>"
    +'<div class="mp-form">'
    +'<label class="f"><span>退款金额（元）</span><input id="dl-refund-amt" type="number" step="0.01" min="0" aria-label="退款金额" value="'+dlLeft+'"></label>'
    +'<label class="f"><span>退款原因</span><select id="dl-refund-reason" aria-label="退款原因">'
    +"<option>客人取消</option><option>菜品问题</option><option>配送超时</option>"
    +"<option>少送漏送</option><option>其他</option></select></label></div>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="dl-refund-save" data-id="'+id
    +'">确认退款</button></div>',true);break}
 case "dl-refund-save":{var dlfs=dlFindOrder(id);if(!dlfs)break;
   if(dlfs.status==="已拒单"||dlfs.status==="已退款"){toast("这单已是"+dlfs.status+"，不能再退款");break}
   var dlAmt=parseFloat(($("#dl-refund-amt")||{}).value)||0;
   var dlMax=r2(dlOrderTotal(dlfs)-(dlfs.refundAmt||0));
   if(dlAmt<=0){toast("填退款金额");break}
   if(dlAmt>dlMax){toast("退款不能超过还可退的 "+money(dlMax));break}
   dlfs.refundAmt=r2((dlfs.refundAmt||0)+dlAmt);
   dlfs.refundReason=($("#dl-refund-reason")||{}).value||"";
   if(dlfs.refundAmt>=dlOrderTotal(dlfs))dlfs.status="已退款";
   log("外卖退款",dlfs.no+" "+money(dlAmt)+" "+dlfs.refundReason);
   closeModal();render();flushSave();revealId("dlOrders");
   toast(dlfs.no+" 已退款 "+money(dlAmt));break}
 case "dl-print":{var dlpr=dlFindOrder(id);if(!dlpr)break;
   var _dp2=(S.delivery&&S.delivery.printer)||{};
   enqueuePrint("外卖单 "+dlpr.no,deliveryTicketText(dlpr),
    "前台","",{ticketType:"delivery",printerId:_dp2.printerId||"",
     copies:_dp2.copies||1});
   toast("外卖单 "+dlpr.no+" 已送打印");break}
 case "dl-dish-toggle":{var dldt=dishById(id);if(!dldt)break;
   dldt.deliveryOn=dldt.deliveryOn===false?true:false;
   log("外卖上下架",dldt.name+(dldt.deliveryOn?" 上架":" 下架"));
   render();flushSave();revealId("dlDishes");
   toast(dldt.name+(dldt.deliveryOn?" 外卖已上架":" 外卖已下架"));break}
 case "dl-dish-price":{var dldp=dishById(id);if(!dldp)break;
   var dlNew=parseFloat(($("#dl-price-"+id)||{}).value);
   if(validPrice(dlNew)==null){toast("外卖价填 0 到 "+PRICE_MAX+" 之间的数");break}
   dldp.deliveryPrice=r2(dlNew);
   log("外卖价",dldp.name+" "+money(dldp.deliveryPrice));
   render();flushSave();revealId("dlDishes");
   toast(dldp.name+" 外卖价已保存 "+money(dldp.deliveryPrice));break}
 case "dl-dish-bind":{var dldb=dishById(id);if(!dldb)break;
   dldb.deliveryMap={meituan:(($("#dl-map-mt-"+id)||{}).value||"").trim(),
    eleme:(($("#dl-map-el-"+id)||{}).value||"").trim(),
    jd:(($("#dl-map-jd-"+id)||{}).value||"").trim()};
   log("外卖绑定菜品",dldb.name+" 美团:"+dldb.deliveryMap.meituan+" 饿了么:"+dldb.deliveryMap.eleme+" 京东:"+dldb.deliveryMap.jd);
   render();flushSave();revealId("dlDishes");
   toast(dldb.name+" 已绑定外卖菜品");break}
 case "dl-printer-save":{ensureDelivery();
   S.delivery.printer={printerId:(($("#dl-printer")||{}).value||""),
    copies:Math.max(1,Math.min(5,parseInt(($("#dl-printer-copies")||{}).value,10)||1)),
    auto:!!($("#dl-printer-auto")||{}).checked,
    autoRange:(($("#dl-auto-range")||{}).value||"").trim(),
    autoMax:parseInt(($("#dl-auto-max")||{}).value,10)||0,
    autoRejectMin:parseInt(($("#dl-auto-reject")||{}).value,10)||0,
    printAheadMin:parseInt(($("#dl-print-ahead")||{}).value,10)||0,
    voiceNew:!!($("#dl-voice-new")||{}).checked,
    soldoutSync:!!($("#dl-soldout-sync")||{}).checked,
    urgeMin:parseInt(($("#dl-urge-min")||{}).value,10)||0};
   log("外卖打印机",JSON.stringify(S.delivery.printer));
   render();flushSave();revealId("dlPrinter");
   toast("外卖打印机已保存");break}
 case "dl-bind-add":{ensureDelivery();
   var bn=(($("#dl-bind-name")||{}).value||"").trim();
   if(!bn){toast("填外卖菜品名");break}
   if(!Array.isArray(S.delivery.dishBinds))S.delivery.dishBinds=[];
   S.delivery.dishBinds.push({platform:($("#dl-bind-platform")||{}).value||"美团",
    name:bn,dishId:($("#dl-bind-dish")||{}).value||""});
   log("外卖绑定前台",bn);
   render();flushSave();revealId("dlBind");
   toast("已绑定");break}
 case "dl-bind-del":{ensureDelivery();
   if(Array.isArray(S.delivery.dishBinds))S.delivery.dishBinds.splice(parseInt(id,10),1);
   render();flushSave();revealId("dlBind");toast("已解绑");break}
 case "dl-bind-auto":{ensureDelivery();
   if(!Array.isArray(S.delivery.dishBinds))S.delivery.dishBinds=[];
   var added=0;
   ["美团","饿了么","京东"].forEach(function(pf){S.dishes.forEach(function(d){
    if(d.deliveryOn===false)return;
    if(!S.delivery.dishBinds.some(function(b){return b.platform===pf&&b.name===d.name})){
     S.delivery.dishBinds.push({platform:pf,name:d.name,dishId:d.id});added++}})});
   log("外卖同名自动绑定",added+" 条");
   render();flushSave();revealId("dlBind");
   toast("已按同名自动绑定 "+added+" 条");break}
 case "dl-fail-bind":{revealId("dlBind");
   var bn2=$("#dl-bind-name");if(bn2){bn2.value=id;bn2.focus()}break}
 case "dl-price-copy":
   S.dishes.forEach(function(d){d.deliveryPrice=d.price});
   log("外卖价","全部按堂食价");
   render();flushSave();revealId("dlDishes");
   toast("外卖价已全部按堂食价保存");break;
 case "dl-report-export":{var dlrep=dlReportData();
   var dlrows=[["外卖报表",dlRepRange],["接单数",dlrep.done.length],
    ["外卖额",Math.round(dlrep.amt*100)/100],
    ["客单价",Math.round(dlrep.avg*100)/100],
    ["退款",Math.round(dlrep.refund*100)/100],
    ["拒单",dlrep.rejected],
    ["平台","接单","外卖额","退款","拒单"]];
   dlrep.byPlatform.forEach(function(p){
    dlrows.push([p.name,p.n,Math.round(p.amt*100)/100,
     Math.round(p.refund*100)/100,p.rejected])});
   dlrows.push(["外卖菜品销量","销量","销售额"]);
   dlrep.top.forEach(function(d){
    dlrows.push([d.name,d.qty,Math.round(d.amt*100)/100])});
   impDownloadXlsx(dlrows,"外卖报表-"+today()+".xlsx","外卖报表");
   toast("外卖报表已导出（只含统计）");break}
 case "dl-report-print":{var dlrep2=dlReportData();
   var dlplines=["外卖报表 "+today(),"------------------------------",
    "接单 "+dlrep2.done.length+" 单 · 外卖额 "+money(dlrep2.amt)
     +" · 客单 "+money(dlrep2.avg),
    "退款 "+money(dlrep2.refund)+" · 拒单 "+dlrep2.rejected+" 单"];
   dlrep2.byPlatform.forEach(function(p){
    dlplines.push(p.name+" "+p.n+" 单 "+money(p.amt))});
   enqueuePrint("外卖报表",dlplines.join("\n"),"前台","");
   toast("外卖报表已送打印");break}
 }
}
