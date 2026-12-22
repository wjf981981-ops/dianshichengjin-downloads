/* split-deep2: modules/members/13-members.js 第1481-2181行 (part 3/4), 须按 loader 顺序加载, 函数体逐字未改 */
function __fsc104546(__fsL104545){
__fsL104545.fail=function fail(it,why){__fsL104545.res.failed++;
  if(__fsL104545.res.reasons.length<20)__fsL104545.res.reasons.push("第"+it.rowNo+"行："+why)};
}
function __fsc104549(__fsL104545){
if(__fsL104545.__up.dup==="skip"){__fsL104545.__up.res.skipped++;return {__r:1,v:undefined};}
if(__fsL104545.d.phone&&__fsL104545.d.phone!==__fsL104545.ex.phone)__fsL104545.ex.phone=__fsL104545.d.phone;
if(__fsL104545.d.name)__fsL104545.ex.name=__fsL104545.d.name;
if(__fsL104545.d.tags)__fsL104545.ex.tags=__fsL104545.d.tags.split(/[,，、]/).map(function(x){return x.trim()}).filter(Boolean);
if(__fsL104545.d.company)__fsL104545.ex.company=__fsL104545.d.company;
if(__fsL104545.d.cardType)__fsL104545.ex.cardType=__fsL104545.d.cardType;
if(__fsL104545.d.level)__fsL104545.ex.level=__fsL104545.lv;
if(__fsL104545.bday)__fsL104545.ex.birthday=__fsL104545.bday;
if(__fsL104545.d.cardNo&&__fsL104545.d.cardNo!==__fsL104545.ex.cardNo
     &&!S.members.some(function(m){return m.cardNo===__fsL104545.d.cardNo}))
     __fsL104545.ex.cardNo=__fsL104545.d.cardNo;
}
function __fsc104550(__fsL104545){
if(__fsL104545.d.gender)__fsL104545.ex.gender=__fsL104545.d.gender;
if(__fsL104545.joined)__fsL104545.ex.joinedAt=__fsL104545.joined;
if(__fsL104545.d.source)__fsL104545.ex.source=__fsL104545.d.source;
if(__fsL104545.d.storeName)__fsL104545.ex.storeId=__fsL104545.impStoreId;
if(__fsL104545.impStatus)__fsL104545.ex.cardStatus=__fsL104545.impStatus;
if(__fsL104545.expireD)__fsL104545.ex.levelExpireAt=__fsL104545.expireD;
if(__fsL104545.d.note)__fsL104545.ex.note=__fsL104545.d.note;
if(__fsL104545.d.address)__fsL104545.ex.address=__fsL104545.d.address;
if(__fsL104545.d.giftBalance!==""&&__fsL104545.__up.dup!=="add")
     __fsL104545.ex.giftBalance=Math.min(__fsL104545.ex.balance,__fsL104545.giftBal);
if(__fsL104545.d.growth!==""&&__fsL104545.__up.dup!=="add")__fsL104545.ex.growth=__fsL104545.growthV;
}
function __fsc104551(__fsL104545){
if(__fsL104545.__up.dup==="overwrite"){
     __fsL104545.db=(Math.round((__fsL104545.bal-__fsL104545.ex.balance)*100)/100);__fsL104545.dp=(__fsL104545.pts-__fsL104545.ex.points);
     __fsL104545.ex.balance=__fsL104545.bal;__fsL104545.ex.points=__fsL104545.pts;__fsL104545.ex.totalSpent=__fsL104545.spent;
     __fsL104545.ex.giftBalance=Math.min(__fsL104545.bal,__fsL104545.ex.giftBalance||0);
     memberLedger(__fsL104545.ex,"导入覆盖",__fsL104545.db,__fsL104545.dp,"导入覆盖余额积分")}
    else if(__fsL104545.__up.dup==="add"){
     __fsL104545.ex.balance=Math.round((__fsL104545.ex.balance+__fsL104545.bal)*100)/100;
     __fsL104545.ex.giftBalance=Math.min(__fsL104545.ex.balance,(__fsL104545.ex.giftBalance||0)+__fsL104545.giftBal);
     __fsL104545.ex.growth=(__fsL104545.ex.growth||0)+__fsL104545.growthV;
     __fsL104545.ex.points+=__fsL104545.pts;__fsL104545.ex.totalSpent=(__fsL104545.ex.totalSpent||0)+__fsL104545.spent;
     memberLedger(__fsL104545.ex,"导入累加",__fsL104545.bal,__fsL104545.pts,"导入累加余额积分")}
    else memberLedger(__fsL104545.ex,"导入更新",0,0,"导入更新资料");
__fsL104545.__up.res.updated++;
return {__r:1,v:undefined};
}
function __fsc104553(__fsL104545){
if(__fsL104545.it.status==="invalid"){__fsL104545.__up.fail(__fsL104545.it,__fsL104545.it.reason);return {__r:1,v:undefined};}
__fsL104545.d=(__fsL104545.it.data);
__fsL104545.ex=(__fsL104545.d.cardNo
    ?S.members.filter(function(m){
      return String(m.cardNo||"").trim()===__fsL104545.d.cardNo})[0]
    :__fsL104545.d.phone?S.members.filter(function(m){return m.phone===__fsL104545.d.phone})[0]
    :null);
__fsL104545.lv=(S.memberLevels.some(function(l){return l.name===__fsL104545.d.level})
    ?__fsL104545.d.level:memberLevelsSorted()[0].name);
}
function __fsc104554(__fsL104545){
__fsL104545.bal=(Math.max(0,impNum(__fsL104545.d.balance)||0));__fsL104545.pts=(Math.max(0,parseInt(__fsL104545.d.points,10)||0));__fsL104545.spent=(Math.max(0,impNum(__fsL104545.d.totalSpent)||0));__fsL104545.bday=(impExcelDate(__fsL104545.d.birthday||""));__fsL104545.giftBal=(Math.min(__fsL104545.bal,Math.max(0,impNum(__fsL104545.d.giftBalance)||0)));__fsL104545.growthV=(Math.max(0,parseInt(__fsL104545.d.growth,10)||0));__fsL104545.joined=(impExcelDate(__fsL104545.d.joinedAt||""));__fsL104545.expireD=(impExcelDate(__fsL104545.d.levelExpireAt||""));__fsL104545.storeHit=((S.storeAccounts||[]).filter(function(x){
     return x.id===__fsL104545.d.storeName||x.storeName===__fsL104545.d.storeName
      ||x.name===__fsL104545.d.storeName})[0]);__fsL104545.impStoreId=(__fsL104545.storeHit?__fsL104545.storeHit.id:(S.currentStoreId||""));__fsL104545.impStatus=(["正常","挂失","冻结","注销"].indexOf(__fsL104545.d.cardStatus)>=0
     ?__fsL104545.d.cardStatus:"");
}
function __fsc104555(__fsL104545){
if(__fsL104545.ex){var __fso104552=__fsc104549(__fsL104545);if(!__fso104552)__fso104552=__fsc104550(__fsL104545);if(!__fso104552)__fso104552=__fsc104551(__fsL104545);if(__fso104552&&(__fso104552.__r||__fso104552.__b||__fso104552.__c))return __fso104552;}
}
function __fsc104556(__fsL104545){
__fsL104545.nm=({id:uid("m"),name:__fsL104545.d.name||("顾客"+(__fsL104545.d.phone?__fsL104545.d.phone.slice(-4):String(__fsL104545.d.cardNo).slice(-4))),
    phone:__fsL104545.d.phone,level:__fsL104545.lv,balance:__fsL104545.bal,points:__fsL104545.pts,totalSpent:__fsL104545.spent,
    cardNo:__fsL104545.d.cardNo&&!S.members.some(function(m){return m.cardNo===__fsL104545.d.cardNo})
     ?__fsL104545.d.cardNo:newCardNo(),
    cardStatus:__fsL104545.impStatus||"正常",birthday:__fsL104545.bday,
    source:__fsL104545.d.source||"导入",joinedAt:__fsL104545.joined||today(),
    storeId:__fsL104545.impStoreId,coupon:null,coupons:[],
    gender:__fsL104545.d.gender||"",giftBalance:__fsL104545.giftBal,growth:__fsL104545.growthV,
    levelExpireAt:__fsL104545.expireD,note:__fsL104545.d.note||"",address:__fsL104545.d.address||"",
    tags:(__fsL104545.d.tags||"").split(/[,，、]/).map(function(x){return x.trim()}).filter(Boolean),
    company:__fsL104545.d.company||"",cardType:__fsL104545.d.cardType||"个人卡",cards:[],
    familyPhones:[],blacklist:false});
S.members.unshift(__fsL104545.nm);
memberLedger(__fsL104545.nm,"导入开卡",__fsL104545.bal,__fsL104545.pts,"文件导入");
__fsL104545.__up.res.added++
}
function __fsd104548(Lup,__this,__args,it){var __fsL104545={__up:Lup,__this:__this,__args:__args};__fsL104545.it=it;var __hs=[__fsc104553,__fsc104554,__fsc104555,__fsc104556];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104545);if(__o&&__o.__r)return __o.v}}
function __fsp104547(__fsL104545){return (function (it){return __fsd104548(__fsL104545,this,arguments,it)})}
function __fsc104557(__fsL104545){
ensureMemberCfg();
void((__fsL104545.an.items).forEach(__fsp104547(__fsL104545)));
log("会员导入","新增"+__fsL104545.res.added+" 更新"+__fsL104545.res.updated
   +" 跳过"+__fsL104545.res.skipped+" 失败"+__fsL104545.res.failed)
}
function __fsc104561(__fsL104545){
if(__fsL104545.it.status==="invalid"){__fsL104545.__up.fail(__fsL104545.it,__fsL104545.it.reason);return {__r:1,v:undefined};}
if(__fsL104545.it.status==="dup"&&__fsL104545.__up.dup!=="issue"){__fsL104545.__up.res.skipped++;return {__r:1,v:undefined};}
__fsL104545.d=(__fsL104545.it.data);
__fsL104545.d.phone=couponImpNormPhone(__fsL104545.d.phone);
__fsL104545.d.cardNo=String(__fsL104545.d.cardNo||"").trim();
__fsL104545.found2=(couponImpFindMember(__fsL104545.d));__fsL104545.mem=(__fsL104545.found2.mem);
if(!__fsL104545.mem){__fsL104545.__up.fail(__fsL104545.it,__fsL104545.found2.error||"找不到会员，跳过不发");return {__r:1,v:undefined};}
__fsL104545.count=(Math.min(100,Math.max(1,parseInt(__fsL104545.d.count,10)||1)));
}
function __fsc104562(__fsL104545){
if(__fsL104545.__up.imp.kind==="couponPhones"){
    __fsL104545.tpl=(S.coupons.filter(function(c){return c.id===__fsL104545.__up.imp.couponId})[0]);
    if(!__fsL104545.tpl||!__fsL104545.tpl.on){__fsL104545.__up.fail(__fsL104545.it,"优惠券不存在或已关闭");return {__r:1,v:undefined};}
    __fsL104545.can=(Math.min(__fsL104545.count,__fsL104545.tpl.stock||0));
    if(__fsL104545.can<1){__fsL104545.__up.fail(__fsL104545.it,"库存不足（剩 "+(__fsL104545.tpl.stock||0)+" 张）");return {__r:1,v:undefined};}
    __fsL104545.got=(couponImpIssue(__fsL104545.mem,__fsL104545.tpl,__fsL104545.can,""));
    __fsL104545.__up.res.added+=__fsL104545.got;
    if(__fsL104545.got<__fsL104545.count)__fsL104545.__up.fail(__fsL104545.it,"库存只够发 "+__fsL104545.got+" 张，少发 "+(__fsL104545.count-__fsL104545.got)+" 张");
    return {__r:1,v:undefined};}
__fsL104545.parsed=(couponImpParse(__fsL104545.d));
__fsL104545.name=(String(__fsL104545.d.name).trim());
__fsL104545.tpl2=(couponImpFindTpl(__fsL104545.name,__fsL104545.parsed)||couponImpMakeTpl(__fsL104545.name,__fsL104545.parsed));
if(!__fsL104545.tpl2.on){__fsL104545.__up.fail(__fsL104545.it,"同名券已关闭，先启用再发");return {__r:1,v:undefined};}
__fsL104545.tpl2.stock=(__fsL104545.tpl2.stock||0)+__fsL104545.count;
__fsL104545.__up.res.added+=couponImpIssue(__fsL104545.mem,__fsL104545.tpl2,__fsL104545.count,__fsL104545.parsed.expireAt)
}
function __fsd104560(Lup,__this,__args,it){var __fsL104545={__up:Lup,__this:__this,__args:__args};__fsL104545.it=it;var __hs=[__fsc104561,__fsc104562];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104545);if(__o&&__o.__r)return __o.v}}
function __fsp104559(__fsL104545){return (function (it){return __fsd104560(__fsL104545,this,arguments,it)})}
function __fsc104563(__fsL104545){
ensureMemberCfg();
ensureMarketingCfg();
void((__fsL104545.an.items).forEach(__fsp104559(__fsL104545)));
log("会员优惠券导入","发券"+__fsL104545.res.added+" 跳过"+__fsL104545.res.skipped
   +" 失败"+__fsL104545.res.failed)
}
function __fsc104567(__fsL104545){
if(__fsL104545.it.status==="invalid"){__fsL104545.__up.fail(__fsL104545.it,__fsL104545.it.reason);return {__r:1,v:undefined};}
__fsL104545.d=(__fsL104545.it.data);
__fsL104545.ex=(S.dishes.filter(function(x){return x.name===__fsL104545.d.name})[0]);
if(__fsL104545.ex&&__fsL104545.__up.dup==="skip"){__fsL104545.__up.res.skipped++;return {__r:1,v:undefined};}
__fsL104545.cat=(__fsL104545.d.cat||S.cats[0]||"热菜");
if(S.cats.indexOf(__fsL104545.cat)<0)S.cats.push(__fsL104545.cat);
__fsL104545.price=(impNum(__fsL104545.d.price));__fsL104545.mp=(impNum(__fsL104545.d.memberPrice));
__fsL104545.soldout=(/沽清|下架|停售|售罄/.test(__fsL104545.d.status||""));
}
function __fsc104568(__fsL104545){
__fsL104545.vals=({cat:__fsL104545.cat,taste:__fsL104545.d.taste||"",method:__fsL104545.d.method||"",
    unit:__fsL104545.d.unit||"份",station:__fsL104545.d.station||"",barcode:__fsL104545.d.barcode||"",
    specSmall:impNum(__fsL104545.d.specSmall)||0,specMid:impNum(__fsL104545.d.specMid)||0,
    specLarge:impNum(__fsL104545.d.specLarge)||0,cost:impNum(__fsL104545.d.cost)||0});
}
function __fsc104569(__fsL104545){
if(__fsL104545.ex&&__fsL104545.__up.dup==="update"){
    Object.keys(__fsL104545.vals).forEach(function(k){if(__fsL104545.vals[k]!==""&&__fsL104545.vals[k]!==0)__fsL104545.ex[k]=__fsL104545.vals[k]});
    if(__fsL104545.price!=null)__fsL104545.ex.price=__fsL104545.price;
    if(__fsL104545.mp!=null)__fsL104545.ex.member=__fsL104545.mp;
    if(__fsL104545.d.status)__fsL104545.ex.soldout=__fsL104545.soldout;
    __fsL104545.__up.res.updated++;return {__r:1,v:undefined};}
S.dishes.push(Object.assign({id:uid("d"),name:__fsL104545.d.name,
    price:__fsL104545.price==null?0:__fsL104545.price,member:__fsL104545.mp==null?(__fsL104545.price==null?0:__fsL104545.price):__fsL104545.mp,
    soldout:__fsL104545.soldout},__fsL104545.vals));
__fsL104545.__up.res.added++
}
function __fsd104566(Lup,__this,__args,it){var __fsL104545={__up:Lup,__this:__this,__args:__args};__fsL104545.it=it;var __hs=[__fsc104567,__fsc104568,__fsc104569];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104545);if(__o&&__o.__r)return __o.v}}
function __fsp104565(__fsL104545){return (function (it){return __fsd104566(__fsL104545,this,arguments,it)})}
function __fsc104570(__fsL104545){
void((__fsL104545.an.items).forEach(__fsp104565(__fsL104545)));
log("菜品导入","新增"+__fsL104545.res.added+" 更新"+__fsL104545.res.updated
   +" 跳过"+__fsL104545.res.skipped+" 失败"+__fsL104545.res.failed)
}
function __fsp104575(__fsL104545){return (__fsL104545.impCat2||"其他")}
function __fsp104576(__fsL104545){return (__fsL104545.impCat1||"")}
function __fsp104577(__fsL104545){return (__fsL104545.impCat2||"")}
function __fsp104578(__fsL104545){return (__fsL104545.impCat3||"")}
function __fsp104579(__fsL104545){return (__fsL104545.first.unit||"斤")}
function __fsp104580(__fsL104545){return (impNum(__fsL104545.first.warn)||0)}
function __fsp104581(__fsL104545){return (impNum(__fsL104545.first.cost)||0)}
function __fsp104582(__fsL104545){return (__fsL104545.first.supplier||"")}
function __fsp104583(__fsL104545){return (__fsL104545.first.location||"")}
function __fsp104584(__fsL104545){return (__fsL104545.first.warehouse||"后厨仓")}
function __fsp104585(__fsL104545){return (__fsL104545.first.barcode||"")}
function __fsp104586(__fsL104545){return (impNum(__fsL104545.first.maxQty)||0)}
function __fsp104587(__fsL104545){return (__fsL104545.first.buyUnit||"")}
function __fsp104588(__fsL104545){return (impNum(__fsL104545.first.buyRate)||1)}
function __fsp104589(__fsL104545){return (impNum(__fsL104545.first.shelfDays)||0)}
function __fsp104574(__fsL104545){return (({id:(uid("s")),name:(__fsL104545.name),cat:__fsp104575(__fsL104545),qty:(0),cat1:__fsp104576(__fsL104545),cat2:__fsp104577(__fsL104545),cat3:__fsp104578(__fsL104545),unit:__fsp104579(__fsL104545),warn:__fsp104580(__fsL104545),cost:__fsp104581(__fsL104545),supplier:__fsp104582(__fsL104545),expire:(""),location:__fsp104583(__fsL104545),warehouse:__fsp104584(__fsL104545),barcode:__fsp104585(__fsL104545),maxQty:__fsp104586(__fsL104545),buyUnit:__fsp104587(__fsL104545),buyRate:__fsp104588(__fsL104545),shelfDays:__fsp104589(__fsL104545),loss:(0),batches:([])}))}
function __fsc104590(__fsL104545){
void((__fsL104545.ex = __fsp104574(__fsL104545)));
if(!__fsL104545.ex.cat1){__fsL104545.ex.cat1="";__fsL104545.ex.cat2="";__fsL104545.ex.cat3=""}
S.inventory.push(__fsL104545.ex);
invCatMigrate(__fsL104545.ex);
if(__fsL104545.impCat1){__fsL104545.ex.cat1=__fsL104545.impCat1;__fsL104545.ex.cat2=__fsL104545.impCat2||__fsL104545.ex.cat2;
     __fsL104545.ex.cat3=__fsL104545.impCat3||__fsL104545.ex.cat3;__fsL104545.ex.cat=__fsL104545.ex.cat2;
     stockCatAdd(__fsL104545.ex.cat1,__fsL104545.ex.cat2,__fsL104545.ex.cat3)}
__fsL104545.__up.res.added++
}
function __fsc104592(__fsL104545){
if(__fsL104545.impCat1){__fsL104545.ex.cat1=__fsL104545.impCat1;__fsL104545.ex.cat2=__fsL104545.impCat2||__fsL104545.ex.cat2;
     __fsL104545.ex.cat3=__fsL104545.impCat3||__fsL104545.ex.cat3;__fsL104545.ex.cat=__fsL104545.ex.cat2;
     stockCatAdd(__fsL104545.ex.cat1,__fsL104545.ex.cat2,__fsL104545.ex.cat3)}
    else if(__fsL104545.impCat2){__fsL104545.ex.cat=__fsL104545.impCat2;__fsL104545.ex.cat1="";__fsL104545.ex.cat2="";
     invCatMigrate(__fsL104545.ex)}
if(__fsL104545.first.unit)__fsL104545.ex.unit=__fsL104545.first.unit;
if(__fsL104545.first.warehouse)__fsL104545.ex.warehouse=__fsL104545.first.warehouse;
if(__fsL104545.first.supplier)__fsL104545.ex.supplier=__fsL104545.first.supplier;
if(__fsL104545.first.location)__fsL104545.ex.location=__fsL104545.first.location;
if(__fsL104545.first.barcode)__fsL104545.ex.barcode=__fsL104545.first.barcode;
if(__fsL104545.first.warn!=="")__fsL104545.ex.warn=impNum(__fsL104545.first.warn)||0;
}
function __fsc104593(__fsL104545){
if(__fsL104545.first.maxQty!==""&&__fsL104545.first.maxQty!=null)
     __fsL104545.ex.maxQty=impNum(__fsL104545.first.maxQty)||0;
if(__fsL104545.first.buyUnit)__fsL104545.ex.buyUnit=__fsL104545.first.buyUnit;
if(__fsL104545.first.buyRate!==""&&__fsL104545.first.buyRate!=null)
     __fsL104545.ex.buyRate=impNum(__fsL104545.first.buyRate)||1;
if(__fsL104545.first.shelfDays!==""&&__fsL104545.first.shelfDays!=null)
     __fsL104545.ex.shelfDays=impNum(__fsL104545.first.shelfDays)||0;
__fsL104545.__up.res.updated++
}
function __fsc104595(__fsL104545){
__fsL104545.rows=(__fsL104545.__up.grouped[__fsL104545.name]);__fsL104545.first=(__fsL104545.rows[0].data);
__fsL104545.ex=(invByName(__fsL104545.name));
if(__fsL104545.ex&&__fsL104545.__up.dup==="skip"){__fsL104545.__up.res.skipped+=__fsL104545.rows.length;return {__r:1,v:undefined};}
if(__fsL104545.first.supplier&&!S.suppliers.some(function(s){
     return s.name===__fsL104545.first.supplier}))
    S.suppliers.push({id:uid("sup"),name:__fsL104545.first.supplier,contact:"",
     phone:"",cats:__fsL104545.first.cat||"",terms:""});
if(__fsL104545.first.warehouse&&S.warehouses.indexOf(__fsL104545.first.warehouse)<0)
    S.warehouses.push(__fsL104545.first.warehouse);
__fsL104545.catParts=(String(__fsL104545.first.cat||"").split(/[/／>＞]/)
    .map(function(x){return x.trim()}).filter(Boolean));
__fsL104545.impCat1=(__fsL104545.first.cat1||(__fsL104545.catParts.length>1?__fsL104545.catParts[0]:""));
__fsL104545.impCat2=(__fsL104545.first.cat2||(__fsL104545.catParts.length>1?__fsL104545.catParts[1]
    :__fsL104545.catParts[0]||""));
__fsL104545.impCat3=(__fsL104545.first.cat3||(__fsL104545.catParts.length>2?__fsL104545.catParts[2]:""));
}
function __fsc104596(__fsL104545){
if(!__fsL104545.ex){var __fso104591=__fsc104590(__fsL104545);if(__fso104591&&(__fso104591.__r||__fso104591.__b||__fso104591.__c))return __fso104591;}else{var __fso104594=__fsc104592(__fsL104545);if(!__fso104594)__fso104594=__fsc104593(__fsL104545);if(__fso104594&&(__fso104594.__r||__fso104594.__b||__fso104594.__c))return __fso104594;}
if(__fsL104545.__up.dup==="reset")__fsL104545.ex.batches=[];
__fsL104545.totalQty=(0);
}
function __fsc104597(__fsL104545){
__fsL104545.rows.forEach(function(it){
    var q=impNum(it.data.qty)||0;
    if(q>0){invAdd(__fsL104545.ex,q,impNum(it.data.cost)||0,
      impExcelDate(it.data.expire||""),
      it.data.warehouse||__fsL104545.ex.warehouse);__fsL104545.totalQty+=q}});
stockLedgerAdd(__fsL104545.__up.dup==="reset"?"导入更新":"入库",__fsL104545.ex,
    Math.round(__fsL104545.totalQty*100)/100,"文件导入（"+__fsL104545.rows.length+" 行）")
}
function __fsd104573(Lup,__this,__args,name){var __fsL104545={__up:Lup,__this:__this,__args:__args};__fsL104545.name=name;var __hs=[__fsc104595,__fsc104596,__fsc104597];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104545);if(__o&&__o.__r)return __o.v}}
function __fsp104572(__fsL104545){return (function (name){return __fsd104573(__fsL104545,this,arguments,name)})}
function __fsc104598(__fsL104545){
ensureStockCfg();
__fsL104545.grouped=({});
__fsL104545.an.items.forEach(function(it){
   if(it.status==="invalid"){__fsL104545.fail(it,it.reason);return}
   (__fsL104545.grouped[it.data.name]=__fsL104545.grouped[it.data.name]||[]).push(it)});
void((Object.keys(__fsL104545.grouped)).forEach(__fsp104572(__fsL104545)));
log("库存导入","新增原料"+__fsL104545.res.added+" 更新"+__fsL104545.res.updated
   +" 跳过"+__fsL104545.res.skipped+" 失败"+__fsL104545.res.failed)
}
function __fsc104600(__fsL104545){
if(__fsL104545.imp.kind==="dish"){var __fso104571=__fsc104570(__fsL104545);if(__fso104571&&(__fso104571.__r||__fso104571.__b||__fso104571.__c))return __fso104571;}else{var __fso104599=__fsc104598(__fsL104545);if(__fso104599&&(__fso104599.__r||__fso104599.__b||__fso104599.__c))return __fso104599;}
}
function __fsc104602(__fsL104545){
if(__fsL104545.imp.kind==="memberCoupon"||__fsL104545.imp.kind==="couponPhones"){var __fso104564=__fsc104563(__fsL104545);if(__fso104564&&(__fso104564.__r||__fso104564.__b||__fso104564.__c))return __fso104564;}else{var __fso104601=__fsc104600(__fsL104545);if(__fso104601&&(__fso104601.__r||__fso104601.__b||__fso104601.__c))return __fso104601;}
}
function __fsc104604(__fsL104545){
__fsL104545.imp=(window._imp);__fsL104545.an=(impAnalyze());__fsL104545.dup=(__fsL104545.imp.dup);
__fsL104545.res=({added:0,updated:0,skipped:0,failed:0,reasons:[]});
if(__fsL104545.imp.kind==="member"){var __fso104558=__fsc104557(__fsL104545);if(__fso104558&&(__fso104558.__r||__fso104558.__b||__fso104558.__c))return __fso104558;}else{var __fso104603=__fsc104602(__fsL104545);if(__fso104603&&(__fso104603.__r||__fso104603.__b||__fso104603.__c))return __fso104603;}
save();
render();
showModal("<h2>"+IMP_DEFS[__fsL104545.imp.kind].title+"结果</h2>"
  +'<p style="line-height:2">'
  +((__fsL104545.imp.kind==="memberCoupon"||__fsL104545.imp.kind==="couponPhones")?"发券":"新增")
  +' <b>'+__fsL104545.res.added+"</b> · 更新 <b>"+__fsL104545.res.updated
  +"</b> · 跳过 <b>"+__fsL104545.res.skipped+"</b> · 失败 <b>"+__fsL104545.res.failed+"</b></p>"
  +(__fsL104545.res.reasons.length?'<p class="muted">失败原因：<br>'
    +__fsL104545.res.reasons.map(esc).join("<br>")+"</p>":"")
  +'<div class="foot"><button class="btn pri big" data-act="close">完成</button></div>');
window._imp=null
}
function impApply(){var __fsL104545={__this:this,__args:arguments};var __hs=[__fsc104546,__fsc104604];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104545);if(__o&&__o.__r)return __o.v}}
/* 会员导入模板设置：字段勾选顺序、必填、示例行、重复处理、Excel/CSV 下载 */
function memberImportTpl(){
 if(!S.memberImportTpl)S.memberImportTpl={order:null,on:{},required:{},
  example:true,dup:"skip"};
 var t=S.memberImportTpl,keys=IMP_DEFS.member.fields.map(function(f){return f[0]});
 var tplKeys=IMP_DEFS.member.tpl||keys;
 if(t.v!==4){t.v=4;t.order=tplKeys.concat(keys.filter(function(k){
   return tplKeys.indexOf(k)<0}));
  keys.forEach(function(k){t.on[k]=tplKeys.indexOf(k)>=0})}
 if(!Array.isArray(t.order))t.order=tplKeys.slice();
 keys.forEach(function(k){
  if(t.order.indexOf(k)<0)t.order.push(k);
  if(t.on[k]==null)t.on[k]=tplKeys.indexOf(k)>=0;
  if(t.required[k]==null)t.required[k]=(k==="phone"||k==="cardNo")});
 t.required.phone=true;t.on.phone=true;
 t.required.cardNo=true;t.on.cardNo=true;
 return t}
function memberImportFields(){
 var t=memberImportTpl();
 return t.order.filter(function(k){return t.on[k]}).map(function(k){
  return IMP_DEFS.member.fields.filter(function(f){return f[0]===k})[0]})
  .filter(Boolean)}
var IMP_EXAMPLE={name:"王先生",phone:"13800001111",level:"银卡",balance:"200",
 points:"300",totalSpent:"1500",birthday:"1990-05-20",cardNo:"100001",
 tags:"常客",company:"",cardType:"个人卡",gender:"男",joinedAt:"2026-01-01 10:30",
 source:"扫码办会员",storeName:"",giftBalance:"20",growth:"500",
 cardStatus:"正常",levelExpireAt:"2027-01-01",note:"",address:""};
function memberImportTplHtml(){
 var t=memberImportTpl();
 var h='<div style="margin-top:16px;padding-top:14px;border-top:1px solid var(--line)">'
  +'<b>导入模板设置</b>'
  +'<p class="muted">勾选要导入的字段、调顺序、设必填，下载的模板按这个生成；'
  +'手机号和会员卡号至少填一项（红色标注）；卡号六位数字，不填自动生成（100001起）；同号多个会员填不同卡号区分；'
  +'两项都空的行标为错误行不导入。</p>'
  +'<div style="overflow-x:auto"><table><tr><th>顺序</th><th>字段</th><th>导入</th>'
  +"<th>必填</th><th>示例</th></tr>"
  +t.order.map(function(k,i){
    var f=IMP_DEFS.member.fields.filter(function(x){return x[0]===k})[0];
    if(!f)return "";
    return "<tr><td>"+(i+1)+"</td><td><b"
     +(t.required[k]?' style="color:#d92d20"':"")+">"
     +esc(f[1].replace("（必填）",""))+(t.required[k]?" *":"")+"</b></td>"
     +'<td><label class="switch"><input type="checkbox" data-imp-on="'+k+'"'
     +(t.on[k]?" checked":"")+((k==="phone"||k==="cardNo")?" disabled":"")+"> 导入</label></td>"
     +'<td><label class="switch"><input type="checkbox" data-imp-req="'+k+'"'
     +(t.required[k]?" checked":"")+((k==="phone"||k==="cardNo")?" disabled":"")
     +"> "+((k==="phone"||k==="cardNo")?"二选一必填":"必填")+"</label></td>"
     +"<td>"+esc(IMP_EXAMPLE[k]||"")+"</td>"
     +'<td><button class="mini imp-move" data-act="imp-tpl-up" data-id="'+k+'" aria-label="上移">↑</button>'
     +'<button class="mini imp-move" data-act="imp-tpl-down" data-id="'+k+'" aria-label="下移">↓</button></td></tr>'}).join("")
  +"</table></div>"
  +'<div class="row" style="margin-top:12px;flex-wrap:wrap">'
  +'<label class="switch"><input type="checkbox" id="imp-tpl-example"'
  +(t.example?" checked":"")+"> 模板带示例行</label>"
  +'<label>重复手机号默认处理 <select id="imp-tpl-dup" aria-label="重复手机号默认处理">'
  +IMP_DEFS.member.dup.map(function(o){
    return '<option value="'+o[0]+'"'+(t.dup===o[0]?" selected":"")+">"+o[1]+"</option>"}).join("")
  +"</select></label>"
  +'<button class="btn pri" data-act="imp-tpl-save">保存模板设置</button>'
  +'<button class="btn" data-act="member-import-template">下载模板 CSV</button>'
  +'<button class="btn teal" data-act="member-import-template-xlsx">下载模板 Excel</button>'
  +"</div></div>";
 return h}
function impTplRead(){
 var t=memberImportTpl();
 $$("[data-imp-on]").forEach(function(e){
  t.on[e.getAttribute("data-imp-on")]=e.checked});
 $$("[data-imp-req]").forEach(function(e){
  t.required[e.getAttribute("data-imp-req")]=e.checked});
 var ex=document.getElementById("imp-tpl-example");
 if(ex)t.example=ex.checked;
 var dup=document.getElementById("imp-tpl-dup");
 if(dup)t.dup=dup.value;
 t.on.phone=true;t.required.phone=true;
 t.on.cardNo=true;t.required.cardNo=true;
 return t}
function impTplRows(){
 var t=impTplRead(),fields=memberImportFields();
 var rows=[fields.map(function(f){
   return f[1].replace("（必填）","")+(t.required[f[0]]?"*":"")}),
  ["提示：手机号和会员卡号至少填一项（红色标注）；卡号六位数字，不填自动生成（100001起）；同号多个会员填不同卡号区分；一个卡号只对应一个会员卡；余额积分按行记；本行不用删，导入自动跳过"]];
 if(t.example){
  rows.push(fields.map(function(f){return IMP_EXAMPLE[f[0]]||""}));
  var ex2=Object.assign({},IMP_EXAMPLE,{name:"李女士",phone:"13900002222",cardNo:"100002",
   level:"普通",balance:"0",points:"100",totalSpent:"0",birthday:"1995-08-08",
   tags:"新客"});
  rows.push(fields.map(function(f){return ex2[f[0]]||""}))}
 return rows}
function impCsvCell(v){
 v=String(v==null?"":v);
 return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}
/* 真 xlsx：store 方式 zip + inlineStr 工作表 */
function impCrc32(bytes){
 var table=impCrc32._t;
 if(!table){table=[];
  for(var n=0;n<256;n++){var c=n;
   for(var k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;
   table[n]=c>>>0}
  impCrc32._t=table}
 var crc=0xFFFFFFFF;
 for(var i=0;i<bytes.length;i++)
  crc=table[(crc^bytes[i])&0xFF]^(crc>>>8);
 return (crc^0xFFFFFFFF)>>>0}
function impZipStore(files){
 var enc=new TextEncoder(),chunks=[],central=[],offset=0;
 function u16(v){return[v&255,(v>>>8)&255]}
 function u32(v){return[v&255,(v>>>8)&255,(v>>>16)&255,(v>>>24)&255]}
 files.forEach(function(f){
  var name=enc.encode(f.name),data=enc.encode(f.text),crc=impCrc32(data);
  var local=[].concat(u32(0x04034b50),u16(20),u16(0x0800),u16(0),u16(0),u16(0),
   u32(crc),u32(data.length),u32(data.length),u16(name.length),u16(0));
  chunks.push(new Uint8Array(local),name,data);
  var cen=[].concat(u32(0x02014b50),u16(20),u16(20),u16(0x0800),u16(0),u16(0),
   u16(0),u32(crc),u32(data.length),u32(data.length),u16(name.length),u16(0),
   u16(0),u16(0),u16(0),u32(0),u32(offset));
  central.push(new Uint8Array(cen),name);
  offset+=local.length+name.length+data.length});
 var cenSize=central.reduce(function(s,c){return s+c.length},0);
 var end=new Uint8Array([].concat(u32(0x06054b50),u16(0),u16(0),
  u16(files.length),u16(files.length),u32(cenSize),u32(offset),u16(0)));
 return new Blob(chunks.concat(central,[end]),
  {type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"})}
function impXmlEsc(v){
 return String(v==null?"":v).replace(/&/g,"&amp;").replace(/</g,"&lt;")
  .replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
function impDownloadXlsxFromCsv(csv,filename){
 var rows=[],row=[],cur="",q=false;
 csv=String(csv||"").replace(/^\ufeff/,"");
 for(var i=0;i<csv.length;i++){var ch=csv[i];
  if(q){if(ch==='"'){if(csv[i+1]==='"'){cur+='"';i++}else q=false}else cur+=ch}
  else if(ch==='"')q=true;
  else if(ch===","){row.push(cur);cur=""}
  else if(ch==="\n"){row.push(cur);rows.push(row);row=[];cur=""}
  else if(ch!=="\r")cur+=ch}
 if(cur!==""||row.length){row.push(cur);rows.push(row)}
 rows=rows.map(function(r){return r.map(function(v){
  return /^-?\d+(\.\d+)?$/.test(v)?parseFloat(v):v})});
 impDownloadXlsx(rows,filename)}
function __fsc104606(__fsL104605){
__fsL104605.colName=function colName(i){var s="";i++;
  while(i>0){var m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=Math.floor((i-1)/26)}
  return s};
}
function __fsc104607(__fsL104605){
__fsL104605.opts=__fsL104605.opts||{};
__fsL104605.nCol=(Math.max.apply(null,__fsL104605.rows.map(function(r){return r.length}).concat([1])));
__fsL104605.widths=([]);
for(__fsL104605.wi=(0);__fsL104605.wi<__fsL104605.nCol;__fsL104605.wi++){__fsL104605.mw=(8);
  __fsL104605.rows.forEach(function(r,ri){var v=r[__fsL104605.wi];if(v==null)return;
   if(ri===0&&__fsL104605.opts.titleRows)return;
   var t=String(v),w=0;t.split("").forEach(function(ch){w+=ch.charCodeAt(0)>255?2:1});
   __fsL104605.mw=Math.max(__fsL104605.mw,Math.min(42,w+2))});__fsL104605.widths.push(__fsL104605.mw)}
__fsL104605.hdr=(__fsL104605.opts.headerRow!=null?__fsL104605.opts.headerRow:0);
}
function __fsc104608(__fsL104605){
__fsL104605.sheet=('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
  +'<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
  +'<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>'
  +'<sheetViews><sheetView workbookViewId="0"><pane ySplit="'+(__fsL104605.hdr+1)
  +'" topLeftCell="A'+(__fsL104605.hdr+2)+'" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>'
  +'<sheetFormatPr defaultRowHeight="18"/><cols>'
  +__fsL104605.widths.map(function(w,i){return '<col min="'+(i+1)+'" max="'+(i+1)
   +'" width="'+w+'" customWidth="1"/>'}).join("")+"</cols>"
  +"<sheetData>"
  +__fsL104605.rows.map(function(r,ri){
    var isTitle=__fsL104605.opts.titleRows&&ri===0,isHead=ri===__fsL104605.hdr,
     isTotal=ri>__fsL104605.hdr&&/^(累计|合计|总计)/.test(String(r[1]||r[0]||""));
    return '<row r="'+(ri+1)+'"'+(isTitle?' ht="26" customHeight="1"':"")+'>'
     +r.map(function(c,ci){
      var req=ri===0&&/\*$/.test(String(c||""));
      var st=req?1:isTitle?2:isHead?3:isTotal?5:0;
      if(typeof c==="number"&&isFinite(c))
       return '<c r="'+__fsL104605.colName(ci)+(ri+1)+'" s="'+(isHead||isTotal?st:4)+'"><v>'
        +(Math.round(c*100)/100)+"</v></c>";
      return '<c r="'+__fsL104605.colName(ci)+(ri+1)+'" s="'+st
       +'" t="inlineStr"><is><t>'
       +impXmlEsc(c)+"</t></is></c>"}).join("")+"</row>"}).join("")
  +"</sheetData>"
  +(__fsL104605.opts.titleRows?'<mergeCells count="1"><mergeCell ref="A1:'
   +__fsL104605.colName(__fsL104605.nCol-1)+'1"/></mergeCells>':"")
  +'<pageSetup orientation="landscape" paperSize="9" fitToWidth="1" fitToHeight="0"/>'
  +'</worksheet>');
__fsL104605.blob=(impZipStore([
  {name:"[Content_Types].xml",text:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
   +'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
   +'<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
   +'<Default Extension="xml" ContentType="application/xml"/>'
   +'<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
   +'<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.worksheet+xml"/>'
   +'<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
   +"</Types>"},
  {name:"_rels/.rels",text:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
   +'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
   +'<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>'
   +"</Relationships>"},
  {name:"xl/workbook.xml",text:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
   +'<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" '
   +'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
   +'<sheets><sheet name="'+impXmlEsc(String(__fsL104605.sheetName||"报表").slice(0,31))+'" sheetId="1" r:id="rId1"/></sheets></workbook>'},
  {name:"xl/_rels/workbook.xml.rels",text:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
   +'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
   +'<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>'
   +'<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
   +"</Relationships>"},
  {name:"xl/styles.xml",text:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
   +'<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
   +'<numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0.00"/></numFmts>'
   +'<fonts count="5"><font><sz val="11"/><name val="Calibri"/></font>'
   +'<font><b/><sz val="11"/><color rgb="FFFF0000"/><name val="Calibri"/></font>'
   +'<font><b/><sz val="16"/><name val="Calibri"/></font>'
   +'<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>'
   +'<font><b/><sz val="11"/><name val="Calibri"/></font></fonts>'
   +'<fills count="5"><fill><patternFill patternType="none"/></fill>'
   +'<fill><patternFill patternType="gray125"/></fill>'
   +'<fill><patternFill patternType="solid"><fgColor rgb="FFFFE4E2"/>'
   +'<bgColor rgb="FFFFE4E2"/></patternFill></fill>'
   +'<fill><patternFill patternType="solid"><fgColor rgb="FF3A2E14"/>'
   +'<bgColor rgb="FF3A2E14"/></patternFill></fill>'
   +'<fill><patternFill patternType="solid"><fgColor rgb="FFF3E8CC"/>'
   +'<bgColor rgb="FFF3E8CC"/></patternFill></fill></fills>'
   +'<borders count="2"><border/>'
   +'<border><left style="thin"><color rgb="FFB9A77C"/></left>'
   +'<right style="thin"><color rgb="FFB9A77C"/></right>'
   +'<top style="thin"><color rgb="FFB9A77C"/></top>'
   +'<bottom style="thin"><color rgb="FFB9A77C"/></bottom></border></borders>'
   +'<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
   +'<cellXfs count="6"><xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1"/>'
   +'<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>'
   +'<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>'
   +'<xf numFmtId="0" fontId="3" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>'
   +'<xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>'
   +'<xf numFmtId="164" fontId="4" fillId="4" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"/></cellXfs>'
   +"</styleSheet>"},
  {name:"xl/worksheets/sheet1.xml",text:__fsL104605.sheet}]));
__fsL104605.a=(document.createElement("a"));
__fsL104605.a.href=URL.createObjectURL(__fsL104605.blob);
__fsL104605.a.download=__fsL104605.filename;
__fsL104605.a.click();
setTimeout(function(){URL.revokeObjectURL(__fsL104605.a.href)},2000)
}
function impDownloadXlsx(rows,filename,sheetName,opts){var __fsL104605={__this:this,__args:arguments};__fsL104605.rows=rows;__fsL104605.filename=filename;__fsL104605.sheetName=sheetName;__fsL104605.opts=opts;var __hs=[__fsc104606,__fsc104607,__fsc104608];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104605);if(__o&&__o.__r)return __o.v}}
function memberImportExportHtml(){
 return '<div class="card" id="memberImportExport" style="border:1.5px solid var(--primary)">'
  +'<h3 style="font-size:19px">会员导入</h3>'
  +'<p class="muted">先下载模板照格式填，或直接选已有的 Excel/CSV 文件：导入前可核对字段对应、预览每一行，并选重复手机号怎么处理（跳过/更新资料/覆盖余额积分/累加）。</p>'
  +'<p class="muted">手机号和会员卡号至少填一项（红色标注），同号多个会员填不同卡号区分；一个卡号只对应一个会员卡；余额积分按行记。</p>'
  +'<div class="row">'
  +'<label class="btn pri big">导入会员（Excel/CSV）'
  +'<input type="file" id="member-import-file" accept=".csv,.tsv,.txt,.xlsx" style="display:none"></label>'
  +'<span class="muted" id="member-import-result"></span></div>'
  +memberImportTplHtml()+'</div>';
}
/* ---------- 会员卡调整储值金额 ---------- */
var baMode="delta",baMemberId="";
function baRound(v){return Math.round(v*100)/100}
function baDelta(m){
 if(baMode==="target"){var tEl=$("#ba-target");if(!tEl||tEl.value==="")return null;
  return baRound((parseFloat(tEl.value)||0)-m.balance)}
 var aEl=$("#ba-amt");if(!aEl||aEl.value==="")return null;
 return baRound(parseFloat(aEl.value)||0)}
function baRefresh(){
 var m=memberById(baMemberId),pv=$("#ba-preview");if(!m||!pv)return;
 var d=baDelta(m);
 if(d===null){pv.className="ba-preview";pv.textContent="调整后余额 "+money(m.balance);return}
 var after=baRound(m.balance+d);
 /* 储值退款(负数+选了原流水): 预览含赠送扣回, 与实际落账一致 */
 var _rlEl=$("#ba-refund-ledger");
 if(d<0&&baMode==="delta"&&_rlEl&&_rlEl.value){
  var _pv=rechargeRefundPreview(m,_rlEl.value,-d);
  if(_pv){pv.className="ba-preview"+(_pv.balanceAfter<0||_pv.over?" bad":"");
   pv.textContent="退本金 "+money(_pv.cash)
    +(_pv.giftClaw>0?" · 赠送扣回 "+money(_pv.giftClaw)
     +(_pv.rule==="proportional"?"（按比例）":""):"")
    +" · 调整后余额 "+money(_pv.balanceAfter)
    +"（-"+money(_pv.cash+_pv.giftClaw)+"）"
    +(_pv.over?" · 超原笔可退金额":"")
    +(_pv.balanceAfter<0?" · 余额不足":"");return}}
 pv.className="ba-preview"+(after<0?" bad":"");
 pv.textContent="调整后余额 "+money(after)+"（"+(d>0?"+":"")+money(d)+"）"
  +(after<0?" · 余额不能为负":"")}
function baPickHtml(q){
 q=(q||"").trim().toLowerCase();
 if(!q)return"";
 var list=S.members.filter(function(m){return !q
  ||m.name.toLowerCase().indexOf(q)>=0||String(m.phone).indexOf(q)>=0
  ||(m.cardNo||"").toLowerCase().indexOf(q)>=0});
 if(!list.length)return '<p class="muted" style="padding:14px 0">暂无会员，先在会员页开卡</p>';
 return list.map(function(m){
  return '<button data-act="ba-pick-member" data-id="'+m.id+'"'
   +(typeof baMemberId!=="undefined"&&baMemberId===m.id?' class="on"':"")+'>'
   +'<span class="grow"><span class="pick-name">'+esc(m.name)
   +'</span><span class="pick-level">'+esc(m.level)+'</span>'
   +'<span class="pick-sub">'+esc(maskPhone(m.phone))+" · 卡号 "+esc(m.cardNo||"—")+"</span></span>"
   +'<span class="bal">'+money(m.balance)+"</span>"
   +'<span class="pick-act">调整储值 ›</span></button>'}).join("")}

/* 办会员去储值：直接在储值界面办，不弹窗，带新会员 */
function rcInlineHtml(){
 var mid=window._rcInlineMemberId;if(!mid)return "";
 var mm=memberById(mid);if(!mm)return "";
 var rp=rechargePromo(mm);
 var amts=Array.from(new Set((S.rechargePacks||[])
  .filter(function(pk){return packOk(pk,mm)}).map(function(pk){return pk.amt})))
  .sort(function(a,b){return a-b});
 var first=amts.length?amts[0]:500;window._rcFirstAmt=first;
 return '<div id="rcInline" style="margin-top:18px;background:var(--surface);color:var(--text);'
  +'border:1.5px solid #c9a86a;box-shadow:0 0 0 2px #fff;border-radius:20px;padding:20px 22px">'
  +'<div class="row"><h3 style="margin:0;font-size:21px">储值充值 · '+esc(mm.name)+'</h3>'
  +'<span class="grow"></span><span class="muted">卡号 '+esc(mm.cardNo)+' · '+esc(mm.level)
  +' · 余额 '+money(mm.balance)+' · 积分 '+mm.points+'</span></div>'
  +(rp?'<p class="muted">进行中活动「'+esc(rp.name)+'」：充 '+rp.amt+' 送 '+rp.gift+'，赠送自动算好，可改。</p>'
    :'<p class="muted">暂无进行中的充值活动，赠送金额和赠送积分可手动填。</p>')
  +'<div class="ba-seg"><button class="on" data-act="rc-mode" data-v="fixed">固定储值</button>'
  +'<button data-act="rc-mode" data-v="custom">自定义储值</button></div>'
  +'<div class="rc-tiers" id="rc-tiers">'
  +(amts.length?amts.map(function(v){
     var g=rcGiftFor(v,mm),pt=rcPointsFor(mm,v);
     return '<button class="rc-tier" data-act="rc-tier" data-v="'+v+'"><b>充 '+v+'</b>'
      +'<span>赠送金额 '+g+' · 赠送积分 '+pt+' 分<br>到账 '+(v+g)+'</span></button>'}).join("")
    :'<p class="muted">暂无可用储值套餐，用自定义储值</p>')+'</div>'
  +'<label class="f" id="rc-custom-f" style="display:none"><span>自定义储值金额（元）</span>'
  +'<input id="rc-amt" type="number" min="0" step="0.01" placeholder="填实收储值金额，如 500" value="'+first+'"'
  +' oninput="rcMode=\'custom\';rcAuto();rcRefresh()"></label>'
  +'<div class="cols"><label class="f"><span>赠送金额（元）</span>'
  +'<input id="rc-gift" type="number" min="0" step="0.01" value="'+rcGiftFor(first,mm)+'" oninput="rcRefresh()"></label>'
  +'<label class="f"><span>赠送积分</span>'
  +'<input id="rc-points" type="number" min="0" step="1" value="'+rcPointsFor(mm,first)+'" oninput="rcRefresh()"></label>'
  +'<label class="f"><span>收款方式（微信/支付宝扫码）</span><select id="rc-method">'
    +payMethodOptionsHtml()+'</select></label></div>'
  +'<label class="f"><span>助力/推荐人手机号（没有可不填）</span><input id="rc-inviter" placeholder="填推荐人手机号"></label>'
  +commissionFieldHtml("rc-commission",mm.commissionPerson)
  +'<div class="ba-preview" id="rc-preview"></div>'
  +'<p class="muted" id="rc-pay-note"></p>'
  +'<label class="f"><span>微信/支付宝扫码：扫客人付款码（不扫则出示收款码给客人扫）</span>'
  +'<input id="rc-auth" inputmode="numeric" placeholder="扫客人微信/支付宝付款码" aria-label="储值付款码"></label>'
  +'<div id="rc-pay-qr" style="text-align:center;margin-top:8px"></div>'
  +'<p id="rc-pay-status" style="font-weight:800"></p>'
  +'<div class="foot"><button class="btn" data-act="rc-inline-close">取消</button>'
  +'<button class="btn pri big" data-act="member-recharge-do" data-id="'+mm.id+'">确认储值</button></div></div>'}
function memberRechargeHeroHtml(){
 ensureMemberCfg();
 var bal=S.members.reduce(function(s,m){return s+m.balance},0);
 var giftBal=S.members.reduce(function(s,m){return s+(m.giftBalance||0)},0);
 var month=localToday().slice(0,7);
 var monthIn=allMemberLedger().filter(function(x){
   return (x.type==="储值"||x.type==="储值赠送")&&String(x.time).slice(0,7)===month})
  .reduce(function(s,x){return s+x.amount},0);
 var promos=S.memberPromos.filter(function(p){
  return p.type==="充值赠送"&&memberPromoActive(p)&&((p.amt>0&&p.gift>0)||(p.tiers||[]).length)});
 var recent=allMemberLedger().filter(function(x){
  return x.type==="储值"||x.type==="储值赠送"||x.type==="储值消费"
   ||x.type==="储值调整"}).slice(0,5);
 return '<div class="recharge-hero" id="memberRecharge"><div class="rh-strip">'
  +'<h3>会员储值</h3><span class="badge b-free" style="font-size:12px;padding:3px 10px">'
  +(promos.length?"储值活动进行中 "+promos.length+" 个":"暂无储值活动")+'</span>'
  +'<div class="rh-stats">'
  +'<div><span class="v">'+S.members.length+' 位</span><span class="l">会员数</span></div>'
  +'<div><span class="v">'+money(bal)+'</span><span class="l">储值余额</span></div>'
  +'<div><span class="v">'+money(giftBal)+'</span><span class="l">赠送余额</span></div>'
  +'<div><span class="v">'+money(monthIn)+'</span><span class="l">本月储值到账</span></div></div>'
  +(promos.length?'<span class="rh-promo">「'+esc(promos[0].name)+'」充 '+promos[0].amt
     +" 送 "+promos[0].gift+"</span>":"")
  +'<div class="rh-btns">'
  +'<button class="rh-main" data-act="member-recharge-pick">＋ 储值充值</button>'
  +'<button class="rh-sub" data-act="rc-promos-open">储值活动</button>'
  +'<button class="rh-sub" data-act="rc-balance-open">余额明细</button>'
  +'<button class="rh-sub" data-act="rc-ledger-open">储值流水</button>'
  +'<button class="rh-sub" data-act="member-balance-pick">调整储值</button></div></div>'
  +rcInlineHtml()
  +"</div>"}
function rcPickHtml(q){
 q=(q||"").trim().toLowerCase();
 if(!q)return"";
 var list=S.members.filter(function(m){return !q
  ||m.name.toLowerCase().indexOf(q)>=0||String(m.phone).indexOf(q)>=0
  ||(m.cardNo||"").toLowerCase().indexOf(q)>=0});
 if(!list.length)return '<p class="muted" style="padding:14px 0">暂无会员，先在会员页开卡</p>';
 return list.map(function(m){
  return '<button data-act="rc-pick-member" data-id="'+m.id+'"'
   +(typeof rcMemberId!=="undefined"&&rcMemberId===m.id?' class="on"':"")+'>'
   +'<span class="grow"><span class="pick-name">'+esc(m.name)
   +'</span><span class="pick-level">'+esc(m.level)+'</span>'
   +'<span class="pick-sub">'+esc(maskPhone(m.phone))+" · 卡号 "+esc(m.cardNo||"—")+"</span></span>"
   +'<span class="bal">'+money(m.balance)+"</span>"
   +'<span class="pick-act">储值充值 ›</span></button>'}).join("")}
var MEM_CHANNELS=["门店开卡","扫码办会员","微信小程序","公众号","抖音","美团","朋友推荐","企业团购","导入","手动添加"];
var MEM_SEGMENTS=["重要价值","重要保持","重要发展","一般会员","新客","沉睡会员","流失预警"];
function memBillStats(m){
 var bs=S.bills.filter(function(b){return !b.voided&&memberOwnsBill(m,b)});
 var last=m.lastVisit||"";
 bs.forEach(function(b){if(b.date>last)last=b.date});
 return{n:bs.length,amt:bs.reduce(function(s,b){return s+(b.paid||0)},0),last:last}}
function memDaysSince(dateStr){
 if(!dateStr)return 9999;
 return Math.floor((new Date(localToday())-new Date(dateStr))/86400000)}
function memRfm(m){
 var st=memBillStats(m);
 var r=memDaysSince(st.last||m.joinedAt);
 var f=st.n,amt=m.totalSpent||st.amt;
 return{r:r,f:f,m:amt,last:st.last}}
function memSegment(m){
 var x=memRfm(m),wake=(S.memberRules||{}).wakeDays||30;
 if(x.f===0&&memDaysSince(m.joinedAt)<=30)return "新客";
 if(x.r>=90)return "流失预警";
 if(x.r>=wake)return "沉睡会员";
 if(x.f>=5&&x.m>=3000&&x.r<=30)return "重要价值";
 if(x.f>=3&&x.m>=1000)return "重要保持";
 if(x.m>=1000||x.f>=2)return "重要发展";
 return "一般会员"}
function memAutoTags(m){
 var t=(m.tags||[]).slice(),seg=memSegment(m);
 if(seg==="重要价值"&&t.indexOf("高价值")<0)t.push("高价值");
 if((m.balance||0)>0&&t.indexOf("储值会员")<0)t.push("储值会员");
 if(m.birthday&&String(m.birthday).slice(5,7)===localToday().slice(5,7)
  &&t.indexOf("生日月")<0)t.push("生日月");
 if(m.cardType==="企业卡"&&t.indexOf("企业")<0)t.push("企业");
 if(m.cardType==="家庭卡"&&t.indexOf("家庭")<0)t.push("家庭");
 return t}
function memSchemeOn(){
 ensureMemberCfg();
 return (S.memberCardSchemes||[]).filter(function(x){return x.on})[0]||null}
function memApplySchemeGift(m,source){
 var sc=memSchemeOn();if(!sc)return null;
 if(sc.giftPoints>0){m.points=(m.points||0)+sc.giftPoints;
  memberLedger(m,"入会积分",0,sc.giftPoints,sc.name+" · "+(source||"办会员"))}
 if(sc.giftCoupon>0)issueCouponTo(m,{name:"新会员立减"+sc.giftCoupon,
  amount:sc.giftCoupon,threshold:sc.giftThreshold||0},sc.name);
 if(sc.giftBalance>0){m.balance+=sc.giftBalance;
  m.giftBalance=(m.giftBalance||0)+sc.giftBalance;
  memberLedger(m,"入会赠送",sc.giftBalance,0,sc.name+" · "+(source||"办会员"))}
 return sc}
function __fsc104610(__fsL104609){
ensureMemberCfg();
__fsL104609.days=(S.memberRules.pointsValidDays||0);
if(!__fsL104609.days){if(__fsL104609.manual)toast("积分有效期设为长期，不清理");return {__r:1,v:(0)};}
__fsL104609.n=(0);
}
function __fsc104611(__fsL104609){
S.members.forEach(function(m){
  /* T778 按批次过期: 只清已到期批次, 未到期批次保留;
     老会员无批次先合成历史批次, 无到期日按有效期从今天起算补生成 */
  pointsBatchReconcile(m,Math.max(0,+m.points||0));
  (m.pointsBatches||[]).forEach(function(b){
   if(+b.remain>0&&!b.expireAt)b.expireAt=couponDatePlus(__fsL104609.days)});
  var expired=0,expiredBatches=0;
  (m.pointsBatches||[]).forEach(function(b){
   if(+b.remain>0&&b.expireAt&&localToday()>b.expireAt){
    expired+=+b.remain;expiredBatches++;b.remain=0}});
  if(expired>0){
   m.pointsBatches=m.pointsBatches.filter(function(b){return +b.remain>0});
   m.points=Math.max(0,(+m.points||0)-expired);
   memberLedger(m,"积分过期",0,-expired,
    "积分到期清零（"+expiredBatches+"个批次）");
   pointsBatchRefreshExpire(m);__fsL104609.n++}
  else pointsBatchRefreshExpire(m)});
if(__fsL104609.n>0&&typeof save==="function")save();
}
function __fsc104612(__fsL104609){
if(__fsL104609.manual){render();toast(__fsL104609.n?"已清理 "+__fsL104609.n+" 位会员的过期积分":"没有过期积分")}
return {__r:1,v:(__fsL104609.n)};
}
function memPointsExpireCheck(manual){var __fsL104609={__this:this,__args:arguments};__fsL104609.manual=manual;var __hs=[__fsc104610,__fsc104611,__fsc104612];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104609);if(__o&&__o.__r)return __o.v}}
function memberCardSchemeHtml(){
 ensureMemberCfg();
 var h='<div class="card" id="memberScheme" style="border:1.5px solid var(--primary);scroll-margin-top:175px">'
  +'<div class="row"><h3 style="margin:0;font-size:19px">会员卡方案设置</h3>'
  +'<span class="badge b-free">已启用 '
  +S.memberCardSchemes.filter(function(x){return x.on}).length+' 个</span>'
  +'<span class="muted">扫码/小程序办会员按启用方案自动送</span>'
  +'<span class="grow"></span>'
  +'<button class="btn pri big" data-act="scheme-add">＋ 新建卡方案</button></div>';
 h+=S.memberCardSchemes.map(function(sc){
  return '<div class="mp-row"'+(sc.on?"":' style="opacity:.62"')+'>'
   +'<div class="mp-main"><b>'+esc(sc.name)+'</b>'
   +'<div class="mp-meta"><span class="badge">'+esc(sc.level||"普通")+'卡</span>'
   +'<span class="badge '+(sc.on?"b-free":"b-gray")+'">'
   +(sc.on?"已启用 · 办会员自动送":"已关闭")+"</span>"
   +(sc.price?'<span class="badge">开卡价 '+money(sc.price)+"</span>":"")
   +(sc.giftCoupon?'<span class="badge">送满'+(sc.giftThreshold||0)
     +"减"+sc.giftCoupon+"券</span>":"")
   +(sc.giftPoints?'<span class="badge">送'+sc.giftPoints+"积分</span>":"")
   +(sc.giftBalance?'<span class="badge">送余额'+money(sc.giftBalance)+"</span>":"")
   +"</div>"
   +'<div class="mp-form" style="margin-top:10px">'
   +'<label class="f"><span>方案名</span><input id="sc-name-'+sc.id+'" value="'+esc(sc.name)+'"></label>'
   +'<label class="f"><span>开卡等级</span><select id="sc-level-'+sc.id+'">'
   +memberLevelsSorted().map(function(l){
     return '<option'+(sc.level===l.name?" selected":"")+">"+esc(l.name)+"</option>"}).join("")
   +"</select></label>"
   +'<label class="f"><span>开卡价（元）</span><input id="sc-price-'+sc.id+'" type="number" min="0" value="'+(sc.price||0)+'"></label>'
   +'<label class="f"><span>送券金额（元）</span><input id="sc-coupon-'+sc.id+'" type="number" min="0" value="'+(sc.giftCoupon||0)+'"></label>'
   +'<label class="f"><span>券门槛（元）</span><input id="sc-th-'+sc.id+'" type="number" min="0" value="'+(sc.giftThreshold||0)+'"></label>'
   +'<label class="f"><span>送积分</span><input id="sc-points-'+sc.id+'" type="number" min="0" value="'+(sc.giftPoints||0)+'"></label>'
   +'<label class="f"><span>送余额（元）</span><input id="sc-balance-'+sc.id+'" type="number" min="0" value="'+(sc.giftBalance||0)+'"></label>'
   +"</div></div>"
   +mktSwitchHtml(sc.on,"scheme-toggle",sc.id)
   +'<button class="btn pri" data-act="scheme-save" data-id="'+sc.id+'">保存</button>'
   +'<button class="mini red" data-act="scheme-del" data-id="'+sc.id+'">删除</button></div>'}).join("");
 return h+"</div>"}
