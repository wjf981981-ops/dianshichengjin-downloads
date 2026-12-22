/* split-deep2: modules/shared/19-actions-a.js 第2631-3103行 (part 5/5), 须按 loader 顺序加载, 函数体逐字未改 */
function vSystem(){
 var st=S.settings;
 var sb2=S.sysBrand||{name:"点食成金",sub:"收银点餐系统"};
 var h='<div class="card" style="border:1px solid var(--primary)"><h3>开始营业</h3>'
  +'<p class="muted">进入营业界面，店面和会员数据不会被清除。</p>'
  +'<button class="btn pri big" data-act="start-biz">开始营业</button></div>';
 {var _ufs=(S.theme&&S.theme.fontsize)||16.5;
  h+='<div class="card" id="uiFontCard"><h3>界面字号</h3>'
  +'<div style="display:flex;gap:20px;align-items:flex-start;flex-wrap:wrap">'
  +'<div style="flex:1;min-width:260px"><div class="row" style="align-items:center">'
  +'<input type="range" id="ui-font-range" min="13" max="20" step="0.5" value="'+_ufs+'" aria-label="界面字号" style="flex:1;min-width:160px">'
  +'<input type="number" id="ui-font-num" min="13" max="20" step="0.5" value="'+_ufs+'" aria-label="界面字号数字" style="width:80px"><span>px</span>'
  +'<button class="btn" data-act="ui-font-reset">恢复默认</button></div>'
  +'<p class="muted">左右拉调全系统界面文字（模块、按钮、左栏、正文），自动保存。桌台卡、菜单卡字号各自单独调。</p></div>'
  +'<div id="uiFontPreview" style="min-width:230px;border:1.5px solid #c9a86a;border-radius:16px;padding:16px 18px;background:var(--surface);box-shadow:0 0 0 2px #fff">'
  +'<b style="font-size:1.15em">营业</b><div style="margin-top:8px">A1桌 · 6人桌 · 128.00</div>'
  +'<div class="row" style="margin-top:12px"><button class="btn pri">送单</button><button class="btn">结账</button></div>'
  +'<div class="muted" style="margin-top:8px">会员查询 · 储值套餐</div></div>'
  +'</div></div>'}
 h+=smsCardHtml();
 {var mq=S.mobileQuota||{limit:0,used:0};
  h+='<div class="card" id="mobileQuotaCard"><h3>移动端（手机/平板点餐端）</h3>'
   +'<div class="info-grid"><div><div class="l">已开通</div><div class="v">'+(mq.used||0)+' 台</div></div>'
   +'<div><div class="l">可开通上限</div><div class="v">'+(mq.limit||0)+' 台</div></div></div>'
   +'<p class="muted">移动端台数由总部后台按商家开通，商家端不能自己改数量；要加台数联系总部。真云端校验未接通，当前为本机显示。</p></div>'}
 h+=terminalHtml();
 h+=(window.mmCardHtml?window.mmCardHtml():"");
 h+='<div class="card"><h3>系统品牌 '+(brandLocked()?'🔒 已锁定':'🔓 管理员已解锁')+'</h3>'
   +'<p class="muted">'+(brandLocked()?'商家账号只能看不能改，管理员登录后才能修改。':'管理员已登录，可以修改。')+'</p>'
  +''
  +'<div class="cols"><label class="f"><span>品牌名</span><input id="sys-brand-name"'+brandLockAttr()+' value="'+esc(sb2.name)+'"></label>'
  +'<label class="f"><span>系统名</span><input id="sys-brand-sub"'+brandLockAttr()+' value="'+esc(sb2.sub)+'"></label>'
  +'<label class="f"><span>系统维护联系方式（印在结账单尾部）</span><input id="sys-brand-maint"'+brandLockAttr()+' value="'+esc(sb2.maint||"")+'" placeholder="如 维护电话 186xxxxxxxx / 微信 xxxx"></label>'
   +'<label class="f"><span>总部电话（登录页「联系总部」）</span><input id="sys-brand-hq-phone"'+brandLockAttr()+' value="'+esc(sb2.hqPhone===undefined?"18641257928":sb2.hqPhone)+'" placeholder="总部电话"></label>'
   +'<label class="f"><span>总部微信号</span><input id="sys-brand-hq-wechat"'+brandLockAttr()+' value="'+esc(sb2.hqWechat===undefined?"18641257928":sb2.hqWechat)+'" placeholder="总部微信号"></label>'
   +'<div><span class="muted">总部微信二维码</span><div class="row" style="align-items:center;gap:12px;margin-top:6px">'
   +(safeQr(sb2.hqQr===undefined?HQ_QR_DEFAULT:sb2.hqQr)
     ?'<img src="'+esc(safeQr(sb2.hqQr===undefined?HQ_QR_DEFAULT:sb2.hqQr))+'" alt="总部微信二维码" style="width:96px;height:96px;background:#fff;padding:6px;border-radius:10px">'
     :'<span class="muted">未配置</span>')
   +(brandLocked()?""
     :'<label class="btn">上传二维码<input type="file" id="sys-brand-hq-qr" accept="image/*" style="display:none"></label>'
      +(safeQr(sb2.hqQr)?'<button class="btn" data-act="hq-qr-clear">去掉二维码</button>':""))
      +'</div></div></div>'
  +(brandLocked()
     ?'<button class="btn pri big" data-act="brand-admin-login">管理员登录解锁</button></div>'
     :'<button class="btn pri" data-act="sys-brand-save">保存品牌名</button>'
      +'<button class="btn" data-act="brand-admin-lock">锁定</button></div>');
 h+='<div class="card"><h3>下载中心</h3>'
  +'<label class="switch"><input type="checkbox" id="auto-update-on" checked> 打开软件检查新版（只提示）</label>'
  +'<p class="muted" id="auto-update-note">打开软件只检查并提示新版，不自动下载、不自动升级；点「升级」手动下载安装。</p>'
  +'<p class="muted" id="dl-ver">正在读取最新版本…</p>'
  +'<div class="row" style="flex-wrap:wrap;gap:12px">'
  +'<button class="btn pri big" data-act="dl-open" data-v="pc">PC完整安装包</button>'
  +'<button class="btn pri big" data-act="dl-open" data-v="android">安卓版APK</button>'
  +'<button class="btn pri big" data-act="dl-open" data-v="mobile">手机APP版</button></div></div>';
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
 h+='<div class="card" id="autostartCard"><h3>开机自启动</h3>'
  +'<label class="switch"><input type="checkbox" id="autostart-on"> 开机自动打开本软件</label>'
  +'<p class="muted" id="autostart-note">默认关。打开后电脑开机自动进软件；异常关闭或断电后重启会自动恢复数据库，不会自动重复结账或支付。只有老板/店长能改。</p></div>';
 setTimeout(function(){var au2=document.querySelector("#autostart-on");if(!au2)return;
  if(window.dscjAutostart&&window.dscjAutostart.get){
   window.dscjAutostart.get().then(function(r){
    au2.checked=!!(r&&r.enabled);
    if(r&&r.lastExitAbnormal){var an2=document.querySelector("#autostart-note");
     if(an2)an2.textContent="上次异常关闭（崩溃或断电），本次已自动恢复数据库，没有自动重复结账或支付。"+an2.textContent}
   }).catch(function(){});
   au2.onchange=function(){window.dscjAutostart.set(au2.checked).then(function(r){
     if(r&&r.ok){au2.checked=!!r.enabled;
      toast(r.enabled?"开机自启动已开":"开机自启动已关")}
     else{au2.checked=!au2.checked;
      toast(r&&r.error==="ipc_not_allowed"?"只有老板/店长能改开机自启动":"开机自启动设置失败")}
    }).catch(function(){au2.checked=!au2.checked;toast("开机自启动设置失败")})};
  }else{au2.disabled=true;var an3=document.querySelector("#autostart-note");
   if(an3)an3.textContent="开机自启动只在电脑版程序可用，当前版本没有这个开关。"}},50);
 h+='<div class="card"><h3>超轻版 / 标准版</h3>'
  +'<p class="muted">超轻版只有桌台、点菜、结账、账单、菜品、会员、扫码点餐、打印设置、基本设置，其它模块全部隐藏；切回标准版数据不丢。</p>'
  +'<div class="row"><button class="btn big'+(liteMode()?" pri":"")+'" data-act="lite-mode" data-v="1">超轻版'+(liteMode()?" ✓":"")+'</button>'
  +'<button class="btn big'+(!liteMode()?" pri":"")+'" data-act="lite-mode" data-v="0">标准版'+(!liteMode()?" ✓":"")+'</button></div>'
  +(liteMode()?'<h3 style="margin-top:14px">超轻版业态</h3><div class="row">'
    +["中餐","奶茶","咖啡","自助餐"].map(function(f){
      var on=(S.settings.liteFormat||"中餐")===f;
      return '<button class="btn big'+(on?" pri":"")+'" data-act="lite-format" data-v="'+f+'">'+f+(on?" ✓":"")+'</button>'}).join("")
    +'</div><p class="muted">奶茶：杯型/甜度/冰量/加料；自助餐：按人收费、计时。</p>':"")
  +'</div>';
var cgS=currentGroup();
 {var _mx2=(typeof merchantLoggedStore==="function")?merchantLoggedStore():null;
  h+='<div class="card"><h3>客户集团管理账号</h3>'
  +'<div class="info-grid">'
  +'<div><div class="l">本店</div><div class="v">'+esc(_mx2?_mx2.storeName:(S.store.name||"—"))+'</div></div>'
  +'<div><div class="l">商户ID</div><div class="v">'+esc(_mx2?_mx2.merchantId:"—")+'</div></div>'
  +'<div><div class="l">账号</div><div class="v">'+esc(_mx2?_mx2.account:"—")+'</div></div>'
  +'<div><div class="l">到期</div><div class="v">'+esc(_mx2?(_mx2.expire||"—"):"—")+'</div></div>'
  +'<div><div class="l">集团状态</div><div class="v">'+(cgS?esc(cgS.name)+" · "+groupStores(cgS).length+" 家门店":"未登录集团")+'</div></div>'
  +'</div><div class="row" style="margin-top:14px"><button class="btn" data-act="go" data-v="group">'
  +(cgS?"进入集团管理":"集团账号登录")+'</button>'
  +'<button class="btn pri" data-act="apply-open">申请开通</button></div></div>'}
 {var ec=ensureExpiryCfg(),ecs=currentStore(),ecdl=expiryDaysLeft(ecs),ecLicOn=!!(ecs&&(ecs.license||ecs.licRequired||ecs.cloudLicRequired||ecs.cloudLicense));
  h+='<div class="card" id="expiryCard" style="border:1px solid var(--primary)">'
   +'<h3>到期提醒与自动停用</h3>'
   +'<p class="muted">本店 '+(ecs?esc(ecs.storeName):"")+' · 到期日 '
   +(ecs&&ecs.expire?esc(ecs.expire):"未设置")
   +(ecdl===null?"":ecdl>=0?" · 还剩 "+ecdl+" 天":" · 已到期 "+(-ecdl)+" 天")
   +' · 当前状态 '+(ecs?(storeState(ecs)==="expired"?"已到期自动停用"
      :storeState(ecs)==="disabled"?"已停用"
      :ecdl!==null&&ecdl<0?((ec.autoDisable||(ecs&&(ecs.license||ecs.licRequired)))?"宽限期中":"已到期未停用"):"正常"):"—")
   +'</p>'
   +'<p class="muted">授权：'+(ecs?esc(licStatusText(ecs)):"—")
   +' · 商户号 '+(ecs?esc(ecs.merchantId||""):"")+'</p>'
   +licActivateRow("lic-sys")
   +'<div class="row" style="flex-wrap:wrap;gap:14px;margin-top:12px">'
   +'<label class="switch"><input type="checkbox" id="ec-remind30"'+(ec.remind30?" checked":"")+'> 提前30天提醒</label>'
   +'<label class="switch"><input type="checkbox" id="ec-remind7"'+(ec.remind7?" checked":"")+'> 提前7天提醒</label>'
   +'<label class="switch"><input type="checkbox" id="ec-remind1"'+(ec.remind1?" checked":"")+'> 提前1天提醒</label>'
   +'<label class="switch"><input type="checkbox" id="ec-auto"'+((ec.autoDisable||ecLicOn)?" checked":"")+(ecLicOn?" disabled":"")+'> 到期自动停用'+(ecLicOn?"（授权决定，不能关）":"")+'</label>'
   +'</div>'
   +'<div class="cols" style="margin-top:10px"><label class="f"><span>宽限天数（到期后多用几天再停用）</span>'
   +'<select id="ec-grace" aria-label="宽限天数"'+(ecLicOn?" disabled":"")+'>'
   +[0,3,7,15,30].map(function(d){return '<option value="'+d+'"'
      +(parseInt(ec.graceDays,10)===d?" selected":"")+">"
      +(d===0?"0 天（到期次日停用）":"宽限 "+d+" 天")+"</option>"}).join("")
   +'</select></label></div>'
   +'<p class="muted">自动停用开着：到停用日账号自动关闭，登录和营业都进不去，续费顺延到期日后立即恢复；'
   +'关掉后到期只在首页和顶栏提醒，不停用。手动停用的账号不受这里影响。</p>'
   +S.storeAccounts.map(function(x){var d=expiryDaysLeft(x),st=storeState(x);
     return '<div class="row" style="padding:6px 0;border-top:1px solid var(--line)">'
      +'<b class="grow">'+esc(x.storeName)+'</b>'
      +'<span class="muted">到期 '+esc(x.expire||"—")
      +(d===null?"":d>=0?" · 还剩 "+d+" 天":" · 已到期 "+(-d)+" 天")+'</span>'
      +'<span class="badge '+(st==="active"?(d!==null&&d<0?"b-busy":"b-free"):"b-res")+'">'
      +(st==="expired"?"已自动停用":st==="disabled"?"已停用"
        :d!==null&&d<0?((ec.autoDisable||(ecs&&(ecs.license||ecs.licRequired)))?"宽限期中":"到期未停用"):"正常")
      +'</span></div>'}).join("")
   +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="expiry-cfg-save">保存到期设置</button></div>'
   +'</div>'}
 h+='<div class="card" style="border:1px solid var(--primary)"><h3>触摸屏</h3>'
  +'<p class="muted" style="font-size:14px"></p>'
  +'<p>当前识别：<b>'+(isTouchDevice()?"触摸屏（大按钮 + 触摸键盘）":"普通电脑（鼠标键盘）")+'</b></p></div>';
 h+='<div class="card" id="payMethodCard"><h3>支付方式</h3>'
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
  +'<label class="switch"><input type="checkbox" id="sys-tableware" '+(st.tableware?"checked":"")+'> 开台添加餐具（</label>'
  +'<label class="f"><span>餐具费（元/人）</span><input id="sys-tableware-price" type="number" min="0" step="0.5" value="'+(st.tablewarePrice||0)+'"></label>'
  +'<button class="btn pri" data-act="pay-save">保存支付设置</button></div>';
 h+='<div class="card"><h3>已开通支付方式</h3><p class="muted">'
  +payNamesOn().join("、")+'</p><p class="muted">支付通道由总部后台统一配置开通，商家端不填通道商户号和密钥。</p></div>';
 h+=payGatewayCardHtml();
 {var bz=bizSettings();
  h+='<div class="card"><h3>营业设置</h3>'
  +'<div class="cols">'
  +'<label class="f"><span>开店时间</span><input id="bz-open" type="time" value="'+esc(bz.openTime)+'" aria-label="开店时间"></label>'
  +'<label class="f"><span>打烊时间</span><input id="bz-close" type="time" value="'+esc(bz.closeTime)+'" aria-label="打烊时间"></label>'
  +'<label class="f"><span>服务费（%）</span><input id="bz-fee" type="number" min="0" step="0.5" value="'+bz.serviceFeePct+'" aria-label="服务费百分比"></label>'
  +'<label class="f"><span>抹零方式</span><select id="bz-round" aria-label="抹零方式">'
  +[["none","不自动抹零"],["floorYuan","抹到元"],["floorJiao","抹到角"],["roundJiao","四舍五入到角"]]
   .map(function(o){return '<option value="'+o[0]+'"'+(bz.roundMode===o[0]?" selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>开台默认人数</span><input id="bz-people" type="number" min="1" value="'+bz.defaultPeople+'" aria-label="开台默认人数"></label>'
  +'<label class="f"><span>开台默认押金（元）</span><input id="bz-deposit" type="number" min="0" value="'+bz.defaultDeposit+'" aria-label="开台默认押金"></label>'
  +'<label class="f"><span>预订提前提醒（分钟）</span><input id="bz-reserve" type="number" min="0" step="10" value="'+bz.reserveRemindMin+'" aria-label="预订提前提醒分钟"></label>'
  +'</div><div class="row" style="flex-wrap:wrap;gap:14px;margin:8px 0">'
  +'<label class="switch"><input type="checkbox" id="bz-clear"'+(bz.autoClearTable?" checked":"")+'> 结账后自动清台</label>'
  +'<label class="switch"><input type="checkbox" id="bz-print"'+(bz.autoPrintBill?" checked":"")+'> 结账自动打印结账单</label>'
  +'<label class="switch"><input type="checkbox" id="bz-stock"'+(bz.stockWarn?" checked":"")+'> 库存不足语音预警</label>'
  +'<label class="switch"><input type="checkbox" id="bz-waittop"'+(bz.showWaitTopBtn?" checked":"")+'> 主界面显示等位取号按钮</label>'
  +'</div><button class="btn pri big" data-act="biz-set-save">保存营业设置</button>'
  +'<h3 style="margin-top:22px">修改登录密码</h3>'
  +'<div class="cols">'
  +'<label class="f"><span>原密码</span><input id="pw-old" type="password" aria-label="原密码"></label>'
  +'<label class="f"><span>新密码（至少6位）</span><input id="pw-new" type="password" aria-label="新密码"></label>'
  +'<label class="f"><span>再输一次新密码</span><input id="pw-new2" type="password" aria-label="确认新密码"></label></div>'
  +'<button class="btn pri" data-act="pw-change">修改登录密码</button></div>'}
 {var pc9=ensurePriceCfg(),cc9=ensureCheckoutCfg();
  h+='<div class="card" id="priceParamsCard"><h3>价格参数</h3>'
  +'<div class="param-grid">'
  +tf("pp-decimals","金额小数位",pc9.decimals,"sel",[[2,"2位（分）"],[1,"1位（角）"],[0,"0位（元）"]])
  +tf("pp-tax-rate","全局税率（%）",pc9.taxRate,"number")
  +"</div>"
  +"<div class=\"param-switches\">"
  +tsw("pp-activity","启用活动价",pc9.activityOn)
  +tsw("pp-group","启用团购价",pc9.groupOn)
  +tsw("pp-spec","启用规格价（小/中/大）",pc9.specOn)
  +tsw("pp-pack","结账自动带打包费",pc9.packOn)
  +tsw("pp-tax-included","价格含税（结账不再另加税费）",pc9.taxIncluded)
  +tsw("pp-min-qty","启用起售数量",pc9.minQtyOn)
  +tsw("pp-max-qty","启用限购数量",pc9.maxQtyOn)
  +tsw("pp-show-member","点菜显示会员价",pc9.showMemberPrice)
  +"</div>"
  +'<div class="row"><button class="btn pri big" data-act="price-params-save">保存价格参数</button>'
  +'<button class="btn" data-act="go" data-v="store">去菜品编辑逐道设价</button></div></div>';
  h+='<div class="card" id="checkoutParamsCard"><h3>结账参数</h3>'
  +'<p class="muted">结账窗口的折扣、券、活动、积分、预付、押金、余额、服务费、税费、餐具费、打包费、配送费、小费、抹零、组合支付、分单、AA、免单、挂账、发票、打印份数都在这里管开关和上限。</p>'
  +'<div class="param-grid">'
  +tf("cp-points-rate","积分抵扣（多少分=1元）",cc9.pointsPerYuan,"number")
  +tf("cp-points-max","积分最多抵应收（%）",cc9.pointsMaxPct,"number")
  +tf("cp-min-discount","最低折扣（%，0=不限，如70=最低7折）",cc9.minDiscount,"number")
  +'<label class="f"><span>店长授权码（超折扣时输）</span><input id="cp-manager" type="password" value="'+esc(cc9.managerCode||"")+'" aria-label="店长授权码"></label>'
  +tf("cp-credit-limit","单人挂账信用额度（元，0=不限）",cc9.creditLimit||0,"number")
  +tf("cp-copies","结账单默认打印份数",cc9.defaultCopies,"number")
  +tf("cp-round","默认抹零",cc9.roundDefault,"sel",
    [["biz","按营业设置"],["none","不抹零"],["floorYuan","抹到元"],["floorJiao","抹到角"],["roundJiao","四舍五入到角"]])
  +"</div><div class=\"param-switches\">"
  +tsw("cp-combo","允许组合支付",cc9.allowCombo)
  +tsw("cp-split","允许分单结账",cc9.allowSplit)
  +tsw("cp-aa","允许AA分摊",cc9.allowAA)
  +tsw("cp-free","允许免单",cc9.allowFree)
  +tsw("cp-credit","允许挂账",cc9.allowCredit)
  +tsw("cp-points","允许积分抵扣",cc9.allowPoints)
  +tsw("cp-prepaid","允许预付抵扣",cc9.allowPrepaid)
  +tsw("cp-invoice","允许开具发票",cc9.allowInvoice)
  +tsw("cp-free-reason","免单必填原因",cc9.freeNeedReason)
  +tsw("cp-credit-name","签单/挂账必填人/单位",cc9.creditNeedName)
  +tsw("cp-cash-received","现金实收没填不让结账",cc9.cashRequireReceived)
  +tsw("cp-print","结账默认打印",cc9.defaultPrint)
  +tsw("cp-drawer","结账默认弹钱箱",cc9.defaultDrawer)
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
  +"</div>"}
