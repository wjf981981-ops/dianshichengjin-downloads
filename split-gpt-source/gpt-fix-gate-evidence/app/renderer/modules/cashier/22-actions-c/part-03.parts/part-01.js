/* split-deep2: modules/cashier/22-actions-c.js 第1283-1777行 (part 3/5), 须按 loader 顺序加载, 函数体逐字未改 */
/* 巨型事件分发拆分第二轮：设备接入模块动作（原 switch 内分支原样搬出） */
function __fsc3016(L){
if(window.dscjTools&&dscjTools.softInstall){toast("正在下载安装包…");dscjTools.softInstall(L.el.getAttribute("data-v")).then(function(r){toast(r&&r.msg||"已打开安装包")})}else toast("电脑版程序里点这个自动下载安装");
return null
}
function __fsh3015(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3016];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3018(L){
if(window.dscjTools&&dscjTools.driverRun){dscjTools.driverRun(L.el.getAttribute("data-v")).then(function(r){toast(r&&r.msg||"已打开安装包")})}else toast("电脑版程序里点这个直接装，网页版请去官网下载");
return null
}
function __fsh3017(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3018];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3020(L){
if(window.dscjTools&&dscjTools.drivers){toast("正在预装万能驱动…");dscjTools.drivers().then(function(r){toast(r&&r.msg||"预装完成")})}else toast("电脑版程序里点这个不用联网预装");
return null
}
function __fsh3019(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3020];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3022(L){
L.du=(L.el.getAttribute("data-url"));
if(L.du){try{window.open(L.du,"_blank")}catch(e){}toast("已打开官网驱动页，下载安装后回来测试打印")}
return null
}
function __fsh3021(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3022];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3024(L){
deviceTab=L.el.getAttribute("data-v");
render();
viewTop();
return null
}
function __fsh3023(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3024];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3026(L){
voiceCallCfg().on=L.dc("caller-scan-qr");
}
function __fsc3030(L){
Object.assign(L.dd.card,{on:L.dc("card-on"),type:L.dv("card-type"),
    conn:L.dv("card-conn"),auto:L.dc("card-auto")});
}
function __fsc3034(L){
if(L.dk==="paybox")Object.assign(L.dd.paybox,{on:L.dc("paybox-on"),brand:L.dv("paybox-brand"),
    conn:L.dv("paybox-conn"),no:L.dv("paybox-no").trim(),wx:L.dc("paybox-wx"),ali:L.dc("paybox-ali"),
    union:L.dc("paybox-union")});
   else if(NEW_DEV[L.dk]){L.dd[L.dk].on=L.dc(L.dk+"-on");
    NEW_DEV[L.dk].fields.forEach(function(f){var fe=$("#"+L.dk+"-"+f[0]);if(!fe)return;
     if(f[2]==="switch")L.dd[L.dk][f[0]]=fe.checked;
     else if(f[2]==="num"||f[2]==="range"){
      var nv=parseFloat(fe.value);if(!isFinite(nv))nv=0;
      if(f[0]==="tmin"||f[0]==="tmax")nv=Math.min(80,Math.max(-50,nv));
      else if(/lowbat|hmax/.test(f[0]))nv=Math.min(100,Math.max(0,nv));
      else if(/warnMin|timeout|keep/.test(f[0]))nv=Math.min(240,Math.max(0,nv));
      else if(f[0]==="interval")nv=Math.min(3600,Math.max(1,nv));
      else nv=Math.min(100,Math.max(0,nv));
      L.dd[L.dk][f[0]]=nv}
     else L.dd[L.dk][f[0]]=fe.value.trim()})}
}
function __fsc3038(L){
if(L.dk==="card"){var __fshs3032=[__fsc3030],__fso3031=null;for(var __fsi3033=0;__fsi3033<__fshs3032.length;__fsi3033++){__fso3031=__fshs3032[__fsi3033](L);if(__fso3031)break}if(__fso3031){if(__fso3031.__r)return __fso3031;}}else{var __fshs3036=[__fsc3034],__fso3035=null;for(var __fsi3037=0;__fsi3037<__fshs3036.length;__fsi3037++){__fso3035=__fshs3036[__fsi3037](L);if(__fso3035)break}if(__fso3035){if(__fso3035.__r)return __fso3035;}}
}
function __fsc3042(L){
L.dk=(L.el.getAttribute("data-k"));L.dd=(ensureDevices());L.dv=(function(id){return $("#"+id).value});L.dc=(function(id){return $("#"+id).checked});
if(L.dk==="drawer")Object.assign(L.dd.drawer,{on:L.dc("drawer-on"),conn:L.dv("drawer-conn"),
    cash:L.dc("drawer-cash"),change:L.dc("drawer-change"),manual:L.dc("drawer-manual")});
   else if(L.dk==="scanner")Object.assign(L.dd.scanner,{on:L.dc("scanner-on"),conn:L.dv("scanner-conn"),
    mode:L.dv("scanner-mode"),enter:L.dc("scanner-enter")});
   else if(L.dk==="display")Object.assign(L.dd.display,{on:L.dc("display-on"),type:L.dv("display-type"),
    conn:L.dv("display-conn"),amt:L.dc("display-amt"),change:L.dc("display-change"),
    welcomeOn:L.dc("display-welcome-on"),welcome:L.dv("display-welcome").trim()||"欢迎光临"});
   else if(L.dk==="bigscreen")Object.assign(L.dd.bigscreen,{on:L.dc("bigscreen-on"),mode:L.dv("bigscreen-mode"),
    conn:L.dv("bigscreen-conn"),ip:$("#bigscreen-ip")?L.dv("bigscreen-ip").trim():L.dd.bigscreen.ip,res:L.dv("bigscreen-res"),orient:L.dv("bigscreen-orient"),
    content:L.dv("bigscreen-content"),font:L.dv("bigscreen-font"),theme:L.dv("bigscreen-theme"),
    interval:Math.min(120,Math.max(3,parseInt(L.dv("bigscreen-interval"),10)||10)),
    brightness:Math.min(100,Math.max(0,parseInt(L.dv("bigscreen-brightness"),10)||0)),volume:Math.min(100,Math.max(0,parseInt(L.dv("bigscreen-volume"),10)||0)),
    autoOn:L.dc("bigscreen-auto"),onTime:L.dv("bigscreen-on-time")||"08:00",offTime:L.dv("bigscreen-off-time")||"22:00",
    reconnect:L.dc("bigscreen-reconnect")});
   else if(L.dk==="caller")Object.assign(L.dd.caller,{on:L.dc("caller-on"),conn:L.dv("caller-conn"),
    volume:Math.min(100,Math.max(0,parseInt(L.dv("caller-volume"),10)||0)),voice:L.dv("caller-voice"),rate:L.dv("caller-rate"),
    repeat:L.dv("caller-repeat"),showNum:L.dc("caller-show-num"),showTable:L.dc("caller-show-table"),
    showDish:L.dc("caller-show-dish"),prefix:L.dv("caller-prefix"),suffix:L.dv("caller-suffix"),
    ip:L.dv("caller-ip"),port:L.dv("caller-port"),com:L.dv("caller-com"),baud:L.dv("caller-baud"),usbName:L.dv("caller-usb"),btName:L.dv("caller-bt")});
}
function __fsc3043(L){
if($("#caller-scan-qr")){var __fshs3028=[__fsc3026],__fso3027=null;for(var __fsi3029=0;__fsi3029<__fshs3028.length;__fsi3029++){__fso3027=__fshs3028[__fsi3029](L);if(__fso3027)break}if(__fso3027){if(__fso3027.__r)return __fso3027;}}else{var __fshs3040=[__fsc3038],__fso3039=null;for(var __fsi3041=0;__fsi3041<__fshs3040.length;__fsi3041++){__fso3039=__fshs3040[__fsi3041](L);if(__fso3039)break}if(__fso3039){if(__fso3039.__r)return __fso3039;}}
L.ifEl=($("#"+L.dk+"-iface"));
if(L.ifEl&&L.dd[L.dk]){L.dd[L.dk].iface=L.ifEl.value;
    ["ip","port","com","baud","bt"].forEach(function(f){
     var fe2=$("#"+L.dk+"-"+f);if(fe2)L.dd[L.dk][f]=fe2.value.trim()})}
}
function __fsc3044(L){
L.dn=((DEVICE_LIST.filter(function(m){return m[0]===L.dk})[0]||[])[1]||L.dk);
log("设备设置",L.dn);
render();
toast(L.dn+"设置已保存");
return null
}
function __fsh3025(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3042,__fsc3043,__fsc3044];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3046(L){
L.ck=(L.el.getAttribute("data-k"));L.cd2=(ensureDevices()[L.ck]);L.snap2=(snapForm());
["iface","ip","port","com","baud","bt"].forEach(function(f){
    var fe=$("#"+L.ck+"-"+f);if(fe)L.cd2[f]=fe.value.trim()});
L.cname=((DEVICE_LIST.filter(function(m){return m[0]===L.ck})[0]||[])[1]||L.ck);
L.detail=((L.cd2.iface==="网口"||L.cd2.iface==="WiFi")?(L.cd2.ip?L.cd2.ip+":"+(L.cd2.port||"9100"):"")
    :L.cd2.iface==="串口"?L.cd2.com+" · "+L.cd2.baud
    :L.cd2.iface==="蓝牙"?(L.cd2.bt||L.cname+"蓝牙"):"USB");
L.ipBad=((L.cd2.iface==="网口"||L.cd2.iface==="WiFi")&&L.cd2.ip
    &&!/^(\d{1,3}\.){3}\d{1,3}$/.test(L.cd2.ip));
L.ipOct=(true);
}
function __fsc3047(L){
if((L.cd2.iface==="网口"||L.cd2.iface==="WiFi")&&L.cd2.ip&&!L.ipBad)L.ipOct=L.cd2.ip.split(".").every(function(x){return +x<=255});
L.portN=(parseInt(L.cd2.port,10));
L.portBad=((L.cd2.iface==="网口"||L.cd2.iface==="WiFi")&&L.cd2.port
    &&(!(L.portN>=1&&L.portN<=65535)));
devTest[L.ck+"Conn"]=!devOn(L.ck)?L.cname+"未启用"
    :(L.ipBad||!L.ipOct&&L.cd2.ip)?"IP地址格式不对，填如 192.168.1.100"
    :L.portBad?"端口不对，应在 1-65535 之间"
    :L.detail?L.cd2.iface+" · "+L.detail+" · 已填配置 · "+nowT():"未填IP地址";
log("接口测试",L.cname+" "+devTest[L.ck+"Conn"]);
save();
render();
restoreForm(L.snap2);
toast(devTest[L.ck+"Conn"]);
return null
}
function __fsh3045(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3046,__fsc3047];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3049(L){
if(L.td.drawer.on)openCashDrawer();
devTest.drawer=L.td.drawer.on?"已发开箱指令到前台打印机 · "+nowT():"钱箱未启用";
log("钱箱测试",devTest.drawer)
}
function __fsc3053(L){
L.code2=(($("#scanner-code").value||"").trim()||"6901234567890");
if(L.td.scanner.on&&handleCallQr(L.code2,"扫码枪")){return null}
devTest.scanner=L.td.scanner.on?L.code2:"扫码枪未启用";
log("扫码测试",devTest.scanner)
}
function __fsc3057(L){
devTest.display=L.td.display.on
     ?(L.td.display.welcomeOn?L.td.display.welcome+" · ":"")+"128.00":"客显未启用";
log("客显测试",devTest.display)
}
function __fsc3061(L){
devTest.bigscreen=L.td.bigscreen.on
     ?L.td.bigscreen.mode+" · "+L.td.bigscreen.content+" · "+L.td.bigscreen.conn+" · "+nowT():"显示大屏未启用";
log("显示大屏测试",devTest.bigscreen)
}
function __fsc3065(L){
L.cl2=(L.td.caller);
L.cq3=(S.queue.filter(function(q){return q.status==="called"}));
L.wq4=(S.queue.filter(function(q){return q.status==="waiting"}));
L.cn=(L.cq3.length?L.cq3[L.cq3.length-1].num:(L.wq4.length?L.wq4[0].num:1));
L.ctext=(L.cl2.prefix+L.cn+L.cl2.suffix);
if(L.cl2.on){try{L.__up.vtk=(Object.keys(VOICE_TYPES).filter(function(k){return VOICE_TYPES[k].name===L.cl2.voice})[0]);
     L.__up.vt2=(VOICE_TYPES[L.__up.vtk]||VOICE_TYPES.meadow);L.__up.reps=(parseInt(L.cl2.repeat,10)||1);
     L.__up.cv2=(pickVoice(L.__up.vtk));
     for(L.ri=(0);L.ri<L.__up.reps;L.ri++){L.__up.u2=(new SpeechSynthesisUtterance(L.ctext));if(L.__up.cv2)L.__up.u2.voice=L.__up.cv2;L.__up.u2.lang=L.__up.vt2.lang||"zh-CN";
      L.__up.u2.volume=L.cl2.volume/100;L.__up.u2.pitch=L.__up.vt2.pitch;
      L.__up.u2.rate=(L.cl2.rate==="慢"?0.8:L.cl2.rate==="快"?1.25:1)*L.__up.vt2.rateMul;
      speechSynthesis.speak(L.__up.u2)}}catch(e){}}
devTest.caller=L.cl2.on?L.ctext+" · "+nowT():"叫号器未启用";
log("叫号测试",devTest.caller)
}
function __fsc3069(L){
L.mm=(S.members[0]);
devTest.card=L.td.card.on&&L.mm?L.mm.cardNo+" · "+L.mm.name:"读卡器未启用";
log("读卡测试",devTest.card)
}
function __fsc3073(L){
devTest[L.tk]=L.nn+"未启用";
}
function __fsc3077(L){
devTest[L.tk]="刷脸成功 · "+(S.members[0]?S.members[0].name:"会员")+" · "+money(1);
}
function __fsc3081(L){
devTest[L.tk]="碰一下成功 · "+money(1);
}
function __fsc3085(L){
devTest[L.tk]=(S.dishes[0]?S.dishes[0].name+" · ":"")
     +(Math.round((0.8+Math.random()*1.8)*100)/100).toFixed(2)+" "+L.nc.unit;
}
function __fsc3089(L){
if(L.tk==="kds")devTest[L.tk]="后厨单已推送 · "+((S.tables[0]||{}).name||"")+" · "+L.nc.station;
    else if(L.tk==="kiosk")devTest[L.tk]="测试单已生成 · "+nowT();
    else if(L.tk==="queue"){devTest[L.tk]="模拟取号（未进真实等位队列）"}
    else if(L.tk==="callerid")devTest[L.tk]="来电 13800002222 王总 · "+nowT();
    else if(L.tk==="robot"){L.nc.battery=Math.max(0,(L.nc.battery||86)-1);
     devTest[L.tk]="送餐中 · "+((S.tables[0]||{}).name||"")+" · 电量 "+L.nc.battery+"%"}
    else if(L.tk==="lock")devTest[L.tk]="已开锁 · "+L.nc.place+" · "+nowT();
    else if(L.tk==="sensor"){L.nc.temp=Math.round((23+Math.random()*3)*10)/10;
     L.nc.humi=Math.round(48+Math.random()*14);
     devTest[L.tk]="温度 "+L.nc.temp+"℃ · 湿度 "+L.nc.humi+"%"}
}
function __fsc3093(L){
if(L.tk==="aiscale"){var __fshs3087=[__fsc3085],__fso3086=null;for(var __fsi3088=0;__fsi3088<__fshs3087.length;__fsi3088++){__fso3086=__fshs3087[__fsi3088](L);if(__fso3086)break}if(__fso3086){if(__fso3086.__r)return __fso3086;}}else{var __fshs3091=[__fsc3089],__fso3090=null;for(var __fsi3092=0;__fsi3092<__fshs3091.length;__fsi3092++){__fso3090=__fshs3091[__fsi3092](L);if(__fso3090)break}if(__fso3090){if(__fso3090.__r)return __fso3090;}}
}
function __fsc3097(L){
if(L.tk==="alitouch"){var __fshs3083=[__fsc3081],__fso3082=null;for(var __fsi3084=0;__fsi3084<__fshs3083.length;__fsi3084++){__fso3082=__fshs3083[__fsi3084](L);if(__fso3082)break}if(__fso3082){if(__fso3082.__r)return __fso3082;}}else{var __fshs3095=[__fsc3093],__fso3094=null;for(var __fsi3096=0;__fsi3096<__fshs3095.length;__fsi3096++){__fso3094=__fshs3095[__fsi3096](L);if(__fso3094)break}if(__fso3094){if(__fso3094.__r)return __fso3094;}}
}
function __fsc3101(L){
if(L.tk==="facepay"){var __fshs3079=[__fsc3077],__fso3078=null;for(var __fsi3080=0;__fsi3080<__fshs3079.length;__fsi3080++){__fso3078=__fshs3079[__fsi3080](L);if(__fso3078)break}if(__fso3078){if(__fso3078.__r)return __fso3078;}}else{var __fshs3099=[__fsc3097],__fso3098=null;for(var __fsi3100=0;__fsi3100<__fshs3099.length;__fsi3100++){__fso3098=__fshs3099[__fsi3100](L);if(__fso3098)break}if(__fso3098){if(__fso3098.__r)return __fso3098;}}
}
function __fsc3105(L){
L.nc=(L.td[L.tk]);L.nn=(NEW_DEV[L.tk].name);
if(!L.nc.on){var __fshs3075=[__fsc3073],__fso3074=null;for(var __fsi3076=0;__fsi3076<__fshs3075.length;__fsi3076++){__fso3074=__fshs3075[__fsi3076](L);if(__fso3074)break}if(__fso3074){if(__fso3074.__r)return __fso3074;}}else{var __fshs3103=[__fsc3101],__fso3102=null;for(var __fsi3104=0;__fsi3104<__fshs3103.length;__fsi3104++){__fso3102=__fshs3103[__fsi3104](L);if(__fso3102)break}if(__fso3102){if(__fso3102.__r)return __fso3102;}}
log(L.nn+"测试",devTest[L.tk])
}
function __fsc3109(L){
if(L.tk==="paybox"){L.__up.pa=(parseFloat($("#paybox-amt").value)||0);
    if(!L.td.paybox.on){devTest.paybox="支付盒未启用";devTest.payboxState=""}
    else if(L.__up.pa<=0){toast("填测试金额");return null}
    else{devTest.paybox="待扫码 · "+money(L.__up.pa);devTest.payboxState="waiting";devTest.payboxAmt=L.__up.pa}
    log("支付盒测试",devTest.paybox)}
   else if(L.tk==="paybox-ok"){devTest.paybox="支付成功 · "+money(devTest.payboxAmt||0);
    devTest.payboxState="";log("支付盒测试",devTest.paybox)}
}
function __fsc3113(L){
if(NEW_DEV[L.tk]){var __fshs3107=[__fsc3105],__fso3106=null;for(var __fsi3108=0;__fsi3108<__fshs3107.length;__fsi3108++){__fso3106=__fshs3107[__fsi3108](L);if(__fso3106)break}if(__fso3106){if(__fso3106.__r)return __fso3106;}}else{var __fshs3111=[__fsc3109],__fso3110=null;for(var __fsi3112=0;__fsi3112<__fshs3111.length;__fsi3112++){__fso3110=__fshs3111[__fsi3112](L);if(__fso3110)break}if(__fso3110){if(__fso3110.__r)return __fso3110;}}
}
function __fsc3117(L){
if(L.tk==="card"){var __fshs3071=[__fsc3069],__fso3070=null;for(var __fsi3072=0;__fsi3072<__fshs3071.length;__fsi3072++){__fso3070=__fshs3071[__fsi3072](L);if(__fso3070)break}if(__fso3070){if(__fso3070.__r)return __fso3070;}}else{var __fshs3115=[__fsc3113],__fso3114=null;for(var __fsi3116=0;__fsi3116<__fshs3115.length;__fsi3116++){__fso3114=__fshs3115[__fsi3116](L);if(__fso3114)break}if(__fso3114){if(__fso3114.__r)return __fso3114;}}
}
function __fsc3121(L){
if(L.tk==="caller"){var __fshs3067=[__fsc3065],__fso3066=null;for(var __fsi3068=0;__fsi3068<__fshs3067.length;__fsi3068++){__fso3066=__fshs3067[__fsi3068](L);if(__fso3066)break}if(__fso3066){if(__fso3066.__r)return __fso3066;}}else{var __fshs3119=[__fsc3117],__fso3118=null;for(var __fsi3120=0;__fsi3120<__fshs3119.length;__fsi3120++){__fso3118=__fshs3119[__fsi3120](L);if(__fso3118)break}if(__fso3118){if(__fso3118.__r)return __fso3118;}}
}
function __fsc3125(L){
if(L.tk==="bigscreen"){var __fshs3063=[__fsc3061],__fso3062=null;for(var __fsi3064=0;__fsi3064<__fshs3063.length;__fsi3064++){__fso3062=__fshs3063[__fsi3064](L);if(__fso3062)break}if(__fso3062){if(__fso3062.__r)return __fso3062;}}else{var __fshs3123=[__fsc3121],__fso3122=null;for(var __fsi3124=0;__fsi3124<__fshs3123.length;__fsi3124++){__fso3122=__fshs3123[__fsi3124](L);if(__fso3122)break}if(__fso3122){if(__fso3122.__r)return __fso3122;}}
}
function __fsc3129(L){
if(L.tk==="display"){var __fshs3059=[__fsc3057],__fso3058=null;for(var __fsi3060=0;__fsi3060<__fshs3059.length;__fsi3060++){__fso3058=__fshs3059[__fsi3060](L);if(__fso3058)break}if(__fso3058){if(__fso3058.__r)return __fso3058;}}else{var __fshs3127=[__fsc3125],__fso3126=null;for(var __fsi3128=0;__fsi3128<__fshs3127.length;__fsi3128++){__fso3126=__fshs3127[__fsi3128](L);if(__fso3126)break}if(__fso3126){if(__fso3126.__r)return __fso3126;}}
}
function __fsc3133(L){
if(L.tk==="scanner"){var __fshs3055=[__fsc3053],__fso3054=null;for(var __fsi3056=0;__fsi3056<__fshs3055.length;__fsi3056++){__fso3054=__fshs3055[__fsi3056](L);if(__fso3054)break}if(__fso3054){if(__fso3054.__r)return __fso3054;}}else{var __fshs3131=[__fsc3129],__fso3130=null;for(var __fsi3132=0;__fsi3132<__fshs3131.length;__fsi3132++){__fso3130=__fshs3131[__fsi3132](L);if(__fso3130)break}if(__fso3130){if(__fso3130.__r)return __fso3130;}}
}
function __fsc3137(L){
L.tk=(L.el.getAttribute("data-k"));L.td=(ensureDevices());
if(L.tk==="drawer"){var __fshs3051=[__fsc3049],__fso3050=null;for(var __fsi3052=0;__fsi3052<__fshs3051.length;__fsi3052++){__fso3050=__fshs3051[__fsi3052](L);if(__fso3050)break}if(__fso3050){if(__fso3050.__r)return __fso3050;}}else{var __fshs3135=[__fsc3133],__fso3134=null;for(var __fsi3136=0;__fsi3136<__fshs3135.length;__fsi3136++){__fso3134=__fshs3135[__fsi3136](L);if(__fso3134)break}if(__fso3134){if(__fso3134.__r)return __fso3134;}}
L._dk=(L.tk==="paybox-ok"?"paybox":L.tk);
}
function __fsc3138(L){
if(devTest[L._dk]&&L.tk!=="caller"&&L.tk!=="scanner"&&L.tk!=="drawer"
    &&devTest[L._dk].indexOf("未启用")<0
    &&devTest[L._dk].indexOf("本地模拟")<0)
    devTest[L._dk]="本地模拟 · 设备未接通："+devTest[L._dk];
render();
toast(devTest[L._dk]||"已测试");
if(L.tk==="callerid"&&ensureDevices().callerid.on)incomingCallModal("13800002222");
return null
}
function __fsh3048(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3137,__fsc3138];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3140(L){
L.presetName=($("#dns-preset").value);
L.preset=(DNS_PRESETS.filter(function(p){return p[0]===L.presetName})[0]);
L.prim=($("#dns-primary").value.trim()||(L.preset?L.preset[1]:""));
L.sec=($("#dns-secondary").value.trim()||(L.preset?L.preset[2]:""));
S.settings.dns={name:L.prim?L.presetName:"自动获取（DHCP）",
    primary:L.prim,secondary:L.prim?L.sec:""};
save();
render();
toast("DNS已保存："+S.settings.dns.name
    +(L.prim?" "+L.prim:""));
return null
}
function __fsh3139(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3140];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3142(L){
L.cmdEl=($("#dns-cmd"));
if(navigator.clipboard&&navigator.clipboard.writeText)
    navigator.clipboard.writeText(L.cmdEl.value).then(
     function(){toast("设置命令已复制，粘到管理员终端执行")},
     function(){L.cmdEl.select();toast("已选中命令，手动复制")});
   else{L.cmdEl.select();toast("已选中命令，手动复制")}
return null
}
function __fsh3141(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3142];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3144(L){
toast("正在测速各DNS，自动选最快…");
L.cands=(DNS_PRESETS.filter(function(p){return p[3]}));
L.results=([]);L.left=(L.cands.length);
L.cands.forEach(function(p){
    httpPing(p[3],2,function(times){
     L.results.push({name:p[0],primary:p[1],secondary:p[2],
      ms:times.length?Math.round(times.reduce(
       function(t,v){return t+v},0)/times.length):null});
     if(--L.left<=0){
      L.results.sort(function(x,y){
       return (x.ms==null?1e9:x.ms)-(y.ms==null?1e9:y.ms)});
      S.settings.dnsResults=L.results;
      var best=L.results.filter(function(r){return r.ms!=null})[0];
      if(best){S.settings.dns={name:best.name,primary:best.primary,
        secondary:best.secondary};save();render();
       toast("已自动设置最快DNS："+best.name+" "+best.primary
        +"（"+best.ms+" ms）")}
      else{save();render();toast("DNS测速全失败，检查网络后再试")}}})});
return null
}
function __fsh3143(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3144];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3146(L){
window._pingHost=L.el.getAttribute("data-v");
render();
return null
}
function __fsh3145(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3146];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3148(L){
L.host=($("#ping-host").value.trim());
if(!L.host){toast("填要连通测试的IP或网址");return null}
window._pingHost=L.host;
window._pingOut="正在连通测试 "+L.host+" …";
render();
L.url=(/^https?:\/\//.test(L.host)?L.host
    :(/^\d+\.\d+\.\d+\.\d+$/.test(L.host)?"http://"+L.host+"/":"https://"+L.host+"/"));
httpPing(L.url,4,function(times,blocked){
    window._pingOut=blocked
     ?"ping "+L.host+"\n浏览器拦截：https 页面测不了局域网 http 地址，这不是设备离线。"
      +"\n在电脑 cmd 里测：ping "+L.host+"\n时间 "+localToday()+" "+nowT()
     :"ping "+L.host+"\n"+pingSummary(times,4)
      +"\n时间 "+localToday()+" "+nowT();
    render();toast(blocked?"浏览器拦截，复制 连通测试 命令到电脑测"
     :times.length?"ping通了":"ping不通")});
return null
}
function __fsh3147(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3148];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3150(L){
window._netDevFilter=L.el.getAttribute("data-v");
render();
return null
}
function __fsh3149(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3150];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3152(L){
if(!Array.isArray(S.netDevices))S.netDevices=[];
L.ndName=($("#netdev-name").value.trim());
if(!L.ndName){toast("填设备名称");return null}
S.netDevices.push({id:uid("nd"),name:L.ndName,type:$("#netdev-type").value,
    ip:$("#netdev-ip").value.trim(),place:$("#netdev-place").value.trim(),
    status:""});
save();
render();
toast("设备已添加，点一键检测全部在线");
return null
}
function __fsh3151(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3152];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3154(L){
S.netDevices=(S.netDevices||[]).filter(function(d){return d.id!==L.id});
save();
render();
toast("设备已删除");
return null
}
function __fsh3153(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3154];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3156(L){
L.ndIp=(L.el.getAttribute("data-v"));L.ndNm=(L.el.getAttribute("data-name"));
toast("正在测试 "+L.ndNm+" "+L.ndIp+" …");
httpPing("http://"+L.ndIp+"/",2,function(times,blocked){
    toast(blocked?L.ndNm+" "+L.ndIp+"：浏览器拦截，https 页面测不了局域网，用电脑 连通测试 "+L.ndIp
     :L.ndNm+" "+L.ndIp+"："+pingSummary(times,2))});
return null
}
function __fsh3155(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3156];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3158(L){
L.jobs=([]);
(S.apDevices||[]).forEach(function(a){if(a.ip)L.jobs.push([a.ip,
    function(on){a.status=on?"online":"offline";
     a.lastSeen=localToday()+" "+nowT()}])});
(S.cameras||[]).forEach(function(c){if(c.ip)L.jobs.push([c.ip,
    function(on){c.netStatus=on?"online":"offline"}])});
(S.printers||[]).forEach(function(p){if(p.ip)L.jobs.push([p.ip,
    function(on){p.netStatus=on?"online":"offline"}])});
(S.netDevices||[]).forEach(function(d){if(d.ip)L.jobs.push([d.ip,
    function(on){d.status=on?"online":"offline"}])});
if(!L.jobs.length){toast("没有带IP的设备可检测");return null}
toast("正在检测 "+L.jobs.length+" 台设备在线…");
L.leftJobs=(L.jobs.length);L.blockedJobs=(0);
L.jobs.forEach(function(job){
    httpPing("http://"+job[0]+"/",1,function(times,blocked){
     if(blocked)L.blockedJobs++;else job[1](times.length>0);
     if(--L.leftJobs<=0){save();render();
      toast(L.blockedJobs
       ?"浏览器拦截：https 页面测不了局域网设备，没把设备标成离线。用本地版或电脑 连通测试 命令测"
       :"全部设备在线检测完成")}})});
return null
}
