function __fsc104456(__fsL104454){
if(__fsL104454.kind==="dish")return {__r:1,v:((__fsL104454.d.name==="招牌水煮鱼"&&__fsL104454.d.cat==="招牌菜"&&String(__fsL104454.d.price)==="88")
  ||(__fsL104454.d.name==="清炒时蔬"&&__fsL104454.d.cat==="素菜"&&String(__fsL104454.d.price)==="18"))};
if(__fsL104454.kind==="stock")return {__r:1,v:((__fsL104454.d.name==="鸭血"&&String(__fsL104454.d.qty)==="10"&&__fsL104454.d.supplier==="蔬菜配送中心")
  ||(__fsL104454.d.name==="五花肉"&&String(__fsL104454.d.qty)==="12"&&__fsL104454.d.supplier==="鑫源肉类批发"))};
}
function __fsc104457(__fsL104454){
if(__fsL104454.kind==="memberCoupon")return {__r:1,v:((__fsL104454.d.phone==="13800001111"&&__fsL104454.d.name==="满100减15回头券")
  ||(__fsL104454.d.phone==="13900002222"&&__fsL104454.d.name==="9折券")
  ||(!__fsL104454.d.phone&&String(__fsL104454.d.cardNo||"").trim()==="100001"&&__fsL104454.d.name==="9折券")
  ||(__fsL104454.d.phone==="13700003333"&&__fsL104454.d.name==="代金券50"))};
}
function __fsc104458(__fsL104454){
if(__fsL104454.kind==="couponPhones")return {__r:1,v:((__fsL104454.d.phone==="13800001111"&&String(__fsL104454.d.count)==="1")
  ||(__fsL104454.d.phone==="13900002222"&&String(__fsL104454.d.count)==="2")
  ||(!__fsL104454.d.phone&&String(__fsL104454.d.cardNo||"").trim()==="100001"&&String(__fsL104454.d.count)==="2"))};
return {__r:1,v:(false)};
}
function impIsExampleRow(kind,d){var __fsL104454={__this:this,__args:arguments};__fsL104454.kind=kind;__fsL104454.d=d;var __hs=[__fsc104455,__fsc104456,__fsc104457,__fsc104458];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104454);if(__o&&__o.__r)return __o.v}}
function __fsc104462(__fsL104459){
__fsL104459.it.status="invalid";
__fsL104459.it.reason="模板示例行，不导入（改成自己的数据再导入）"
}
function __fsc104464(__fsL104459){
__fsL104459.it.status="invalid";
__fsL104459.it.reason="手机号和会员卡号至少填一项（红色标注），两项都空不能导入"
}
function __fsc104466(__fsL104459){
__fsL104459.it.status="invalid";
__fsL104459.it.reason="必填未填："+__fsL104459.reqMiss.join("、")
}
function __fsc104468(__fsL104459){
__fsL104459.it.status="invalid";
__fsL104459.it.reason="手机号不对（要 11 位手机号）"
}
function __fsc104470(__fsL104459){
__fsL104459.it.status="dup";
__fsL104459.it.reason="文件内重复卡号 "+__fsL104459.d.cardNo
}
function __fsc104472(__fsL104459){
if(__fsL104459.d.cardNo&&__fsL104459.__up.existingCard[__fsL104459.d.cardNo]){__fsL104459.it.status="dup";
    __fsL104459.it.reason="卡号 "+__fsL104459.d.cardNo+" 已是会员（"+__fsL104459.__up.existingCard[__fsL104459.d.cardNo].name+"）"}
   else if(!__fsL104459.d.cardNo&&__fsL104459.__up.seenPhone[__fsL104459.d.phone]){__fsL104459.it.status="dup";
    __fsL104459.it.reason="文件内重复手机号（没卡号分不清，给他加个卡号就能分开导入）"}
   else if(!__fsL104459.d.cardNo&&__fsL104459.__up.existing[__fsL104459.d.phone]){__fsL104459.it.status="dup";
    __fsL104459.it.reason="已是会员（同手机号没填卡号；填不同卡号可作为另一个会员导入）"}
   else if(__fsL104459.d.cardNo&&__fsL104459.d.phone&&(__fsL104459.__up.seenPhone[__fsL104459.d.phone]||__fsL104459.__up.existing[__fsL104459.d.phone])){
    __fsL104459.it.reason="同手机号不同卡号 "+__fsL104459.d.cardNo+"，按两个会员导入，余额积分各记各的"}
   else if(__fsL104459.d.cardNo&&!__fsL104459.d.phone){
    __fsL104459.it.reason="只填卡号，按实体卡会员导入（无手机号）"}
}
function __fsc104474(__fsL104459){
if(__fsL104459.d.cardNo&&__fsL104459.__up.seenCard[__fsL104459.d.cardNo]){var __fso104471=__fsc104470(__fsL104459);if(__fso104471&&(__fso104471.__r||__fso104471.__b||__fso104471.__c))return __fso104471;}else{var __fso104473=__fsc104472(__fsL104459);if(__fso104473&&(__fso104473.__r||__fso104473.__b||__fso104473.__c))return __fso104473;}
}
function __fsc104476(__fsL104459){
if(__fsL104459.d.phone&&!/^1[3-9]\d{9}$/.test(__fsL104459.d.phone)){var __fso104469=__fsc104468(__fsL104459);if(__fso104469&&(__fso104469.__r||__fso104469.__b||__fso104469.__c))return __fso104469;}else{var __fso104475=__fsc104474(__fsL104459);if(__fso104475&&(__fso104475.__r||__fso104475.__b||__fso104475.__c))return __fso104475;}
}
function __fsc104478(__fsL104459){
if(__fsL104459.reqMiss.length){var __fso104467=__fsc104466(__fsL104459);if(__fso104467&&(__fso104467.__r||__fso104467.__b||__fso104467.__c))return __fso104467;}else{var __fso104477=__fsc104476(__fsL104459);if(__fso104477&&(__fso104477.__r||__fso104477.__b||__fso104477.__c))return __fso104477;}
}
function __fsc104480(__fsL104459){
__fsL104459.d.phone=__fsL104459.d.phone.replace(/[\s\-]/g,"").replace(/^\+?86(?=1\d{10}$)/,"");
__fsL104459.d.cardNo=String(__fsL104459.d.cardNo||"").trim();
__fsL104459.reqMiss=(IMP_DEFS.member.fields.filter(function(f){
     return f[0]!=="phone"&&f[0]!=="cardNo"
      &&memberImportTpl().required[f[0]]&&memberImportTpl().on[f[0]]
      &&!String(__fsL104459.d[f[0]]||"").trim()}).map(function(f){return f[1]}));
}
function __fsc104481(__fsL104459){
if(!__fsL104459.d.phone&&!__fsL104459.d.cardNo){var __fso104465=__fsc104464(__fsL104459);if(__fso104465&&(__fso104465.__r||__fso104465.__b||__fso104465.__c))return __fso104465;}else{var __fso104479=__fsc104478(__fsL104459);if(__fso104479&&(__fso104479.__r||__fso104479.__b||__fso104479.__c))return __fso104479;}
if(__fsL104459.d.cardNo)__fsL104459.__up.seenCard[__fsL104459.d.cardNo]=1;
if(__fsL104459.d.phone)__fsL104459.__up.seenPhone[__fsL104459.d.phone]=1
}
function __fsc104483(__fsL104459){
if(!__fsL104459.d.name){__fsL104459.it.status="invalid";__fsL104459.it.reason="没填菜名"}
   else if(__fsL104459.d.price!==""&&validPrice(impNum(__fsL104459.d.price))==null){
    __fsL104459.it.status="invalid";__fsL104459.it.reason="价格不对（0–999999.99）"}
   else if(__fsL104459.__up.seen[__fsL104459.d.name]){__fsL104459.it.status="dup";__fsL104459.it.reason="文件内同名菜品"}
   else if(__fsL104459.__up.existing[__fsL104459.d.name]){__fsL104459.it.status="dup";__fsL104459.it.reason="已有同名菜品"}
__fsL104459.__up.seen[__fsL104459.d.name]=1
}
function __fsc104485(__fsL104459){
__fsL104459.it.status="invalid";
__fsL104459.it.reason=__fsL104459.found.error
}
function __fsc104487(__fsL104459){
__fsL104459.it.status="invalid";
__fsL104459.it.reason="没填优惠券名称"
}
function __fsc104489(__fsL104459){
__fsL104459.it.status="invalid";
__fsL104459.it.reason="张数不对（1-100）"
}
function __fsc104491(__fsL104459){
__fsL104459.tpl0=(S.coupons.filter(function(c){
     return c.id===__fsL104459.__up.imp.couponId})[0]);
if(!__fsL104459.tpl0){__fsL104459.it.status="invalid";__fsL104459.it.reason="先选已有优惠券"}
    else if(!__fsL104459.tpl0.on){__fsL104459.it.status="invalid";
     __fsL104459.it.reason="这张券已关闭，先启用再发"}
    else if(__fsL104459.__up.seen[__fsL104459.mem.id]){__fsL104459.it.status="dup";
     __fsL104459.it.reason="文件内重复会员（同一手机号/卡号）"}
    else if((__fsL104459.mem.coupons||[]).some(function(c){
      return !c.used&&c.tplId===__fsL104459.tpl0.id})){__fsL104459.it.status="dup";
     __fsL104459.it.reason="已有此券未用，重复导入"}
__fsL104459.__up.seen[__fsL104459.mem.id]=1
}
function __fsc104493(__fsL104459){
__fsL104459.it.status="invalid";
__fsL104459.it.reason="类型不对（满减券/折扣券/菜品券/代金券/兑换券）"
}
function __fsc104495(__fsL104459){
__fsL104459.it.status="invalid";
__fsL104459.it.reason="有效期至格式不对（年-月-日）"
}
function __fsc104497(__fsL104459){
__fsL104459.it.status="invalid";
__fsL104459.it.reason="有效期至已过期"
}
function __fsc104499(__fsL104459){
__fsL104459.it.status="invalid";
__fsL104459.it.reason="无同名已有券，面额或折扣要填"
}
function __fsc104501(__fsL104459){
__fsL104459.it.status="invalid";
__fsL104459.it.reason="折扣不对（填 9 表示 9 折）"
}
function __fsc104503(__fsL104459){
if(!__fsL104459.existTpl&&__fsL104459.parsed.type!=="折扣券"&&!(__fsL104459.parsed.amount>0)){
     __fsL104459.it.status="invalid";__fsL104459.it.reason="面额不对（要大于 0）"}
    else{
     __fsL104459.key=(__fsL104459.mem.id+"|"+String(__fsL104459.d.name).trim()+"|"+__fsL104459.parsed.type
      +"|"+__fsL104459.parsed.amount+"|"+__fsL104459.parsed.discountRate+"|"+__fsL104459.parsed.expireAt);
     __fsL104459.effName=(String(__fsL104459.d.name).trim());
     __fsL104459.hasSame=((__fsL104459.mem.coupons||[]).some(function(c){
      return !c.used&&c.name===__fsL104459.effName
       &&(!__fsL104459.parsed.amtGiven||((c.amount||0)===__fsL104459.parsed.amount
         &&(c.discountRate||0)===__fsL104459.parsed.discountRate))}));
     if(__fsL104459.__up.seen[__fsL104459.key]){__fsL104459.it.status="dup";__fsL104459.it.reason="文件内重复行"}
     else if(__fsL104459.hasSame){__fsL104459.it.status="dup";
      __fsL104459.it.reason="已有同名未用券，重复导入"}
     __fsL104459.__up.seen[__fsL104459.key]=1}
}
function __fsc104505(__fsL104459){
if(!__fsL104459.existTpl&&__fsL104459.parsed.type==="折扣券"
     &&!(__fsL104459.parsed.discountRate>0&&__fsL104459.parsed.discountRate<10)){var __fso104502=__fsc104501(__fsL104459);if(__fso104502&&(__fso104502.__r||__fso104502.__b||__fso104502.__c))return __fso104502;}else{var __fso104504=__fsc104503(__fsL104459);if(__fso104504&&(__fso104504.__r||__fso104504.__b||__fso104504.__c))return __fso104504;}
}
function __fsc104507(__fsL104459){
if(!__fsL104459.existTpl&&!__fsL104459.parsed.amtGiven){var __fso104500=__fsc104499(__fsL104459);if(__fso104500&&(__fso104500.__r||__fso104500.__b||__fso104500.__c))return __fso104500;}else{var __fso104506=__fsc104505(__fsL104459);if(__fso104506&&(__fso104506.__r||__fso104506.__b||__fso104506.__c))return __fso104506;}
}
function __fsc104509(__fsL104459){
if(__fsL104459.parsed.expireAt&&__fsL104459.parsed.expireAt<localToday()){var __fso104498=__fsc104497(__fsL104459);if(__fso104498&&(__fso104498.__r||__fso104498.__b||__fso104498.__c))return __fso104498;}else{var __fso104508=__fsc104507(__fsL104459);if(__fso104508&&(__fso104508.__r||__fso104508.__b||__fso104508.__c))return __fso104508;}
}
function __fsc104511(__fsL104459){
if(__fsL104459.parsed.expireAt&&!/^\d{4}-\d{2}-\d{2}$/.test(__fsL104459.parsed.expireAt)){var __fso104496=__fsc104495(__fsL104459);if(__fso104496&&(__fso104496.__r||__fso104496.__b||__fso104496.__c))return __fso104496;}else{var __fso104510=__fsc104509(__fsL104459);if(__fso104510&&(__fso104510.__r||__fso104510.__b||__fso104510.__c))return __fso104510;}
}
function __fsc104513(__fsL104459){
__fsL104459.parsed=(couponImpParse(__fsL104459.d));
__fsL104459.existTpl=(couponImpFindTpl(String(__fsL104459.d.name).trim(),__fsL104459.parsed));
if(__fsL104459.parsed.type&&COUPON_IMP_TYPES.indexOf(__fsL104459.parsed.type)<0){var __fso104494=__fsc104493(__fsL104459);if(__fso104494&&(__fso104494.__r||__fso104494.__b||__fso104494.__c))return __fso104494;}else{var __fso104512=__fsc104511(__fsL104459);if(__fso104512&&(__fso104512.__r||__fso104512.__b||__fso104512.__c))return __fso104512;}
}
function __fsc104515(__fsL104459){
if(__fsL104459.__up.kind==="couponPhones"){var __fso104492=__fsc104491(__fsL104459);if(__fso104492&&(__fso104492.__r||__fso104492.__b||__fso104492.__c))return __fso104492;}else{var __fso104514=__fsc104513(__fsL104459);if(__fso104514&&(__fso104514.__r||__fso104514.__b||__fso104514.__c))return __fso104514;}
}
function __fsc104517(__fsL104459){
if(__fsL104459.d.count!=null&&String(__fsL104459.d.count).trim()!==""
    &&(isNaN(__fsL104459.cnt)||__fsL104459.cnt<1||__fsL104459.cnt>100)){var __fso104490=__fsc104489(__fsL104459);if(__fso104490&&(__fso104490.__r||__fso104490.__b||__fso104490.__c))return __fso104490;}else{var __fso104516=__fsc104515(__fsL104459);if(__fso104516&&(__fso104516.__r||__fso104516.__b||__fso104516.__c))return __fso104516;}
}
function __fsc104519(__fsL104459){
if(__fsL104459.__up.kind==="memberCoupon"&&!String(__fsL104459.d.name||"").trim()){var __fso104488=__fsc104487(__fsL104459);if(__fso104488&&(__fso104488.__r||__fso104488.__b||__fso104488.__c))return __fso104488;}else{var __fso104518=__fsc104517(__fsL104459);if(__fso104518&&(__fso104518.__r||__fso104518.__b||__fso104518.__c))return __fso104518;}
}
function __fsc104521(__fsL104459){
ensureMemberCfg();
ensureMarketingCfg();
__fsL104459.d.phone=couponImpNormPhone(__fsL104459.d.phone);
__fsL104459.d.cardNo=String(__fsL104459.d.cardNo||"").trim();
__fsL104459.found=(couponImpFindMember(__fsL104459.d));__fsL104459.mem=(__fsL104459.found.mem);
__fsL104459.cnt=(parseInt(__fsL104459.d.count,10));
if(__fsL104459.found.error){var __fso104486=__fsc104485(__fsL104459);if(__fso104486&&(__fso104486.__r||__fso104486.__b||__fso104486.__c))return __fso104486;}else{var __fso104520=__fsc104519(__fsL104459);if(__fso104520&&(__fso104520.__r||__fso104520.__b||__fso104520.__c))return __fso104520;}
}
function __fsc104523(__fsL104459){
__fsL104459.it.status="invalid";
__fsL104459.it.reason="没填原料名"
}
function __fsc104525(__fsL104459){
__fsL104459.it.status="invalid";
__fsL104459.it.reason="数量不对"
}
function __fsc104527(__fsL104459){
__fsL104459.it.status="invalid";
__fsL104459.it.reason="成本价不对"
}
function __fsc104529(__fsL104459){
if(__fsL104459.d.warn!==""&&__fsL104459.d.warn!=null&&(impNum(__fsL104459.d.warn)==null||impNum(__fsL104459.d.warn)<0)){
    __fsL104459.it.status="invalid";__fsL104459.it.reason="安全库存不对"}
   else if(__fsL104459.d.expire&&!/^\d{4}[-/]\d{1,2}[-/]\d{1,2}$/.test(String(__fsL104459.d.expire).trim())
    &&impNum(__fsL104459.d.expire)==null){
    __fsL104459.it.status="invalid";__fsL104459.it.reason="批次效期格式不对（年-月-日）"}
   else if(__fsL104459.__up.existing[__fsL104459.d.name]&&__fsL104459.d.unit&&__fsL104459.__up.existing[__fsL104459.d.name].unit
    &&__fsL104459.d.unit!==__fsL104459.__up.existing[__fsL104459.d.name].unit){
    __fsL104459.it.status="invalid";
    __fsL104459.it.reason="单位和已有原料不一致（已有 "+__fsL104459.__up.existing[__fsL104459.d.name].unit
     +"，文件 "+__fsL104459.d.unit+"），改成一致再导入"}
   else if(__fsL104459.__up.existing[__fsL104459.d.name]){__fsL104459.it.status="dup";__fsL104459.it.reason="已有原料（同名多行按多批次）"}
}
function __fsc104531(__fsL104459){
if(__fsL104459.d.cost!==""&&__fsL104459.d.cost!=null&&(impNum(__fsL104459.d.cost)==null||impNum(__fsL104459.d.cost)<0)){var __fso104528=__fsc104527(__fsL104459);if(__fso104528&&(__fso104528.__r||__fso104528.__b||__fso104528.__c))return __fso104528;}else{var __fso104530=__fsc104529(__fsL104459);if(__fso104530&&(__fso104530.__r||__fso104530.__b||__fso104530.__c))return __fso104530;}
}
function __fsc104533(__fsL104459){
if(__fsL104459.d.qty!==""&&(impNum(__fsL104459.d.qty)==null||impNum(__fsL104459.d.qty)<0)){var __fso104526=__fsc104525(__fsL104459);if(__fso104526&&(__fso104526.__r||__fso104526.__b||__fso104526.__c))return __fso104526;}else{var __fso104532=__fsc104531(__fsL104459);if(__fso104532&&(__fso104532.__r||__fso104532.__b||__fso104532.__c))return __fso104532;}
}
function __fsc104535(__fsL104459){
if(!__fsL104459.d.name){var __fso104524=__fsc104523(__fsL104459);if(__fso104524&&(__fso104524.__r||__fso104524.__b||__fso104524.__c))return __fso104524;}else{var __fso104534=__fsc104533(__fsL104459);if(__fso104534&&(__fso104534.__r||__fso104534.__b||__fso104534.__c))return __fso104534;}
}
function __fsc104537(__fsL104459){
if(__fsL104459.__up.kind==="memberCoupon"||__fsL104459.__up.kind==="couponPhones"){var __fso104522=__fsc104521(__fsL104459);if(__fso104522&&(__fso104522.__r||__fso104522.__b||__fso104522.__c))return __fso104522;}else{var __fso104536=__fsc104535(__fsL104459);if(__fso104536&&(__fso104536.__r||__fso104536.__b||__fso104536.__c))return __fso104536;}
}
function __fsc104539(__fsL104459){
if(__fsL104459.__up.kind==="dish"){var __fso104484=__fsc104483(__fsL104459);if(__fso104484&&(__fso104484.__r||__fso104484.__b||__fso104484.__c))return __fso104484;}else{var __fso104538=__fsc104537(__fsL104459);if(__fso104538&&(__fso104538.__r||__fso104538.__b||__fso104538.__c))return __fso104538;}
}
function __fsc104541(__fsL104459){
if(__fsL104459.__up.kind==="member"){var __fso104482=__fsc104480(__fsL104459);if(!__fso104482)__fso104482=__fsc104481(__fsL104459);if(__fso104482&&(__fso104482.__r||__fso104482.__b||__fso104482.__c))return __fso104482;}else{var __fso104540=__fsc104539(__fsL104459);if(__fso104540&&(__fso104540.__r||__fso104540.__b||__fso104540.__c))return __fso104540;}
}
function __fsc104543(__fsL104459){
__fsL104459.d=({});
IMP_DEFS[__fsL104459.__up.kind].fields.forEach(function(f){__fsL104459.d[f[0]]=impVal(__fsL104459.row,__fsL104459.__up.map,f[0])});
__fsL104459.it=({rowNo:__fsL104459.i+2,data:__fsL104459.d,status:"new",reason:""});
if(impIsExampleRow(__fsL104459.__up.kind,__fsL104459.d)){var __fso104463=__fsc104462(__fsL104459);if(__fso104463&&(__fso104463.__r||__fso104463.__b||__fso104463.__c))return __fso104463;}else{var __fso104542=__fsc104541(__fsL104459);if(__fso104542&&(__fso104542.__r||__fso104542.__b||__fso104542.__c))return __fso104542;}
__fsL104459.__up.items.push(__fsL104459.it)
}
function __fsd104461(Lup,__this,__args,row,i){var __fsL104459={__up:Lup,__this:__this,__args:__args};__fsL104459.row=row;__fsL104459.i=i;var __hs=[__fsc104543];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104459);if(__o&&__o.__r)return __o.v}}
function __fsp104460(__fsL104459){return (function (row,i){return __fsd104461(__fsL104459,this,arguments,row,i)})}
function __fsc104544(__fsL104459){
__fsL104459.imp=(window._imp);__fsL104459.kind=(__fsL104459.imp.kind);__fsL104459.map=(__fsL104459.imp.mapping);
__fsL104459.items=([]);__fsL104459.seen=({});__fsL104459.seenCard=({});__fsL104459.seenPhone=({});
__fsL104459.existing=({});__fsL104459.existingCard=({});
if(__fsL104459.kind==="member")S.members.forEach(function(m){
  if(m.phone&&!__fsL104459.existing[m.phone])__fsL104459.existing[m.phone]=m;
  if(m.cardNo)__fsL104459.existingCard[String(m.cardNo).trim()]=m});
if(__fsL104459.kind==="dish")S.dishes.forEach(function(d){__fsL104459.existing[d.name]=d});
if(__fsL104459.kind==="stock"){ensureStockCfg();
  S.inventory.forEach(function(i){__fsL104459.existing[i.name]=i})}
void((__fsL104459.imp.rows).forEach(__fsp104460(__fsL104459)));
__fsL104459.counts=({total:__fsL104459.items.length,newN:0,dupN:0,invalidN:0});
__fsL104459.items.forEach(function(it){
  if(it.status==="new")__fsL104459.counts.newN++;
  else if(it.status==="dup")__fsL104459.counts.dupN++;
  else __fsL104459.counts.invalidN++});
return {__r:1,v:({items:__fsL104459.items,counts:__fsL104459.counts})};
}
function impAnalyze(){var __fsL104459={__this:this,__args:arguments};var __hs=[__fsc104544];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104459);if(__o&&__o.__r)return __o.v}}
function impModal(){
 var imp=window._imp,def=IMP_DEFS[imp.kind],an=impAnalyze();
 var reqKeys=imp.kind==="member"?memberImportTpl().required
  :imp.kind==="memberCoupon"?{phone:1,cardNo:1,name:1}
  :imp.kind==="couponPhones"?{phone:1,cardNo:1}
  :imp.kind==="stock"?{name:1}
  :imp.kind==="dish"?{name:1}:{};
 var mapHtml=def.fields.map(function(f){
  var rq=reqKeys[f[0]];
  return '<label class="f" style="margin:0"><span'
   +(rq?' style="color:#d92d20;font-weight:700"':"")+'>'
   +f[1].replace("（必填）","")
   +(rq?(((imp.kind==="member"||imp.kind==="memberCoupon"
      ||imp.kind==="couponPhones")&&(f[0]==="phone"||f[0]==="cardNo"))
     ?" *二选一必填":" *必填"):"")+'</span>'
   +'<select class="imp-map" data-f="'+f[0]+'" aria-label="字段对应 '+f[1]+'">'
   +'<option value="-1"'+(imp.mapping[f[0]]<0?" selected":"")+'>不导入</option>'
   +imp.headers.map(function(h,i){
     return '<option value="'+i+'"'+(imp.mapping[f[0]]===i?" selected":"")
      +">"+esc(h||("第"+(i+1)+"列"))+"</option>"}).join("")
   +'</select></label>'}).join("");
 var preview=an.items.slice(0,10).map(function(it){
  return "<tr><td>"+it.rowNo+"</td>"
   +def.fields.map(function(f){
     return "<td>"+esc(it.data[f[0]]||"")+"</td>"}).join("")
   +"<td>"+(it.status==="new"?'<span class="badge b-free">'
     +((imp.kind==="memberCoupon"||imp.kind==="couponPhones")?"可发":"新增")+'</span>'      :it.status==="dup"?'<span class="badge b-res">重复</span>'
     :'<span class="badge" style="background:#fee4e2;color:#b42318">无效</span>')
   +(it.reason?'<div class="muted">'+esc(it.reason)+"</div>":"")+"</td></tr>"}).join("");
 showModal("<h2>"+def.title+" · 预览</h2>"
  +'<p class="muted">文件：'+esc(imp.file)+" · 共 "+an.counts.total
  +" 行 · 新增 "+an.counts.newN+" · 重复 "+an.counts.dupN
  +" · 无效 "+an.counts.invalidN+"（无效行不导入）</p>"
  +'<b>字段对应</b><div class="cols" style="margin:10px 0">'+mapHtml+"</div>"
  +'<div class="row"><label>重复处理 <select id="imp-dup" aria-label="重复处理">'
  +def.dup.map(function(o){
    return '<option value="'+o[0]+'"'+(imp.dup===o[0]?" selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label><button class="btn" data-act="imp-refresh">按对应刷新预览</button></div>'
  +'<div style="overflow-x:auto;margin-top:14px"><table><tr><th>行</th>'
  +def.fields.map(function(f){return "<th>"+f[1]+"</th>"}).join("")
  +"<th>状态</th></tr>"+preview+"</table></div>"
  +(an.items.length>10?'<p class="muted">只预览前 10 行，确认后全部导入。</p>':"")
  +(function(){var errs=an.items.filter(function(it){return it.status==="invalid"});
    return errs.length?'<h3 style="margin-top:14px">错误行（'+errs.length+' 行，不导入）</h3>'
     +errs.slice(0,30).map(function(it){
       return '<p class="muted">第 '+it.rowNo+" 行："+esc(it.reason)+"</p>"}).join("")
     +(errs.length>30?'<p class="muted">错误行太多，只显示前 30 行。</p>':""):""})()
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-act="imp-confirm">确认导入</button></div>',true)}
function impReadModalState(){
 var imp=window._imp;if(!imp)return;
 $$(".imp-map").forEach(function(sel){
  imp.mapping[sel.getAttribute("data-f")]=parseInt(sel.value,10)});
 var dup=document.getElementById("imp-dup");
 if(dup)imp.dup=dup.value}
function impExcelDate(v){
 v=String(v||"").trim();
 if(/^\d{5}(\.\d+)?$/.test(v)){
  var sn=Math.floor(parseFloat(v));
  if(sn<20000||sn>80000)return "";
  var d=new Date(Date.UTC(1899,11,30)+sn*86400000);
  return fmtLocalDate(d)}
 var m=v.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[ T]\d{1,2}:\d{2}(?::\d{2})?)?$/);
 if(m){var yy=+m[1],mm=+m[2],dd=+m[3];
  var chk=new Date(Date.UTC(yy,mm-1,dd));
  if(chk.getUTCFullYear()!==yy||chk.getUTCMonth()!==mm-1||chk.getUTCDate()!==dd)
   return "";
  return m[1]+"-"+("0"+m[2]).slice(-2)+"-"+("0"+m[3]).slice(-2)}
 return v}
