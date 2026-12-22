/* split-deep2: modules/shared/19-actions-a.js 第2631-3103行 (part 5/5), 须按 loader 顺序加载, 函数体逐字未改 */
function __fsc728(L){
L.au2=(document.querySelector("#autostart-on"));
if(!L.au2)return {__r:1,v:undefined}
}
function __fsc729(L){
if(window.dscjAutostart&&window.dscjAutostart.get){
   window.dscjAutostart.get().then(function(r){
    L.au2.checked=!!(r&&r.enabled);
    if(r&&r.lastExitAbnormal){var an2=document.querySelector("#autostart-note");
     if(an2)an2.textContent="上次异常关闭（崩溃或断电），本次已自动恢复数据库，没有自动重复结账或支付。"+an2.textContent}
   }).catch(function(){});
   L.au2.onchange=function(){window.dscjAutostart.set(L.au2.checked).then(function(r){
     if(r&&r.ok){L.au2.checked=!!r.enabled;
      toast(r.enabled?"开机自启动已开":"开机自启动已关")}
     else{L.au2.checked=!L.au2.checked;
      toast(r&&r.error==="ipc_not_allowed"?"只有老板/店长能改开机自启动":"开机自启动设置失败")}
    }).catch(function(){L.au2.checked=!L.au2.checked;toast("开机自启动设置失败")})};
  }else{L.au2.disabled=true;L.an3=(document.querySelector("#autostart-note"));
   if(L.an3)L.an3.textContent="开机自启动只在电脑版程序可用，当前版本没有这个开关。"}
}
function __fsd727(Lup,__this,__args){var L={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc728,__fsc729];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp726(L){return (function (){return __fsd727(L,this,arguments)})}
function __fsp733(L){return ('<div class="card" id="expiryCard" style="border:1px solid var(--primary)">'
   +'<h3>到期提醒与自动停用</h3>'
   +'<p class="muted">本店 '+(L.ecs?esc(L.ecs.storeName):"")+' · 到期日 '
   +(L.ecs&&L.ecs.expire?esc(L.ecs.expire):"未设置")
   +(L.ecdl===null?"":L.ecdl>=0?" · 还剩 "+L.ecdl+" 天":" · 已到期 "+(-L.ecdl)+" 天")
   +' · 当前状态 '+(L.ecs?(storeState(L.ecs)==="expired"?"已到期自动停用"
      :storeState(L.ecs)==="disabled"?"已停用"
      :L.ecdl!==null&&L.ecdl<0?((L.ec.autoDisable||(L.ecs&&(L.ecs.license||L.ecs.licRequired)))?"宽限期中":"已到期未停用"):"正常"):"—")
   +'</p>'
   +'<p class="muted">授权：'+(L.ecs?esc(licStatusText(L.ecs)):"—")
   +' · 商户号 '+(L.ecs?esc(L.ecs.merchantId||""):"")+'</p>'
   +licActivateRow("lic-sys")
   +'<div class="row" style="flex-wrap:wrap;gap:14px;margin-top:12px">'
   +'<label class="switch"><input type="checkbox" id="ec-remind30"'+(L.ec.remind30?" checked":"")+'> 提前30天提醒</label>'
   +'<label class="switch"><input type="checkbox" id="ec-remind7"'+(L.ec.remind7?" checked":"")+'> 提前7天提醒</label>'
   +'<label class="switch"><input type="checkbox" id="ec-remind1"'+(L.ec.remind1?" checked":"")+'> 提前1天提醒</label>'
   +'<label class="switch"><input type="checkbox" id="ec-auto"'+((L.ec.autoDisable||L.ecLicOn)?" checked":"")+(L.ecLicOn?" disabled":"")+'> 到期自动停用'+(L.ecLicOn?"（授权决定，不能关）":"")+'</label>'
   +'</div>'
   +'<div class="cols" style="margin-top:10px"><label class="f"><span>宽限天数（到期后多用几天再停用）</span>'
   +'<select id="ec-grace" aria-label="宽限天数"'+(L.ecLicOn?" disabled":"")+'>'
   +[0,3,7,15,30].map(function(d){return '<option value="'+d+'"'
      +(parseInt(L.ec.graceDays,10)===d?" selected":"")+">"
      +(d===0?"0 天（到期次日停用）":"宽限 "+d+" 天")+"</option>"}).join("")
   +'</select></label></div>'
   +'<p class="muted">自动停用开着：到停用日账号自动关闭，登录和营业都进不去，续费顺延到期日后立即恢复；'
   +'关掉后到期只在首页和顶栏提醒，不停用。手动停用的账号不受这里影响。</p>')}
function __fsp734(L){return (S.storeAccounts.map(function(x){var d=expiryDaysLeft(x),st=storeState(x);
     return '<div class="row" style="padding:6px 0;border-top:1px solid var(--line)">'
      +'<b class="grow">'+esc(x.storeName)+'</b>'
      +'<span class="muted">到期 '+esc(x.expire||"—")
      +(d===null?"":d>=0?" · 还剩 "+d+" 天":" · 已到期 "+(-d)+" 天")+'</span>'
      +'<span class="badge '+(st==="active"?(d!==null&&d<0?"b-busy":"b-free"):"b-res")+'">'
      +(st==="expired"?"已自动停用":st==="disabled"?"已停用"
        :d!==null&&d<0?((L.ec.autoDisable||(L.ecs&&(L.ecs.license||L.ecs.licRequired)))?"宽限期中":"到期未停用"):"正常")
      +'</span></div>'}).join(""))}
function __fsp732(L){return ((__fsp733(L) + __fsp734(L)))}
function __fsp731(L){return ((__fsp732(L) + ('<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="expiry-cfg-save">保存到期设置</button></div>')))}
function __fsp730(L){return ((__fsp731(L) + ('</div>')))}
function __fsc735(L){
L.st=(S.settings);
L.sb2=(S.sysBrand||{name:"点食成金",sub:"收银点餐系统"});
L.h=('<div class="card" style="border:1px solid var(--primary)"><h3>开始营业</h3>'
  +'<p class="muted">进入营业界面，店面和会员数据不会被清除。</p>'
  +'<button class="btn pri big" data-act="start-biz">开始营业</button></div>');
L._ufs=((S.theme&&S.theme.fontsize)||16.5);
L.h+='<div class="card" id="uiFontCard"><h3>界面字号</h3>'
  +'<div style="display:flex;gap:20px;align-items:flex-start;flex-wrap:wrap">'
  +'<div style="flex:1;min-width:260px"><div class="row" style="align-items:center">'
  +'<input type="range" id="ui-font-range" min="13" max="20" step="0.5" value="'+L._ufs+'" aria-label="界面字号" style="flex:1;min-width:160px">'
  +'<input type="number" id="ui-font-num" min="13" max="20" step="0.5" value="'+L._ufs+'" aria-label="界面字号数字" style="width:80px"><span>px</span>'
  +'<button class="btn" data-act="ui-font-reset">恢复默认</button></div>'
  +'<p class="muted">左右拉调全系统界面文字（模块、按钮、左栏、正文），自动保存。桌台卡、菜单卡字号各自单独调。</p></div>'
  +'<div id="uiFontPreview" style="min-width:230px;border:1.5px solid #c9a86a;border-radius:16px;padding:16px 18px;background:var(--surface);box-shadow:0 0 0 2px #fff">'
  +'<b style="font-size:1.15em">营业</b><div style="margin-top:8px">A1桌 · 6人桌 · 128.00</div>'
  +'<div class="row" style="margin-top:12px"><button class="btn pri">送单</button><button class="btn">结账</button></div>'
  +'<div class="muted" style="margin-top:8px">会员查询 · 储值套餐</div></div>'
  +'</div></div>'
L.h+=smsCardHtml();
L.mq=(S.mobileQuota||{limit:0,used:0});
L.h+='<div class="card" id="mobileQuotaCard"><h3>移动端（手机/平板点餐端）</h3>'
   +'<div class="info-grid"><div><div class="l">已开通</div><div class="v">'+(L.mq.used||0)+' 台</div></div>'
   +'<div><div class="l">可开通上限</div><div class="v">'+(L.mq.limit||0)+' 台</div></div></div>'
   +'<p class="muted">移动端台数由总部后台按商家开通，商家端不能自己改数量；要加台数联系总部。真云端校验未接通，当前为本机显示。</p></div>'
L.h+=terminalHtml();
L.h+=(window.mmCardHtml?window.mmCardHtml():"");
L.h+='<div class="card"><h3>系统品牌 '+(brandLocked()?'🔒 已锁定':'🔓 管理员已解锁')+'</h3>'
   +'<p class="muted">'+(brandLocked()?'商家账号只能看不能改，管理员登录后才能修改。':'管理员已登录，可以修改。')+'</p>'
  +''
  +'<div class="cols"><label class="f"><span>品牌名</span><input id="sys-brand-name"'+brandLockAttr()+' value="'+esc(L.sb2.name)+'"></label>'
  +'<label class="f"><span>系统名</span><input id="sys-brand-sub"'+brandLockAttr()+' value="'+esc(L.sb2.sub)+'"></label>'
  +'<label class="f"><span>系统维护联系方式（印在结账单尾部）</span><input id="sys-brand-maint"'+brandLockAttr()+' value="'+esc(L.sb2.maint||"")+'" placeholder="如 维护电话 186xxxxxxxx / 微信 xxxx"></label>'
   +'<label class="f"><span>总部电话（登录页「联系总部」）</span><input id="sys-brand-hq-phone"'+brandLockAttr()+' value="'+esc(L.sb2.hqPhone===undefined?"18641257928":L.sb2.hqPhone)+'" placeholder="总部电话"></label>'
   +'<label class="f"><span>总部微信号</span><input id="sys-brand-hq-wechat"'+brandLockAttr()+' value="'+esc(L.sb2.hqWechat===undefined?"18641257928":L.sb2.hqWechat)+'" placeholder="总部微信号"></label>'
   +'<div><span class="muted">总部微信二维码</span><div class="row" style="align-items:center;gap:12px;margin-top:6px">'
   +(safeQr(L.sb2.hqQr===undefined?HQ_QR_DEFAULT:L.sb2.hqQr)
     ?'<img src="'+esc(safeQr(L.sb2.hqQr===undefined?HQ_QR_DEFAULT:L.sb2.hqQr))+'" alt="总部微信二维码" style="width:96px;height:96px;background:#fff;padding:6px;border-radius:10px">'
     :'<span class="muted">未配置</span>')
   +(brandLocked()?""
     :'<label class="btn">上传二维码<input type="file" id="sys-brand-hq-qr" accept="image/*" style="display:none"></label>'
      +(safeQr(L.sb2.hqQr)?'<button class="btn" data-act="hq-qr-clear">去掉二维码</button>':""))
      +'</div></div></div>'
  +(brandLocked()
     ?'<button class="btn pri big" data-act="brand-admin-login">管理员登录解锁</button></div>'
     :'<button class="btn pri" data-act="sys-brand-save">保存品牌名</button>'
      +'<button class="btn" data-act="brand-admin-lock">锁定</button></div>');
L.h+='<div class="card"><h3>下载中心</h3>'
  +'<label class="switch"><input type="checkbox" id="auto-update-on" checked> 打开软件检查新版（只提示）</label>'
  +'<p class="muted" id="auto-update-note">打开软件只检查并提示新版，不自动下载、不自动升级；点「升级」手动下载安装。</p>'
  +'<p class="muted" id="dl-ver">正在读取最新版本…</p>'
  +'<div class="row" style="flex-wrap:wrap;gap:12px">'
  +'<button class="btn pri big" data-act="dl-open" data-v="pc">PC完整安装包</button>'
  +'<button class="btn pri big" data-act="dl-open" data-v="android">安卓版APK</button>'
  +'<button class="btn pri big" data-act="dl-open" data-v="mobile">手机APP版</button></div></div>';
}
function __fsc736(L){
setTimeout(function(){var au=document.querySelector("#auto-update-on");
   if(au){if(window.dscjUpdate&&window.dscjUpdate.getAuto){
     window.dscjUpdate.getAuto().then(function(on){au.checked=!!on}).catch(function(){});
     au.onchange=function(){window.dscjUpdate.setAuto(au.checked).then(function(on){
       au.checked=!!on;toast(on?"打开软件检查新版已开":"打开软件检查新版已关")}).catch(function(){})};
    }else{au.disabled=true;var an=document.querySelector("#auto-update-note");
     if(an)an.textContent="检查新版只在电脑版程序可用；当前版本请点下载按钮手动更新。";}}
   var el=document.querySelector("#dl-ver");if(!el)return;
   (function(){var urls=["https://dianshichengjin-downloads.pages.dev/updates/android/version.json",
     "https://gitee.com/wang-jianming981/diancan-updates/raw/master/updates/android/version.json"];
    var tryNext=function(i){if(i>=urls.length){el.textContent="最新版本读取失败，点按钮直达下载目录";return}
     fetch(urls[i]).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){
      window._dlAndroid=j.apkUrl;el.textContent="最新版本 "+j.versionName+"（点下面按钮下载）"})
     .catch(function(){tryNext(i+1)})};tryNext(0)})()},50);
L.h+='<div class="card" id="autostartCard"><h3>开机自启动</h3>'
  +'<label class="switch"><input type="checkbox" id="autostart-on"> 开机自动打开本软件</label>'
  +'<p class="muted" id="autostart-note">默认关。打开后电脑开机自动进软件；异常关闭或断电后重启会自动恢复数据库，不会自动重复结账或支付。只有老板/店长能改。</p></div>';
void((setTimeout)(__fsp726(L),(50)));
L.h+='<div class="card"><h3>超轻版 / 标准版</h3>'
  +'<p class="muted">超轻版只有桌台、点菜、结账、账单、菜品、会员、扫码点餐、打印设置、基本设置，其它模块全部隐藏；切回标准版数据不丢。</p>'
  +'<div class="row"><button class="btn big'+(liteMode()?" pri":"")+'" data-act="lite-mode" data-v="1">超轻版'+(liteMode()?" ✓":"")+'</button>'
  +'<button class="btn big'+(!liteMode()?" pri":"")+'" data-act="lite-mode" data-v="0">标准版'+(!liteMode()?" ✓":"")+'</button></div>'
  +(liteMode()?'<h3 style="margin-top:14px">超轻版业态</h3><div class="row">'
    +["中餐","奶茶","咖啡","自助餐"].map(function(f){
      var on=(S.settings.liteFormat||"中餐")===f;
      return '<button class="btn big'+(on?" pri":"")+'" data-act="lite-format" data-v="'+f+'">'+f+(on?" ✓":"")+'</button>'}).join("")
    +'</div><p class="muted">奶茶：杯型/甜度/冰量/加料；自助餐：按人收费、计时。</p>':"")
  +'</div>';
L.cgS=(currentGroup());
L._mx2=((typeof merchantLoggedStore==="function")?merchantLoggedStore():null);
}
function __fsc737(L){
L.h+='<div class="card"><h3>客户集团管理账号</h3>'
  +'<div class="info-grid">'
  +'<div><div class="l">本店</div><div class="v">'+esc(L._mx2?L._mx2.storeName:(S.store.name||"—"))+'</div></div>'
  +'<div><div class="l">商户ID</div><div class="v">'+esc(L._mx2?L._mx2.merchantId:"—")+'</div></div>'
  +'<div><div class="l">账号</div><div class="v">'+esc(L._mx2?L._mx2.account:"—")+'</div></div>'
  +'<div><div class="l">到期</div><div class="v">'+esc(L._mx2?(L._mx2.expire||"—"):"—")+'</div></div>'
  +'<div><div class="l">集团状态</div><div class="v">'+(L.cgS?esc(L.cgS.name)+" · "+groupStores(L.cgS).length+" 家门店":"未登录集团")+'</div></div>'
  +'</div><div class="row" style="margin-top:14px"><button class="btn" data-act="go" data-v="group">'
  +(L.cgS?"进入集团管理":"集团账号登录")+'</button>'
  +'<button class="btn pri" data-act="apply-open">申请开通</button></div></div>'
L.ec=(ensureExpiryCfg());L.ecs=(currentStore());L.ecdl=(expiryDaysLeft(L.ecs));L.ecLicOn=(!!(L.ecs&&(L.ecs.license||L.ecs.licRequired||L.ecs.cloudLicRequired||L.ecs.cloudLicense)));
void((L.h += __fsp730(L)));
L.h+='<div class="card" style="border:1px solid var(--primary)"><h3>触摸屏</h3>'
  +'<p class="muted" style="font-size:14px"></p>'
  +'<p>当前识别：<b>'+(isTouchDevice()?"触摸屏（大按钮 + 触摸键盘）":"普通电脑（鼠标键盘）")+'</b></p></div>';
L.h+='<div class="card" id="payMethodCard"><h3>支付方式</h3>'
  +payListEnsure().map(function(x,i){
     return '<div class="row" style="padding:7px 0;border-top:1px solid var(--line)">'
      +'<b class="grow" style="font-size:16px">'+esc(x.name)+'</b>'
      +'<button class="mini" data-act="pay-up" data-i="'+i+'">↑</button>'
      +'<button class="mini" data-act="pay-down" data-i="'+i+'">↓</button>'
      +'<button class="mini" data-act="pay-edit" data-i="'+i+'">编辑</button>'
      +'<label class="switch"><input type="checkbox" data-pay-toggle="'+i+'" '+(x.on?"checked":"")+'> '+(x.on?"启用":"停用")+'</label></div>'}).join("")
  +'<div class="row" style="flex-wrap:wrap;gap:8px;margin-top:12px">'
  +["现金","微信","支付宝","刷卡","会员余额","挂账","团购核销","抖音团购","美团团购","储值卡","签单","代金券"].map(function(n){
     return '<button class="btn" data-act="pay-add" data-name="'+n+'">＋'+n+'</button>'}).join("")+'</div>'
  +'<div class="row" style="gap:8px;margin-top:10px"><input id="pay-custom-name" class="grow" placeholder="自定义支付方式名称">'
  +'<button class="btn pri" data-act="pay-add-custom">＋新增支付方式</button></div>' 
  +'<label class="switch"><input type="checkbox" id="sys-tableware" '+(L.st.tableware?"checked":"")+'> 开台添加餐具（</label>'
  +'<label class="f"><span>餐具费（元/人）</span><input id="sys-tableware-price" type="number" min="0" step="0.5" value="'+(L.st.tablewarePrice||0)+'"></label>'
  +'<button class="btn pri" data-act="pay-save">保存支付设置</button></div>';
L.h+='<div class="card"><h3>已开通支付方式</h3><p class="muted">'
  +payNamesOn().join("、")+'</p><p class="muted">支付通道由总部后台统一配置开通，商家端不填通道商户号和密钥。</p></div>';
L.h+=payGatewayCardHtml();
L.bz=(bizSettings());
L.h+='<div class="card"><h3>营业设置</h3>'
  +'<div class="cols">'
  +'<label class="f"><span>开店时间</span><input id="bz-open" type="time" value="'+esc(L.bz.openTime)+'" aria-label="开店时间"></label>'
  +'<label class="f"><span>打烊时间</span><input id="bz-close" type="time" value="'+esc(L.bz.closeTime)+'" aria-label="打烊时间"></label>'
  +'<label class="f"><span>服务费（%）</span><input id="bz-fee" type="number" min="0" step="0.5" value="'+L.bz.serviceFeePct+'" aria-label="服务费百分比"></label>'
  +'<label class="f"><span>抹零方式</span><select id="bz-round" aria-label="抹零方式">'
  +[["none","不自动抹零"],["floorYuan","抹到元"],["floorJiao","抹到角"],["roundJiao","四舍五入到角"]]
   .map(function(o){return '<option value="'+o[0]+'"'+(L.bz.roundMode===o[0]?" selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>开台默认人数</span><input id="bz-people" type="number" min="1" value="'+L.bz.defaultPeople+'" aria-label="开台默认人数"></label>'
  +'<label class="f"><span>开台默认押金（元）</span><input id="bz-deposit" type="number" min="0" value="'+L.bz.defaultDeposit+'" aria-label="开台默认押金"></label>'
  +'<label class="f"><span>预订提前提醒（分钟）</span><input id="bz-reserve" type="number" min="0" step="10" value="'+L.bz.reserveRemindMin+'" aria-label="预订提前提醒分钟"></label>'
  +'</div><div class="row" style="flex-wrap:wrap;gap:14px;margin:8px 0">'
  +'<label class="switch"><input type="checkbox" id="bz-clear"'+(L.bz.autoClearTable?" checked":"")+'> 结账后自动清台</label>'
  +'<label class="switch"><input type="checkbox" id="bz-print"'+(L.bz.autoPrintBill?" checked":"")+'> 结账自动打印结账单</label>'
  +'<label class="switch"><input type="checkbox" id="bz-stock"'+(L.bz.stockWarn?" checked":"")+'> 库存不足语音预警</label>'
  +'<label class="switch"><input type="checkbox" id="bz-waittop"'+(L.bz.showWaitTopBtn?" checked":"")+'> 主界面显示等位取号按钮</label>'
  +'</div><button class="btn pri big" data-act="biz-set-save">保存营业设置</button>'
  +'<h3 style="margin-top:22px">修改登录密码</h3>'
  +'<div class="cols">'
  +'<label class="f"><span>原密码</span><input id="pw-old" type="password" aria-label="原密码"></label>'
  +'<label class="f"><span>新密码（至少6位）</span><input id="pw-new" type="password" aria-label="新密码"></label>'
  +'<label class="f"><span>再输一次新密码</span><input id="pw-new2" type="password" aria-label="确认新密码"></label></div>'
  +'<button class="btn pri" data-act="pw-change">修改登录密码</button></div>'
L.pc9=(ensurePriceCfg());L.cc9=(ensureCheckoutCfg());
L.h+='<div class="card" id="priceParamsCard"><h3>价格参数</h3>'
  +'<div class="param-grid">'
  +tf("pp-decimals","金额小数位",L.pc9.decimals,"sel",[[2,"2位（分）"],[1,"1位（角）"],[0,"0位（元）"]])
  +tf("pp-tax-rate","全局税率（%）",L.pc9.taxRate,"number")
  +"</div>"
  +"<div class=\"param-switches\">"
  +tsw("pp-activity","启用活动价",L.pc9.activityOn)
  +tsw("pp-group","启用团购价",L.pc9.groupOn)
  +tsw("pp-spec","启用规格价（小/中/大）",L.pc9.specOn)
  +tsw("pp-pack","结账自动带打包费",L.pc9.packOn)
  +tsw("pp-tax-included","价格含税（结账不再另加税费）",L.pc9.taxIncluded)
  +tsw("pp-min-qty","启用起售数量",L.pc9.minQtyOn)
  +tsw("pp-max-qty","启用限购数量",L.pc9.maxQtyOn)
  +tsw("pp-show-member","点菜显示会员价",L.pc9.showMemberPrice)
  +"</div>"
  +'<div class="row"><button class="btn pri big" data-act="price-params-save">保存价格参数</button>'
  +'<button class="btn" data-act="go" data-v="store">去菜品编辑逐道设价</button></div></div>';
}
function __fsc738(L){
L.h+='<div class="card" id="checkoutParamsCard"><h3>结账参数</h3>'
  +'<p class="muted">结账窗口的折扣、券、活动、积分、预付、押金、余额、服务费、税费、餐具费、打包费、配送费、小费、抹零、组合支付、分单、AA、免单、挂账、发票、打印份数都在这里管开关和上限。</p>'
  +'<div class="param-grid">'
  +tf("cp-points-rate","积分抵扣（多少分=1元）",L.cc9.pointsPerYuan,"number")
  +tf("cp-points-max","积分最多抵应收（%）",L.cc9.pointsMaxPct,"number")
  +tf("cp-min-discount","最低折扣（%，0=不限，如70=最低7折）",L.cc9.minDiscount,"number")
  +'<label class="f"><span>店长授权码（超折扣时输）</span><input id="cp-manager" type="password" value="'+esc(L.cc9.managerCode||"")+'" aria-label="店长授权码"></label>'
  +tf("cp-credit-limit","单人挂账信用额度（元，0=不限）",L.cc9.creditLimit||0,"number")
  +tf("cp-copies","结账单默认打印份数",L.cc9.defaultCopies,"number")
  +tf("cp-round","默认抹零",L.cc9.roundDefault,"sel",
    [["biz","按营业设置"],["none","不抹零"],["floorYuan","抹到元"],["floorJiao","抹到角"],["roundJiao","四舍五入到角"]])
  +"</div><div class=\"param-switches\">"
  +tsw("cp-combo","允许组合支付",L.cc9.allowCombo)
  +tsw("cp-split","允许分单结账",L.cc9.allowSplit)
  +tsw("cp-aa","允许AA分摊",L.cc9.allowAA)
  +tsw("cp-free","允许免单",L.cc9.allowFree)
  +tsw("cp-credit","允许挂账",L.cc9.allowCredit)
  +tsw("cp-points","允许积分抵扣",L.cc9.allowPoints)
  +tsw("cp-prepaid","允许预付抵扣",L.cc9.allowPrepaid)
  +tsw("cp-invoice","允许开具发票",L.cc9.allowInvoice)
  +tsw("cp-free-reason","免单必填原因",L.cc9.freeNeedReason)
  +tsw("cp-credit-name","签单/挂账必填人/单位",L.cc9.creditNeedName)
  +tsw("cp-cash-received","现金实收没填不让结账",L.cc9.cashRequireReceived)
  +tsw("cp-print","结账默认打印",L.cc9.defaultPrint)
  +tsw("cp-drawer","结账默认弹钱箱",L.cc9.defaultDrawer)
  +"</div>"
  +'<div class="row"><button class="btn pri big" data-act="checkout-params-save">保存结账参数</button></div>'
  +'<h3 style="margin:16px 0 8px">预付款账户</h3>'
  +'<div class="param-grid">'
  +'<label class="f"><span>客户姓名</span><input id="pp-name" placeholder="姓名"></label>'
  +'<label class="f"><span>手机号</span><input id="pp-phone" placeholder="手机号"></label>'
  +'<label class="f"><span>预付金额（元）</span><input id="pp-amount" type="number" min="0" step="0.01" value="0"></label>'
  +'<label class="f"><span>收款方式</span><select id="pp-method"><option>现金</option><option>微信</option><option>支付宝</option><option>刷卡</option></select></label>'
  +'<label class="f"><span>交易号</span><input id="pp-trade" placeholder="交易号"></label>'
  +"</div>"
  +'<div class="row"><button class="btn pri" data-act="prepaid-acct-add">收预付款</button></div>'
  +(prepaidAccounts().length?prepaidAccounts().map(function(a){
     return '<div class="row" style="padding:6px 0"><span class="grow"><b>'
      +esc(a.name)+"</b>"+(a.phone?" "+esc(a.phone):"")
      +" · 余额 "+money(a.balance||0)
      +(a.method?" · "+esc(a.method):"")
      +(a.tradeNo?" · 交易号 "+esc(a.tradeNo):"")
      +(a.status&&a.status!=="正常"?" · "+esc(a.status):"")
      +'</span>'+((+a.balance||0)>0
       ?'<button class="mini" data-act="prepaid-acct-refund" data-id="'
        +esc(a.id)+'">退预付</button>':"")+"</div>"}).join("")
    :'<p class="muted">暂无预付款账户</p>')
  +"</div>"
}
function __fsc739(L){
L.h+='<div class="card" id="voiceCard"><h3>语音播报 · 小助手</h3>'
  +'<label class="switch"><input type="checkbox" id="vc-on" '+(L.st.voice.on?"checked":"")+'> 语音播报</label>'
  +'<p class="muted" id="voiceNow">'+esc(voiceNowText())+'</p>'
  +'<div class="row" style="gap:8px;margin:10px 0"><label class="f" style="margin:0"><span>小助手名字</span>'
  +'<input id="assist-name-input" value="'+esc(assistantName())+'" maxlength="12" aria-label="小助手名字"></label>'
  +'<button class="btn pri" data-act="assist-rename-save">保存名字</button></div>'
  +assistantNameStyleHtml()
  +'<h3 style="margin:14px 0 8px">选择语音包（22个音色角色，点选试听）</h3>'
  +voiceChipsHtml("assist-voice-type",ensureVoiceCfg().type)
  +systemVoicePickerHtml("vc")
  +'<div class="cols"><label class="f"><span>音量</span><input type="range" id="vc-vol" min="0" max="1" step="0.05" value="'+L.st.voice.volume+'" aria-label="音量"></label>'
  +'<label class="f"><span>语速 <b id="vc-rate-val">'+Number(L.st.voice.rate).toFixed(2)+'</b></span><input type="range" id="vc-rate" min="0.6" max="1.4" step="0.02" value="'+L.st.voice.rate+'" aria-label="语速" oninput="document.getElementById(\'vc-rate-val\').textContent=Number(this.value).toFixed(2)" onchange="voiceSliderPreview()"></label>'
  +'<label class="f"><span>音调 <b id="vc-pitch-val">'+Number(L.st.voice.pitch||1).toFixed(2)+'</b></span><input type="range" id="vc-pitch" min="0.7" max="1.4" step="0.02" value="'+(L.st.voice.pitch||1)+'" aria-label="音调" oninput="document.getElementById(\'vc-pitch-val\').textContent=Number(this.value).toFixed(2)" onchange="voiceSliderPreview()"></label></div>'
  +'<div class="row"><button class="btn teal big" data-act="voice-preview">▶ 试听小助手</button>'
  +'<button class="btn pri big" data-act="voice-save">保存播报设置</button></div>'
  +'<div class="row" style="margin-top:8px">'
  +[["pay","收款到账"],["scan","客人扫码下单"],["waiter","呼叫服务员"],["call","等位到时"],["reserve","预订到店"],["stock","沽清/库存预警"],["print","打印故障"]].map(function(ev){
     return '<label class="switch"><input type="checkbox" id="vc-ev-'+ev[0]+'" '+(L.st.voice.events[ev[0]]?"checked":"")+"> "+ev[1]+"</label>"}).join("")
  +'</div>'
  +(function(){var cc=voiceCallCfg();return ''
   +'<h3 style="margin:18px 0 8px">扫码叫号 · 读客户信息</h3>'
   +'<div class="row">'
   +'<label class="switch"><input type="checkbox" id="vc-callbtn-on" '+(fastCallBtnOn()?"checked":"")+' onchange="setFastCallBtn(this.checked)"> 显示叫号按钮（当前业态：'+esc(S.store.mode)+'）</label>'
   +'<label class="switch"><input type="checkbox" id="vc-callqr-on" '+(cc.on?"checked":"")+'> 扫制作单二维码自动叫号</label>'
   +'<label class="switch"><input type="checkbox" id="vc-print-qr" '+(cc.printQr?"checked":"")+'> 制作单/后厨单带二维码</label>'
   +'<label class="switch"><input type="checkbox" id="vc-read-customer" '+(cc.readCustomer?"checked":"")+'> 叫号时读客户信息</label>'
   +'</div><div class="cols">'
   +'<label class="f"><span>手机号怎么读</span><select id="vc-call-phone" aria-label="手机号怎么读">'
   +[["tail","只读尾号"],["full","读完整手机号"],["none","不读手机号"]]
     .map(function(o){return '<option value="'+o[0]+'" '+(cc.phone===o[0]?"selected":"")+">"+o[1]+"</option>"}).join("")
   +'</select></label>'
   +'<label class="f"><span>快餐叫号读法（{号码}{姓名}{手机}{菜品}{店名}）</span>'
   +'<input id="vc-call-template" value="'+esc(cc.template)+'" aria-label="快餐叫号读法"></label>'
   +'<label class="f"><span>桌台叫号读法（{桌台}{姓名}{人数}{菜品}）</span>'
   +'<input id="vc-table-template" value="'+esc(cc.templateTable)+'" aria-label="桌台叫号读法"></label>'
   +'</div><div class="row">'
   +'<button class="btn teal" data-act="voice-call-preview">▶ 试听叫号读法</button>'
   +'<button class="btn" data-act="call-scan-open">📷 扫制作单叫号</button>'
   +'<span class="muted">扫制作单二维码自动叫号</span>'
   +'</div>'})()
  +'<div class="row" style="margin-top:8px">'
  +'<button class="btn" data-act="sim-scan">客人扫码下单</button>'
  +'<button class="btn" data-act="sim-waiter">呼叫服务员</button>'
  +'<button class="btn" data-act="sim-reserve">预订到店</button></div></div>';
L.h+='<div class="card"><h3>自带输入法</h3>'
  +'<div class="row"><select id="ime-default" aria-label="默认输入法">'
  +[["pinyin","中文 · 全拼"],["shuangpin","中文 · 双拼"],["wubi","中文 · 五笔"],["hand","中文 · 手写"],
    ["en","英文"],["ja","日文"],["ko","韩文"]].map(function(l){
     return '<option value="'+l[0]+'" '+(S.settings.ime===l[0]?"selected":"")+">"+l[1]+"</option>"}).join("")
  +'</select><button class="btn pri" data-act="ime-save">保存默认输入法</button></div>'
  +'<div class="row" style="margin-top:14px"><label class="f" style="margin:0"><span>屏幕键盘</span>'
  +'<select id="screen-kb-mode" aria-label="屏幕键盘">'
  +[["auto","自动（触摸屏弹出）"],["on","总是弹出"],["off","关闭（用系统键盘）"]].map(function(o){
     return '<option value="'+o[0]+'" '+(kbScreenMode()===o[0]?"selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<input id="ime-test-num" type="number" min="0" step="0.01" placeholder="金额" aria-label="金额小键盘测试" style="width:150px"></div>'
  +'<div class="row" style="margin-top:14px"><input id="ime-test" class="grow" placeholder="输入" aria-label="输入法测试">'
  +'<button class="btn teal" data-act="ime-open">打开输入法</button></div></div>';
L.h+='<div class="card"><h3>微信对接 <span class="badge b-busy">未接通</span></h3>'
  +''
  +'<div class="cols"><div><h3 style="font-size:15px">小程序</h3>'
  +'<label class="f"><span>小程序 AppID</span><input id="wx-mini-id" value="'+esc(S.wechat.miniAppId)+'" placeholder="wx 开头 18 位" aria-label="小程序 AppID"></label>'
  +'<label class="f"><span>小程序 AppSecret</span><input id="wx-mini-secret" type="password" value="" placeholder="'+(S.wechat.miniSecret?"已保存，不回显；要改才填新的":"32 位密钥")+'" aria-label="小程序密钥"></label>'
  +'<p class="muted">扫码点餐入口：<b>pages/order/index?table=桌号</b> '
  +'<button class="mini" data-act="copy-text" data-text="pages/order/index?table=A1">复制示例路径</button><br>'
  +'会员入口：<b>pages/member/index</b> '
  +'<button class="mini" data-act="copy-text" data-text="pages/member/index">复制</button><br>'
  +'</p></div>'
  +'<div><h3 style="font-size:15px">公众号</h3>'
  +'<label class="f"><span>公众号 AppID</span><input id="wx-mp-id" value="'+esc(S.wechat.mpAppId)+'" placeholder="wx 开头 18 位" aria-label="公众号 AppID"></label>'
  +'<label class="f"><span>公众号 AppSecret</span><input id="wx-mp-secret" type="password" value="" placeholder="'+(S.wechat.mpSecret?"已保存，不回显；要改才填新的":"32 位密钥")+'" aria-label="公众号密钥"></label>'
  +'<label class="f"><span>服务器 Token</span><input id="wx-mp-token" type="password" value="" placeholder="'+(S.wechat.mpToken?"已保存，不回显；要改才填新的":"Token")+'" aria-label="公众号 Token"></label>'
  +"</div></div>"
  +'<h3 style="font-size:15px;margin-top:8px">消息模板推送</h3><div class="cols">'
  +'<label class="f"><span>下单成功模板 ID</span><input id="wx-tpl-order" value="'+esc(S.wechat.tplOrder)+'" aria-label="下单模板 ID"></label>'
  +'<label class="f"><span>支付成功模板 ID</span><input id="wx-tpl-pay" value="'+esc(S.wechat.tplPay)+'" aria-label="支付模板 ID"></label>'
  +'<label class="f"><span>会员办卡/积分模板 ID</span><input id="wx-tpl-member" value="'+esc(S.wechat.tplMember)+'" aria-label="会员模板 ID"></label>'
  +'<label class="f"><span>叫号提醒模板 ID</span><input id="wx-tpl-queue" value="'+esc(S.wechat.tplQueue)+'" aria-label="叫号模板 ID"></label></div>'
  +'<div class="row"><button class="btn pri" data-act="wechat-save">保存对接配置</button>'
  +'<button class="btn" data-act="wechat-test">检测配置</button>'
  +'<span class="muted">测试推送（未接通）：</span>'
  +'<button class="btn" data-act="wechat-push" data-kind="下单成功">下单通知</button>'
  +'<button class="btn" data-act="wechat-push" data-kind="支付成功">支付通知</button>'
  +'<button class="btn" data-act="wechat-push" data-kind="会员办卡">会员通知</button>'
  +'<button class="btn" data-act="wechat-push" data-kind="叫号提醒">叫号通知</button></div>'
  +(S.wechat.pushLog.length?'<p class="muted" style="margin-top:12px">推送队列记录：'
    +S.wechat.pushLog.slice(0,5).map(function(x){return esc(x.t)+" "+esc(x.kind)}).join(" · ")+"</p>":"")
  +"</div>";
}
function __fsc740(L){
L.dy=(S.douyin);
L.h+='<div class="card"><h3>抖音对接 <span class="badge b-busy">未接通</span></h3>'
   +''
   +'<div class="grid2"><label class="f"><span>抖音开放平台 AppID</span><input id="dy-appid" aria-label="抖音AppID" value="'+esc(L.dy.appId)+'"></label>'
   +'<label class="f"><span>AppSecret</span><input id="dy-secret" aria-label="抖音Secret" type="password" value="" placeholder="'+(L.dy.secret?"已保存，不回显；要改才填新的":"AppSecret")+'"></label>'
   +'<label class="f"><span>抖音号</span><input id="dy-account" aria-label="抖音号" value="'+esc(L.dy.account)+'" placeholder="门店抖音号"></label>'
   +'<label class="f"><span>自动发布时间</span><input id="dy-time" aria-label="自动发布时间" type="time" value="'+esc(L.dy.publishTime)+'"></label>'
   +'<label class="f"><span>视频文案模板</span><input id="dy-template" aria-label="视频文案模板" value="'+esc(L.dy.template)+'"></label>'
   +'<label class="f"><span>自动活动新客券（元）</span><input id="dy-coupon" aria-label="新客券金额" type="number" value="'+L.dy.coupon+'"></label></div>'
   +'<div class="row" style="margin-top:10px">'
   +'<label class="switch"><input type="checkbox" id="dy-auto" '+(L.dy.autoPublish?"checked":"")+'> 自动发布宣传视频</label>'
   +'<label class="switch"><input type="checkbox" id="dy-act" '+(L.dy.autoActivity?"checked":"")+'> 自动活动</label>'
   +'<label class="switch"><input type="checkbox" id="dy-leads" '+(L.dy.leads?"checked":"")+'> 获客线索同步到会员</label></div>'
   +'<div class="row" style="margin-top:12px"><button class="btn pri" data-act="douyin-save">保存抖音配置</button>'
   +'<button class="btn" data-act="douyin-publish">立即发布宣传视频</button>'
   +'<button class="btn" data-act="douyin-activity">创建自动活动</button></div>'
   +'<p class="muted">发布队列：'+(S.douyinQueue.length
     ?S.douyinQueue.slice(0,5).map(function(q){return esc(q.time)+" "+esc(q.title)+"（"+esc(q.status)+"）"}).join("；")
     :"暂无")+"</p></div>"
L.bm=(ensureBackupMail());
L.h+=dbCardHtml();
L.h+='<div class="card" id="dataBackupCard"><h3>数据与备份</h3>'
  +'<div class="row"><button class="btn" data-act="backup-export">导出备份（不含会员）</button>'
  +'<label class="btn">导入备份<input type="file" id="backup-file" accept=".json" style="display:none"></label>'
   +'</div>'
   +dangerCardHtml()
   +'<p class="muted" style="margin-top:10px">删除店面/会员数据联系服务商</p>'
   +'<h3 style="margin-top:22px">换电脑重新安装</h3>'
   +'<div style="line-height:1.95;padding-left:4px">'
   +'1. 旧电脑：导出备份（不含会员），存 U 盘/微信/邮箱。<br>'
   +'2. 新电脑：登录页「换电脑导入备份」。<br>'
   +'3. 原商户ID、账号登录。<br>'
   +'4. 逐个测试打印机/电子秤/扫码枪/钱箱。<br>'
   +'5. 核对桌台/菜品/账单。会员需另行导入。</div>'
   +'<h3 style="margin-top:22px">数据保存在云端吗</h3>'
   +'<div style="line-height:1.95;padding-left:4px">'
   +'云端账号、申请开通记录、操作日志：<b>保存在云端</b>'
   +(cloudToken()?'（这台电脑已云端登录）':'（这台电脑还没云端登录）')+'。<br>'
   +'菜品、桌台、会员、账单、订单、预订、库存和全部设置：<b>保存在本机 · 未接云端自动保存</b>。会员不随备份迁移。</div>'
  +'<h3 style="margin-top:22px">备份定时发送客户邮箱 '
  +(L.bm.enabled?'<span class="badge b-ok">已开通</span>'
    :'<span class="badge b-pending">未开通 · 管理员开通</span>')+'</h3>'
  +'<p class="muted">定时发送备份到客户邮箱 · 不含会员</p>'
  +'<div class="cols">'
  +'<label class="f"><span>客户邮箱</span><input id="bm-email" type="email" aria-label="客户邮箱" value="'
  +esc(L.bm.email||"")+'" placeholder="客户邮箱，如 boss@example.com"></label>'
  +'<label class="f"><span>发送周期</span><select id="bm-freq" aria-label="发送周期">'
  +[["daily","每天"],["weekly","每周"],["monthly","每月1号"]].map(function(o){
     return '<option value="'+o[0]+'" '+(L.bm.freq===o[0]?"selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>每周几（每周发送时）</span><select id="bm-weekday" aria-label="每周几">'
  +[["1","周一"],["2","周二"],["3","周三"],["4","周四"],["5","周五"],["6","周六"],["0","周日"]].map(function(o){
     return '<option value="'+o[0]+'" '+(String(L.bm.weekday==null?1:L.bm.weekday)===o[0]?"selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>发送时间</span><input id="bm-time" type="time" aria-label="发送时间" value="'
  +esc(L.bm.time||"23:30")+'"></label>'
  +'<label class="f"><span>发送方式</span><select id="bm-method" aria-label="发送方式">'
  +[["draft","打开邮箱发送（备份文件作附件）"],["api","邮件接口自动发送"]].map(function(o){
     return '<option value="'+o[0]+'" '+(L.bm.method===o[0]?"selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>邮件接口地址（自动发送时填）</span><input id="bm-api" aria-label="邮件接口地址" value="'
  +esc(L.bm.apiUrl||"")+'" placeholder="https://…"></label></div>'
  +(L.bm.enabled&&L.bm.openedBy?'<p class="muted">管理员 '+esc(L.bm.openedBy)+' 开通'
    +(L.bm.openedAt?" · "+esc(L.bm.openedAt):"")+'</p>':"")
  +(L.bm.lastSent?'<p class="muted">上次发送：'+esc(L.bm.lastSent)
    +(L.bm.lastStatus?" · "+esc(L.bm.lastStatus):"")+'</p>':"")
  +'<div class="row">'
  +(L.bm.enabled
    ?'<button class="btn danger" data-act="backup-mail-close">管理员关闭</button>'
    :'<button class="btn pri" data-act="backup-mail-open">管理员开通</button>')
  +'<button class="btn" data-act="backup-mail-save">保存邮箱备份设置</button>'
  +'<button class="btn pri big" data-act="backup-mail-send">立即发送备份到邮箱</button>'
  +'</div></div>';
L.cu=(ensureCleanup());
L.h+='<div class="card"><h3>动态清理无用数据</h3>'
  +'<p class="muted">日志、缓存、过期临时数据自动清理；账单、会员、日结、库存流水不删。</p>'
  +'<label class="switch"><input type="checkbox" id="cl-enabled" '
  +(L.cu.enabled?"checked":"")+'> 自动清理</label>'
  +'<div class="cols"><label class="f"><span>保留天数</span>'
  +'<select id="cl-days" aria-label="保留天数">'
  +[7,15,30,60,90,180].map(function(d){
     return '<option value="'+d+'" '+(parseInt(L.cu.keepDays,10)===d?"selected":"")
      +">保留 "+d+" 天</option>"}).join("")
  +'</select></label></div>'
  +(L.cu.lastRun?'<p class="muted">上次清理：'+esc(L.cu.lastRun)
    +' · 清理 '+(L.cu.lastCount||0)+' 条</p>':"")
  +'<div class="row"><button class="btn" data-act="cleanup-save">保存清理设置</button>'
  +'<button class="btn pri big" data-act="cleanup-now">立即清理</button></div></div>';
}
function __fsc741(L){
L.h+='<div class="card"><h3>业态变更日志</h3>'
    +'<p class="muted">客户改业态都在这里记一条（时间、账号、原业态→新业态、入口）；'
    +'云端登录后提交云端审计，总账号后台可查，未同步的如实标待同步。</p>'
    +((S.modeAudit||[]).length?S.modeAudit.slice(0,20).map(function(r){
       return '<div class="row" style="padding:5px 0;border-bottom:1px solid var(--line)">'
        +'<span class="muted">'+esc(r.t)+'</span><b>'+esc(r.from)+" → "+esc(r.to)+'</b>'
        +'<span>'+esc(r.account)+' · 入口：'+esc(r.source)+'</span>'
        +'<span class="muted">'+esc(r.cloud)+"</span></div>"}).join("")
     :'<div class="muted">暂无业态变更记录</div>')+"</div>";
L.h+='<div class="card"><h3>操作日志</h3>' 
  +(S.logs.length?S.logs.slice(0,30).map(function(l){return '<div class="row" style="padding:5px 0;border-bottom:1px solid var(--line)"><span class="muted">'+esc(l.t)+'</span><b>'+esc(l.act)+'</b><span>'+esc(l.detail)+"</span></div>"}).join("")
    :'<div class="muted">暂无记录</div>')+"</div>";
L.h+='<div id="customInSystem">'+vCustom(true)+'</div>';
return {__r:1,v:(L.h)}
}
function vSystem(){var L={__this:this,__args:arguments};var __hs=[__fsc735,__fsc736,__fsc737,__fsc738,__fsc739,__fsc740,__fsc741];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function wizardModal(step){
 step=step||0;
 var steps=[
  ["选择业态","先选店的类型，系统按业态推荐桌台和菜品模板。",'<select id="wz-mode" style="width:100%">'+VER_MODES.map(function(mm){var m=mm[0];return "<option"+(S.store.mode===m?" selected":"")+">"+m+"</option>"}).join("")+"</select>"],
  ["店名","客人小票和叫号屏上显示的名字。",'<input id="wz-name" style="width:100%" value="'+esc(S.store.name)+'">'],
  ["桌台","推荐：一楼大厅8桌、二楼包间4间、露台3桌、吧台3位，可在店面设置里批量增减。",""],
  ["菜品","已备好川菜演示菜单，在店面设置里改成你的菜和价格，支持称重菜和套餐组合。",""],
  ["支付","微信、支付宝、现金、刷卡、签单、团购验券在系统设置里开关；真支付在系统设置「真支付」填服务商接口和商户号开通，结账扫客人付款码到账才结账。",""],
  ["打印","打印机在打印模块绑定真打印通道：USB直连、蓝牙、串口选一次设备，网口走本机打印助手，装驱动的选 Windows驱动；绑好打测试页验证。",""],
  ["电子秤","称重设备在首页「设备」模块的「电子秤」里：选品牌（默认顶尖）、连接方式、称重单位，称重菜点单自动取重。",""],
  ["会员","等级、活动、报表、查询、会员卡、会员价、储值、积分、优惠券、生日、短信、导入都在会员模块。",""],
  ["完成","设置好了，回到营业界面单击选桌、双击桌台就能开台点菜。祝生意兴隆！",""]];
 var s=steps[step];
 showModal("<h2>推荐设置 · 第 "+(step+1)+" / "+steps.length+" 步："+s[0]+"</h2><p>"+s[1]+"</p>"+s[2]
  +'<div class="foot">'+(step>0?'<button class="btn" data-act="wizard-step" data-s="'+(step-1)+'">上一步</button>':"")
  +'<button class="btn" data-act="close">跳过</button>'
  +(step<steps.length-1?'<button class="btn pri big" data-act="wizard-step" data-s="'+(step+1)+'">下一步</button>'
    :'<button class="btn pri big" data-act="wizard-done">完成</button>')+"</div>");
}

