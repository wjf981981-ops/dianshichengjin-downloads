/* split-deep2: modules/devices/16-devices-monitor.js 第1596-1812行 (part 3/3), 须按 loader 顺序加载, 函数体逐字未改 */
function __fsc4197(L){
L.st=(S.settings);L.unit=(scaleUnit());
L.weighed=(S.dishes.filter(function(d){return d.weighed}));
L.h=('<div class="cols"><div class="card"><h3>电子秤设置</h3>'
  +'<label class="f"><span>默认品牌</span><select id="scale-brand">'
  +SCALE_BRANDS.map(function(b){return "<option "+(L.st.scaleBrand===b?"selected":"")+">"+b+"</option>"}).join("")+"</select></label>"
  +'<label class="f"><span>连接方式</span><select id="scale-conn">'
  +["USB","蓝牙","网口","串口","一体机内置"].map(function(c){return "<option "+(L.st.scaleConn===c?"selected":"")+">"+c+"</option>"}).join("")+"</select></label>"
  +'<label class="f"><span>称重单位</span><select id="scale-unit">'
  +Object.keys(SCALE_UNITS).map(function(u){return "<option "+(L.unit===u?"selected":"")+">"+u+"</option>"}).join("")+"</select></label>"
  +'<label class="switch"><input type="checkbox" id="scale-auto" '+(L.st.scaleAuto?"checked":"")+'> 自动取重</label>'
  +'<label class="switch"><input type="checkbox" id="scale-stable" '+(L.st.scaleStable?"checked":"")+'> 稳定后锁定</label>'
  +'<label class="switch"><input type="checkbox" id="scale-tare" '+(L.st.scaleTare?"checked":"")+'> 允许去皮 / 清零</label>'
  +devIface("scale")
  +'<button class="btn pri big" data-act="scale-save" style="margin-top:14px">保存电子秤设置</button>'
  +'</div>');
L.h+='<div class="card"><h3>测试读数</h3>'
  +'<div class="callnum" id="scaleTestRead" style="font-size:52px">0.00 '+L.unit+'</div>'
  +'<div class="row" style="justify-content:center;margin:10px 0">'
  +'<button class="btn teal big" data-act="scale-test">自动取重测试</button>'
  +'<button class="btn big" data-act="scale-test-zero">去皮 / 清零</button></div>'
  +'<p class="muted" style="text-align:center"></p></div></div>';
L.h+='<div class="card"><h3>称重菜品（'+L.weighed.length+' 道）</h3>'
  +(L.weighed.length?'<table><tr><th>菜名</th><th>分类</th><th>单价</th><th>会员价</th><th>状态</th></tr>'
    +L.weighed.map(function(d){return "<tr><td><b>"+esc(d.name)+"</b></td><td>"+esc(d.cat)+"</td><td>"+money(d.price)+"/斤</td><td>"+money(d.member)+"/斤</td><td>"+(d.soldout?"沽清":"在售")+"</td></tr>"}).join("")+"</table>"
    :'<p class="muted">暂无称重菜品</p>')
  +'<div class="row" style="margin-top:12px"><button class="btn" data-act="go" data-v="store">店面设置</button>'
  +'<button class="btn" data-act="go" data-v="biz">营业</button></div></div>';
return {__r:1,v:(L.h)}
}
function vScale(){var L={__this:this,__args:arguments};var __hs=[__fsc4197];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
/* ---------- 桌码：放在小程序模块里，选模板批量生成 ---------- */
var TQ_TEMPLATES=[
 ["blackgold","黑金高级","深邃黑配香槟金，和系统黑金配色一套","#141519"],
 ["ink","宣纸水墨","米白宣纸底，桌号做成红色印章","#2b2620"],
 ["red","川味红金","热辣中国红配金字，川菜馆最对味","#7c130d"],
 ["mint","薄荷清新","浅绿留白，干净轻食感","#0b4f3a"],
 ["blue","雾蓝简约","白底蓝边，简约现代","#123a6d"],
 ["orange","暖橙食欲","暖橙渐变，看着就有食欲","#8a3a00"]];
var TQ_SIZES=[["small","小桌贴","贴桌面 · 约58mm"],["standard","标准台卡","立台卡 · 约85mm"],["large","大台卡","包间/大桌 · 约120mm"]];
function tqTpl(id){return TQ_TEMPLATES.filter(function(x){return x[0]===(id||S.store.tableQr.template)})[0]||TQ_TEMPLATES[0]}
function tableQrBase(){return ((S.store.orderLink||"").trim()||(S.store.memberLink||"").trim()).split("#")[0]}
function tableQrUrl(t){
 var rc=(S.store.relayCodes||{})[t.id];
 if(rc)return RELAY_API+"/order?code="+encodeURIComponent(rc);
 var base=tableQrBase();
 if(!base)return "table="+encodeURIComponent(t.name);
 return base+(base.indexOf("?")>=0?"&":"?")+"table="+encodeURIComponent(t.name)}
function tqSelected(){
 if(tqPicked===null)return S.tables.slice();
 return S.tables.filter(function(t){return tqPicked[t.id]})}
function tqReadInputs(){
 var l=document.getElementById("tq-link");if(!l)return;
 var lv=l.value.trim();
 if(!lv||/^https?:\/\//i.test(lv)||/^pages\//.test(lv))S.store.orderLink=lv;
 S.store.tableQr.title=document.getElementById("tq-title").value.trim()||"扫码点餐";
 S.store.tableQr.sub=""}
function tqRerender(){var v=viewEl(),y=v?v.scrollTop:0;render();if(viewEl())viewEl().scrollTop=y}
function tqMaterialize(){
 if(tqPicked!==null)return;tqPicked={};
 S.tables.forEach(function(t){tqPicked[t.id]=true})}
function tqCardHtml(t,tplId,mini){
 var cfg=S.store.tableQr,tpl=tqTpl(tplId);
 var size=mini?88:(cfg.size==="small"?132:cfg.size==="large"?212:168);
 return '<div class="tq-card tq-'+tpl[0]+(mini?" tq-mini":"")+'">'
  +(!mini&&safeQr(S.store.logo)?'<img loading="lazy" decoding="async" class="tq-logo" src="'+esc(safeQr(S.store.logo))+'" alt="店铺店标">':"")
  +'<div class="tq-store">'+esc(S.store.name)+"</div>"
  +'<div class="tq-qr"><div data-qr="'+esc(tableQrUrl(t))+'" data-size="'+size+'" data-dark="'+tpl[3]+'"></div></div>'
  +'<div class="tq-title">'+esc(cfg.title||"扫码点餐")+"</div>"
  +'<div class="tq-table"><b>'+esc(t.name)+"</b><small>"+esc(t.area)+"<br>"+esc(t.type)+" · "+t.seats+"人桌</small></div>"
  +(cfg.showPerk?'<div class="tq-perk">新会员券 '+S.store.joinCoupon+"（满"+S.store.joinCouponThreshold+"可用） · 赠 "+S.store.joinPoints+" 积分</div>":"")
  +(cfg.showPhone&&S.store.phone?'<div class="tq-perk">电话 '+esc(maskPhone(S.store.phone))+"</div>":"")
  +"</div>"}
function tqSheetHtml(){
 var cfg=S.store.tableQr,list=tqSelected();
 return '<div class="tq-sheet sz-'+cfg.size+'">'
  +list.map(function(t){return "<div>"+tqCardHtml(t)
    +'<div class="tq-url">'+(tableQrBase()?esc(tableQrUrl(t))
       :"桌号 "+esc(t.name))+"</div></div>"}).join("")+"</div>"}
/* 小程序模块桌码里的会员码：开关、样式、下载、打印，扫码办会员 */
function tqMemberHtml(){
 var cfg=S.store.tableQr;
 if(cfg.memberOn==null)cfg.memberOn=true;
 if(!cfg.memberTemplate)cfg.memberTemplate=cfg.template;
 if(!cfg.memberTitle)cfg.memberTitle="扫码办会员";
 if(!cfg.memberSize)cfg.memberSize="standard";
 ensureMemberCfg();
 var sc=memSchemeOn();
 var gift=sc?([sc.giftCoupon?"送满"+(sc.giftThreshold||0)+"减"+sc.giftCoupon+"券":"",
   sc.giftPoints?"送"+sc.giftPoints+"积分":"",
   sc.giftBalance?"送余额"+money(sc.giftBalance):""].filter(Boolean).join(" · ")
   ||"会员价 · 积分 · 生日礼"):"会员价 · 积分 · 生日礼";
 var sizePx=cfg.memberSize==="small"?150:cfg.memberSize==="large"?230:190;
 var h='<div id="tqMember" style="margin-top:26px;padding-top:18px;border-top:1px solid var(--line)">'
  +'<div class="row"><h3 style="margin:0">会员码（扫码办会员）</h3>'
  +'<span class="badge '+(cfg.memberOn?"b-free":"b-gray")+'">'
  +(cfg.memberOn?"已启用":"已关闭")+"</span>"
  +'<span class="grow"></span>'
  +'<button class="btn '+(cfg.memberOn?"":"pri")+'" data-act="tq-member-toggle">'
  +(cfg.memberOn?"关闭会员码":"启用会员码")+"</button></div>"
  +'<p class="muted">扫码办会员 · 赠送自动到账；'
  +"链接自动生成，不用填。</p>";
 if(!cfg.memberOn)return h+"</div>";
 h+='<div class="cols"><label class="f"><span>会员码标题</span>'
  +'<input id="tq-member-title" value="'+esc(cfg.memberTitle)+'"></label>'
  +'<label class="f"><span>会员码尺寸</span><select id="tq-member-size">'
  +TQ_SIZES.map(function(s){
    return '<option value="'+s[0]+'"'+(cfg.memberSize===s[0]?" selected":"")+">"
     +s[1]+" · "+s[2]+"</option>"}).join("")+"</select></label></div>"
  +'<b style="display:block;margin:12px 0 10px">会员码样式</b>'
  +'<div class="row" style="flex-wrap:wrap">'
  +TQ_TEMPLATES.map(function(tpl){
    return '<button class="tq-pick'+(cfg.memberTemplate===tpl[0]?" on":"")
     +'" data-act="tq-member-template" data-id="'+tpl[0]+'" aria-pressed="'
     +(cfg.memberTemplate===tpl[0])+'">'
     +(cfg.memberTemplate===tpl[0]?"✓ ":"")+tpl[1]+"</button>"}).join("")
  +"</div>"
  +'<div class="row" style="margin-top:16px;align-items:flex-start">'
  +'<div id="tqMemberCard" style="text-align:center;padding:22px 26px;border-radius:20px;'
  +'background:#fff;border:2px solid var(--primary);width:fit-content">'
  +'<div style="font-weight:800;font-size:20px">'+esc(S.store.name)+"</div>"
  +'<div style="font-size:17px;margin:4px 0 12px">'+esc(cfg.memberTitle)+"</div>"
  +'<div data-qr="'+esc(memberJoinUrl())+'" data-size="'+sizePx
  +'" style="display:inline-block"></div>'
  +'<div class="muted" style="margin-top:12px">'+esc(gift)+"</div></div>"
  +'<div><div class="row">'
  +'<button class="btn pri big" data-act="tq-member-save">保存会员码设置</button>'
  +'<button class="btn teal big" data-act="tq-member-download">下载会员码图片</button>'
  +'<button class="btn big" data-act="tq-member-print">打印会员码</button>'
  +'<button class="btn" data-act="preview-join">预览办会员页</button></div>'
  +'<p class="muted" style="margin-top:10px">'
  +"赠送在会员卡方案设置里改</p></div></div>";
 return h+"</div>"}
function tqMemberDownload(){
 var card=document.getElementById("tqMemberCard");
 var qrCanvas=card?card.querySelector("canvas"):null;
 var qrImg=card?card.querySelector("img"):null;
 var cfg=S.store.tableQr;
 function draw(qrDraw){
  var c=document.createElement("canvas");c.width=640;c.height=820;
  var x=c.getContext("2d");
  x.fillStyle="#ffffff";x.fillRect(0,0,640,820);
  x.strokeStyle="#a97c3f";x.lineWidth=6;x.strokeRect(14,14,612,792);
  x.fillStyle="#191b20";x.textAlign="center";
  x.font="800 44px sans-serif";x.fillText(S.store.name,320,110);
  x.font="700 38px sans-serif";x.fillText(cfg.memberTitle||"扫码办会员",320,175);
  qrDraw(x,120,215,400,400);
  x.font="28px sans-serif";x.fillStyle="#7c7769";
  x.fillText("扫码办会员 · 赠送自动到账",320,700);
  var a=document.createElement("a");
  a.href=c.toDataURL("image/png");a.download=S.store.name+"-会员码.png";a.click();
  toast("会员码图片已下载")}
 if(qrCanvas)draw(function(x,dx,dy,w,h){x.drawImage(qrCanvas,dx,dy,w,h)});
 else if(qrImg&&qrImg.src){
  var im=new Image();
  im.onload=function(){draw(function(x,dx,dy,w,h){x.drawImage(im,dx,dy,w,h)})};
  im.onerror=function(){toast("会员码图片生成失败，用打印会员码")};
  im.src=qrImg.src}
 else toast("会员码还没生成出来，稍等再下载")}
function tqSectionHtml(){
 var cfg=S.store.tableQr,sel=tqSelected();
 var sample=S.tables[0]||{name:"A1",area:"大厅",type:"四人桌",seats:4};
 var visible=S.tables.filter(function(t){return tqArea==="全部"||t.area===tqArea});
 function tog(key,label){return '<button class="tq-pick'+(cfg[key]?" on":"")+'" data-act="tq-toggle" data-k="'+key
  +'" aria-pressed="'+!!cfg[key]+'">'+(cfg[key]?"✓ ":"")+label+"</button>"}
 var h='<div id="tqSection" style="margin-top:22px;padding-top:18px;border-top:1px solid var(--line)"><h3>桌码批量生成</h3>'
  +'<div class="row" style="margin:10px 0 16px"><input id="tq-verify-code" class="grow" placeholder="桌码" aria-label="验桌码" value="'+esc(cloudVerifyCode)+'">'
  +'<button class="btn pri big" data-act="tq-verify">验桌码</button>'
  +(cloudVerifyMsg?'<b style="color:'+(cloudVerifyOk===true?"#35b558":"#e05a4e")+'">'
    +esc(cloudVerifyMsg)+'</b>':"")+'</div>';
 if(!tableQrBase()&&!Object.keys(S.store.relayCodes||{}).length)h+='<div class="tq-warn">暂无扫码点餐链接</div>';
 h+='<div class="row" style="margin:10px 0"><button class="btn pri big" data-act="relay-codes">生成云中继桌码（客人流量扫码）</button>'
  +'<button class="btn big" data-act="relay-publish">发布菜单到云中继</button>'
  +'<button class="btn big" data-act="sync-now">立即云同步</button>'
  +(relayMsg?'<b>'+esc(relayMsg)+'</b>':"")+(syncMsg?'<span class="muted">'+esc(syncMsg)+'</span>':"")+'</div>';
 h+='<div class="cols"><label class="f"><span>扫码点餐链接</span>'
  +'<input id="tq-link" value="'+esc(S.store.orderLink)+'" placeholder="点餐链接"></label>'
  +'<label class="f"><span>桌码主标题</span><input id="tq-title" value="'+esc(cfg.title)+'"></label>'
  +'</div>'
  +'<div class="row" style="margin:4px 0 16px"><button class="btn pri" data-act="tq-save">保存桌码设置</button>'
  +tog("showPerk","显示会员券")+tog("showPhone","显示电话")+"</div>";
 h+='<b style="display:block;margin-bottom:10px">模板</b>'
  +'<div class="tq-templates">'+TQ_TEMPLATES.map(function(tpl){
    return '<button class="tq-tpl'+(cfg.template===tpl[0]?" on":"")+'" data-act="tq-template" data-id="'+tpl[0]
     +'" aria-pressed="'+(cfg.template===tpl[0])+'">'+tqCardHtml(sample,tpl[0],true)
     +'<span class="tq-tpl-name">'+tpl[1]
     +(cfg.template===tpl[0]?'<span class="badge b-free">使用中</span>':"")+"</span>"
     +"</button>"}).join("")+"</div>";
 h+='<div class="row" style="margin:18px 0 10px"><b>桌码尺寸</b>'
  +TQ_SIZES.map(function(s){return '<button class="tq-pick'+(cfg.size===s[0]?" on":"")
    +'" data-act="tq-size" data-id="'+s[0]+'" aria-pressed="'+(cfg.size===s[0])+'">'+s[1]+" · "+s[2]+"</button>"}).join("")+"</div>";
 h+='<div class="row" style="margin:14px 0 10px"><b>选桌台</b>'
  +["全部"].concat(S.areas).map(function(a){return '<button class="tq-pick'+(tqArea===a?" on":"")
    +'" data-act="tq-area" data-a="'+esc(a)+'" aria-pressed="'+(tqArea===a)+'">'+esc(a)+"</button>"}).join("")
  +'<span class="grow"></span><button class="btn" data-act="tq-pick-all">全选</button>'
  +'<button class="btn" data-act="tq-pick-none">清空</button></div>'
  +'<div class="row">'+visible.map(function(t){
     var on=tqPicked===null||!!tqPicked[t.id];
     return '<button class="tq-pick'+(on?" on":"")+'" data-act="tq-pick" data-id="'+t.id
      +'" aria-pressed="'+on+'">'+(on?"✓ ":"")+esc(t.name)+" · "+esc(t.area)+"</button>"}).join("")+"</div>"
  +'<div class="row" style="margin-top:16px"><button class="btn pri big" data-act="tq-generate">批量生成桌码（已选 '
  +sel.length+" / "+S.tables.length+' 桌）</button>'
  +'</div>';
 if(tqGenerated&&sel.length){
  h+='<div id="tqSheet" style="margin-top:22px"><div class="row no-print" style="margin-bottom:14px">'
   +"<b>已生成 "+sel.length+" 张桌码</b><span class=\"muted\">"+tqTpl()[1]+" · "
   +(TQ_SIZES.filter(function(s){return s[0]===cfg.size})[0]||TQ_SIZES[1])[1]+"</span>"
   +'<span class="grow"></span><button class="btn teal" data-act="tq-print">打印版预览</button>'
   +'<button class="btn" data-act="tq-export">导出桌码清单</button></div>'
   +tqSheetHtml()+"</div>"}
 h+=tqMemberHtml();
 return h+"</div>"}
function tqPrintHtml(){
 var cfg=S.store.tableQr,sel=tqSelected();
 return '<div class="row no-print" style="margin-bottom:16px"><button class="btn" data-act="tq-print-back">← 返回小程序</button>'
  +"<b>桌码打印版 · "+sel.length+" 张 · "+tqTpl()[1]+"</b>"
  +'</div>'
  +tqSheetHtml()}
