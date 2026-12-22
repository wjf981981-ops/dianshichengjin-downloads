function __fsh1567(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1568];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1570(L){
readMiniDecor();
ensureMiniDecor().colors=decorDefaultColors(ensureMiniDecor().theme);
save();
render();
decorStay();
return null
}
function __fsh1569(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1570];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1572(L){
ensureMiniDecor().logo="";
save();
render();
toast("店标已去掉");
return null
}
function __fsh1571(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1572];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1574(L){
readMiniDecor();
ensureMiniDecor().theme=$("#md-theme").value;
save();
render();
toast("装修已保存，右侧手机预览已更新");
return null
}
function __fsh1573(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1574];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1576(L){
readMiniDecor();
L.ds=(ensureMiniDecor());
L.ds.theme=$("#md-theme").value;
log("小程序装修保存","装修已保存本地");
save();
render();
scheduleMiniAutoPublish();
toast(cloudToken()?"装修已保存，自动发布到客人扫码页":"装修已保存本地，绑定云端后自动发布");
return null
}
function __fsh1575(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1576];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1578(L){
readMiniDecor();
download(S.store.name+"-小程序装修配置.json",
    JSON.stringify({store:S.store.name,miniName:ensureMiniOrder().name,
     decor:ensureMiniDecor()},null,2),"application/json");
toast("装修配置已导出");
return null
}
function __fsh1577(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1578];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1580(L){
readMiniDecor();
L.pd=(ensureMiniDecor());L.cur=(decorCurPage(L.pd));
L.parent=(L.el.getAttribute("data-v")==="sub"&&L.cur?L.cur.id:"");
L.np=({id:decorCompId(),name:L.parent?"子页面":"新页面",parent:L.parent,
    bg:"",bgImg:"",components:decorCompNorm([
     {id:decorCompId(),type:"text",name:"页面标题",text:"在这里写介绍"},
     {id:decorCompId(),type:"button",name:"去点餐",link:"order"}])});
L.pd.pages.push(L.np);
window._decorPageId=L.np.id;
window._decorSel=null;
window._miniPhonePage="custom";
save();
render();
decorStay();
scheduleMiniAutoPublish();
toast("已新建页面，双击改名，组件随便加");
return null
}
function __fsh1579(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1580];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1582(L){
readMiniDecor();
L.pd2=(ensureMiniDecor());L.pid=(L.el.getAttribute("data-v"));
L.pg2=(decorPageById(L.pd2,L.pid));
if(!L.pg2)return null
if(!confirm("删除页面「"+L.pg2.name+"」？子页会移到上一级"))return null
L.pd2.pages.forEach(function(x){if(x.parent===L.pid)x.parent=L.pg2.parent||""});
L.pd2.pages=L.pd2.pages.filter(function(x){return x.id!==L.pid});
if(window._decorPageId===L.pid){window._decorPageId=null;
    window._miniPhonePage="home"}
save();
render();
decorStay();
scheduleMiniAutoPublish();
toast("页面已删除，自动发布中");
return null
}
function __fsh1581(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1582];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1584(L){
readMiniDecor();
L.pd3=(ensureMiniDecor());L.src=(decorPageById(L.pd3,L.el.getAttribute("data-v")));
if(!L.src)return null
L.cp=(JSON.parse(JSON.stringify(L.src)));
L.cp.id=decorCompId();
L.cp.name=(L.src.name+" 副本").slice(0,30);
L.cp.components.forEach(function(c){c.id=decorCompId()});
L.pd3.pages.push(L.cp);
window._decorPageId=L.cp.id;
window._miniPhonePage="custom";
save();
render();
decorStay();
scheduleMiniAutoPublish();
toast("页面已复制");
return null
}
function __fsh1583(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1584];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1586(L){
readMiniDecor();
L.cc9=(decorSelComp());
if(L.cc9)L.cc9.img="";
save();
render();
decorStay();
scheduleMiniAutoPublish();
toast("组件图片已去掉，自动发布中");
return null
}
function __fsh1585(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1586];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1588(L){
readMiniDecor();
L.pd9=(ensureMiniDecor());
L.pd9.style=decorStyleNorm(L.pd9.style);
L.pd9.style.popup.img="";
save();
render();
decorStay();
scheduleMiniAutoPublish();
toast("弹窗图片已去掉");
return null
}
function __fsh1587(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1588];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1590(L){
readMiniDecor();
L.pd10=(ensureMiniDecor());
L.pd10.style=decorStyleNorm(L.pd10.style);
L.pd10.style.floatBtn.img="";
save();
render();
decorStay();
scheduleMiniAutoPublish();
toast("悬浮按钮图片已去掉");
return null
}
function __fsh1589(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1590];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1592(L){
ensureMiniDecor().bgImg="";
save();
render();
decorStay();
scheduleMiniAutoPublish();
toast("首页背景已去掉");
return null
}
function __fsh1591(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1592];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1594(L){
L.pg3=(decorCurPage(ensureMiniDecor()));
if(L.pg3)L.pg3.bgImg="";
save();
render();
decorStay();
scheduleMiniAutoPublish();
toast("页背景已去掉");
return null
}
function __fsh1593(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1594];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1596(L){
readMiniDecor();
L.td=(ensureMiniDecor());
L.nm=(prompt("模板名字",(S.store.mode||"中餐")+"模板 "+(L.td.myTemplates.length+1)));
if(L.nm==null)return null
L.nm=L.nm.trim().slice(0,30)||"我的模板";
L.td.myTemplates.push({name:L.nm,theme:L.td.theme,layout:L.td.layout,
    homeStyle:L.td.homeStyle,orderStyle:L.td.orderStyle,templateId:L.td.templateId,
    colors:JSON.parse(JSON.stringify(L.td.colors||{})),
    components:JSON.parse(JSON.stringify(L.td.components)),
    pages:JSON.parse(JSON.stringify(L.td.pages)),bgImg:L.td.bgImg||""});
save();
render();
decorStay();
toast("已一键复制为「"+L.nm+"」，别的店导入配置也能用");
return null
}
function __fsh1595(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1596];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1598(L){
readMiniDecor();
L.td2=(ensureMiniDecor());L.tp=(L.td2.myTemplates[+L.el.getAttribute("data-v")]);
if(!L.tp)return null
L.td2.theme=L.tp.theme||L.td2.theme;
L.td2.layout=L.tp.layout||L.td2.layout;
L.td2.homeStyle=L.tp.homeStyle||L.td2.homeStyle;
L.td2.orderStyle=L.tp.orderStyle||L.td2.orderStyle;
L.td2.templateId=L.tp.templateId||"";
L.td2.colors=JSON.parse(JSON.stringify(L.tp.colors||{}));
L.td2.components=decorCompNorm(JSON.parse(JSON.stringify(L.tp.components||[])));
L.td2.pages=decorPagesNorm(JSON.parse(JSON.stringify(L.tp.pages||[])));
L.td2.bgImg=L.tp.bgImg||"";
window._decorPageId=null;
window._decorSel=null;
window._miniPhonePage="home";
save();
render();
decorStay();
scheduleMiniAutoPublish();
toast("已套用「"+L.tp.name+"」，自动发布中");
return null
}
function __fsh1597(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1598];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1600(L){
L.td3=(ensureMiniDecor());
L.td3.myTemplates.splice(+L.el.getAttribute("data-v"),1);
save();
render();
decorStay();
toast("模板已删除");
return null
}
function __fsh1599(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1600];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1602(L){
L.inp=(document.getElementById("decor-link-input"));
L.url=(L.inp?L.inp.value.trim():"");
if(!/^https?:\/\//i.test(L.url)){toast("先粘贴 http 开头的链接");return null}
decorCopyFromLink(L.url);
return null
}
function __fsh1601(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1602];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleDecorAct=Object.create(null);
__T_handleDecorAct["decor-template"]=function(Lup,act,el,id){return __fsh1555(Lup,this,arguments,act,el,id)};__T_handleDecorAct["decor-tpl-fmt"]=function(Lup,act,el,id){return __fsh1557(Lup,this,arguments,act,el,id)};__T_handleDecorAct["decor-ftemplate"]=function(Lup,act,el,id){return __fsh1559(Lup,this,arguments,act,el,id)};__T_handleDecorAct["decor-slide"]=function(Lup,act,el,id){return __fsh1561(Lup,this,arguments,act,el,id)};__T_handleDecorAct["decor-comp-add"]=function(Lup,act,el,id){return __fsh1563(Lup,this,arguments,act,el,id)};__T_handleDecorAct["decor-comp-del"]=function(Lup,act,el,id){return __fsh1565(Lup,this,arguments,act,el,id)};__T_handleDecorAct["decor-comp-move"]=function(Lup,act,el,id){return __fsh1567(Lup,this,arguments,act,el,id)};__T_handleDecorAct["decor-colors-reset"]=function(Lup,act,el,id){return __fsh1569(Lup,this,arguments,act,el,id)};
__T_handleDecorAct["decor-logo-clear"]=function(Lup,act,el,id){return __fsh1571(Lup,this,arguments,act,el,id)};__T_handleDecorAct["decor-save"]=function(Lup,act,el,id){return __fsh1573(Lup,this,arguments,act,el,id)};__T_handleDecorAct["decor-sync"]=function(Lup,act,el,id){return __fsh1575(Lup,this,arguments,act,el,id)};__T_handleDecorAct["decor-export"]=function(Lup,act,el,id){return __fsh1577(Lup,this,arguments,act,el,id)};__T_handleDecorAct["decor-page-add"]=function(Lup,act,el,id){return __fsh1579(Lup,this,arguments,act,el,id)};__T_handleDecorAct["decor-page-del"]=function(Lup,act,el,id){return __fsh1581(Lup,this,arguments,act,el,id)};__T_handleDecorAct["decor-page-copy"]=function(Lup,act,el,id){return __fsh1583(Lup,this,arguments,act,el,id)};__T_handleDecorAct["decor-comp-img-clear"]=function(Lup,act,el,id){return __fsh1585(Lup,this,arguments,act,el,id)};
__T_handleDecorAct["decor-popup-img-clear"]=function(Lup,act,el,id){return __fsh1587(Lup,this,arguments,act,el,id)};__T_handleDecorAct["decor-float-img-clear"]=function(Lup,act,el,id){return __fsh1589(Lup,this,arguments,act,el,id)};__T_handleDecorAct["decor-bg-clear"]=function(Lup,act,el,id){return __fsh1591(Lup,this,arguments,act,el,id)};__T_handleDecorAct["decor-page-bg-clear"]=function(Lup,act,el,id){return __fsh1593(Lup,this,arguments,act,el,id)};__T_handleDecorAct["decor-tpl-copy"]=function(Lup,act,el,id){return __fsh1595(Lup,this,arguments,act,el,id)};__T_handleDecorAct["decor-mytemplate"]=function(Lup,act,el,id){return __fsh1597(Lup,this,arguments,act,el,id)};__T_handleDecorAct["decor-mytemplate-del"]=function(Lup,act,el,id){return __fsh1599(Lup,this,arguments,act,el,id)};__T_handleDecorAct["decor-link-copy"]=function(Lup,act,el,id){return __fsh1601(Lup,this,arguments,act,el,id)};
function handleDecorAct(act,el,id){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;var __h=Object.prototype.hasOwnProperty.call(__T_handleDecorAct,L.act)?__T_handleDecorAct[L.act]:__T_handleDecorAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id);if(__o&&__o.__r)return __o.v;}}
document.addEventListener("click",function(e){
 if(!guideState||!guideState.target)return;
 if(e.target.closest&&e.target.closest("#guideCard"))return;
 var t=guideState.target;
 if(t===e.target||(t.contains&&t.contains(e.target))){
  if(/^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName))return;
  var i=guideState.i;
  setTimeout(function(){
   if(guideState&&guideState.i===i)guideNext()},550)}},true);
function aiSend(q){
 q=(q||"").trim();if(!q)return;
 if(q.indexOf("转微信")>=0||q.indexOf("人工")>=0){serviceModal();return}
 if(q.indexOf("新手")>=0){assistantGuideModal();return}
 aiMsgs.push({who:"me",text:q});
 var ans=aiAnswer(q);
 aiMsgs.push({who:"ai",text:ans});
 aiMsgs=aiMsgs.slice(-40);
 var vr=$("#aiVoiceReply");if(vr)aiVoiceReply=vr.checked;
 var guide=guideForQuestion(q)||fallbackGuide(q);
 startGuide(guide,ans)}


/* ===== 小助手：国际顶级职业经理人（战略/财务/运营/营销/人力/供应链） =====
全模块知识库 + 真实数据经营分析 + 可执行操作 + 落地方案生成 + 故障排查
大模型接口：免费智谱 + 收费旗舰（通义旗舰/智谱旗舰/DeepSeek Pro）；收费接口不在商家端显示，只在总账号后台设置后下发配置到本机，Key不写死；没配置走本地知识库 */
var AI_BUTLER_PERSONA="我是小助手，按国际顶级职业经理人标准工作：战略、财务、运营、营销、人力、供应链全覆盖，精通中餐各菜系（川湘粤鲁苏浙闽徽、东北、西北、清真、素食）与火锅烧烤奶茶咖啡烘焙酒吧快餐零售自助团餐等全业态全流程。所有建议必须落地：具体动作、数字指标、时间表、负责人。";
var AI_KB2=[
[["营业额低","生意不好","没客人","客流少","营业下滑"],"生意下滑先查四数：客流、客单、翻台、复购。动作：1)看报表时段分布，弱时段做市别活动（午市套餐/夜市折扣）；2)门口引流菜+招牌菜海报；3)会员沉睡唤醒发券；4)外卖双平台评分维护。指标：7天客流+15%、弱时段营业额占比提升5个百分点。负责人：店长每日复盘。","reports"],
[["客单价","提高客单","人均低"],"提客单三招：1)套餐化（主菜+小菜+饮品，客单+20%）；2)加购推荐（结账前推荐凉菜饮品，话术培训）；3)满额赠（满150赠小菜，拉高单均）。指标：客单价7天+10%，加购率≥25%。负责人：前厅经理。","marketing"],
[["翻台率","翻台慢","等位久"],"翻台慢查：出菜时长、清台时长、结账时长。动作：预结单提前、扫码支付、清台专人、等位预点菜。指标：午市翻台≥2.2次，清台≤3分钟。负责人：店长。","biz"],
[["毛利率低","毛利低","成本高","食材成本"],"毛利低查成本卡：每道菜理论成本率应≤35%。动作：1)成本率>40%的菜调价或换料；2)损耗登记查大头；3)供应商比价每月一次；4)出成率复核。指标：综合食材成本率≤35%。负责人：厨师长+采购。","stock"],
[["成本三条线","三条线","房租占比","人工占比"],"成本三条线：食材35-40%、人工20-25%、房租10-15%，三项超75%基本不赚钱。财务模块「成本三条线」填月房租人工自动算，超线标红。动作：食材靠成本卡、人工靠排班跟客流、房租靠提营业额摊薄。","finance"],
[["盈亏平衡","保本","每天卖多少"],"盈亏平衡日营业额=月固定成本÷30÷毛利率。例：房租1万+人工2万+水电杂费5千=3.5万，毛利率65%，保本日营业额≈1795元。财务模块成本三条线自动算。低于保本先砍固定成本再提客流。","finance"],
[["排班","人力","员工多","人效"],"排班跟客流曲线走：高峰全员、低谷减半，兼职补峰值。人效=营业额÷人数，中餐参考800-1500元/人/天。通讯中心「排班建议」按历史时段单量算。指标：人工占比≤25%。负责人：店长。","chat"],
[["培训","新员工","上岗"],"培训师徒制：老带新，项目清单逐项考核≥80分上岗（通讯中心培训考核登记）。先教开台点菜结账三件套，再教退菜赠菜权限边界。周期：服务员3天、收银5天、后厨7天。","chat"],
[["绩效","提成","奖金","激励"],"绩效挂钩：服务员挂桌台营业额+好评，收银挂差错率，后厨挂出菜时长+退菜率，店长挂毛利+客流。奖金池=超额毛利的5-10%，月结公示。避免只奖营业额不奖毛利。","finance"],
[["营销方案","活动策划","做活动","促销"],"活动策划四步：1)定目标（拉新/复购/清库存/提客单，只选一个）；2)算账（让利≤毛利的30%，设预算封顶）；3)选工具（满减/券/储值/拼团/秒杀，营销模块建活动）；4)复盘（参与人数、核销率、增量营业额）。对我说「生成营销方案」我按你店数据出完整方案。","marketing"],
[["开业活动","新店开业","试营业"],"开业方案：试营业7天全场8.8折测流程；开业3天满100送50券（限下次用锁复购）；储值充500送100；周边3公里发单+团购上架。指标：开业周日均客流、储值金额、券核销率≥30%。负责人：店长+营销。","marketing"],
[["会员营销","会员复购","复购","老客","沉睡会员"],"复购三招：1)储值锁客（充送梯度）；2)积分兑换日；3)沉睡会员（30天没来）发回头券+短信。会员模块有活动和报表，先看复购率和沉睡名单再发。指标：会员消费占比≥40%，月复购率≥35%。","members"],
[["团购","抖音团购","美团团购","验券"],"团购引流：低价套餐引流、到店加购赚钱。套餐毛利可低但别亏本，核销后推荐储值转私域。营销模块团购活动建券、结账验券防重。指标：团购客转会员率≥20%。","marketing"],
[["外卖运营","外卖单少","外卖评分"],"外卖运营：评分保4.7+、出餐≤15分钟、满减梯度设三档、招牌菜置顶、差评2小时内回复。外卖模块接单绑定菜品打印机。指标：外卖占比、复购率、退款率≤2%。","delivery"],
[["菜单优化","菜单工程","菜品汰换","砍菜"],"菜单工程ABC：销量高毛利高主推、销量高毛利低调价、销量低毛利高推荐、双低淘汰。报表模块菜单汰换自动排行。菜单保留30-50道，招牌菜放第一屏。每月汰换一次。","reports"],
[["定价","菜价","涨价","价格策略"],"定价：成本率倒推（成本÷0.35）+竞品参考+价格带分布（引流款/利润款/形象款）。涨价小步快跑，每次≤5%，先涨新菜和套餐。市别价、会员价在店面设置。","store"],
[["供应链","采购成本","供应商管理"],"供应链：核心原料双供应商、月度比价、账期谈判、中央厨房半成品标准化。库存模块采购验收对账全流程。指标：采购价差率、缺货率≤1%、损耗率≤3%。负责人：采购。","stock"],
[["食品安全","食安","卫生检查","留样"],"食安红线：健康证齐全、留样48小时、消毒记录、晨检、冷柜温度≤8℃、生熟分开、临期先出。库存模块有质检留样消毒晨检登记，证件到期提醒。检查前自查清单逐项打勾。","stock"],
[["客诉","投诉处理","差评"],"客诉处理：先道歉再解决后补偿，店长权限内当场处理（退菜/赠菜/免单额度在权限设置）。客服模块客诉登记闭环。差评24小时回复，根源问题周会复盘。指标：客诉解决率100%、差评率下降。","service"],
[["选址","开分店","扩张"],"选址测算：房租占比≤15%、回本≤18个月、周边客流与竞品、停车与外卖半径。集团管理选址测算填数自动算。先单店模型跑通（毛利、人效、复购达标）再扩张。","group"],
[["连锁","加盟","多店管理"],"连锁管理：统一菜单价格、统一供应链、巡店评分整改闭环、督导神秘顾客。集团管理模块管门店菜谱会员营销。云端多店同步未接通前，各店本地数据为主。","group"],
[["财务管理","现金流","账目"],"财务日清月结：每日交班对账、现金日清、挂账账龄清理、储值负债监控、供应商应付排期。财务模块日结交班报表。红线：营业款直进商家账户，不经平台周转。","finance"],
[["挂账","欠款","应收"],"挂账管理：设单人额度、账龄四档催收、超30天停挂。财务报表看挂账账龄。结账挂账要签单人，组合支付也查额度。","finance"],
[["储值负债","预收款","会员余额风险"],"储值是负债不是收入：监控储值余额总量，赠送比例别超20%，退款规则写清。会员报表看储值流水和负债。储值款单独记账，防挪用。","members"],
[["川菜","湘菜","粤菜","鲁菜","东北菜","清真","素食","菜系"],"各菜系要点：川菜重麻辣调味标准化、湘菜重火候下饭、粤菜重食材鲜度与早茶时段、鲁菜重汤与火候、东北菜量大实惠客单靠酒水、清真严守食材禁忌与单独厨具、素食重菌菇豆制品毛利。成本卡按菜系定成本率，招牌菜打透一个。","store"],
[["火锅店","火锅运营"],"火锅运营：锅底是灵魂（标准化底料）、菜品小份多点提客单、蘸料自助收费、翻台靠预订+等位预点。毛利靠酒水和特色菜。库存重点：鲜货日清、冻品批次。","biz"],
[["烧烤店","烧烤运营"],"烧烤运营：夜市时段是主场，市别绑定夜市活动；串品标准化克重、烤法备注（烤脆/嫩）；酒水搭售。损耗查腌制台账到期。","biz"],
[["奶茶店","茶饮","咖啡店"],"茶饮咖啡：出杯速度（≤3分钟）、甜度冰量标准化、杯型加价、加料加购、会员储值、第二杯半价拉复购。快餐界面叫号取餐。原料效期（鲜奶水果）日清。","fast"],
[["烘焙店","蛋糕店"],"烘焙运营：预订蛋糕提前备料、现烤出炉时段引流、保质期严管过期下架、切片称重。烘焙模块预订出炉保质期全流程。","bakery"],
[["酒吧","清吧"],"酒吧运营：存酒台账（目前备注方式）、开瓶费、最低消费、夜市活动、酒水库存批次防偷酒。盘点酒水每日。","biz"],
[["快餐店","快餐运营"],"快餐运营：出餐≤5分钟、套餐化、叫号取餐、午市翻台、预制标准化。快餐界面挂单叫号。毛利靠走量和饮品。","fast"],
[["零售","便利店","超市"],"零售运营：条码扫码加购、称重条码（20-29开头店内码，PLU+重量/金额自动识别，商品设置填5位PLU选格式）、售出自动扣批次库存、过期拦截不能卖、临期提醒+临期特价、库存周转、会员积分。零售模式退货走退货流程。滞销品每月清。","fast"],
[["自助餐","自助"],"自助运营：计时计费、用餐时长管控、浪费提醒、补菜节奏。店面设置自助餐计时。成本查人均食材消耗。","store"],
[["团餐","食堂","企业餐"],"团餐：合同价+人数保底、菜单周排、成本率严控≤45%、月结对账。预订模块管团餐预订，财务挂账月结。","reserve"],
[["宴会","婚宴","包间"],"宴会：餐标排菜、订金台账、备桌率、酒水自带开瓶费。预订模块+订金台账。包间最低消费设好。","reserve"],
[["早餐","早市"],"早餐：出餐快、套餐化、预制、客单靠加购（蛋/饮品）。市别早市绑定套餐活动。","store"],
[["夜宵","夜市"],"夜宵：市别夜市绑定活动券、酒水搭售、翻台与等位、后厨夜班排班。","store"],
[["设备故障","打印机坏","收银机坏","钱箱不开","扫码枪","客显","电子秤坏"],"设备故障排查：1)查电源线缆；2)查连接（USB/网口IP/蓝牙）；3)打印模块看状态改回正常、补打队列；4)搜索打印机重新识别；5)还不行重启设备和软件。设备模块逐个测试有本地模拟提示，真硬件要实机验证。","devices"],
[["断网","没网","网络故障"],"断网不慌：本地营业结账打印照常，数据存本机；扫码4G点餐暂停，店内WiFi局域网点菜可用。云同步未接通前数据以本机为准，恢复网络后也不会自动上传，防丢靠导出备份。网络监控模块查网段AP。","monitor"],
[["数据丢失","数据损坏","恢复数据"],"数据安全：SQLite本地库每日备份保留30天，系统设置数据备份导出。损坏自动隔离重建，导入备份恢复（会员数据不进备份防泄漏）。换电脑导入备份+会员单独导入。","system"],
[["权限","员工权限","防偷","内控"],"内控：角色权限分开（收银不能退单、赠菜退菜设额度、店长授权），操作日志全留痕，盲交班防作弊。人员模块设角色权限额度。","group"],
[["人员管理","员工流失","招人"],"人力：招人渠道（老员工推荐奖）、培训师徒制、排班人性化、绩效奖金、晋升通道（服务员→领班→店长）。流失率目标≤5%/月。证件到期系统提醒。","chat"],
[["战略","定位","品牌","差异化"],"战略定位：先定客群（谁来吃）、场景（什么时候吃）、价格带（花多少），再定招牌菜和门店模型。差异化靠一个记忆点打透，别什么都做。单店模型验证后再复制。","tools"],
[["老板管家","经营分析","分析一下","看看经营"],"经营分析我直接算你真实数据：对我说「经营分析」出营业额毛利客单翻台成本三条线+建议；「生成营销方案」「生成管理方案」出落地方案。","reports"]
];
function aiNorm(q){return String(q||"").toLowerCase().replace(/[，。？！、\s]/g,"")}
function aiKbSearch(q){
var nq=aiNorm(String(q||"").replace(/怎么|如何|怎样|在哪|哪里|怎么办|能不能|可以吗/g,"")),best=null,bs=0;
AI_KB.concat(AI_KB2).forEach(function(item){
var sc=0;item[0].forEach(function(k){var kk=aiNorm(k.replace(/怎么|如何|怎样|在哪|哪里|怎么办|能不能|可以吗/g,""));if(kk&&nq.indexOf(kk)>=0)sc+=kk.length});
if(sc>bs){bs=sc;best=item}});
return bs>=2?best:null}
function aiDateOff(days){var d=new Date();d.setDate(d.getDate()+days);return fmtLocalDate(d)}
function aiBillsRange(from,to){return (S.bills||[]).filter(function(b){
var d=billBizDate(b);return d>=from&&d<=to&&!b.voided})}
