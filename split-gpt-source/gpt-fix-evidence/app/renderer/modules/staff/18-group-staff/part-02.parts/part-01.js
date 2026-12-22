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
