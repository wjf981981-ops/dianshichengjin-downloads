/* split-deep2: modules/cashier/21-actions-b.js 第1911-2409行 (part 4/7), 须按 loader 顺序加载, 函数体逐字未改 */
/* 巨型事件分发拆分：集团模块动作（原 switch 内 grp- 分支原样搬出） */
function __fsc2155(L){
L.gs0=(currentGroup());
if(!L.gs0){toast("先登录集团账号");return null}
L.gkey=(L.el.getAttribute("data-v"));L.gall=(L.el.getAttribute("data-t")==="all");
if(!L.gs0.syncStores)L.gs0.syncStores={};
L.gs0.syncStores[L.gkey]=L.gall?groupStores(L.gs0).map(function(x){return x.id}):[];
log("集团统一设置勾选门店",grpSyncLabel(L.gkey)+" 已勾选 "+L.gs0.syncStores[L.gkey].length+" 家");
save();
render();
toast(grpSyncLabel(L.gkey)+(L.gall?"已全选门店":"已清空门店"));
return null
}
function __fsh2154(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2155];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2157(L){
L.gi0=(currentGroup());
if(!L.gi0){toast("先登录集团账号");return null}
L.gkind=(L.el.getAttribute("data-t"));L.giall=(L.el.getAttribute("data-v")==="all");
L.gitem=(grpItemByKind(L.gkind,L.id));
if(!L.gitem)return null
L.gitem.storeIds=L.giall?groupStores(L.gi0).map(function(x){return x.id}):[];
log("统一活动勾选门店",grpItemLabel(L.gkind,L.gitem)+" 已勾选 "+L.gitem.storeIds.length+" 家");
save();
render();
toast(grpItemLabel(L.gkind,L.gitem)+(L.giall?"已全选门店":"已清空门店"));
return null
}
function __fsh2156(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2157];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2159(L){
if(!canManagePeople()){toast("没有人员管理权限");return null}
L.gpname=($("#grp-p-name").value.trim());
if(!L.gpname){toast("填人员姓名");return null}
L.comm0=(cxEnsure());
L.gpPhone=($("#grp-p-phone").value.trim());
if(L.gpPhone&&!/^[0-9+\- ]{7,20}$/.test(L.gpPhone)){toast("手机号不对，填7-20位号码");return null}
if(L.gpPhone&&L.comm0.people.some(function(x){return x.phone===L.gpPhone})){
    toast("这个手机号已经有人员在用，换一个号码");return null}
empNoEnsure(L.comm0.people);
L.gpEmpNo=((($("#grp-p-empno")||{}).value||"").trim()||nextEmpNo(L.comm0.people));
if(L.comm0.people.some(function(x){return String(x.empNo)===L.gpEmpNo})){
    toast("工号 "+L.gpEmpNo+" 已有人在用，换一个工号");return null}
L.gpPass=(($("#grp-p-pass")||{}).value||"");
}
function __fsc2160(L){
if(L.gpPass&&L.gpPass.length<6){toast("登录密码至少6位");return null}
L.np=({id:uid("p"),name:L.gpname,empNo:L.gpEmpNo,nick:"",
    store:currentGroup()?$("#grp-p-store").value
     :((merchantLoggedStore()||currentStore()||{}).storeName||S.store.name),
    dept:$("#grp-p-dept").value,title:$("#grp-p-title").value,
    phone:L.gpPhone,contact:($("#grp-p-contact")||{}).value.trim(),sign:"",avatar:"",
    roleId:($("#grp-p-role")||{}).value||"",
    color:CX_COLORS[L.comm0.people.length%CX_COLORS.length],online:false,admin:false});
if(L.gpPass)L.np.passHash=personPassHash(L.np.id,L.gpPass);
[["discMin","#grp-p-discmin"],["discAmt","#grp-p-discamt"],["roundAmt","#grp-p-roundamt"]]
    .forEach(function(f){var v=limNum(($(f[1])||{}).value);if(v!=null)L.np[f[0]]=v});
}
function __fsc2161(L){
if(L.np.discMin!=null&&(L.np.discMin<1||L.np.discMin>100)){toast("最低折扣填1-100，如80=最低8折");return null}
if((L.np.discAmt!=null&&L.np.discAmt<0)||(L.np.roundAmt!=null&&L.np.roundAmt<0)){toast("折扣/抹零上限不能为负");return null}
L.np.waiterTables=(($("#grp-p-waitertables")||{}).value||"").split(/[,，、\s]+/).map(function(x){return x.trim()}).filter(Boolean);
L.comm0.people.push(L.np);
cxSyncGroups();
log("集团人员设置","添加 "+L.np.name+" · "+L.np.store+" · "+L.np.title);
save();
render();
toast("已添加人员："+L.np.name+"（工号 "+L.np.empNo+" · "+L.np.store+" · "+L.np.title+"）");
return null
}
function __fsh2158(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2159,__fsc2160,__fsc2161];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2163(L){
grpPeopleQ=(($("#grp-people-q")||{}).value||"").trim();
render();
L._pq=(grpPeopleQ.toLowerCase());
L._pn=((cxEnsure().people||[]).filter(function(p){return !L._pq
    ||(p.name+p.empNo+(p.phone||"")).toLowerCase().indexOf(L._pq)>=0}).length);
toast(grpPeopleQ?"搜「"+grpPeopleQ+"」找到 "+L._pn+" 人":"已显示全部 "+L._pn+" 人");
return null
}
function __fsh2162(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2163];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2165(L){
if(!canManagePeople()){toast("没有人员管理权限");return null}
if(L.id==="me")return null
L.comm1=(cxEnsure());
L.dp=(L.comm1.people.filter(function(x){return x.id===L.id})[0]);
if(L.dp&&!currentGroup()&&L.dp.store&&L.dp.store!==
    ((merchantLoggedStore()||currentStore()||{}).storeName||S.store.name)){
    toast("只能管本店人员");return null}
L.comm1.people=L.comm1.people.filter(function(x){return x.id!==L.id});
L.comm1.groups.forEach(function(gr){
    gr.members=gr.members.filter(function(m){return m!==L.id});
    gr.admins=(gr.admins||[]).filter(function(m){return m!==L.id})});
(L.comm1.contactGroups||[]).forEach(function(cg){
    cg.members=cg.members.filter(function(m){return m!==L.id})});
log("集团人员设置","离职移除 "+(L.dp?L.dp.name:L.id));
save();
render();
toast("已移除人员："+(L.dp?L.dp.name:""));
return null
}
function __fsh2164(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2165];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2167(L){
if(!canManagePeople()){toast("没有人员管理权限");return null}
if(L.id==="me")return null
L._dp=(cxEnsure().people.filter(function(x){return x.id===L.id})[0]);
if(!L._dp)return null
if(!currentGroup()&&L._dp.store&&L._dp.store!==
    ((merchantLoggedStore()||currentStore()||{}).storeName||S.store.name)){
    toast("只能管本店人员");return null}
L._dp.disabled=L._dp.disabled?0:1;
L._dp.online=false;
log("集团人员设置",(L._dp.disabled?"停用账号 ":"启用账号 ")+L._dp.name);
save();
try{kdsLanPush()}catch(e){}
render();
toast(L._dp.disabled?("已停用 "+L._dp.name+"，账号保留、不能登录、已登录设备下线"):("已启用 "+L._dp.name));
return null
}
function __fsh2166(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2167];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2169(L){
L.go1=(currentGroup());
if(!L.go1){toast("先登录集团账号");return null}
L.rn1=(($("#grp-region-new")||{}).value.trim());
if(!L.rn1){toast("填区域名称");return null}
if(grpOps().regions.indexOf(L.rn1)>=0){toast("已有这个区域");return null}
grpOps().regions.push(L.rn1);
log("集团组织","添加区域 "+L.rn1);
save();
render();
toast("已添加区域："+L.rn1);
return null
}
function __fsh2168(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2169];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2171(L){
if(!currentGroup()){toast("先登录集团账号");return null}
L.rd=(L.el.getAttribute("data-v"));
if(L.rd==="总部直管"){toast("总部直管不能删");return null}
grpOps().regions=grpOps().regions.filter(function(x){return x!==L.rd});
Object.keys(grpOps().storeMeta).forEach(function(k){if(grpOps().storeMeta[k].region===L.rd)grpOps().storeMeta[k].region="总部直管"});
save();
render();
toast("已删除区域："+L.rd);
return null
}
function __fsh2170(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2171];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2173(L){
if(!currentGroup()){toast("先登录集团账号");return null}
L.bn1=(($("#grp-brand-new")||{}).value.trim());
if(!L.bn1){toast("填品牌名称");return null}
if(grpOps().brands.indexOf(L.bn1)>=0){toast("已有这个品牌");return null}
grpOps().brands.push(L.bn1);
log("集团组织","添加品牌 "+L.bn1);
save();
render();
toast("已添加品牌："+L.bn1);
return null
}
function __fsh2172(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2173];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2175(L){
if(!currentGroup()){toast("先登录集团账号");return null}
L.bd=(L.el.getAttribute("data-v"));
grpOps().brands=grpOps().brands.filter(function(x){return x!==L.bd});
save();
render();
toast("已删除品牌："+L.bd);
return null
}
function __fsh2174(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2175];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2177(L){
L.gp9=(currentGroup());
if(!L.gp9){toast("先登录集团账号");return null}
L.pname=(($("#grp-pub-name")||{}).value.trim());
if(!L.pname){toast("填下发名称");return null}
L.tids=([].filter.call(document.querySelectorAll("[data-grp-pub-store]"),function(b){return b.checked}).map(function(b){return b.value}));
if(!L.tids.length){toast("勾选目标门店");return null}
L.pat=(($("#grp-pub-at")||{}).value||"");
L.future=(L.pat&&new Date(L.pat)>new Date());
L.kind=($("#grp-pub-kind").value);
L.job=({id:uid("pub"),kind:L.kind,name:L.pname,mode:$("#grp-pub-mode").value,
    at:L.pat?L.pat.replace("T"," "):"",status:L.future?"待生效":"已下发",
    createdAt:new Date().toLocaleString("zh-CN",{hour12:false}),
    payload:grpPubSnapshot(L.kind),before:null,appliedAt:"",
    targets:groupStores(L.gp9).filter(function(x){return L.tids.indexOf(x.id)>=0}).map(function(x){
     return{id:x.id,name:x.storeName,
      state:L.future?"待生效":(x.id===S.currentStoreId?"待应用":"待门店同步（无回执）")}})});
L.nPub=(0);L.curT=(L.job.targets.filter(function(t){return t.id===S.currentStoreId})[0]);
if(!L.future&&L.curT){L.nPub=grpPubApply(L.job);L.curT.state="已生效（本机）"}
grpOps().publish.unshift(L.job);
log("集团下发",L.job.kind+" "+L.job.name+" → "+L.tids.length+" 家，本机变更 "+L.nPub+" 类数据");
save();
render();
toast(L.future?"已登记，到时在本机生效；其他门店待同步"
    :"已下发：本机已应用（变更 "+L.nPub+" 类），其他门店待同步（云同步未接通）");
return null
}
function __fsh2176(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2177];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2179(L){
if(!currentGroup()){toast("先登录集团账号");return null}
L.pj=(grpOps().publish.filter(function(x){return x.id===L.id})[0]);
if(!L.pj)return null
if(L.pj.status==="已取消"){toast("已取消的下发不能重新下发，请新建");return null}
if(!L.pj.payload){toast("旧记录无内容，未应用，请新建下发");return null}
if(L.pj.at&&new Date(L.pj.at.replace(" ","T"))>new Date()){
    toast("未到生效时间（"+L.pj.at+"），到时自动生效");return null}
L.cur2=((L.pj.targets||[]).filter(function(t){return t.id===S.currentStoreId})[0]);
if(L.cur2&&L.cur2.state.indexOf("已生效")<0){grpPubApply(L.pj);L.cur2.state="已生效（本机）"}
L.pj.status="已下发";
save();
render();
toast("已重新下发："+L.pj.name);
return null
}
function __fsh2178(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2179];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2181(L){
if(!currentGroup()){toast("先登录集团账号");return null}
L.pc=(grpOps().publish.filter(function(x){return x.id===L.id})[0]);
if(!L.pc)return null
if(L.pc.status==="已取消")return null
L.skipped=(L.pc.appliedAt?grpPubRollback(L.pc):[]);
L.pc.status="已取消";
(L.pc.targets||[]).forEach(function(t){
    t.state=t.id===S.currentStoreId?(L.pc.appliedAt?"已回滚（本机）":"已取消")
     :"已取消（未同步）"});
log("集团下发","取消 "+L.pc.name+(L.skipped.length?"，本地已改未回滚："+L.skipped.join("、"):""));
save();
render();
toast("已取消下发："+L.pc.name+(L.skipped.length
    ?"；"+L.skipped.join("、")+" 下发后本地改过，未硬覆盖":""));
return null
}
function __fsh2180(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2181];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2183(L){
if(!currentGroup()){toast("先登录集团账号");return null}
L.al=(grpOps().alert);
L.al.returnRate=+($("#grp-al-ret")||{}).value||0;
L.al.giftRate=+($("#grp-al-gift")||{}).value||0;
L.al.voidCount=+($("#grp-al-void")||{}).value||0;
L.al.expireDays=+($("#grp-al-exp")||{}).value||0;
save();
render();
toast("预警阈值已保存");
return null
}
function __fsh2182(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2183];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2185(L){
L.gi9=(currentGroup());
if(!L.gi9){toast("先登录集团账号");return null}
L.iname=(($("#grp-ins-name")||{}).value.trim());
if(!L.iname){toast("填巡检名称");return null}
L.ist=(groupStores(L.gi9).filter(function(x){return x.id===($("#grp-ins-store")||{}).value})[0]);
if(!L.ist){toast("选巡检门店");return null}
L.iitems=([].filter.call(document.querySelectorAll("[data-grp-ins-item]"),function(b){return b.checked}).map(function(b){return b.value}));
if(!L.iitems.length){toast("勾选巡检项");return null}
grpOps().inspect.unshift({id:uid("ins"),storeId:L.ist.id,storeName:L.ist.storeName,name:L.iname,
    items:L.iitems,due:($("#grp-ins-due")||{}).value||"",status:"待巡检",note:"",
    createdAt:new Date().toLocaleString("zh-CN",{hour12:false})});
log("集团巡检",L.ist.storeName+" "+L.iname);
save();
render();
toast("已派发巡检："+L.ist.storeName);
return null
}
function __fsh2184(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2185];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2187(L){
if(!currentGroup()){toast("先登录集团账号");return null}
L.ir=(grpOps().inspect.filter(function(x){return x.id===L.id})[0]);
if(!L.ir)return null
L.ir.note=(($("#grp-ins-note-"+L.id)||{}).value||"").trim();
L.ir.status="待整改";
save();
render();
toast("整改说明已提交");
return null
}
function __fsh2186(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2187];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2189(L){
if(!currentGroup()){toast("先登录集团账号");return null}
L.idn=(grpOps().inspect.filter(function(x){return x.id===L.id})[0]);
if(!L.idn)return null
L.idn.status="已完成";
log("集团巡检",L.idn.storeName+" "+L.idn.name+" 验收完成");
save();
render();
toast("巡检已验收完成");
return null
}
function __fsh2188(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2189];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2191(L){
if(!currentGroup()){toast("先登录集团账号");return null}
L.vals=({brandRate:+($("#grp-set-brand")||{}).value,
    supplyRate:+($("#grp-set-supply")||{}).value,
    profitRate:+($("#grp-set-profit")||{}).value,
    approveAmt:+($("#grp-set-approve")||{}).value});
L.bad=(Object.keys(L.vals).filter(function(k){return isNaN(L.vals[k])})[0]);
if(L.bad){toast("分账规则填数字");return null}
L.over=(["brandRate","supplyRate","profitRate"].filter(function(k){
    return L.vals[k]<0||L.vals[k]>100})[0]);
if(L.over){toast("比例只能填 0–100");return null}
if(L.vals.brandRate+L.vals.supplyRate+L.vals.profitRate>100){
    toast("三项比例合计不能超过 100%");return null}
if(L.vals.approveAmt<0){toast("审批线不能为负");return null}
Object.assign(grpOps().settle,L.vals);
save();
render();
toast("分账规则已保存");
return null
}
function __fsh2190(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2191];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2193(L){
L.gs9=(currentGroup());
if(!L.gs9){toast("先登录集团账号");return null}
L.mon=(today().slice(0,7));L.se2=(grpOps().settle);
L.cross=(grpCrossClear(L.mon));L.madeN=(0);L.recalcN=(0);L.pendN=(0);L.paidSkip=(0);
groupStores(L.gs9).forEach(function(x){
    var rev=grpSettleRev(L.mon,x.id);
    if(rev===null){L.pendN++;return}
    var exist=grpOps().settlements.filter(function(y){
     return y.month===L.mon&&y.storeId===x.id&&y.status!=="已作废"})[0];
    if(exist&&exist.status==="已付款"){L.paidSkip++;return}
    var brand=Math.round(rev*L.se2.brandRate)/100,
     supply=Math.round(rev*L.se2.supplyRate)/100,
     profit=Math.round(rev*L.se2.profitRate)/100;
    var cc=L.cross[x.id]||{principalIn:0,principalOut:0,couponIn:0,couponOut:0,giftBear:0};
    var crossIn=Math.round((cc.principalIn+cc.couponIn)*100)/100,
     crossOut=Math.round((cc.principalOut+cc.couponOut)*100)/100,
     crossNet=Math.round((crossIn-crossOut)*100)/100;
    var total=Math.round((brand+supply+profit+crossNet)*100)/100;
    var fields={rev:rev,brand:brand,supply:supply,profit:profit,
     crossIn:crossIn,crossOut:crossOut,crossNet:crossNet,
     giftBear:cc.giftBear||0,total:total,
     status:total>L.se2.approveAmt?"待审批":"待付款"};
    if(exist){Object.assign(exist,fields);
     exist.recalcAt=new Date().toLocaleString("zh-CN",{hour12:false});L.recalcN++}
    else{grpOps().settlements.unshift(Object.assign(
     {id:uid("set"),month:L.mon,storeId:x.id,storeName:x.storeName},fields));L.madeN++}});
log("集团结算","生成 "+L.mon+" 结算单 新建"+L.madeN+" 重算"+L.recalcN+" 待同步"+L.pendN);
save();
render();
toast("本月结算单：新建 "+L.madeN+"，重算 "+L.recalcN
    +(L.pendN?"，"+L.pendN+" 家待同步（本机无账单，未生成）":"")
    +(L.paidSkip?"，已付款 "+L.paidSkip+" 张不重算":""));
return null
}
function __fsh2192(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2193];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2195(L){
if(!currentGroup()){toast("先登录集团账号");return null}
L.sv=(grpOps().settlements.filter(function(x){return x.id===L.id})[0]);
if(!L.sv)return null
if(L.sv.status!=="待审批"&&L.sv.status!=="待付款"){
    toast("只有待审批/待付款的结算单能作废");return null}
L.sv.status="已作废";
log("集团结算",L.sv.storeName+" "+L.sv.month+" 结算单作废");
save();
render();
toast("结算单已作废，可重新生成");
return null
}
function __fsh2194(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2195];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2197(L){
if(!currentGroup()){toast("先登录集团账号");return null}
L.sa=(grpOps().settlements.filter(function(x){return x.id===L.id})[0]);
if(!L.sa)return null
if(L.sa.status!=="待审批"){toast("只有待审批的结算单能审批（当前 "+L.sa.status+"）");return null}
L.sa.status="待付款";
save();
render();
toast("结算单已审批");
return null
}
function __fsh2196(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2197];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2199(L){
if(!currentGroup()){toast("先登录集团账号");return null}
L.sp=(grpOps().settlements.filter(function(x){return x.id===L.id})[0]);
if(!L.sp)return null
if(L.sp.status!=="待付款"){toast("只有待付款的结算单能记已付（当前 "+L.sp.status+"）");return null}
L.sp.status="已付款";
log("集团结算",L.sp.storeName+" "+L.sp.month+" 已记付款");
save();
render();
toast("已记付款");
return null
}
function __fsh2198(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2199];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2201(L){
L.gr=(window._grpReport);
if(!L.gr){toast("先打开集团报表再导出");return null}
L.grows=([["集团报表",today()],
    ["本店与上期对比","订单","营业额","客单价","上期营业额","涨跌%"]]);
L.gr.cmpRows.forEach(function(r){
    var ch=r[2].rev?((r[1].rev-r[2].rev)/r[2].rev*100):(r[1].rev?100:0);
    L.grows.push([r[0],r[1].n,Math.round(r[1].rev*100)/100,
     Math.round(r[1].avg*100)/100,Math.round(r[2].rev*100)/100,ch.toFixed(1)])});
L.grows.push(["门店对比","状态","到期","今日营收","近7天营收","近30天营收"]);
L.gr.stores.forEach(function(x){
    L.grows.push([x.name,x.state==="active"?"营业中":x.state==="expired"?"已到期":"已停用",
     x.expire||"",x.cur?Math.round(L.gr.today.rev*100)/100:"",
     x.cur?Math.round(L.gr.week.rev*100)/100:"",
     x.cur?Math.round(L.gr.month.rev*100)/100:""])});
impDownloadXlsx(L.grows,"集团报表-"+today()+".xlsx","集团报表");
toast("集团报表已导出（只含统计）");
return null
}
function __fsh2200(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2201];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2203(L){
L.gr2=(window._grpReport);
if(!L.gr2){toast("先打开集团报表再打印");return null}
L.glines=(["集团报表 "+today(),"------------------------------"]);
L.gr2.cmpRows.forEach(function(r){
    var ch=r[2].rev?((r[1].rev-r[2].rev)/r[2].rev*100):(r[1].rev?100:0);
    L.glines.push(r[0]+" "+money(r[1].rev)+" · "+r[1].n+" 单 · 客单 "
     +money(r[1].avg)+" · 较"+r[3]+" "+(ch>=0?"涨 ":"跌 ")
     +Math.abs(ch).toFixed(1)+"%")});
L.glines.push("------------------------------","门店对比");
L.gr2.stores.forEach(function(x){
    L.glines.push(x.name+" "+(x.state==="active"?"营业中":x.state==="expired"?"已到期":"已停用")
     +(x.cur?" · 今日 "+money(L.gr2.today.rev)+" · 近30天 "+money(L.gr2.month.rev):""))});
enqueuePrint("集团报表",L.glines.join("\n"),"前台","");
toast("集团报表已送打印");
return null
}
function __fsh2202(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2203];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleGrpAct=Object.create(null);
__T_handleGrpAct["grp-sync-stores"]=function(Lup,act,el,id){return __fsh2154(Lup,this,arguments,act,el,id)};__T_handleGrpAct["grp-item-stores"]=function(Lup,act,el,id){return __fsh2156(Lup,this,arguments,act,el,id)};__T_handleGrpAct["grp-person-add"]=function(Lup,act,el,id){return __fsh2158(Lup,this,arguments,act,el,id)};__T_handleGrpAct["grp-people-search"]=function(Lup,act,el,id){return __fsh2162(Lup,this,arguments,act,el,id)};__T_handleGrpAct["grp-person-del"]=function(Lup,act,el,id){return __fsh2164(Lup,this,arguments,act,el,id)};__T_handleGrpAct["grp-person-disable"]=function(Lup,act,el,id){return __fsh2166(Lup,this,arguments,act,el,id)};__T_handleGrpAct["grp-region-add"]=function(Lup,act,el,id){return __fsh2168(Lup,this,arguments,act,el,id)};__T_handleGrpAct["grp-region-del"]=function(Lup,act,el,id){return __fsh2170(Lup,this,arguments,act,el,id)};
__T_handleGrpAct["grp-brand-add"]=function(Lup,act,el,id){return __fsh2172(Lup,this,arguments,act,el,id)};__T_handleGrpAct["grp-brand-del"]=function(Lup,act,el,id){return __fsh2174(Lup,this,arguments,act,el,id)};__T_handleGrpAct["grp-publish-create"]=function(Lup,act,el,id){return __fsh2176(Lup,this,arguments,act,el,id)};__T_handleGrpAct["grp-publish-retry"]=function(Lup,act,el,id){return __fsh2178(Lup,this,arguments,act,el,id)};__T_handleGrpAct["grp-publish-cancel"]=function(Lup,act,el,id){return __fsh2180(Lup,this,arguments,act,el,id)};__T_handleGrpAct["grp-alert-save"]=function(Lup,act,el,id){return __fsh2182(Lup,this,arguments,act,el,id)};__T_handleGrpAct["grp-inspect-create"]=function(Lup,act,el,id){return __fsh2184(Lup,this,arguments,act,el,id)};__T_handleGrpAct["grp-inspect-rectify"]=function(Lup,act,el,id){return __fsh2186(Lup,this,arguments,act,el,id)};
__T_handleGrpAct["grp-inspect-done"]=function(Lup,act,el,id){return __fsh2188(Lup,this,arguments,act,el,id)};__T_handleGrpAct["grp-settle-save"]=function(Lup,act,el,id){return __fsh2190(Lup,this,arguments,act,el,id)};__T_handleGrpAct["grp-settle-gen"]=function(Lup,act,el,id){return __fsh2192(Lup,this,arguments,act,el,id)};__T_handleGrpAct["grp-settle-void"]=function(Lup,act,el,id){return __fsh2194(Lup,this,arguments,act,el,id)};__T_handleGrpAct["grp-settle-approve"]=function(Lup,act,el,id){return __fsh2196(Lup,this,arguments,act,el,id)};__T_handleGrpAct["grp-settle-pay"]=function(Lup,act,el,id){return __fsh2198(Lup,this,arguments,act,el,id)};__T_handleGrpAct["grp-report-export"]=function(Lup,act,el,id){return __fsh2200(Lup,this,arguments,act,el,id)};__T_handleGrpAct["grp-report-print"]=function(Lup,act,el,id){return __fsh2202(Lup,this,arguments,act,el,id)};
function handleGrpAct(act,el,id){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;var __h=Object.prototype.hasOwnProperty.call(__T_handleGrpAct,L.act)?__T_handleGrpAct[L.act]:__T_handleGrpAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id);if(__o&&__o.__r)return __o.v;}}
/* 巨型事件分发拆分：外卖模块动作（原 switch 内 dl- 分支原样搬出） */
function __fsc2076(L){
L.k=(L.el.getAttribute("data-v"));
L.url=(L.k==="pc"?"https://gitee.com/wang-jianming981/diancan-updates/releases"
      :L.k==="android"?(window._dlAndroid||"https://gitee.com/wang-jianming981/diancan-updates/raw/master/updates/android/version.json")
      :"https://gitee.com/wang-jianming981/diancan-updates/tree/master/updates/android");
if(window.dscjTools&&dscjTools.openExternal)dscjTools.openExternal(L.url);else window.open(L.url,"_blank");
return null
}
function __fsh2075(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2076];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2078(L){
ensureDelivery();
L.dlc=(S.delivery.platforms[L.id]);
L.sid=(($("#dl-shopid-"+L.id)||{}).value.trim());
if(!L.sid){toast("填门店ID再保存绑定");return null}
L.dlc.shopId=L.sid;
L.dlc.shopName=($("#dl-shopname-"+L.id)||{}).value.trim();
L.dlc.autoAccept=!!($("#dl-auto-"+L.id)||{}).checked;
L.dlc.bound=true;
log("外卖绑定",dlPlatformName(L.id)+" 门店ID "+L.sid);
render();
flushSave();
revealId("dlPlat-"+L.id);
toast(dlPlatformName(L.id)+"绑定已保存（本机记录，平台授权未接通，订单不自动同步）");
return null
}
function __fsh2077(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2078];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2080(L){
ensureDelivery();
L.dlu=(S.delivery.platforms[L.id]);
L.dlu.bound=false;
L.dlu.shopId="";
L.dlu.shopName="";
L.dlu.autoAccept=false;
log("外卖解绑",dlPlatformName(L.id));
render();
flushSave();
revealId("dlPlat-"+L.id);
toast(dlPlatformName(L.id)+"已解绑");
return null
}
function __fsh2079(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2080];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2082(L){
ensureDelivery();
L.sdo=(S.delivery.self);
L.sdo.on=!L.sdo.on;
save();
render();
revealId("dlSelf");
toast(L.sdo.on?"自营外卖开始营业":"自营外卖已打烊");
return null
}
function __fsh2081(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2082];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2084(L){
ensureDelivery();
L.dlo=(S.delivery.platforms[L.id]);
L.dlo.open=!L.dlo.open;
render();
flushSave();
revealId("dlPlat-"+L.id);
toast(dlPlatformName(L.id)+(L.dlo.open?"开始营业":"已打烊"));
return null
}
function __fsh2083(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2084];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2086(L){
dlTab=L.id;
render();
revealId("dlOrders");
return null
}
function __fsh2085(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2086];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2088(L){
dlCat=(dlCat===L.id?"":L.id);
render();
revealId("dlDishes");
return null
}
function __fsh2087(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2088];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2090(L){
dlRepRange=L.id;
render();
revealId("dlReport");
return null
}
function __fsh2089(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2090];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2092(L){
dlCart=[];
dlOrderModal();
return null
}
function __fsh2091(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2092];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2094(L){
L.dld=(dishById(($("#dl-o-dish")||{}).value));
if(!L.dld){toast("先选菜品");return null}
L.dlq=(Math.max(1,parseInt(($("#dl-o-qty")||{}).value,10)||1));
L.dlp=(L.dld.deliveryPrice!=null?L.dld.deliveryPrice:L.dld.price);
L.exist=(dlCart.filter(function(i){return i.name===L.dld.name})[0]);
if(L.exist)L.exist.qty+=L.dlq;
   else dlCart.push({name:L.dld.name,price:L.dlp,qty:L.dlq});
dlOrderModal();
return null
}
function __fsh2093(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2094];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2096(L){
dlCart.splice(parseInt(L.id,10),1);
dlOrderModal();
return null
}
function __fsh2095(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2096];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2098(L){
ensureDelivery();
if(!dlCart.length){toast("先加菜再保存订单");return null}
L.dlPlat=(($("#dl-o-platform")||{}).value||"meituan");
L.dlGoods=(dlCart.reduce(function(s,i){return s+i.price*i.qty},0));
L._sd=(S.delivery.self||{});
}
function __fsc2099(L){
if(L.dlPlat==="self"){
    if(!L._sd.on){toast("自营外卖未开启，先在自营外卖设置里开启");return null}
    if(L._sd.minAmt>0&&L.dlGoods<L._sd.minAmt){
     toast("自营外卖起送价 "+money(L._sd.minAmt)+"，还差 "
      +money(L._sd.minAmt-L.dlGoods));return null}
    L.__up._hm=(nowT().slice(0,5));L.__up._hrs=(String(L._sd.hours||"").split("-"));
    if(L.__up._hrs.length===2&&L.__up._hrs[0]&&L.__up._hrs[1]
     &&!inTimeWindow(L.__up._hm,L.__up._hrs[0].trim(),L.__up._hrs[1].trim())){
     toast("不在自营外卖营业时段 "+L._sd.hours);return null}
    L.__up._feeEl=($("#dl-o-fee"));
    if(L.__up._feeEl)L.__up._feeEl.value=(L._sd.freeAmt>0&&L.dlGoods>=L._sd.freeAmt)
     ?0:Math.max(0,L._sd.fee||0)}
}
function __fsc2100(L){
L.dlOrder=({id:uid("dl"),no:"WM"+String(S.delivery.seq++).padStart(4,"0"),
    platform:L.dlPlat,
    customer:($("#dl-o-customer")||{}).value.trim(),
    phone:($("#dl-o-phone")||{}).value.trim(),
    address:($("#dl-o-address")||{}).value.trim(),
    items:dlCart.slice(),goodsAmt:r2(L.dlGoods),
    deliveryFee:Math.max(0,parseFloat(($("#dl-o-fee")||{}).value)||0),
    note:($("#dl-o-note")||{}).value.trim(),
    status:(L.dlPlat!=="self"&&S.delivery.platforms[L.dlPlat]&&S.delivery.platforms[L.dlPlat].autoAccept)?"制作中":"待接单",
    date:localToday(),time:nowT(),source:"手工录单",
    rider:"",riderPhone:"",rejectReason:"",refundAmt:0,refundReason:""});
S.delivery.orders.unshift(L.dlOrder);
dlCart=[];
dlTab=L.dlOrder.status;
log("外卖录单",L.dlOrder.no+" "+dlPlatformName(L.dlPlat)+" "+money(dlOrderTotal(L.dlOrder)));
closeModal();
render();
flushSave();
revealId("dlOrders");
toast("外卖单 "+L.dlOrder.no+" 已保存，"+L.dlOrder.status);
return null
}
function __fsh2097(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2098,__fsc2099,__fsc2100];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2102(L){
L.dla=(dlFindOrder(L.id));
if(!L.dla)return null
if(L.dla.status!=="待接单"){toast("这单已是"+L.dla.status+"，不能重复接单");return null}
L.dla.status="制作中";
log("外卖接单",L.dla.no);
L._dp=((S.delivery&&S.delivery.printer)||{});
if(L._dp.auto!==false)enqueuePrint("外卖单 "+L.dla.no,
    deliveryTicketText(L.dla),"前台","",
    {ticketType:"delivery",printerId:L._dp.printerId||"",
     copies:L._dp.copies||1});
render();
flushSave();
revealId("dlOrders");
toast(L.dla.no+" 已接单，开始制作");
return null
}
function __fsh2101(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2102];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2104(L){
L.dlr=(dlFindOrder(L.id));
if(!L.dlr)return null
if(L.dlr.status!=="制作中"){toast("这单已是"+L.dlr.status+"，不能重复操作");return null}
L.dlr.status="待取餐";
log("外卖待取餐",L.dlr.no);
render();
flushSave();
revealId("dlOrders");
toast(L.dlr.no+" 制作完成，待骑手取餐");
return null
}
function __fsh2103(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2104];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2106(L){
L.dldv=(dlFindOrder(L.id));
if(!L.dldv)return null
if(L.dldv.status!=="配送中"){
    toast("这单已是"+L.dldv.status+"，不能重复操作");return null}
L.dldv.status="已送达";
log("外卖送达",L.dldv.no);
render();
flushSave();
revealId("dlOrders");
toast(L.dldv.no+" 已送达");
return null
}
function __fsh2105(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2106];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2108(L){
L.dlrj=(dlFindOrder(L.id));
if(!L.dlrj)return null
showModal("<h2>拒单 · "+esc(L.dlrj.no)+"</h2>"
    +'<label class="f"><span>拒单原因</span><select id="dl-reject-reason" aria-label="拒单原因">'
    +"<option>菜品售罄</option><option>后厨忙不过来</option><option>超出配送范围</option>"
    +"<option>客人联系不上</option><option>其他</option></select></label>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="dl-reject-save" data-id="'+L.id
    +'">确认拒单</button></div>',true);
return null
}
function __fsh2107(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2108];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2110(L){
L.dlrs=(dlFindOrder(L.id));
if(!L.dlrs)return null
if(L.dlrs.status!=="待接单"){toast("这单已是"+L.dlrs.status+"，不能拒单");return null}
L.dlrs.status="已拒单";
L.dlrs.rejectReason=($("#dl-reject-reason")||{}).value||"";
log("外卖拒单",L.dlrs.no+" "+L.dlrs.rejectReason);
closeModal();
render();
flushSave();
revealId("dlOrders");
toast(L.dlrs.no+" 已拒单");
return null
}
function __fsh2109(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2110];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2112(L){
L.dlpk=(dlFindOrder(L.id));
if(!L.dlpk)return null
showModal("<h2>骑手取餐 · "+esc(L.dlpk.no)+"</h2>"
    +'<div class="mp-form">'
    +'<label class="f"><span>骑手姓名</span><input id="dl-rider" aria-label="骑手姓名" placeholder="骑手姓名"></label>'
    +'<label class="f"><span>骑手手机号</span><input id="dl-rider-phone" aria-label="骑手手机号" placeholder="骑手手机号"></label></div>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="dl-pickup-save" data-id="'+L.id
    +'">确认取餐 · 配送中</button></div>',true);
return null
}
function __fsh2111(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2112];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2114(L){
L.dlps=(dlFindOrder(L.id));
if(!L.dlps)return null
if(L.dlps.status!=="待取餐"){toast("这单已是"+L.dlps.status+"，不能取餐");return null}
L.dlps.rider=($("#dl-rider")||{}).value.trim();
L.dlps.riderPhone=($("#dl-rider-phone")||{}).value.trim();
L.dlps.status="配送中";
log("外卖取餐",L.dlps.no+" 骑手 "+(L.dlps.rider||"未填"));
closeModal();
render();
flushSave();
revealId("dlOrders");
toast(L.dlps.no+" 骑手已取餐，配送中");
return null
}
function __fsh2113(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2114];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2116(L){
L.dlrf=(dlFindOrder(L.id));
if(!L.dlrf)return null
L.dlLeft=(r2(dlOrderTotal(L.dlrf)-(L.dlrf.refundAmt||0)));
showModal("<h2>外卖退款 · "+esc(L.dlrf.no)+"</h2>"
    +'<p class="muted">订单总额 '+money(dlOrderTotal(L.dlrf))
    +" · 已退款 "+money(L.dlrf.refundAmt||0)+" · 还可退 "+money(L.dlLeft)
    +"。平台订单的退款要在美团/饿了么商家后台操作，这里记录退款结果。</p>"
    +'<div class="mp-form">'
    +'<label class="f"><span>退款金额（元）</span><input id="dl-refund-amt" type="number" step="0.01" min="0" aria-label="退款金额" value="'+L.dlLeft+'"></label>'
    +'<label class="f"><span>退款原因</span><select id="dl-refund-reason" aria-label="退款原因">'
    +"<option>客人取消</option><option>菜品问题</option><option>配送超时</option>"
    +"<option>少送漏送</option><option>其他</option></select></label></div>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="dl-refund-save" data-id="'+L.id
    +'">确认退款</button></div>',true);
return null
}
function __fsh2115(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2116];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2118(L){
L.dlfs=(dlFindOrder(L.id));
if(!L.dlfs)return null
if(L.dlfs.status==="已拒单"||L.dlfs.status==="已退款"){toast("这单已是"+L.dlfs.status+"，不能再退款");return null}
L.dlAmt=(parseFloat(($("#dl-refund-amt")||{}).value)||0);
L.dlMax=(r2(dlOrderTotal(L.dlfs)-(L.dlfs.refundAmt||0)));
if(L.dlAmt<=0){toast("填退款金额");return null}
if(L.dlAmt>L.dlMax){toast("退款不能超过还可退的 "+money(L.dlMax));return null}
L.dlfs.refundAmt=r2((L.dlfs.refundAmt||0)+L.dlAmt);
L.dlfs.refundReason=($("#dl-refund-reason")||{}).value||"";
if(L.dlfs.refundAmt>=dlOrderTotal(L.dlfs))L.dlfs.status="已退款";
log("外卖退款",L.dlfs.no+" "+money(L.dlAmt)+" "+L.dlfs.refundReason);
closeModal();
render();
flushSave();
revealId("dlOrders");
toast(L.dlfs.no+" 已退款 "+money(L.dlAmt));
return null
}
function __fsh2117(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2118];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2120(L){
L.dlpr=(dlFindOrder(L.id));
if(!L.dlpr)return null
L._dp2=((S.delivery&&S.delivery.printer)||{});
enqueuePrint("外卖单 "+L.dlpr.no,deliveryTicketText(L.dlpr),
    "前台","",{ticketType:"delivery",printerId:L._dp2.printerId||"",
     copies:L._dp2.copies||1});
toast("外卖单 "+L.dlpr.no+" 已送打印");
return null
}
function __fsh2119(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2120];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2122(L){
L.dldt=(dishById(L.id));
if(!L.dldt)return null
L.dldt.deliveryOn=L.dldt.deliveryOn===false?true:false;
log("外卖上下架",L.dldt.name+(L.dldt.deliveryOn?" 上架":" 下架"));
render();
flushSave();
revealId("dlDishes");
toast(L.dldt.name+(L.dldt.deliveryOn?" 外卖已上架":" 外卖已下架"));
return null
}
function __fsh2121(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2122];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2124(L){
L.dldp=(dishById(L.id));
if(!L.dldp)return null
L.dlNew=(parseFloat(($("#dl-price-"+L.id)||{}).value));
if(validPrice(L.dlNew)==null){toast("外卖价填 0 到 "+PRICE_MAX+" 之间的数");return null}
L.dldp.deliveryPrice=r2(L.dlNew);
log("外卖价",L.dldp.name+" "+money(L.dldp.deliveryPrice));
render();
flushSave();
revealId("dlDishes");
toast(L.dldp.name+" 外卖价已保存 "+money(L.dldp.deliveryPrice));
return null
}
function __fsh2123(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2124];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2126(L){
L.dldb=(dishById(L.id));
if(!L.dldb)return null
L.dldb.deliveryMap={meituan:(($("#dl-map-mt-"+L.id)||{}).value||"").trim(),
    eleme:(($("#dl-map-el-"+L.id)||{}).value||"").trim(),
    jd:(($("#dl-map-jd-"+L.id)||{}).value||"").trim()};
log("外卖绑定菜品",L.dldb.name+" 美团:"+L.dldb.deliveryMap.meituan+" 饿了么:"+L.dldb.deliveryMap.eleme+" 京东:"+L.dldb.deliveryMap.jd);
render();
flushSave();
revealId("dlDishes");
toast(L.dldb.name+" 已绑定外卖菜品");
return null
}
function __fsh2125(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2126];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsp2129(L){return (($("#dl-printer")||{}).value||"")}
function __fsp2130(L){return (Math.max(1,Math.min(5,parseInt(($("#dl-printer-copies")||{}).value,10)||1)))}
function __fsp2131(L){return (!!($("#dl-printer-auto")||{}).checked)}
function __fsp2132(L){return ((($("#dl-auto-range")||{}).value||"").trim())}
function __fsp2133(L){return (parseInt(($("#dl-auto-max")||{}).value,10)||0)}
function __fsp2134(L){return (parseInt(($("#dl-auto-reject")||{}).value,10)||0)}
function __fsp2135(L){return (parseInt(($("#dl-print-ahead")||{}).value,10)||0)}
function __fsp2136(L){return (!!($("#dl-voice-new")||{}).checked)}
function __fsp2137(L){return (!!($("#dl-soldout-sync")||{}).checked)}
function __fsp2138(L){return (parseInt(($("#dl-urge-min")||{}).value,10)||0)}
function __fsp2128(L){return (({printerId:__fsp2129(L),copies:__fsp2130(L),auto:__fsp2131(L),autoRange:__fsp2132(L),autoMax:__fsp2133(L),autoRejectMin:__fsp2134(L),printAheadMin:__fsp2135(L),voiceNew:__fsp2136(L),soldoutSync:__fsp2137(L),urgeMin:__fsp2138(L)}))}
function __fsc2139(L){
ensureDelivery();
void((S.delivery.printer = __fsp2128(L)));
log("外卖打印机",JSON.stringify(S.delivery.printer));
render();
flushSave();
revealId("dlPrinter");
toast("外卖打印机已保存");
return null
}
function __fsh2127(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2139];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2141(L){
ensureDelivery();
L.bn=((($("#dl-bind-name")||{}).value||"").trim());
if(!L.bn){toast("填外卖菜品名");return null}
if(!Array.isArray(S.delivery.dishBinds))S.delivery.dishBinds=[];
S.delivery.dishBinds.push({platform:($("#dl-bind-platform")||{}).value||"美团",
    name:L.bn,dishId:($("#dl-bind-dish")||{}).value||""});
log("外卖绑定前台",L.bn);
render();
flushSave();
revealId("dlBind");
toast("已绑定");
return null
}
function __fsh2140(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2141];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2143(L){
ensureDelivery();
if(Array.isArray(S.delivery.dishBinds))S.delivery.dishBinds.splice(parseInt(L.id,10),1);
render();
flushSave();
revealId("dlBind");
toast("已解绑");
return null
}
function __fsh2142(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2143];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2145(L){
ensureDelivery();
if(!Array.isArray(S.delivery.dishBinds))S.delivery.dishBinds=[];
L.added=(0);
["美团","饿了么","京东"].forEach(function(pf){S.dishes.forEach(function(d){
    if(d.deliveryOn===false)return;
    if(!S.delivery.dishBinds.some(function(b){return b.platform===pf&&b.name===d.name})){
     S.delivery.dishBinds.push({platform:pf,name:d.name,dishId:d.id});L.added++}})});
log("外卖同名自动绑定",L.added+" 条");
render();
flushSave();
revealId("dlBind");
toast("已按同名自动绑定 "+L.added+" 条");
return null
}
function __fsh2144(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2145];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2147(L){
revealId("dlBind");
L.bn2=($("#dl-bind-name"));
if(L.bn2){L.bn2.value=L.id;L.bn2.focus()}
return null
}
function __fsh2146(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2147];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2149(L){
S.dishes.forEach(function(d){d.deliveryPrice=d.price});
log("外卖价","全部按堂食价");
render();
flushSave();
revealId("dlDishes");
toast("外卖价已全部按堂食价保存");
return null
}
function __fsh2148(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2149];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2151(L){
L.dlrep=(dlReportData());
L.dlrows=([["外卖报表",dlRepRange],["接单数",L.dlrep.done.length],
    ["外卖额",Math.round(L.dlrep.amt*100)/100],
    ["客单价",Math.round(L.dlrep.avg*100)/100],
    ["退款",Math.round(L.dlrep.refund*100)/100],
    ["拒单",L.dlrep.rejected],
    ["平台","接单","外卖额","退款","拒单"]]);
L.dlrep.byPlatform.forEach(function(p){
    L.dlrows.push([p.name,p.n,Math.round(p.amt*100)/100,
     Math.round(p.refund*100)/100,p.rejected])});
L.dlrows.push(["外卖菜品销量","销量","销售额"]);
L.dlrep.top.forEach(function(d){
    L.dlrows.push([d.name,d.qty,Math.round(d.amt*100)/100])});
impDownloadXlsx(L.dlrows,"外卖报表-"+today()+".xlsx","外卖报表");
toast("外卖报表已导出（只含统计）");
return null
}
function __fsh2150(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2151];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2153(L){
L.dlrep2=(dlReportData());
L.dlplines=(["外卖报表 "+today(),"------------------------------",
    "接单 "+L.dlrep2.done.length+" 单 · 外卖额 "+money(L.dlrep2.amt)
     +" · 客单 "+money(L.dlrep2.avg),
    "退款 "+money(L.dlrep2.refund)+" · 拒单 "+L.dlrep2.rejected+" 单"]);
L.dlrep2.byPlatform.forEach(function(p){
    L.dlplines.push(p.name+" "+p.n+" 单 "+money(p.amt))});
enqueuePrint("外卖报表",L.dlplines.join("\n"),"前台","");
toast("外卖报表已送打印");
return null
}
function __fsh2152(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2153];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleDlAct=Object.create(null);
__T_handleDlAct["dl-open"]=function(Lup,act,el,id){return __fsh2075(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-bind-save"]=function(Lup,act,el,id){return __fsh2077(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-unbind"]=function(Lup,act,el,id){return __fsh2079(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-self-open"]=function(Lup,act,el,id){return __fsh2081(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-platform-open"]=function(Lup,act,el,id){return __fsh2083(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-tab"]=function(Lup,act,el,id){return __fsh2085(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-cat"]=function(Lup,act,el,id){return __fsh2087(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-range"]=function(Lup,act,el,id){return __fsh2089(Lup,this,arguments,act,el,id)};
__T_handleDlAct["dl-order-open"]=function(Lup,act,el,id){return __fsh2091(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-cart-add"]=function(Lup,act,el,id){return __fsh2093(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-cart-del"]=function(Lup,act,el,id){return __fsh2095(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-order-save"]=function(Lup,act,el,id){return __fsh2097(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-accept"]=function(Lup,act,el,id){return __fsh2101(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-ready"]=function(Lup,act,el,id){return __fsh2103(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-delivered"]=function(Lup,act,el,id){return __fsh2105(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-reject"]=function(Lup,act,el,id){return __fsh2107(Lup,this,arguments,act,el,id)};
__T_handleDlAct["dl-reject-save"]=function(Lup,act,el,id){return __fsh2109(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-pickup"]=function(Lup,act,el,id){return __fsh2111(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-pickup-save"]=function(Lup,act,el,id){return __fsh2113(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-refund"]=function(Lup,act,el,id){return __fsh2115(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-refund-save"]=function(Lup,act,el,id){return __fsh2117(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-print"]=function(Lup,act,el,id){return __fsh2119(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-dish-toggle"]=function(Lup,act,el,id){return __fsh2121(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-dish-price"]=function(Lup,act,el,id){return __fsh2123(Lup,this,arguments,act,el,id)};
__T_handleDlAct["dl-dish-bind"]=function(Lup,act,el,id){return __fsh2125(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-printer-save"]=function(Lup,act,el,id){return __fsh2127(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-bind-add"]=function(Lup,act,el,id){return __fsh2140(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-bind-del"]=function(Lup,act,el,id){return __fsh2142(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-bind-auto"]=function(Lup,act,el,id){return __fsh2144(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-fail-bind"]=function(Lup,act,el,id){return __fsh2146(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-price-copy"]=function(Lup,act,el,id){return __fsh2148(Lup,this,arguments,act,el,id)};__T_handleDlAct["dl-report-export"]=function(Lup,act,el,id){return __fsh2150(Lup,this,arguments,act,el,id)};
__T_handleDlAct["dl-report-print"]=function(Lup,act,el,id){return __fsh2152(Lup,this,arguments,act,el,id)};
function handleDlAct(act,el,id){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;var __h=Object.prototype.hasOwnProperty.call(__T_handleDlAct,L.act)?__T_handleDlAct[L.act]:__T_handleDlAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id);if(__o&&__o.__r)return __o.v;}}
