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
