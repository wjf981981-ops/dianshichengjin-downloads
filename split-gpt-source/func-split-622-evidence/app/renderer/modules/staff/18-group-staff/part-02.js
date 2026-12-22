/* split-deep2: modules/staff/18-group-staff.js 第755-1275行 (part 2/2), 须按 loader 顺序加载, 函数体逐字未改 */
function __fsc106391(__fsL106390){
__fsL106390.it=function it(id,name,meta,group,obj){__fsL106390.C.items.push({id:String(id),name:String(name||""),meta:String(meta||""),group:String(group||"全部"),obj:obj})};
__fsL106390.op=function op(v,label,field,opts,hint,danger){__fsL106390.C.ops.push({v:v,label:label,field:field||"none",opts:opts||[],hint:hint||"",danger:!!danger})};
}
function __fsc106392(__fsL106390){
__fsL106390.C.title="菜品";
__fsL106390.C.perm="op_price";
(S.dishes||[]).forEach(function(d){__fsL106390.it(d.id,d.name,(d.cat||"")+" · "+money(d.price)+(d.soldout?" · 已沽清":" · 在售"),d.cat||"未分类",d)});
__fsL106390.op("soldout-on","批量沽清");
__fsL106390.op("soldout-off","批量恢复在售");
__fsL106390.op("cat","改分类","sel",bulkOpts(S.cats));
__fsL106390.op("station","改档口","sel",bulkOpts(["热菜","凉菜","面点","烧烤","吧台","后厨"].concat((S.dishes||[]).map(function(d){return d.station}))));
__fsL106390.op("price-pct","售价按百分比调","num",[],"填 5 = 涨5%，-5 = 降5%");
__fsL106390.op("price-add","售价加减金额","num",[],"填 2 = 每道加2元，-2 = 减2元，最低0元");
__fsL106390.op("member-pct","会员价按百分比调","num",[],"填 5 = 涨5%，-5 = 降5%");
__fsL106390.op("member-disc","会员价按售价折扣生成","num",[],"填 8.5 = 会员价为售价8.5折");
__fsL106390.op("pack-fee","打包费统一设置","num",[],"元/份");
__fsL106390.op("addon-fee","加料价统一设置","num",[],"元/份");
__fsL106390.op("unit","改单位","sel",bulkOpts(["份","斤","公斤","克","瓶","个","杯","碗","盘","串","盒"]));
__fsL106390.op("taste","改口味","text",[],"如 微辣 / 麻辣 / 清淡，留空清空");
__fsL106390.op("method","改做法","text",[],"如 红烧 / 清蒸 / 干锅，留空清空");
__fsL106390.op("flag-on","开启优惠开关","sel",[["discountable","可打折"],["couponable","可用券"],["pointsable","可积分"],["serviceable","收服务费"],["weighed","称重菜"]]);
__fsL106390.op("flag-off","关闭优惠开关","sel",[["discountable","可打折"],["couponable","可用券"],["pointsable","可积分"],["serviceable","收服务费"],["weighed","称重菜"]]);
__fsL106390.op("delete","批量删除菜品","none",[],"删除后不能恢复",true)
}
function __fsc106394(__fsL106390){
__fsL106390.C.title="菜品分类";
__fsL106390.C.perm="op_price";
(S.cats||[]).forEach(function(c){var n=(S.dishes||[]).filter(function(d){return d.cat===c}).length;
   __fsL106390.it(c,c,n+" 道菜"+((S.comboCats||[]).indexOf(c)>=0?" · 套餐分类":""),"分类",c)});
__fsL106390.op("combo-on","设为套餐分类");
__fsL106390.op("combo-off","取消套餐分类");
__fsL106390.op("delete","批量删除分类","none",[],"只删没有菜品的分类，有菜的自动跳过",true)
}
function __fsc106396(__fsL106390){
__fsL106390.C.title="桌台";
(S.tables||[]).forEach(function(t){__fsL106390.it(t.id,t.name,(t.area||"")+" · "+(t.type||"")+" · "+(t.seats||"")+"人 · "+(t.status==="busy"?"营业中":t.status==="reserved"?"已预订":"空闲"),t.area||"未分区",t)});
__fsL106390.op("area","改区域","sel",bulkOpts(S.areas));
__fsL106390.op("type","改桌台类型","sel",bulkOpts((S.types||[]).map(function(t){return t.name})),"座位数跟类型一起改");
__fsL106390.op("seats","改座位数","num");
__fsL106390.op("delete","批量删除桌台","none",[],"只删空闲且没点菜的桌，营业/预订桌自动跳过",true)
}
function __fsc106398(__fsL106390){
__fsL106390.C.title="饭店区域";
(S.areas||[]).forEach(function(a){__fsL106390.it(a,a,(S.tables||[]).filter(function(t){return t.area===a}).length+" 桌","区域",a)});
__fsL106390.op("merge","合并到区域","sel",bulkOpts(S.areas),"所选区域的桌台和打印机绑定一起挪过去，原区域删除");
__fsL106390.op("delete","批量删除区域","none",[],"只删没有桌台的区域",true)
}
function __fsc106400(__fsL106390){
__fsL106390.C.title="桌台类型";
(S.types||[]).forEach(function(t){__fsL106390.it(t.name,t.name,(t.seats||"")+"人 · "+(S.tables||[]).filter(function(x){return x.type===t.name}).length+" 桌","类型",t)});
__fsL106390.op("seats","改座位数","num","", "桌台座位一起改");
__fsL106390.op("min","改低消","num");
__fsL106390.op("fee","改服务费","num");
__fsL106390.op("delete","批量删除类型","none",[],"只删没桌台在用的类型",true)
}
function __fsc106402(__fsL106390){
__fsL106390.C.title="市别";
marketList().forEach(function(m){__fsL106390.it(m.id,m.name,(m.start||"")+"-"+(m.end||"")+(m.on?" · 启用":" · 停用"),"市别",m)});
__fsL106390.op("on","批量启用");
__fsL106390.op("off","批量停用");
__fsL106390.op("delete","批量删除市别","none",[],"市别绑定一起删",true)
}
function __fsc106404(__fsL106390){
__fsL106390.C.title="临时菜预设";
__fsL106390.C.perm="op_price";
tempPresets().forEach(function(p){__fsL106390.it(p.id,p.name,(p.cat||"")+" · "+money(p.price||0),p.cat||"未分类",p)});
__fsL106390.op("cat","改分类","sel",bulkOpts(S.cats));
__fsL106390.op("price-pct","价格按百分比调","num",[],"售价和会员价一起调");
__fsL106390.op("delete","批量删除预设","none",[],"",true)
}
function __fsc106406(__fsL106390){
__fsL106390.C.title="会员";
__fsL106390.C.perm="op_memberOp";
(S.members||[]).forEach(function(m){__fsL106390.it(m.id,m.name,(m.phone||"")+" · "+(m.level||"")+" · 余额"+money(m.balance||0)+" · "+(m.cardStatus||"正常"),m.level||"未分级",m)});
__fsL106390.op("level","改等级","sel",bulkOpts(memberLevelsSorted().map(function(l){return l.name})));
__fsL106390.op("status","改卡状态","sel",bulkOpts(["正常","冻结","挂失"]),"注销不能批量，逐个在会员卡里办");
__fsL106390.op("tag-add","加标签","text",[],"如 常客");
__fsL106390.op("tag-del","去标签","text",[],"填要去掉的标签");
__fsL106390.op("channel","改开卡渠道","sel",bulkOpts(typeof MEM_CHANNELS!=="undefined"?MEM_CHANNELS:["到店","扫码","小程序","美团","抖音"]));
__fsL106390.op("cardtype","改卡类型","sel",bulkOpts(["个人卡","家庭卡","企业卡"]));
__fsL106390.op("black-on","加入黑名单","text",[],"填原因，可留空");
__fsL106390.op("black-off","移出黑名单")
}
function __fsc106408(__fsL106390){
__fsL106390.C.title="会员等级";
__fsL106390.C.perm="op_memberOp";
memberLevelsSorted().forEach(function(l){__fsL106390.it(l.id,l.name,"门槛"+money(l.threshold||0)+" · "+(l.discount/10)+"折 · 积分"+l.pointsRate+"倍","等级",l)});
__fsL106390.op("discount","改结账折扣","num",[],"填 8.5 = 8.5折");
__fsL106390.op("rate","改积分倍数","num");
__fsL106390.op("delete","批量删除等级","none",[],"只删没有会员的等级，至少保留一个",true)
}
function __fsc106410(__fsL106390){
__fsL106390.C.title="会员活动";
__fsL106390.C.perm="op_marketingOp";
(S.memberPromos||[]).forEach(function(p){__fsL106390.it(p.id,p.name,(p.type||"")+" · "+(p.level||"全部会员")+(p.on?" · 启用":" · 关闭"),p.type||"活动",p)});
__fsL106390.op("on","批量启用");
__fsL106390.op("off","批量关闭");
__fsL106390.op("level","改适用等级","sel",bulkOpts(["全部会员"].concat(memberLevelsSorted().map(function(l){return l.name}))));
__fsL106390.op("channels","改适用渠道","sel",[["","全部渠道"],["堂食","堂食"],["外卖","外卖"],["自提","自提"],["堂食,自提","堂食+自提"],["堂食,外卖","堂食+外卖"]]);
__fsL106390.op("start","改开始日期","date");
__fsL106390.op("end","改结束日期","date");
__fsL106390.op("budget","改预算上限","num",[],"元，0=不限");
__fsL106390.op("perlimit","改每人限次","num",[],"0=不限");
__fsL106390.op("dailylimit","改每日限次","num",[],"0=不限");
__fsL106390.op("quota","改总名额","num",[],"0=不限");
__fsL106390.op("stack-on","设为可叠加");
__fsL106390.op("stack-off","设为不可叠加");
__fsL106390.op("delete","批量删除会员活动","none",[],"",true)
}
function __fsc106412(__fsL106390){
__fsL106390.C.title="储值套餐";
__fsL106390.C.perm="op_memberOp";
(S.rechargePacks||[]).forEach(function(p){__fsL106390.it(p.id,p.name||("充"+p.amt+"送"+p.gift),"充"+money(p.amt||0)+" 送"+money(p.gift||0)+(p.on?" · 启用":" · 关闭"),"套餐",p)});
__fsL106390.op("on","批量启用");
__fsL106390.op("off","批量关闭");
__fsL106390.op("level","改适用等级","sel",bulkOpts(["全部会员"].concat(memberLevelsSorted().map(function(l){return l.name}))));
__fsL106390.op("giftratio","改赠送比例","num",[],"%，按比例赠送时生效");
__fsL106390.op("pointsratio","改积分比例","num",[],"每元积分");
__fsL106390.op("perlimit","改每人限购","num",[],"0=不限");
__fsL106390.op("start","改开始日期","date");
__fsL106390.op("end","改结束日期","date");
__fsL106390.op("tag","改推荐标签","text",[],"如 热卖，留空清空");
__fsL106390.op("delete","批量删除套餐","none",[],"",true)
}
function __fsc106414(__fsL106390){
__fsL106390.C.title="营销活动";
__fsL106390.C.perm="op_marketingOp";
ensureMarketingCfg();
(S.promos||[]).forEach(function(p){__fsL106390.it(p.id,p.name,(p.type||"")+" · "+(p.channel||"")+(p.on?" · 启用":" · 关闭"),typeof promoCat==="function"?promoCat(p):(p.type||"活动"),p)});
__fsL106390.op("on","批量启用");
__fsL106390.op("off","批量关闭");
__fsL106390.op("channel","改投放渠道","sel",bulkOpts(["堂食,扫码点餐","堂食","扫码点餐,微信小程序","美团外卖,饿了么","抖音团购","公众号,朋友圈","直播间,抖音团购"]));
__fsL106390.op("audience","改适用人群","sel",bulkOpts(typeof PROMO_AUDIENCES!=="undefined"?PROMO_AUDIENCES:["全部顾客","会员","非会员"]));
__fsL106390.op("start","改开始日期","date");
__fsL106390.op("end","改结束日期","date");
__fsL106390.op("budget","改预算上限","num",[],"元，0=不限");
__fsL106390.op("perlimit","改每人限次","num",[],"0=不限");
__fsL106390.op("dailylimit","改每日限次","num",[],"0=不限");
__fsL106390.op("delete","批量删除活动","none",[],"",true)
}
function __fsc106416(__fsL106390){
__fsL106390.C.title="优惠券";
__fsL106390.C.perm="op_marketingOp";
ensureMarketingCfg();
(S.coupons||[]).forEach(function(c){__fsL106390.it(c.id,c.name,(c.type||"")+" · 库存"+(c.stock||0)+"张 · 已发"+(c.issued||0)+(c.on?" · 启用":" · 关闭"),c.type||"优惠券",c)});
__fsL106390.op("on","批量启用");
__fsL106390.op("off","批量关闭");
__fsL106390.op("stock-add","补库存","num",[],"每种券加这么多张");
__fsL106390.op("stock-set","库存改成","num",[],"每种券库存统一改成这个数");
__fsL106390.op("days","改有效期天数","num");
__fsL106390.op("perlimit","改每人限领","num");
__fsL106390.op("channels","改适用渠道","sel",bulkOpts(["堂食,外卖,自提","堂食","外卖","自提","堂食,自提"]));
__fsL106390.op("cat","改适用分类","sel",[["","全部分类"]].concat(bulkOpts(S.cats)));
__fsL106390.op("stack-on","设为可叠加");
__fsL106390.op("stack-off","设为不可叠加");
__fsL106390.op("refund-on","退款退券开");
__fsL106390.op("refund-off","退款退券关");
__fsL106390.op("transfer-on","可转赠开");
__fsL106390.op("transfer-off","可转赠关");
__fsL106390.op("delete","批量删除优惠券","none",[],"已发到会员账户的券不受影响",true)
}
function __fsc106418(__fsL106390){
__fsL106390.C.title="库存原料";
__fsL106390.C.perm="op_stockOp";
ensureStockCfg();
(S.inventory||[]).forEach(function(i){invCatMigrate(i);__fsL106390.it(i.id,i.name,invCatPath(i)+" · 剩"+i.qty+(i.unit||"")+" · 预警"+(i.warn||0),i.cat1||"原料",i)});
__fsL106390.op("warn","改安全库存预警线","num");
__fsL106390.op("maxqty","改最高库存","num",[],"0=不限，超了报超储");
__fsL106390.op("warehouse","改仓库","sel",bulkOpts((S.warehouses||["后厨仓","冷藏仓","冷冻仓","干货仓","吧台仓"]).concat((S.inventory||[]).map(function(i){return i.warehouse}))));
__fsL106390.op("supplier","改供应商","sel",bulkOpts((S.suppliers||[]).map(function(s){return s.name})));
__fsL106390.op("unit","改单位","sel",bulkOpts(["斤","公斤","克","两","升","毫升","瓶","箱","件","个","包","袋"]));
__fsL106390.op("cost-pct","成本价按百分比调","num",[],"填 5 = 涨5%，-5 = 降5%");
__fsL106390.op("location","改存放位置","text",[],"如 冷库A架，留空清空");
__fsL106390.op("delete","批量删除原料","none",[],"只删库存为0的原料，有库存自动跳过",true)
}
function __fsc106420(__fsL106390){
__fsL106390.C.title="供应商";
__fsL106390.C.perm="op_stockOp";
ensureStockCfg();
(S.suppliers||[]).forEach(function(s){__fsL106390.it(s.id,s.name,(s.contact||"")+" "+(s.phone||"")+" · "+(s.cats||""),"供应商",s)});
__fsL106390.op("terms","改账期","sel",bulkOpts(["现结","周结","月结15天","月结30天"]));
__fsL106390.op("cats","改供应品类","text",[],"如 肉类,蔬菜");
__fsL106390.op("delete","批量删除供应商","none",[],"有原料在供或有待到货采购单的自动跳过",true)
}
function __fsc106422(__fsL106390){
__fsL106390.C.title="打印机";
(S.printers||[]).forEach(function(p){__fsL106390.it(p.id,p.name,(p.kind||"")+" · "+(p.ip||"")+":"+(p.port||"")+(p.on?" · 已连接":" · 未连接"),p.kind||"打印机",p)});
__fsL106390.op("on","批量连接");
__fsL106390.op("off","批量断开");
__fsL106390.op("paper","改纸宽","sel",[["80","80mm"],["58","58mm"]]);
__fsL106390.op("interface","改接口","sel",bulkOpts(["网口","USB","蓝牙","WiFi","串口"]));
__fsL106390.op("kind","改归类","sel",bulkOpts(["收银","前台","后厨","厨房","凉菜","吧台","标签"]));
__fsL106390.op("areas","改绑定区域","sel",[["","全部区域"]].concat(bulkOpts(S.areas)));
__fsL106390.op("fault","改状态","sel",bulkOpts(["正常","缺纸","卡纸","离线","网络不通"]));
__fsL106390.op("delete","批量删除打印机","none",[],"",true)
}
function __fsc106424(__fsL106390){
__fsL106390.C.title="设备";
__fsL106390.dv=(ensureDevices());
DEVICE_LIST.forEach(function(m){__fsL106390.it(m[0],m[1],devOn(m[0])?"已启用":"未启用","设备",m[0])});
__fsL106390.op("on","批量启用","none",[],"电子秤一直启用，自动跳过");
__fsL106390.op("off","批量停用","none",[],"电子秤不能停，自动跳过");
__fsL106390.op("iface","改接口类型","sel",bulkOpts(["USB","网口","WiFi","蓝牙","串口"]),"该设备不支持这个接口的自动跳过")
}
function __fsc106426(__fsL106390){
__fsL106390.C.title="人员";
__fsL106390.C.perm="op_people";
__fsL106390.pp=((typeof cxEnsure==="function"?cxEnsure().people:[])||[]);
__fsL106390.pp.forEach(function(p){__fsL106390.it(p.id,p.name,(p.store||"")+" · "+(p.dept||"")+" · "+(p.title||"")+(p.admin?" · 管理员":""),p.store||"人员",p)});
__fsL106390.stores=(bulkUniq(__fsL106390.pp.map(function(p){return p.store}).concat((S.storeAccounts||[]).map(function(x){return x.storeName}))));
__fsL106390.op("store","改所属门店","sel",bulkOpts(__fsL106390.stores));
__fsL106390.op("dept","改部门","sel",bulkOpts(["集团总部","门店管理","前厅","后厨","财务部","供应链部"].concat(__fsL106390.pp.map(function(p){return p.dept}))));
__fsL106390.op("title","改职位","sel",bulkOpts(["运营总监","店长","收银","服务员","后厨","库管","财务","销售经理","前厅主管","后厨主管","厨师","采购经理","财务主管"].concat(__fsL106390.pp.map(function(p){return p.title}))));
__fsL106390.op("role","改绑定角色","sel",[["","按职位"]].concat(staffRolesEnsure().map(function(r){return [r.id,r.name]})));
__fsL106390.op("admin-on","设为管理员");
__fsL106390.op("admin-off","取消管理员");
__fsL106390.op("discMin","改最低折扣%","num",[],"80=最低8折，100=不许打折");
__fsL106390.op("discAmt","改折扣金额上限/单","num",[],"0=不许折扣金额");
__fsL106390.op("roundAmt","改抹零上限/单","num",[],"0=不许抹零");
__fsL106390.op("delete","批量离职移除","none",[],"本人不能移除，自动跳过",true)
}
function __fsc106428(__fsL106390){
__fsL106390.C.title="角色权限";
__fsL106390.C.perm="op_people";
staffRolesEnsure().forEach(function(r){__fsL106390.it(r.id,r.name,r.builtin?"职务默认":"自定义","角色",r)});
__fsL106390.op("mod-on","开通模块可见","sel",PERM_MODULES.map(function(m){return ["mod_"+m[0],m[1]]}));
__fsL106390.op("mod-off","关闭模块可见","sel",PERM_MODULES.map(function(m){return ["mod_"+m[0],m[1]]}));
__fsL106390.op("op-on","开通操作权限","sel",PERM_OPS.map(function(o){return ["op_"+o[0],o[1]]}));
__fsL106390.op("op-off","关闭操作权限","sel",PERM_OPS.map(function(o){return ["op_"+o[0],o[1]]}));
__fsL106390.op("delete","批量删除角色","none",[],"只删自定义角色，职务默认自动跳过",true)
}
function __fsc106430(__fsL106390){
__fsL106390.C.title="旗下门店";
__fsL106390.C.perm="op_people";
__fsL106390.gc=(typeof grpCtx==="function"?grpCtx():{own:S.storeAccounts||[]});
(__fsL106390.gc.own||[]).forEach(function(x){__fsL106390.it(x.id,x.storeName||x.name||x.id,(x.status==="active"?"正常":"已停用")+" · 到期"+(x.expire||"—")+(x.id===S.currentStoreId?" · 当前门店":""),"门店",x)});
__fsL106390.op("on","批量启用门店","none",[],"当前门店自动跳过");
__fsL106390.op("off","批量停用门店","none",[],"当前门店自动跳过",true);
__fsL106390.op("expire","改到期日","date");
__fsL106390.op("remove","批量移出集团","none",[],"当前门店自动跳过",true)
}
function __fsc106432(__fsL106390){
if(__fsL106390.kind==="reserve"){__fsL106390.C.title="预订";__fsL106390.C.perm="op_reserveOp";
  (S.reservations||[]).forEach(function(r){__fsL106390.it(r.id,r.name,(r.date||"")+" "+(r.time||"")+" · "+(r.table||"")+" · "+(r.status||""),r.status||"预订",r)});
  __fsL106390.op("status","改状态","sel",bulkOpts(["待到店","已到店","已取消","爽约"]));
  __fsL106390.op("sales","改销售经理","sel",bulkOpts(typeof salesManagers==="function"?salesManagers():[]));
  __fsL106390.op("delete","批量删除预订","none",[],"只删已取消/爽约的，待到店自动跳过",true)}
}
function __fsc106434(__fsL106390){
if(__fsL106390.kind==="storeacct"){var __fso106431=__fsc106430(__fsL106390);if(__fso106431&&(__fso106431.__r||__fso106431.__b||__fso106431.__c))return __fso106431;}else{var __fso106433=__fsc106432(__fsL106390);if(__fso106433&&(__fso106433.__r||__fso106433.__b||__fso106433.__c))return __fso106433;}
}
function __fsc106436(__fsL106390){
if(__fsL106390.kind==="role"){var __fso106429=__fsc106428(__fsL106390);if(__fso106429&&(__fso106429.__r||__fso106429.__b||__fso106429.__c))return __fso106429;}else{var __fso106435=__fsc106434(__fsL106390);if(__fso106435&&(__fso106435.__r||__fso106435.__b||__fso106435.__c))return __fso106435;}
}
function __fsc106438(__fsL106390){
if(__fsL106390.kind==="people"){var __fso106427=__fsc106426(__fsL106390);if(__fso106427&&(__fso106427.__r||__fso106427.__b||__fso106427.__c))return __fso106427;}else{var __fso106437=__fsc106436(__fsL106390);if(__fso106437&&(__fso106437.__r||__fso106437.__b||__fso106437.__c))return __fso106437;}
}
function __fsc106440(__fsL106390){
if(__fsL106390.kind==="device"){var __fso106425=__fsc106424(__fsL106390);if(__fso106425&&(__fso106425.__r||__fso106425.__b||__fso106425.__c))return __fso106425;}else{var __fso106439=__fsc106438(__fsL106390);if(__fso106439&&(__fso106439.__r||__fso106439.__b||__fso106439.__c))return __fso106439;}
}
function __fsc106442(__fsL106390){
if(__fsL106390.kind==="printer"){var __fso106423=__fsc106422(__fsL106390);if(__fso106423&&(__fso106423.__r||__fso106423.__b||__fso106423.__c))return __fso106423;}else{var __fso106441=__fsc106440(__fsL106390);if(__fso106441&&(__fso106441.__r||__fso106441.__b||__fso106441.__c))return __fso106441;}
}
function __fsc106444(__fsL106390){
if(__fsL106390.kind==="supplier"){var __fso106421=__fsc106420(__fsL106390);if(__fso106421&&(__fso106421.__r||__fso106421.__b||__fso106421.__c))return __fso106421;}else{var __fso106443=__fsc106442(__fsL106390);if(__fso106443&&(__fso106443.__r||__fso106443.__b||__fso106443.__c))return __fso106443;}
}
function __fsc106446(__fsL106390){
if(__fsL106390.kind==="stock"){var __fso106419=__fsc106418(__fsL106390);if(__fso106419&&(__fso106419.__r||__fso106419.__b||__fso106419.__c))return __fso106419;}else{var __fso106445=__fsc106444(__fsL106390);if(__fso106445&&(__fso106445.__r||__fso106445.__b||__fso106445.__c))return __fso106445;}
}
function __fsc106448(__fsL106390){
if(__fsL106390.kind==="coupon"){var __fso106417=__fsc106416(__fsL106390);if(__fso106417&&(__fso106417.__r||__fso106417.__b||__fso106417.__c))return __fso106417;}else{var __fso106447=__fsc106446(__fsL106390);if(__fso106447&&(__fso106447.__r||__fso106447.__b||__fso106447.__c))return __fso106447;}
}
function __fsc106450(__fsL106390){
if(__fsL106390.kind==="promo"){var __fso106415=__fsc106414(__fsL106390);if(__fso106415&&(__fso106415.__r||__fso106415.__b||__fso106415.__c))return __fso106415;}else{var __fso106449=__fsc106448(__fsL106390);if(__fso106449&&(__fso106449.__r||__fso106449.__b||__fso106449.__c))return __fso106449;}
}
function __fsc106452(__fsL106390){
if(__fsL106390.kind==="pack"){var __fso106413=__fsc106412(__fsL106390);if(__fso106413&&(__fso106413.__r||__fso106413.__b||__fso106413.__c))return __fso106413;}else{var __fso106451=__fsc106450(__fsL106390);if(__fso106451&&(__fso106451.__r||__fso106451.__b||__fso106451.__c))return __fso106451;}
}
function __fsc106454(__fsL106390){
if(__fsL106390.kind==="mpromo"){var __fso106411=__fsc106410(__fsL106390);if(__fso106411&&(__fso106411.__r||__fso106411.__b||__fso106411.__c))return __fso106411;}else{var __fso106453=__fsc106452(__fsL106390);if(__fso106453&&(__fso106453.__r||__fso106453.__b||__fso106453.__c))return __fso106453;}
}
function __fsc106456(__fsL106390){
if(__fsL106390.kind==="level"){var __fso106409=__fsc106408(__fsL106390);if(__fso106409&&(__fso106409.__r||__fso106409.__b||__fso106409.__c))return __fso106409;}else{var __fso106455=__fsc106454(__fsL106390);if(__fso106455&&(__fso106455.__r||__fso106455.__b||__fso106455.__c))return __fso106455;}
}
function __fsc106458(__fsL106390){
if(__fsL106390.kind==="member"){var __fso106407=__fsc106406(__fsL106390);if(__fso106407&&(__fso106407.__r||__fso106407.__b||__fso106407.__c))return __fso106407;}else{var __fso106457=__fsc106456(__fsL106390);if(__fso106457&&(__fso106457.__r||__fso106457.__b||__fso106457.__c))return __fso106457;}
}
function __fsc106460(__fsL106390){
if(__fsL106390.kind==="temp"){var __fso106405=__fsc106404(__fsL106390);if(__fso106405&&(__fso106405.__r||__fso106405.__b||__fso106405.__c))return __fso106405;}else{var __fso106459=__fsc106458(__fsL106390);if(__fso106459&&(__fso106459.__r||__fso106459.__b||__fso106459.__c))return __fso106459;}
}
function __fsc106462(__fsL106390){
if(__fsL106390.kind==="market"){var __fso106403=__fsc106402(__fsL106390);if(__fso106403&&(__fso106403.__r||__fso106403.__b||__fso106403.__c))return __fso106403;}else{var __fso106461=__fsc106460(__fsL106390);if(__fso106461&&(__fso106461.__r||__fso106461.__b||__fso106461.__c))return __fso106461;}
}
function __fsc106464(__fsL106390){
if(__fsL106390.kind==="type"){var __fso106401=__fsc106400(__fsL106390);if(__fso106401&&(__fso106401.__r||__fso106401.__b||__fso106401.__c))return __fso106401;}else{var __fso106463=__fsc106462(__fsL106390);if(__fso106463&&(__fso106463.__r||__fso106463.__b||__fso106463.__c))return __fso106463;}
}
function __fsc106466(__fsL106390){
if(__fsL106390.kind==="area"){var __fso106399=__fsc106398(__fsL106390);if(__fso106399&&(__fso106399.__r||__fso106399.__b||__fso106399.__c))return __fso106399;}else{var __fso106465=__fsc106464(__fsL106390);if(__fso106465&&(__fso106465.__r||__fso106465.__b||__fso106465.__c))return __fso106465;}
}
function __fsc106468(__fsL106390){
if(__fsL106390.kind==="table"){var __fso106397=__fsc106396(__fsL106390);if(__fso106397&&(__fso106397.__r||__fso106397.__b||__fso106397.__c))return __fso106397;}else{var __fso106467=__fsc106466(__fsL106390);if(__fso106467&&(__fso106467.__r||__fso106467.__b||__fso106467.__c))return __fso106467;}
}
function __fsc106470(__fsL106390){
if(__fsL106390.kind==="cat"){var __fso106395=__fsc106394(__fsL106390);if(__fso106395&&(__fso106395.__r||__fso106395.__b||__fso106395.__c))return __fso106395;}else{var __fso106469=__fsc106468(__fsL106390);if(__fso106469&&(__fso106469.__r||__fso106469.__b||__fso106469.__c))return __fso106469;}
}
function __fsc106472(__fsL106390){
__fsL106390.C=({kind:__fsL106390.kind,items:[],ops:[],perm:""});
if(__fsL106390.kind==="dish"){var __fso106393=__fsc106392(__fsL106390);if(__fso106393&&(__fso106393.__r||__fso106393.__b||__fso106393.__c))return __fso106393;}else{var __fso106471=__fsc106470(__fsL106390);if(__fso106471&&(__fso106471.__r||__fso106471.__b||__fso106471.__c))return __fso106471;}
return {__r:1,v:(__fsL106390.C)};
}
function bulkCfg(kind){var __fsL106390={__this:this,__args:arguments};__fsL106390.kind=kind;var __hs=[__fsc106391,__fsc106472];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106390);if(__o&&__o.__r)return __o.v}}
var _bulkKind="";
function bulkOpen(kind){
 var C=bulkCfg(kind);_bulkKind=kind;
 if(!C.items.length){toast("暂无"+C.title+"，先添加再批量设置");return}
 var groups=bulkUniq(C.items.map(function(x){return x.group}));
 var h="<h2>批量设置 · "+esc(C.title)+"（共 "+C.items.length+" 个）</h2>"
  +'<div class="row" style="flex-wrap:wrap;gap:8px">'
  +'<input id="bulk-q" class="grow" placeholder="搜名称" aria-label="搜名称" oninput="bulkFilter(this.value)">'
  +'<button class="btn" data-act="bulk-sel" data-id="all">全选</button>'
  +'<button class="btn" data-act="bulk-sel" data-id="none">全不选</button>'
  +'<button class="btn" data-act="bulk-sel" data-id="invert">反选</button>'
  +'<select id="bulk-group" aria-label="按分组选"><option value="">按分组选…</option>'
  +groups.map(function(g){return '<option value="'+esc(g)+'">'+esc(g)+"</option>"}).join("")+"</select>"
  +'<button class="btn" data-act="bulk-sel" data-id="group">勾选该组</button></div>'
  +'<div id="bulk-list" style="max-height:38vh;overflow:auto;margin:12px 0;border:1px solid var(--line);border-radius:12px;padding:6px 12px">'
  +C.items.map(function(x){
    return '<label class="bulk-row" data-group="'+esc(x.group)+'" data-search="'+esc((x.name+" "+x.meta+" "+x.group).toLowerCase())+'" style="display:flex;gap:10px;align-items:center;padding:9px 0;border-bottom:1px solid var(--line);cursor:pointer">'
     +'<input type="checkbox" class="bulk-item" value="'+esc(x.id)+'" onchange="bulkCount()" style="width:22px;height:22px;flex:none">'
     +'<span class="grow"><b>'+esc(x.name)+'</b> <span class="muted">'+esc(x.meta)+"</span></span></label>"}).join("")
  +"</div>"
  +'<div class="cols"><label class="f"><span>批量操作</span><select id="bulk-op" onchange="bulkOpChange()">'
  +C.ops.map(function(o){return '<option value="'+o.v+'">'+esc(o.label)+"</option>"}).join("")+"</select></label>"
  +'<label class="f" id="bulk-f-sel"><span>选择值</span><select id="bulk-val-sel"></select></label>'
  +'<label class="f" id="bulk-f-num" style="display:none"><span>填写数值</span><input id="bulk-val-num" type="number" step="any"></label>'
  +'<label class="f" id="bulk-f-text" style="display:none"><span>填写内容</span><input id="bulk-val-text"></label>'
  +'<label class="f" id="bulk-f-date" style="display:none"><span>选择日期</span><input id="bulk-val-date" type="date"></label></div>'
  +'<p class="muted" id="bulk-hint"></p>'
  +'<label class="switch" id="bulk-confirm-wrap" style="display:none"><input type="checkbox" id="bulk-confirm"> 我确认批量执行这个操作</label>'
  +'<div class="foot"><span class="muted" id="bulk-count">已选 0 个</span><span class="grow"></span>'
  +'<button class="btn big" data-act="close">取消</button>'
  +'<button class="btn pri big" id="bulk-do-btn" data-act="bulk-do">确认批量设置</button></div>';
 showModal(h,true);bulkOpChange();bulkCount()}
function bulkCount(){
 var n=document.querySelectorAll(".bulk-item:checked").length;
 var el=document.getElementById("bulk-count");if(el)el.textContent="已选 "+n+" 个"}
function bulkFilter(q){
 q=String(q||"").trim().toLowerCase();
 document.querySelectorAll(".bulk-row").forEach(function(r){
  r.style.display=(!q||r.getAttribute("data-search").indexOf(q)>=0)?"flex":"none"})}
function bulkSel(mode){
 var rows=[].slice.call(document.querySelectorAll(".bulk-row"));
 var g=(document.getElementById("bulk-group")||{}).value||"";
 if(mode==="group"&&!g){toast("先选分组");return}
 rows.forEach(function(r){
  if(r.style.display==="none")return;
  var c=r.querySelector(".bulk-item");if(!c)return;
  if(mode==="all")c.checked=true;
  else if(mode==="none")c.checked=false;
  else if(mode==="invert")c.checked=!c.checked;
  else if(mode==="group"&&r.getAttribute("data-group")===g)c.checked=true});
 bulkCount()}
function bulkOpChange(){
 var C=bulkCfg(_bulkKind);
 var sel=document.getElementById("bulk-op");if(!sel)return;
 var o=C.ops.filter(function(x){return x.v===sel.value})[0]||C.ops[0];if(!o)return;
 ["sel","num","text","date"].forEach(function(f){
  var el=document.getElementById("bulk-f-"+f);
  if(el)el.style.display=o.field===f?"":"none"});
 if(o.field==="sel"){
  var vs=document.getElementById("bulk-val-sel");
  vs.innerHTML=(o.opts||[]).map(function(x){
   return '<option value="'+esc(x[0])+'">'+esc(x[1])+"</option>"}).join("")}
 var hint=document.getElementById("bulk-hint");
 if(hint)hint.textContent=o.hint||"";
 var cw=document.getElementById("bulk-confirm-wrap");
 if(cw)cw.style.display=o.danger?"":"none";
 var cc=document.getElementById("bulk-confirm");if(cc)cc.checked=false;
 var btn=document.getElementById("bulk-do-btn");
 if(btn)btn.className="btn big "+(o.danger?"danger":"pri")}
function __fsc106474(__fsL106473){
__fsL106473.pct=function pct(old,p){return Math.max(0,Math.round((old||0)*(1+p/100)*100)/100)};
}
function __fsc106477(__fsL106473){
__fsL106473.d.soldout=true;
}
function __fsc106479(__fsL106473){
__fsL106473.d.soldout=false;
}
function __fsc106481(__fsL106473){
__fsL106473.d.cat=__fsL106473.__up.val;
}
function __fsc106483(__fsL106473){
__fsL106473.d.station=__fsL106473.__up.val;
}
function __fsc106485(__fsL106473){
__fsL106473.d.price=__fsL106473.__up.pct(__fsL106473.d.price,__fsL106473.__up.val);
if(__fsL106473.d.member)__fsL106473.d.member=__fsL106473.__up.pct(__fsL106473.d.member,__fsL106473.__up.val)
}
function __fsc106487(__fsL106473){
__fsL106473.d.price=Math.max(0,Math.round(((__fsL106473.d.price||0)+__fsL106473.__up.val)*100)/100);
if(__fsL106473.d.member)__fsL106473.d.member=Math.max(0,Math.round(((__fsL106473.d.member||0)+__fsL106473.__up.val)*100)/100)
}
function __fsc106489(__fsL106473){
if(__fsL106473.__up.o.v==="member-pct")__fsL106473.d.member=__fsL106473.__up.pct(__fsL106473.d.member||__fsL106473.d.price,__fsL106473.__up.val);
   else if(__fsL106473.__up.o.v==="member-disc")__fsL106473.d.member=Math.round((__fsL106473.d.price||0)*__fsL106473.__up.val/10*100)/100;
   else if(__fsL106473.__up.o.v==="pack-fee")__fsL106473.d.packFee=Math.max(0,__fsL106473.__up.val);
   else if(__fsL106473.__up.o.v==="addon-fee")__fsL106473.d.addonFee=Math.max(0,__fsL106473.__up.val);
   else if(__fsL106473.__up.o.v==="unit")__fsL106473.d.unit=__fsL106473.__up.val;
   else if(__fsL106473.__up.o.v==="taste")__fsL106473.d.taste=__fsL106473.__up.val;
   else if(__fsL106473.__up.o.v==="method")__fsL106473.d.method=__fsL106473.__up.val;
   else if(__fsL106473.__up.o.v==="flag-on")__fsL106473.d[__fsL106473.__up.val]=true;
   else if(__fsL106473.__up.o.v==="flag-off")__fsL106473.d[__fsL106473.__up.val]=false;
   else if(__fsL106473.__up.o.v==="delete")__fsL106473.__up.delIds.push(__fsL106473.d.id)
}
function __fsc106491(__fsL106473){
if(__fsL106473.__up.o.v==="price-add"){var __fso106488=__fsc106487(__fsL106473);if(__fso106488&&(__fso106488.__r||__fso106488.__b||__fso106488.__c))return __fso106488;}else{var __fso106490=__fsc106489(__fsL106473);if(__fso106490&&(__fso106490.__r||__fso106490.__b||__fso106490.__c))return __fso106490;}
}
function __fsc106493(__fsL106473){
if(__fsL106473.__up.o.v==="price-pct"){var __fso106486=__fsc106485(__fsL106473);if(__fso106486&&(__fso106486.__r||__fso106486.__b||__fso106486.__c))return __fso106486;}else{var __fso106492=__fsc106491(__fsL106473);if(__fso106492&&(__fso106492.__r||__fso106492.__b||__fso106492.__c))return __fso106492;}
}
function __fsc106495(__fsL106473){
if(__fsL106473.__up.o.v==="station"){var __fso106484=__fsc106483(__fsL106473);if(__fso106484&&(__fso106484.__r||__fso106484.__b||__fso106484.__c))return __fso106484;}else{var __fso106494=__fsc106493(__fsL106473);if(__fso106494&&(__fso106494.__r||__fso106494.__b||__fso106494.__c))return __fso106494;}
}
function __fsc106497(__fsL106473){
if(__fsL106473.__up.o.v==="cat"){var __fso106482=__fsc106481(__fsL106473);if(__fso106482&&(__fso106482.__r||__fso106482.__b||__fso106482.__c))return __fso106482;}else{var __fso106496=__fsc106495(__fsL106473);if(__fso106496&&(__fso106496.__r||__fso106496.__b||__fso106496.__c))return __fso106496;}
}
function __fsc106499(__fsL106473){
if(__fsL106473.__up.o.v==="soldout-off"){var __fso106480=__fsc106479(__fsL106473);if(__fso106480&&(__fso106480.__r||__fso106480.__b||__fso106480.__c))return __fso106480;}else{var __fso106498=__fsc106497(__fsL106473);if(__fso106498&&(__fso106498.__r||__fso106498.__b||__fso106498.__c))return __fso106498;}
}
function __fsc106501(__fsL106473){
if(__fsL106473.__up.o.v==="soldout-on"){var __fso106478=__fsc106477(__fsL106473);if(__fso106478&&(__fso106478.__r||__fso106478.__b||__fso106478.__c))return __fso106478;}else{var __fso106500=__fsc106499(__fsL106473);if(__fso106500&&(__fso106500.__r||__fso106500.__b||__fso106500.__c))return __fso106500;}
}
function __fsc106503(__fsL106473){
if(__fsL106473.__up.o.v==="combo-on"){if(!Array.isArray(S.comboCats))S.comboCats=[];
    if(S.comboCats.indexOf(__fsL106473.d)<0)S.comboCats.push(__fsL106473.d)}
   else if(__fsL106473.__up.o.v==="combo-off")S.comboCats=(S.comboCats||[]).filter(function(c){return c!==__fsL106473.d});
   else if(__fsL106473.__up.o.v==="delete"){
    if((S.dishes||[]).some(function(x2){return x2.cat===__fsL106473.d}))__fsL106473.ok=false;
    else __fsL106473.__up.delIds.push(__fsL106473.d)}
}
function __fsc106505(__fsL106473){
if(__fsL106473.__up.o.v==="area")__fsL106473.d.area=__fsL106473.__up.val;
   else if(__fsL106473.__up.o.v==="type"){__fsL106473.d.type=__fsL106473.__up.val;
    __fsL106473.ty=((S.types||[]).filter(function(t){return t.name===__fsL106473.__up.val})[0]);
    if(__fsL106473.ty)__fsL106473.d.seats=__fsL106473.ty.seats}
   else if(__fsL106473.__up.o.v==="seats")__fsL106473.d.seats=Math.max(1,Math.round(__fsL106473.__up.val));
   else if(__fsL106473.__up.o.v==="delete"){
    if(__fsL106473.d.status!=="free"||(__fsL106473.d.order&&__fsL106473.d.order.length))__fsL106473.ok=false;
    else __fsL106473.__up.delIds.push(__fsL106473.d.id)}
}
function __fsc106507(__fsL106473){
if(__fsL106473.__up.o.v==="merge"){
    if(__fsL106473.d===__fsL106473.__up.val)__fsL106473.ok=false;
    else{(S.tables||[]).forEach(function(t){if(t.area===__fsL106473.d)t.area=__fsL106473.__up.val});
     (S.printers||[]).forEach(function(pr){
      pr.areas=bulkUniq((pr.areas||[]).map(function(a){return a===__fsL106473.d?__fsL106473.__up.val:a}))});
     __fsL106473.__up.delIds.push(__fsL106473.d)}}
   else if(__fsL106473.__up.o.v==="delete"){
    if((S.tables||[]).some(function(t){return t.area===__fsL106473.d}))__fsL106473.ok=false;
    else __fsL106473.__up.delIds.push(__fsL106473.d)}
}
function __fsc106509(__fsL106473){
if(__fsL106473.__up.o.v==="seats"){__fsL106473.d.seats=Math.max(1,Math.round(__fsL106473.__up.val));
    (S.tables||[]).forEach(function(t){if(t.type===__fsL106473.d.name)t.seats=__fsL106473.d.seats})}
   else if(__fsL106473.__up.o.v==="min")__fsL106473.d.min=Math.max(0,__fsL106473.__up.val);
   else if(__fsL106473.__up.o.v==="fee")__fsL106473.d.fee=Math.max(0,__fsL106473.__up.val);
   else if(__fsL106473.__up.o.v==="delete"){
    if((S.tables||[]).some(function(t){return t.type===__fsL106473.d.name}))__fsL106473.ok=false;
    else __fsL106473.__up.delIds.push(__fsL106473.d.name)}
}
function __fsc106511(__fsL106473){
if(__fsL106473.__up.o.v==="on")__fsL106473.d.on=true;
   else if(__fsL106473.__up.o.v==="off")__fsL106473.d.on=false;
   else if(__fsL106473.__up.o.v==="delete")__fsL106473.__up.delIds.push(__fsL106473.d.id)
}
function __fsc106513(__fsL106473){
if(__fsL106473.__up.o.v==="cat")__fsL106473.d.cat=__fsL106473.__up.val;
   else if(__fsL106473.__up.o.v==="price-pct"){__fsL106473.d.price=__fsL106473.__up.pct(__fsL106473.d.price,__fsL106473.__up.val);if(__fsL106473.d.member)__fsL106473.d.member=__fsL106473.__up.pct(__fsL106473.d.member,__fsL106473.__up.val)}
   else if(__fsL106473.__up.o.v==="delete")__fsL106473.__up.delIds.push(__fsL106473.d.id)
}
function __fsc106515(__fsL106473){
__fsL106473.d.level=__fsL106473.__up.val;
}
function __fsc106517(__fsL106473){
__fsL106473.d.cardStatus=__fsL106473.__up.val;
}
function __fsc106519(__fsL106473){
if(!__fsL106473.__up.val)__fsL106473.ok=false;
    else{__fsL106473.d.tags=__fsL106473.d.tags||[];if(__fsL106473.d.tags.indexOf(__fsL106473.__up.val)<0)__fsL106473.d.tags.push(__fsL106473.__up.val)}
}
function __fsc106521(__fsL106473){
if(__fsL106473.__up.o.v==="tag-del"){if(!__fsL106473.__up.val)__fsL106473.ok=false;
    else __fsL106473.d.tags=(__fsL106473.d.tags||[]).filter(function(t){return t!==__fsL106473.__up.val})}
   else if(__fsL106473.__up.o.v==="channel")__fsL106473.d.channel=__fsL106473.__up.val;
   else if(__fsL106473.__up.o.v==="cardtype")__fsL106473.d.cardType=__fsL106473.__up.val;
   else if(__fsL106473.__up.o.v==="black-on"){__fsL106473.d.blacklist=true;__fsL106473.d.blackReason=__fsL106473.__up.val||__fsL106473.d.blackReason||""}
   else if(__fsL106473.__up.o.v==="black-off"){__fsL106473.d.blacklist=false;__fsL106473.d.blackReason=""}
}
function __fsc106523(__fsL106473){
if(__fsL106473.__up.o.v==="tag-add"){var __fso106520=__fsc106519(__fsL106473);if(__fso106520&&(__fso106520.__r||__fso106520.__b||__fso106520.__c))return __fso106520;}else{var __fso106522=__fsc106521(__fsL106473);if(__fso106522&&(__fso106522.__r||__fso106522.__b||__fso106522.__c))return __fso106522;}
}
function __fsc106525(__fsL106473){
if(__fsL106473.__up.o.v==="status"){var __fso106518=__fsc106517(__fsL106473);if(__fso106518&&(__fso106518.__r||__fso106518.__b||__fso106518.__c))return __fso106518;}else{var __fso106524=__fsc106523(__fsL106473);if(__fso106524&&(__fso106524.__r||__fso106524.__b||__fso106524.__c))return __fso106524;}
}
function __fsc106527(__fsL106473){
if(__fsL106473.__up.o.v==="level"){var __fso106516=__fsc106515(__fsL106473);if(__fso106516&&(__fso106516.__r||__fso106516.__b||__fso106516.__c))return __fso106516;}else{var __fso106526=__fsc106525(__fsL106473);if(__fso106526&&(__fso106526.__r||__fso106526.__b||__fso106526.__c))return __fso106526;}
}
function __fsc106529(__fsL106473){
if(__fsL106473.__up.o.v==="discount")__fsL106473.d.discount=Math.max(1,Math.min(100,Math.round(__fsL106473.__up.val*10)));
   else if(__fsL106473.__up.o.v==="rate")__fsL106473.d.pointsRate=Math.max(0,__fsL106473.__up.val);
   else if(__fsL106473.__up.o.v==="delete"){
    if(S.memberLevels.length-__fsL106473.__up.delIds.length<=1)__fsL106473.ok=false;
    else if((S.members||[]).some(function(m){return m.level===__fsL106473.d.name}))__fsL106473.ok=false;
    else __fsL106473.__up.delIds.push(__fsL106473.d.id)}
}
function __fsc106531(__fsL106473){
__fsL106473.d.on=true;
}
function __fsc106533(__fsL106473){
__fsL106473.d.on=false;
}
function __fsc106535(__fsL106473){
__fsL106473.d.level=__fsL106473.__up.val;
}
function __fsc106537(__fsL106473){
__fsL106473.d.channels=__fsL106473.__up.val;
}
function __fsc106539(__fsL106473){
__fsL106473.d.channel=__fsL106473.__up.val;
}
function __fsc106541(__fsL106473){
__fsL106473.d.audience=__fsL106473.__up.val;
}
function __fsc106543(__fsL106473){
__fsL106473.d.start=__fsL106473.__up.val;
}
function __fsc106545(__fsL106473){
__fsL106473.d.end=__fsL106473.__up.val;
}
function __fsc106547(__fsL106473){
__fsL106473.d.budget=Math.max(0,__fsL106473.__up.val);
}
function __fsc106549(__fsL106473){
__fsL106473.d.perLimit=Math.max(0,Math.round(__fsL106473.__up.val));
}
function __fsc106551(__fsL106473){
__fsL106473.d.dailyLimit=Math.max(0,Math.round(__fsL106473.__up.val));
}
function __fsc106553(__fsL106473){
__fsL106473.d.quota=Math.max(0,Math.round(__fsL106473.__up.val));
}
function __fsc106555(__fsL106473){
__fsL106473.d.stackable=true;
}
function __fsc106557(__fsL106473){
__fsL106473.d.stackable=false;
}
function __fsc106559(__fsL106473){
__fsL106473.d.giftRatio=Math.max(0,__fsL106473.__up.val);
__fsL106473.d.giftMode="ratio"
}
function __fsc106561(__fsL106473){
if(__fsL106473.__up.o.v==="pointsratio"){__fsL106473.d.pointsRatio=Math.max(0,__fsL106473.__up.val);__fsL106473.d.pointsMode="ratio"}
   else if(__fsL106473.__up.o.v==="tag")__fsL106473.d.tag=__fsL106473.__up.val;
   else if(__fsL106473.__up.o.v==="stock-add")__fsL106473.d.stock=Math.max(0,(__fsL106473.d.stock||0)+Math.round(__fsL106473.__up.val));
   else if(__fsL106473.__up.o.v==="stock-set")__fsL106473.d.stock=Math.max(0,Math.round(__fsL106473.__up.val));
   else if(__fsL106473.__up.o.v==="days")__fsL106473.d.days=Math.max(1,Math.round(__fsL106473.__up.val));
   else if(__fsL106473.__up.o.v==="cat")__fsL106473.d.cat=__fsL106473.__up.val;
   else if(__fsL106473.__up.o.v==="refund-on")__fsL106473.d.refundReturn=true;
   else if(__fsL106473.__up.o.v==="refund-off")__fsL106473.d.refundReturn=false;
   else if(__fsL106473.__up.o.v==="transfer-on")__fsL106473.d.transferable=true;
   else if(__fsL106473.__up.o.v==="transfer-off")__fsL106473.d.transferable=false;
   else if(__fsL106473.__up.o.v==="delete")__fsL106473.__up.delIds.push(__fsL106473.d.id)
}
function __fsc106563(__fsL106473){
if(__fsL106473.__up.o.v==="giftratio"){var __fso106560=__fsc106559(__fsL106473);if(__fso106560&&(__fso106560.__r||__fso106560.__b||__fso106560.__c))return __fso106560;}else{var __fso106562=__fsc106561(__fsL106473);if(__fso106562&&(__fso106562.__r||__fso106562.__b||__fso106562.__c))return __fso106562;}
}
function __fsc106565(__fsL106473){
if(__fsL106473.__up.o.v==="stack-off"){var __fso106558=__fsc106557(__fsL106473);if(__fso106558&&(__fso106558.__r||__fso106558.__b||__fso106558.__c))return __fso106558;}else{var __fso106564=__fsc106563(__fsL106473);if(__fso106564&&(__fso106564.__r||__fso106564.__b||__fso106564.__c))return __fso106564;}
}
function __fsc106567(__fsL106473){
if(__fsL106473.__up.o.v==="stack-on"){var __fso106556=__fsc106555(__fsL106473);if(__fso106556&&(__fso106556.__r||__fso106556.__b||__fso106556.__c))return __fso106556;}else{var __fso106566=__fsc106565(__fsL106473);if(__fso106566&&(__fso106566.__r||__fso106566.__b||__fso106566.__c))return __fso106566;}
}
function __fsc106569(__fsL106473){
if(__fsL106473.__up.o.v==="quota"){var __fso106554=__fsc106553(__fsL106473);if(__fso106554&&(__fso106554.__r||__fso106554.__b||__fso106554.__c))return __fso106554;}else{var __fso106568=__fsc106567(__fsL106473);if(__fso106568&&(__fso106568.__r||__fso106568.__b||__fso106568.__c))return __fso106568;}
}
function __fsc106571(__fsL106473){
if(__fsL106473.__up.o.v==="dailylimit"){var __fso106552=__fsc106551(__fsL106473);if(__fso106552&&(__fso106552.__r||__fso106552.__b||__fso106552.__c))return __fso106552;}else{var __fso106570=__fsc106569(__fsL106473);if(__fso106570&&(__fso106570.__r||__fso106570.__b||__fso106570.__c))return __fso106570;}
}
function __fsc106573(__fsL106473){
if(__fsL106473.__up.o.v==="perlimit"){var __fso106550=__fsc106549(__fsL106473);if(__fso106550&&(__fso106550.__r||__fso106550.__b||__fso106550.__c))return __fso106550;}else{var __fso106572=__fsc106571(__fsL106473);if(__fso106572&&(__fso106572.__r||__fso106572.__b||__fso106572.__c))return __fso106572;}
}
function __fsc106575(__fsL106473){
if(__fsL106473.__up.o.v==="budget"){var __fso106548=__fsc106547(__fsL106473);if(__fso106548&&(__fso106548.__r||__fso106548.__b||__fso106548.__c))return __fso106548;}else{var __fso106574=__fsc106573(__fsL106473);if(__fso106574&&(__fso106574.__r||__fso106574.__b||__fso106574.__c))return __fso106574;}
}
function __fsc106577(__fsL106473){
if(__fsL106473.__up.o.v==="end"){var __fso106546=__fsc106545(__fsL106473);if(__fso106546&&(__fso106546.__r||__fso106546.__b||__fso106546.__c))return __fso106546;}else{var __fso106576=__fsc106575(__fsL106473);if(__fso106576&&(__fso106576.__r||__fso106576.__b||__fso106576.__c))return __fso106576;}
}
function __fsc106579(__fsL106473){
if(__fsL106473.__up.o.v==="start"){var __fso106544=__fsc106543(__fsL106473);if(__fso106544&&(__fso106544.__r||__fso106544.__b||__fso106544.__c))return __fso106544;}else{var __fso106578=__fsc106577(__fsL106473);if(__fso106578&&(__fso106578.__r||__fso106578.__b||__fso106578.__c))return __fso106578;}
}
function __fsc106581(__fsL106473){
if(__fsL106473.__up.o.v==="audience"){var __fso106542=__fsc106541(__fsL106473);if(__fso106542&&(__fso106542.__r||__fso106542.__b||__fso106542.__c))return __fso106542;}else{var __fso106580=__fsc106579(__fsL106473);if(__fso106580&&(__fso106580.__r||__fso106580.__b||__fso106580.__c))return __fso106580;}
}
function __fsc106583(__fsL106473){
if(__fsL106473.__up.o.v==="channel"){var __fso106540=__fsc106539(__fsL106473);if(__fso106540&&(__fso106540.__r||__fso106540.__b||__fso106540.__c))return __fso106540;}else{var __fso106582=__fsc106581(__fsL106473);if(__fso106582&&(__fso106582.__r||__fso106582.__b||__fso106582.__c))return __fso106582;}
}
function __fsc106585(__fsL106473){
if(__fsL106473.__up.o.v==="channels"){var __fso106538=__fsc106537(__fsL106473);if(__fso106538&&(__fso106538.__r||__fso106538.__b||__fso106538.__c))return __fso106538;}else{var __fso106584=__fsc106583(__fsL106473);if(__fso106584&&(__fso106584.__r||__fso106584.__b||__fso106584.__c))return __fso106584;}
}
function __fsc106587(__fsL106473){
if(__fsL106473.__up.o.v==="level"){var __fso106536=__fsc106535(__fsL106473);if(__fso106536&&(__fso106536.__r||__fso106536.__b||__fso106536.__c))return __fso106536;}else{var __fso106586=__fsc106585(__fsL106473);if(__fso106586&&(__fso106586.__r||__fso106586.__b||__fso106586.__c))return __fso106586;}
}
function __fsc106589(__fsL106473){
if(__fsL106473.__up.o.v==="off"){var __fso106534=__fsc106533(__fsL106473);if(__fso106534&&(__fso106534.__r||__fso106534.__b||__fso106534.__c))return __fso106534;}else{var __fso106588=__fsc106587(__fsL106473);if(__fso106588&&(__fso106588.__r||__fso106588.__b||__fso106588.__c))return __fso106588;}
}
function __fsc106591(__fsL106473){
if(__fsL106473.__up.o.v==="on"){var __fso106532=__fsc106531(__fsL106473);if(__fso106532&&(__fso106532.__r||__fso106532.__b||__fso106532.__c))return __fso106532;}else{var __fso106590=__fsc106589(__fsL106473);if(__fso106590&&(__fso106590.__r||__fso106590.__b||__fso106590.__c))return __fso106590;}
}
function __fsc106593(__fsL106473){
if(__fsL106473.__up.o.v==="warn")__fsL106473.d.warn=Math.max(0,__fsL106473.__up.val);
   else if(__fsL106473.__up.o.v==="maxqty")__fsL106473.d.maxQty=Math.max(0,__fsL106473.__up.val);
   else if(__fsL106473.__up.o.v==="warehouse")__fsL106473.d.warehouse=__fsL106473.__up.val;
   else if(__fsL106473.__up.o.v==="supplier")__fsL106473.d.supplier=__fsL106473.__up.val;
   else if(__fsL106473.__up.o.v==="unit")__fsL106473.d.unit=__fsL106473.__up.val;
   else if(__fsL106473.__up.o.v==="cost-pct")__fsL106473.d.cost=__fsL106473.__up.pct(__fsL106473.d.cost,__fsL106473.__up.val);
   else if(__fsL106473.__up.o.v==="location")__fsL106473.d.location=__fsL106473.__up.val;
   else if(__fsL106473.__up.o.v==="delete"){
    if((__fsL106473.d.qty||0)>0)__fsL106473.ok=false;else __fsL106473.__up.delIds.push(__fsL106473.d.id)}
}
function __fsc106595(__fsL106473){
if(__fsL106473.__up.o.v==="terms")__fsL106473.d.terms=__fsL106473.__up.val;
   else if(__fsL106473.__up.o.v==="cats")__fsL106473.d.cats=__fsL106473.__up.val;
   else if(__fsL106473.__up.o.v==="delete"){
    __fsL106473.used=((S.inventory||[]).some(function(i){return i.supplier===__fsL106473.d.name}));
    __fsL106473.pend=((S.purchaseOrders||[]).some(function(p){
     return p.supplier===__fsL106473.d.name&&(p.status==="待到货"||p.status==="部分到货")}));
    if(__fsL106473.used||__fsL106473.pend)__fsL106473.ok=false;else __fsL106473.__up.delIds.push(__fsL106473.d.id)}
}
function __fsc106597(__fsL106473){
if(__fsL106473.__up.o.v==="on")__fsL106473.d.on=true;
   else if(__fsL106473.__up.o.v==="off")__fsL106473.d.on=false;
   else if(__fsL106473.__up.o.v==="paper")__fsL106473.d.paper=__fsL106473.__up.val;
   else if(__fsL106473.__up.o.v==="interface")__fsL106473.d.interface=__fsL106473.__up.val;
   else if(__fsL106473.__up.o.v==="kind"){__fsL106473.d.kind=__fsL106473.__up.val;__fsL106473.d.cat=__fsL106473.__up.val}
   else if(__fsL106473.__up.o.v==="areas")__fsL106473.d.areas=__fsL106473.__up.val?[__fsL106473.__up.val]:[];
   else if(__fsL106473.__up.o.v==="fault"){__fsL106473.d.fault=__fsL106473.__up.val;__fsL106473.d.on=__fsL106473.__up.val!=="离线"}
   else if(__fsL106473.__up.o.v==="delete")__fsL106473.__up.delIds.push(__fsL106473.d.id)
}
function __fsc106599(__fsL106473){
__fsL106473.dv=(ensureDevices());
if(__fsL106473.d==="scale")__fsL106473.ok=false;
   else if(__fsL106473.__up.o.v==="on"){if(!__fsL106473.dv[__fsL106473.d])__fsL106473.ok=false;else __fsL106473.dv[__fsL106473.d].on=true}
   else if(__fsL106473.__up.o.v==="off"){if(!__fsL106473.dv[__fsL106473.d])__fsL106473.ok=false;else __fsL106473.dv[__fsL106473.d].on=false}
   else if(__fsL106473.__up.o.v==="iface"){
    if(!__fsL106473.dv[__fsL106473.d]||(DEV_IFACES[__fsL106473.d]||[]).indexOf(__fsL106473.__up.val)<0)__fsL106473.ok=false;
    else __fsL106473.dv[__fsL106473.d].iface=__fsL106473.__up.val}
}
function __fsc106601(__fsL106473){
__fsL106473.d.store=__fsL106473.__up.val;
}
function __fsc106603(__fsL106473){
__fsL106473.d.dept=__fsL106473.__up.val;
}
function __fsc106605(__fsL106473){
__fsL106473.d.title=__fsL106473.__up.val;
}
function __fsc106607(__fsL106473){
__fsL106473.d.roleId=__fsL106473.__up.val;
}
function __fsc106609(__fsL106473){
if(__fsL106473.d.id==="me")__fsL106473.ok=false;else __fsL106473.d.admin=true
}
function __fsc106611(__fsL106473){
if(__fsL106473.__up.o.v==="admin-off"){if(__fsL106473.d.id==="me")__fsL106473.ok=false;else __fsL106473.d.admin=false}
   else if(__fsL106473.__up.o.v==="discMin"){if(__fsL106473.__up.val<1||__fsL106473.__up.val>100)__fsL106473.ok=false;else __fsL106473.d.discMin=__fsL106473.__up.val}
   else if(__fsL106473.__up.o.v==="discAmt"){if(__fsL106473.__up.val<0)__fsL106473.ok=false;else __fsL106473.d.discAmt=__fsL106473.__up.val}
   else if(__fsL106473.__up.o.v==="roundAmt"){if(__fsL106473.__up.val<0)__fsL106473.ok=false;else __fsL106473.d.roundAmt=__fsL106473.__up.val}
   else if(__fsL106473.__up.o.v==="delete"){
    if(__fsL106473.d.id==="me")__fsL106473.ok=false;else __fsL106473.__up.delIds.push(__fsL106473.d.id)}
}
function __fsc106613(__fsL106473){
if(__fsL106473.__up.o.v==="admin-on"){var __fso106610=__fsc106609(__fsL106473);if(__fso106610&&(__fso106610.__r||__fso106610.__b||__fso106610.__c))return __fso106610;}else{var __fso106612=__fsc106611(__fsL106473);if(__fso106612&&(__fso106612.__r||__fso106612.__b||__fso106612.__c))return __fso106612;}
}
function __fsc106615(__fsL106473){
if(__fsL106473.__up.o.v==="role"){var __fso106608=__fsc106607(__fsL106473);if(__fso106608&&(__fso106608.__r||__fso106608.__b||__fso106608.__c))return __fso106608;}else{var __fso106614=__fsc106613(__fsL106473);if(__fso106614&&(__fso106614.__r||__fso106614.__b||__fso106614.__c))return __fso106614;}
}
function __fsc106617(__fsL106473){
if(__fsL106473.__up.o.v==="title"){var __fso106606=__fsc106605(__fsL106473);if(__fso106606&&(__fso106606.__r||__fso106606.__b||__fso106606.__c))return __fso106606;}else{var __fso106616=__fsc106615(__fsL106473);if(__fso106616&&(__fso106616.__r||__fso106616.__b||__fso106616.__c))return __fso106616;}
}
function __fsc106619(__fsL106473){
if(__fsL106473.__up.o.v==="dept"){var __fso106604=__fsc106603(__fsL106473);if(__fso106604&&(__fso106604.__r||__fso106604.__b||__fso106604.__c))return __fso106604;}else{var __fso106618=__fsc106617(__fsL106473);if(__fso106618&&(__fso106618.__r||__fso106618.__b||__fso106618.__c))return __fso106618;}
}
function __fsc106621(__fsL106473){
if(__fsL106473.__up.o.v==="store"){var __fso106602=__fsc106601(__fsL106473);if(__fso106602&&(__fso106602.__r||__fso106602.__b||__fso106602.__c))return __fso106602;}else{var __fso106620=__fsc106619(__fsL106473);if(__fso106620&&(__fso106620.__r||__fso106620.__b||__fso106620.__c))return __fso106620;}
}
function __fsc106623(__fsL106473){
if(__fsL106473.__up.o.v==="mod-on"||__fsL106473.__up.o.v==="op-on")__fsL106473.d.perms[__fsL106473.__up.val]=true;
   else if(__fsL106473.__up.o.v==="mod-off"||__fsL106473.__up.o.v==="op-off")__fsL106473.d.perms[__fsL106473.__up.val]=false;
   else if(__fsL106473.__up.o.v==="delete"){
    if(__fsL106473.d.builtin)__fsL106473.ok=false;else __fsL106473.__up.delIds.push(__fsL106473.d.id)}
}
function __fsc106625(__fsL106473){
if(__fsL106473.__up.o.v==="on"){if(__fsL106473.d.id===S.currentStoreId)__fsL106473.ok=false;
    else if(typeof openStoreAcct==="function")openStoreAcct(__fsL106473.d);else __fsL106473.d.status="active"}
   else if(__fsL106473.__up.o.v==="off"){if(__fsL106473.d.id===S.currentStoreId)__fsL106473.ok=false;
    else if(typeof closeStoreAcct==="function")closeStoreAcct(__fsL106473.d);else __fsL106473.d.status="disabled"}
   else if(__fsL106473.__up.o.v==="expire")__fsL106473.d.expire=__fsL106473.__up.val;
   else if(__fsL106473.__up.o.v==="remove"){if(__fsL106473.d.id===S.currentStoreId)__fsL106473.ok=false;else __fsL106473.d.groupId=""}
}
function __fsc106627(__fsL106473){
if(__fsL106473.__up.kind==="reserve"){
   if(__fsL106473.__up.o.v==="status")__fsL106473.d.status=__fsL106473.__up.val;
   else if(__fsL106473.__up.o.v==="sales")__fsL106473.d.sales=__fsL106473.__up.val;
   else if(__fsL106473.__up.o.v==="delete"){
    if(__fsL106473.d.status!=="已取消"&&__fsL106473.d.status!=="爽约")__fsL106473.ok=false;
    else __fsL106473.__up.delIds.push(__fsL106473.d.id)}}
}
function __fsc106629(__fsL106473){
if(__fsL106473.__up.kind==="storeacct"){var __fso106626=__fsc106625(__fsL106473);if(__fso106626&&(__fso106626.__r||__fso106626.__b||__fso106626.__c))return __fso106626;}else{var __fso106628=__fsc106627(__fsL106473);if(__fso106628&&(__fso106628.__r||__fso106628.__b||__fso106628.__c))return __fso106628;}
}
function __fsc106631(__fsL106473){
if(__fsL106473.__up.kind==="role"){var __fso106624=__fsc106623(__fsL106473);if(__fso106624&&(__fso106624.__r||__fso106624.__b||__fso106624.__c))return __fso106624;}else{var __fso106630=__fsc106629(__fsL106473);if(__fso106630&&(__fso106630.__r||__fso106630.__b||__fso106630.__c))return __fso106630;}
}
function __fsc106633(__fsL106473){
if(__fsL106473.__up.kind==="people"){var __fso106622=__fsc106621(__fsL106473);if(__fso106622&&(__fso106622.__r||__fso106622.__b||__fso106622.__c))return __fso106622;}else{var __fso106632=__fsc106631(__fsL106473);if(__fso106632&&(__fso106632.__r||__fso106632.__b||__fso106632.__c))return __fso106632;}
}
function __fsc106635(__fsL106473){
if(__fsL106473.__up.kind==="device"){var __fso106600=__fsc106599(__fsL106473);if(__fso106600&&(__fso106600.__r||__fso106600.__b||__fso106600.__c))return __fso106600;}else{var __fso106634=__fsc106633(__fsL106473);if(__fso106634&&(__fso106634.__r||__fso106634.__b||__fso106634.__c))return __fso106634;}
}
function __fsc106637(__fsL106473){
if(__fsL106473.__up.kind==="printer"){var __fso106598=__fsc106597(__fsL106473);if(__fso106598&&(__fso106598.__r||__fso106598.__b||__fso106598.__c))return __fso106598;}else{var __fso106636=__fsc106635(__fsL106473);if(__fso106636&&(__fso106636.__r||__fso106636.__b||__fso106636.__c))return __fso106636;}
}
function __fsc106639(__fsL106473){
if(__fsL106473.__up.kind==="supplier"){var __fso106596=__fsc106595(__fsL106473);if(__fso106596&&(__fso106596.__r||__fso106596.__b||__fso106596.__c))return __fso106596;}else{var __fso106638=__fsc106637(__fsL106473);if(__fso106638&&(__fso106638.__r||__fso106638.__b||__fso106638.__c))return __fso106638;}
}
function __fsc106641(__fsL106473){
if(__fsL106473.__up.kind==="stock"){var __fso106594=__fsc106593(__fsL106473);if(__fso106594&&(__fso106594.__r||__fso106594.__b||__fso106594.__c))return __fso106594;}else{var __fso106640=__fsc106639(__fsL106473);if(__fso106640&&(__fso106640.__r||__fso106640.__b||__fso106640.__c))return __fso106640;}
}
function __fsc106643(__fsL106473){
if(__fsL106473.__up.kind==="mpromo"||__fsL106473.__up.kind==="promo"||__fsL106473.__up.kind==="pack"||__fsL106473.__up.kind==="coupon"){var __fso106592=__fsc106591(__fsL106473);if(__fso106592&&(__fso106592.__r||__fso106592.__b||__fso106592.__c))return __fso106592;}else{var __fso106642=__fsc106641(__fsL106473);if(__fso106642&&(__fso106642.__r||__fso106642.__b||__fso106642.__c))return __fso106642;}
}
function __fsc106645(__fsL106473){
if(__fsL106473.__up.kind==="level"){var __fso106530=__fsc106529(__fsL106473);if(__fso106530&&(__fso106530.__r||__fso106530.__b||__fso106530.__c))return __fso106530;}else{var __fso106644=__fsc106643(__fsL106473);if(__fso106644&&(__fso106644.__r||__fso106644.__b||__fso106644.__c))return __fso106644;}
}
function __fsc106647(__fsL106473){
if(__fsL106473.__up.kind==="member"){var __fso106528=__fsc106527(__fsL106473);if(__fso106528&&(__fso106528.__r||__fso106528.__b||__fso106528.__c))return __fso106528;}else{var __fso106646=__fsc106645(__fsL106473);if(__fso106646&&(__fso106646.__r||__fso106646.__b||__fso106646.__c))return __fso106646;}
}
function __fsc106649(__fsL106473){
if(__fsL106473.__up.kind==="temp"){var __fso106514=__fsc106513(__fsL106473);if(__fso106514&&(__fso106514.__r||__fso106514.__b||__fso106514.__c))return __fso106514;}else{var __fso106648=__fsc106647(__fsL106473);if(__fso106648&&(__fso106648.__r||__fso106648.__b||__fso106648.__c))return __fso106648;}
}
function __fsc106651(__fsL106473){
if(__fsL106473.__up.kind==="market"){var __fso106512=__fsc106511(__fsL106473);if(__fso106512&&(__fso106512.__r||__fso106512.__b||__fso106512.__c))return __fso106512;}else{var __fso106650=__fsc106649(__fsL106473);if(__fso106650&&(__fso106650.__r||__fso106650.__b||__fso106650.__c))return __fso106650;}
}
function __fsc106653(__fsL106473){
if(__fsL106473.__up.kind==="type"){var __fso106510=__fsc106509(__fsL106473);if(__fso106510&&(__fso106510.__r||__fso106510.__b||__fso106510.__c))return __fso106510;}else{var __fso106652=__fsc106651(__fsL106473);if(__fso106652&&(__fso106652.__r||__fso106652.__b||__fso106652.__c))return __fso106652;}
}
function __fsc106655(__fsL106473){
if(__fsL106473.__up.kind==="area"){var __fso106508=__fsc106507(__fsL106473);if(__fso106508&&(__fso106508.__r||__fso106508.__b||__fso106508.__c))return __fso106508;}else{var __fso106654=__fsc106653(__fsL106473);if(__fso106654&&(__fso106654.__r||__fso106654.__b||__fso106654.__c))return __fso106654;}
}
function __fsc106657(__fsL106473){
if(__fsL106473.__up.kind==="table"){var __fso106506=__fsc106505(__fsL106473);if(__fso106506&&(__fso106506.__r||__fso106506.__b||__fso106506.__c))return __fso106506;}else{var __fso106656=__fsc106655(__fsL106473);if(__fso106656&&(__fso106656.__r||__fso106656.__b||__fso106656.__c))return __fso106656;}
}
function __fsc106659(__fsL106473){
if(__fsL106473.__up.kind==="cat"){var __fso106504=__fsc106503(__fsL106473);if(__fso106504&&(__fso106504.__r||__fso106504.__b||__fso106504.__c))return __fso106504;}else{var __fso106658=__fsc106657(__fsL106473);if(__fso106658&&(__fso106658.__r||__fso106658.__b||__fso106658.__c))return __fso106658;}
}
function __fsc106661(__fsL106473){
__fsL106473.d=(__fsL106473.x.obj);__fsL106473.ok=(true);
if(__fsL106473.__up.kind==="dish"){var __fso106502=__fsc106501(__fsL106473);if(__fso106502&&(__fso106502.__r||__fso106502.__b||__fso106502.__c))return __fso106502;}else{var __fso106660=__fsc106659(__fsL106473);if(__fso106660&&(__fso106660.__r||__fso106660.__b||__fso106660.__c))return __fso106660;}
if(__fsL106473.ok)__fsL106473.__up.done++;else __fsL106473.__up.skip++
}
function __fsd106476(Lup,__this,__args,x){var __fsL106473={__up:Lup,__this:__this,__args:__args};__fsL106473.x=x;var __hs=[__fsc106661];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106473);if(__o&&__o.__r)return __o.v}}
function __fsp106475(__fsL106473){return (function (x){return __fsd106476(__fsL106473,this,arguments,x)})}
function __fsc106662(__fsL106473){
S.dishes=S.dishes.filter(function(d){return __fsL106473.delIds.indexOf(d.id)<0});
}
function __fsc106664(__fsL106473){
S.cats=S.cats.filter(function(c){return __fsL106473.delIds.indexOf(c)<0});
S.comboCats=(S.comboCats||[]).filter(function(c){return __fsL106473.delIds.indexOf(c)<0})
}
function __fsc106666(__fsL106473){
S.tables=S.tables.filter(function(t){return __fsL106473.delIds.indexOf(t.id)<0});
}
function __fsc106668(__fsL106473){
S.areas=S.areas.filter(function(a){return __fsL106473.delIds.indexOf(a)<0});
(S.printers||[]).forEach(function(pr){
    pr.areas=(pr.areas||[]).filter(function(a){return __fsL106473.delIds.indexOf(a)<0})})
}
function __fsc106670(__fsL106473){
S.types=S.types.filter(function(t){return __fsL106473.delIds.indexOf(t.name)<0});
}
function __fsc106672(__fsL106473){
__fsL106473.pc=(ensurePriceCfg());
__fsL106473.pc.markets=__fsL106473.pc.markets.filter(function(m){return __fsL106473.delIds.indexOf(m.id)<0})
}
function __fsc106674(__fsL106473){
S.settings.tempPresets=tempPresets().filter(function(p){return __fsL106473.delIds.indexOf(p.id)<0});
}
function __fsc106676(__fsL106473){
S.memberLevels=S.memberLevels.filter(function(l){return __fsL106473.delIds.indexOf(l.id)<0});
}
function __fsc106678(__fsL106473){
if(__fsL106473.kind==="mpromo"){S.memberPromos=S.memberPromos.filter(function(p){return __fsL106473.delIds.indexOf(p.id)<0});
   if(__fsL106473.delIds.indexOf(mpEditId)>=0)mpEditId=""}
  else if(__fsL106473.kind==="pack")S.rechargePacks=S.rechargePacks.filter(function(p){return __fsL106473.delIds.indexOf(p.id)<0});
  else if(__fsL106473.kind==="promo"){S.promos=S.promos.filter(function(p){return __fsL106473.delIds.indexOf(p.id)<0});
   if(__fsL106473.delIds.indexOf(promoEditId)>=0)promoEditId=""}
  else if(__fsL106473.kind==="coupon")S.coupons=S.coupons.filter(function(c){return __fsL106473.delIds.indexOf(c.id)<0});
  else if(__fsL106473.kind==="stock")S.inventory=S.inventory.filter(function(i){return __fsL106473.delIds.indexOf(i.id)<0});
  else if(__fsL106473.kind==="supplier")S.suppliers=S.suppliers.filter(function(s){return __fsL106473.delIds.indexOf(s.id)<0});
  else if(__fsL106473.kind==="printer")S.printers=S.printers.filter(function(p){return __fsL106473.delIds.indexOf(p.id)<0});
  else if(__fsL106473.kind==="people"){__fsL106473.cx=(cxEnsure());
   __fsL106473.cx.people=__fsL106473.cx.people.filter(function(p){return __fsL106473.delIds.indexOf(p.id)<0})}
  else if(__fsL106473.kind==="role")S.staffRoles=S.staffRoles.filter(function(r){return __fsL106473.delIds.indexOf(r.id)<0});
  else if(__fsL106473.kind==="reserve")S.reservations=S.reservations.filter(function(r){return __fsL106473.delIds.indexOf(r.id)<0})
}
function __fsc106680(__fsL106473){
if(__fsL106473.kind==="level"){var __fso106677=__fsc106676(__fsL106473);if(__fso106677&&(__fso106677.__r||__fso106677.__b||__fso106677.__c))return __fso106677;}else{var __fso106679=__fsc106678(__fsL106473);if(__fso106679&&(__fso106679.__r||__fso106679.__b||__fso106679.__c))return __fso106679;}
}
function __fsc106682(__fsL106473){
if(__fsL106473.kind==="temp"){var __fso106675=__fsc106674(__fsL106473);if(__fso106675&&(__fso106675.__r||__fso106675.__b||__fso106675.__c))return __fso106675;}else{var __fso106681=__fsc106680(__fsL106473);if(__fso106681&&(__fso106681.__r||__fso106681.__b||__fso106681.__c))return __fso106681;}
}
function __fsc106684(__fsL106473){
if(__fsL106473.kind==="market"){var __fso106673=__fsc106672(__fsL106473);if(__fso106673&&(__fso106673.__r||__fso106673.__b||__fso106673.__c))return __fso106673;}else{var __fso106683=__fsc106682(__fsL106473);if(__fso106683&&(__fso106683.__r||__fso106683.__b||__fso106683.__c))return __fso106683;}
}
function __fsc106686(__fsL106473){
if(__fsL106473.kind==="type"){var __fso106671=__fsc106670(__fsL106473);if(__fso106671&&(__fso106671.__r||__fso106671.__b||__fso106671.__c))return __fso106671;}else{var __fso106685=__fsc106684(__fsL106473);if(__fso106685&&(__fso106685.__r||__fso106685.__b||__fso106685.__c))return __fso106685;}
}
function __fsc106688(__fsL106473){
if(__fsL106473.kind==="area"){var __fso106669=__fsc106668(__fsL106473);if(__fso106669&&(__fso106669.__r||__fso106669.__b||__fso106669.__c))return __fso106669;}else{var __fso106687=__fsc106686(__fsL106473);if(__fso106687&&(__fso106687.__r||__fso106687.__b||__fso106687.__c))return __fso106687;}
}
function __fsc106690(__fsL106473){
if(__fsL106473.kind==="table"){var __fso106667=__fsc106666(__fsL106473);if(__fso106667&&(__fso106667.__r||__fso106667.__b||__fso106667.__c))return __fso106667;}else{var __fso106689=__fsc106688(__fsL106473);if(__fso106689&&(__fso106689.__r||__fso106689.__b||__fso106689.__c))return __fso106689;}
}
function __fsc106692(__fsL106473){
if(__fsL106473.kind==="cat"){var __fso106665=__fsc106664(__fsL106473);if(__fso106665&&(__fso106665.__r||__fso106665.__b||__fso106665.__c))return __fso106665;}else{var __fso106691=__fsc106690(__fsL106473);if(__fso106691&&(__fso106691.__r||__fso106691.__b||__fso106691.__c))return __fso106691;}
}
function __fsc106694(__fsL106473){
if(__fsL106473.kind==="dish"){var __fso106663=__fsc106662(__fsL106473);if(__fso106663&&(__fso106663.__r||__fso106663.__b||__fso106663.__c))return __fso106663;}else{var __fso106693=__fsc106692(__fsL106473);if(__fso106693&&(__fso106693.__r||__fso106693.__b||__fso106693.__c))return __fso106693;}
}
function __fsc106696(__fsL106473){
__fsL106473.kind=(_bulkKind);__fsL106473.C=(bulkCfg(__fsL106473.kind));
__fsL106473.sel=(document.getElementById("bulk-op"));
if(!__fsL106473.sel)return {__r:1,v:undefined};
__fsL106473.o=(__fsL106473.C.ops.filter(function(x){return x.v===__fsL106473.sel.value})[0]);
if(!__fsL106473.o)return {__r:1,v:undefined};
if(__fsL106473.C.perm&&typeof permCan==="function"&&!permCan(__fsL106473.C.perm)){
  toast("当前职务「"+currentRoleName()+"」没有这个权限，请店长在人员角色里勾选");return {__r:1,v:undefined};}
if((__fsL106473.kind==="people"||__fsL106473.kind==="storeacct")&&typeof grpCtx==="function"&&!grpCtx().logged){
  toast("登录集团账号后才能批量改");return {__r:1,v:undefined};}
__fsL106473.ids=([].slice.call(document.querySelectorAll(".bulk-item:checked")).map(function(c){return c.value}));
if(!__fsL106473.ids.length){toast("先勾选要批量设置的"+__fsL106473.C.title);return {__r:1,v:undefined};}
if(__fsL106473.o.danger&&!document.getElementById("bulk-confirm").checked){
  toast("先勾「我确认批量执行这个操作」");return {__r:1,v:undefined};}
__fsL106473.val=("");
}
function __fsc106697(__fsL106473){
if(__fsL106473.o.field==="sel")__fsL106473.val=document.getElementById("bulk-val-sel").value;
 else if(__fsL106473.o.field==="num"){__fsL106473.val=parseFloat(document.getElementById("bulk-val-num").value);
  if(isNaN(__fsL106473.val)){toast("填数值");return {__r:1,v:undefined};}}
 else if(__fsL106473.o.field==="text")__fsL106473.val=document.getElementById("bulk-val-text").value.trim();
 else if(__fsL106473.o.field==="date"){__fsL106473.val=document.getElementById("bulk-val-date").value;
  if(!/^\d{4}-\d{2}-\d{2}$/.test(__fsL106473.val)){toast("选日期");return {__r:1,v:undefined};}}
__fsL106473.items=(__fsL106473.C.items.filter(function(x){return __fsL106473.ids.indexOf(x.id)>=0}));
__fsL106473.done=(0);__fsL106473.skip=(0);__fsL106473.delIds=([]);
void((__fsL106473.items).forEach(__fsp106475(__fsL106473)));
if(__fsL106473.delIds.length){var __fso106695=__fsc106694(__fsL106473);if(__fso106695&&(__fso106695.__r||__fso106695.__b||__fso106695.__c))return __fso106695;}
log("批量设置",__fsL106473.C.title+" · "+__fsL106473.o.label+" · 成功"+__fsL106473.done+"个"+(__fsL106473.skip?" · 跳过"+__fsL106473.skip+"个":""));
closeModal();
render();
toast("批量设置完成："+__fsL106473.C.title+" "+__fsL106473.o.label+" 成功 "+__fsL106473.done+" 个"+(__fsL106473.skip?"，跳过 "+__fsL106473.skip+" 个":""))
}
function bulkDo(){var __fsL106473={__this:this,__args:arguments};var __hs=[__fsc106474,__fsc106696,__fsc106697];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106473);if(__o&&__o.__r)return __o.v}}

var PERM_ACT_MAP={"return-dish":"op_returnDish","return-all":"op_returnDish","return-list":"op_returnDish","return-reason-do":"op_returnDish","return-new-do":"op_returnDish","return-all-new-do":"op_returnDish","return-all-reason-do":"op_returnDish","gift":"op_giftDish","gift-list":"op_giftDish","bill-return-dish":"op_returnDish",
 "bill-refund":"op_refund","dl-refund":"op_refund","dl-refund-save":"op_refund",
 "bill-reverse":"op_reverse","bill-void":"op_refund",
 "bill-void-part":"op_refund","bill-void-all":"op_refund",
 "credit-repay":"op_checkout","credit-repay-do":"op_checkout",
 "batch-price":"op_price","batch-price-do":"op_price",
 "dish-save":"op_price","dish-edit":"op_price","dish-del":"op_price",
 "co-confirm":"op_checkout","checkout":"op_checkout","table-checkout":"op_checkout",
 "add-dish":"op_order","add-fast":"op_order","add-pre":"op_order",
 "qty":"op_order","send-order":"op_order","hold-save":"op_order",
 "gift-dish":"op_giftDish","dish-gift":"op_giftDish",
 "item-price":"op_price","item-disc":"op_discount","item-qty":"op_order","temp-add":"op_order",
 "reserve-export":"op_reportView","export-csv":"op_reportView","printer-del":"op_financeOp",
 "dl-report-export":"op_reportView","grp-report-export":"op_reportView",
 "grp-report-print":"op_reportView","rep-export":"op_reportView",
 "rep-print":"op_reportView","data-report-export":"op_reportView",
 "member-report-export":"op_reportView","mkt-export":"op_reportView",
 "res-rep-export":"op_reportView","res-rep-detail-export":"op_reportView",
 "gap-deposit":"op_refund","gap-guest-list":"op_reserveOp",
 "gap-dish-restore":"op_price","gap-cache":"op_financeOp",
 "gap-save-biz":"op_financeOp","gap-save-dish":"op_financeOp",
 "gap-save-level":"op_financeOp","gap-save-pay":"op_financeOp",
 "gap-save-print":"op_financeOp","gap-save-stockmode":"op_financeOp",
 "level-del":"op_memberOp","pack-del":"op_memberOp","pack-copy":"op_memberOp","pack-copy-text":"op_memberOp","pack-add":"op_memberOp","pack-save":"op_memberOp","pack-toggle":"op_memberOp","pack-clear-closed":"op_memberOp","card-del":"op_memberOp",
 "card-refund":"op_memberOp","card-renew":"op_memberOp",
 "co-join-member":"op_memberOp","member-recharge-do":"op_memberOp","member-balance-adjust-do":"op_memberOp",
 "member-points-adjust-do":"op_memberOp","member-points":"op_memberOp",
 "coupon-issue":"op_marketingOp","coupon-add":"op_marketingOp","coupon-edit":"op_marketingOp",
 "coupon-del":"op_marketingOp","promo-save":"op_marketingOp",
 "cnt-submit":"op_stockOp","stock-in":"op_stockOp","stock-out":"op_stockOp",
 "res-save":"op_reserveOp","res-cancel":"op_reserveOp",
 "cust-add":"op_customer","role-add":"op_people","role-del":"op_people",
 "staff-save":"op_people","finance-save":"op_financeOp",
 "daily-lock":"op_financeOp","daily-unlock":"op_financeOp","drawer-open":"op_checkout"};
function permActKey(act){
 if(act==="role-preview-exit")return "";
 if(PERM_ACT_MAP[act])return PERM_ACT_MAP[act];
 if(/^(stk|stock|cnt|cc)-/.test(act))return "op_stockOp";
 if(/^(member-view|member-coupons|mem-pick|mem-clear|mem-box-)/.test(act))return "op_memberView";
  if(/^(member|mb|rc|ba)-/.test(act))return "op_memberOp";
 if(/^(coupon|promo|mkt|mp)-/.test(act))return "op_marketingOp";
 if(/^(res|cust)-/.test(act))return "op_reserveOp";
 if(/^(dl)-/.test(act))return "op_order";
 if(/^(kds)-/.test(act))return "op_kds";
 if(/^(rep|data)-/.test(act))return "op_reportView";
 if(/^backup-/.test(act))return "op_financeOp";
 if(/^(grp-person|grp-sync|role-)/.test(act))return "op_people";
 if(act==="clear-table")return "op_checkout";
 if(/^(store-save|sys-.*-save)$/.test(act))return "op_financeOp";
 return ""}
