/* split-deep2: modules/staff/18-group-staff.js 第755-1275行 (part 2/2), 须按 loader 顺序加载, 函数体逐字未改 */
function bulkCfg(kind){
 var C={kind:kind,items:[],ops:[],perm:""};
 function it(id,name,meta,group,obj){C.items.push({id:String(id),name:String(name||""),meta:String(meta||""),group:String(group||"全部"),obj:obj})}
 function op(v,label,field,opts,hint,danger){C.ops.push({v:v,label:label,field:field||"none",opts:opts||[],hint:hint||"",danger:!!danger})}
 if(kind==="dish"){C.title="菜品";C.perm="op_price";
  (S.dishes||[]).forEach(function(d){it(d.id,d.name,(d.cat||"")+" · "+money(d.price)+(d.soldout?" · 已沽清":" · 在售"),d.cat||"未分类",d)});
  op("soldout-on","批量沽清");op("soldout-off","批量恢复在售");
  op("cat","改分类","sel",bulkOpts(S.cats));
  op("station","改档口","sel",bulkOpts(["热菜","凉菜","面点","烧烤","吧台","后厨"].concat((S.dishes||[]).map(function(d){return d.station}))));
  op("price-pct","售价按百分比调","num",[],"填 5 = 涨5%，-5 = 降5%");
  op("price-add","售价加减金额","num",[],"填 2 = 每道加2元，-2 = 减2元，最低0元");
  op("member-pct","会员价按百分比调","num",[],"填 5 = 涨5%，-5 = 降5%");
  op("member-disc","会员价按售价折扣生成","num",[],"填 8.5 = 会员价为售价8.5折");
  op("pack-fee","打包费统一设置","num",[],"元/份");
  op("addon-fee","加料价统一设置","num",[],"元/份");
  op("unit","改单位","sel",bulkOpts(["份","斤","公斤","克","瓶","个","杯","碗","盘","串","盒"]));
  op("taste","改口味","text",[],"如 微辣 / 麻辣 / 清淡，留空清空");
  op("method","改做法","text",[],"如 红烧 / 清蒸 / 干锅，留空清空");
  op("flag-on","开启优惠开关","sel",[["discountable","可打折"],["couponable","可用券"],["pointsable","可积分"],["serviceable","收服务费"],["weighed","称重菜"]]);
  op("flag-off","关闭优惠开关","sel",[["discountable","可打折"],["couponable","可用券"],["pointsable","可积分"],["serviceable","收服务费"],["weighed","称重菜"]]);
  op("delete","批量删除菜品","none",[],"删除后不能恢复",true)}
 else if(kind==="cat"){C.title="菜品分类";C.perm="op_price";
  (S.cats||[]).forEach(function(c){var n=(S.dishes||[]).filter(function(d){return d.cat===c}).length;
   it(c,c,n+" 道菜"+((S.comboCats||[]).indexOf(c)>=0?" · 套餐分类":""),"分类",c)});
  op("combo-on","设为套餐分类");op("combo-off","取消套餐分类");
  op("delete","批量删除分类","none",[],"只删没有菜品的分类，有菜的自动跳过",true)}
 else if(kind==="table"){C.title="桌台";
  (S.tables||[]).forEach(function(t){it(t.id,t.name,(t.area||"")+" · "+(t.type||"")+" · "+(t.seats||"")+"人 · "+(t.status==="busy"?"营业中":t.status==="reserved"?"已预订":"空闲"),t.area||"未分区",t)});
  op("area","改区域","sel",bulkOpts(S.areas));
  op("type","改桌台类型","sel",bulkOpts((S.types||[]).map(function(t){return t.name})),"座位数跟类型一起改");
  op("seats","改座位数","num");
  op("delete","批量删除桌台","none",[],"只删空闲且没点菜的桌，营业/预订桌自动跳过",true)}
 else if(kind==="area"){C.title="饭店区域";
  (S.areas||[]).forEach(function(a){it(a,a,(S.tables||[]).filter(function(t){return t.area===a}).length+" 桌","区域",a)});
  op("merge","合并到区域","sel",bulkOpts(S.areas),"所选区域的桌台和打印机绑定一起挪过去，原区域删除");
  op("delete","批量删除区域","none",[],"只删没有桌台的区域",true)}
 else if(kind==="type"){C.title="桌台类型";
  (S.types||[]).forEach(function(t){it(t.name,t.name,(t.seats||"")+"人 · "+(S.tables||[]).filter(function(x){return x.type===t.name}).length+" 桌","类型",t)});
  op("seats","改座位数","num","", "桌台座位一起改");
  op("min","改低消","num");op("fee","改服务费","num");
  op("delete","批量删除类型","none",[],"只删没桌台在用的类型",true)}
 else if(kind==="market"){C.title="市别";
  marketList().forEach(function(m){it(m.id,m.name,(m.start||"")+"-"+(m.end||"")+(m.on?" · 启用":" · 停用"),"市别",m)});
  op("on","批量启用");op("off","批量停用");
  op("delete","批量删除市别","none",[],"市别绑定一起删",true)}
 else if(kind==="temp"){C.title="临时菜预设";C.perm="op_price";
  tempPresets().forEach(function(p){it(p.id,p.name,(p.cat||"")+" · "+money(p.price||0),p.cat||"未分类",p)});
  op("cat","改分类","sel",bulkOpts(S.cats));
  op("price-pct","价格按百分比调","num",[],"售价和会员价一起调");
  op("delete","批量删除预设","none",[],"",true)}
 else if(kind==="member"){C.title="会员";C.perm="op_memberOp";
  (S.members||[]).forEach(function(m){it(m.id,m.name,(m.phone||"")+" · "+(m.level||"")+" · 余额"+money(m.balance||0)+" · "+(m.cardStatus||"正常"),m.level||"未分级",m)});
  op("level","改等级","sel",bulkOpts(memberLevelsSorted().map(function(l){return l.name})));
  op("status","改卡状态","sel",bulkOpts(["正常","冻结","挂失"]),"注销不能批量，逐个在会员卡里办");
  op("tag-add","加标签","text",[],"如 常客");
  op("tag-del","去标签","text",[],"填要去掉的标签");
  op("channel","改开卡渠道","sel",bulkOpts(typeof MEM_CHANNELS!=="undefined"?MEM_CHANNELS:["到店","扫码","小程序","美团","抖音"]));
  op("cardtype","改卡类型","sel",bulkOpts(["个人卡","家庭卡","企业卡"]));
  op("black-on","加入黑名单","text",[],"填原因，可留空");
  op("black-off","移出黑名单")}
 else if(kind==="level"){C.title="会员等级";C.perm="op_memberOp";
  memberLevelsSorted().forEach(function(l){it(l.id,l.name,"门槛"+money(l.threshold||0)+" · "+(l.discount/10)+"折 · 积分"+l.pointsRate+"倍","等级",l)});
  op("discount","改结账折扣","num",[],"填 8.5 = 8.5折");
  op("rate","改积分倍数","num");
  op("delete","批量删除等级","none",[],"只删没有会员的等级，至少保留一个",true)}
 else if(kind==="mpromo"){C.title="会员活动";C.perm="op_marketingOp";
  (S.memberPromos||[]).forEach(function(p){it(p.id,p.name,(p.type||"")+" · "+(p.level||"全部会员")+(p.on?" · 启用":" · 关闭"),p.type||"活动",p)});
  op("on","批量启用");op("off","批量关闭");
  op("level","改适用等级","sel",bulkOpts(["全部会员"].concat(memberLevelsSorted().map(function(l){return l.name}))));
  op("channels","改适用渠道","sel",[["","全部渠道"],["堂食","堂食"],["外卖","外卖"],["自提","自提"],["堂食,自提","堂食+自提"],["堂食,外卖","堂食+外卖"]]);
  op("start","改开始日期","date");op("end","改结束日期","date");
  op("budget","改预算上限","num",[],"元，0=不限");
  op("perlimit","改每人限次","num",[],"0=不限");
  op("dailylimit","改每日限次","num",[],"0=不限");
  op("quota","改总名额","num",[],"0=不限");
  op("stack-on","设为可叠加");op("stack-off","设为不可叠加");
  op("delete","批量删除会员活动","none",[],"",true)}
 else if(kind==="pack"){C.title="储值套餐";C.perm="op_memberOp";
  (S.rechargePacks||[]).forEach(function(p){it(p.id,p.name||("充"+p.amt+"送"+p.gift),"充"+money(p.amt||0)+" 送"+money(p.gift||0)+(p.on?" · 启用":" · 关闭"),"套餐",p)});
  op("on","批量启用");op("off","批量关闭");
  op("level","改适用等级","sel",bulkOpts(["全部会员"].concat(memberLevelsSorted().map(function(l){return l.name}))));
  op("giftratio","改赠送比例","num",[],"%，按比例赠送时生效");
  op("pointsratio","改积分比例","num",[],"每元积分");
  op("perlimit","改每人限购","num",[],"0=不限");
  op("start","改开始日期","date");op("end","改结束日期","date");
  op("tag","改推荐标签","text",[],"如 热卖，留空清空");
  op("delete","批量删除套餐","none",[],"",true)}
 else if(kind==="promo"){C.title="营销活动";C.perm="op_marketingOp";
  ensureMarketingCfg();
  (S.promos||[]).forEach(function(p){it(p.id,p.name,(p.type||"")+" · "+(p.channel||"")+(p.on?" · 启用":" · 关闭"),typeof promoCat==="function"?promoCat(p):(p.type||"活动"),p)});
  op("on","批量启用");op("off","批量关闭");
  op("channel","改投放渠道","sel",bulkOpts(["堂食,扫码点餐","堂食","扫码点餐,微信小程序","美团外卖,饿了么","抖音团购","公众号,朋友圈","直播间,抖音团购"]));
  op("audience","改适用人群","sel",bulkOpts(typeof PROMO_AUDIENCES!=="undefined"?PROMO_AUDIENCES:["全部顾客","会员","非会员"]));
  op("start","改开始日期","date");op("end","改结束日期","date");
  op("budget","改预算上限","num",[],"元，0=不限");
  op("perlimit","改每人限次","num",[],"0=不限");
  op("dailylimit","改每日限次","num",[],"0=不限");
  op("delete","批量删除活动","none",[],"",true)}
 else if(kind==="coupon"){C.title="优惠券";C.perm="op_marketingOp";
  ensureMarketingCfg();
  (S.coupons||[]).forEach(function(c){it(c.id,c.name,(c.type||"")+" · 库存"+(c.stock||0)+"张 · 已发"+(c.issued||0)+(c.on?" · 启用":" · 关闭"),c.type||"优惠券",c)});
  op("on","批量启用");op("off","批量关闭");
  op("stock-add","补库存","num",[],"每种券加这么多张");
  op("stock-set","库存改成","num",[],"每种券库存统一改成这个数");
  op("days","改有效期天数","num");
  op("perlimit","改每人限领","num");
  op("channels","改适用渠道","sel",bulkOpts(["堂食,外卖,自提","堂食","外卖","自提","堂食,自提"]));
  op("cat","改适用分类","sel",[["","全部分类"]].concat(bulkOpts(S.cats)));
  op("stack-on","设为可叠加");op("stack-off","设为不可叠加");
  op("refund-on","退款退券开");op("refund-off","退款退券关");
  op("transfer-on","可转赠开");op("transfer-off","可转赠关");
  op("delete","批量删除优惠券","none",[],"已发到会员账户的券不受影响",true)}
 else if(kind==="stock"){C.title="库存原料";C.perm="op_stockOp";
  ensureStockCfg();
  (S.inventory||[]).forEach(function(i){invCatMigrate(i);it(i.id,i.name,invCatPath(i)+" · 剩"+i.qty+(i.unit||"")+" · 预警"+(i.warn||0),i.cat1||"原料",i)});
  op("warn","改安全库存预警线","num");
  op("maxqty","改最高库存","num",[],"0=不限，超了报超储");
  op("warehouse","改仓库","sel",bulkOpts((S.warehouses||["后厨仓","冷藏仓","冷冻仓","干货仓","吧台仓"]).concat((S.inventory||[]).map(function(i){return i.warehouse}))));
  op("supplier","改供应商","sel",bulkOpts((S.suppliers||[]).map(function(s){return s.name})));
  op("unit","改单位","sel",bulkOpts(["斤","公斤","克","两","升","毫升","瓶","箱","件","个","包","袋"]));
  op("cost-pct","成本价按百分比调","num",[],"填 5 = 涨5%，-5 = 降5%");
  op("location","改存放位置","text",[],"如 冷库A架，留空清空");
  op("delete","批量删除原料","none",[],"只删库存为0的原料，有库存自动跳过",true)}
 else if(kind==="supplier"){C.title="供应商";C.perm="op_stockOp";
  ensureStockCfg();
  (S.suppliers||[]).forEach(function(s){it(s.id,s.name,(s.contact||"")+" "+(s.phone||"")+" · "+(s.cats||""),"供应商",s)});
  op("terms","改账期","sel",bulkOpts(["现结","周结","月结15天","月结30天"]));
  op("cats","改供应品类","text",[],"如 肉类,蔬菜");
  op("delete","批量删除供应商","none",[],"有原料在供或有待到货采购单的自动跳过",true)}
 else if(kind==="printer"){C.title="打印机";
  (S.printers||[]).forEach(function(p){it(p.id,p.name,(p.kind||"")+" · "+(p.ip||"")+":"+(p.port||"")+(p.on?" · 已连接":" · 未连接"),p.kind||"打印机",p)});
  op("on","批量连接");op("off","批量断开");
  op("paper","改纸宽","sel",[["80","80mm"],["58","58mm"]]);
  op("interface","改接口","sel",bulkOpts(["网口","USB","蓝牙","WiFi","串口"]));
  op("kind","改归类","sel",bulkOpts(["收银","前台","后厨","厨房","凉菜","吧台","标签"]));
  op("areas","改绑定区域","sel",[["","全部区域"]].concat(bulkOpts(S.areas)));
  op("fault","改状态","sel",bulkOpts(["正常","缺纸","卡纸","离线","网络不通"]));
  op("delete","批量删除打印机","none",[],"",true)}
 else if(kind==="device"){C.title="设备";
  var dv=ensureDevices();
  DEVICE_LIST.forEach(function(m){it(m[0],m[1],devOn(m[0])?"已启用":"未启用","设备",m[0])});
  op("on","批量启用","none",[],"电子秤一直启用，自动跳过");
  op("off","批量停用","none",[],"电子秤不能停，自动跳过");
  op("iface","改接口类型","sel",bulkOpts(["USB","网口","WiFi","蓝牙","串口"]),"该设备不支持这个接口的自动跳过")}
 else if(kind==="people"){C.title="人员";C.perm="op_people";
  var pp=(typeof cxEnsure==="function"?cxEnsure().people:[])||[];
  pp.forEach(function(p){it(p.id,p.name,(p.store||"")+" · "+(p.dept||"")+" · "+(p.title||"")+(p.admin?" · 管理员":""),p.store||"人员",p)});
  var stores=bulkUniq(pp.map(function(p){return p.store}).concat((S.storeAccounts||[]).map(function(x){return x.storeName})));
  op("store","改所属门店","sel",bulkOpts(stores));
  op("dept","改部门","sel",bulkOpts(["集团总部","门店管理","前厅","后厨","财务部","供应链部"].concat(pp.map(function(p){return p.dept}))));
  op("title","改职位","sel",bulkOpts(["运营总监","店长","收银","服务员","后厨","库管","财务","销售经理","前厅主管","后厨主管","厨师","采购经理","财务主管"].concat(pp.map(function(p){return p.title}))));
  op("role","改绑定角色","sel",[["","按职位"]].concat(staffRolesEnsure().map(function(r){return [r.id,r.name]})));
  op("admin-on","设为管理员");op("admin-off","取消管理员");
  op("discMin","改最低折扣%","num",[],"80=最低8折，100=不许打折");
  op("discAmt","改折扣金额上限/单","num",[],"0=不许折扣金额");
  op("roundAmt","改抹零上限/单","num",[],"0=不许抹零");
  op("delete","批量离职移除","none",[],"本人不能移除，自动跳过",true)}
 else if(kind==="role"){C.title="角色权限";C.perm="op_people";
  staffRolesEnsure().forEach(function(r){it(r.id,r.name,r.builtin?"职务默认":"自定义","角色",r)});
  op("mod-on","开通模块可见","sel",PERM_MODULES.map(function(m){return ["mod_"+m[0],m[1]]}));
  op("mod-off","关闭模块可见","sel",PERM_MODULES.map(function(m){return ["mod_"+m[0],m[1]]}));
  op("op-on","开通操作权限","sel",PERM_OPS.map(function(o){return ["op_"+o[0],o[1]]}));
  op("op-off","关闭操作权限","sel",PERM_OPS.map(function(o){return ["op_"+o[0],o[1]]}));
  op("delete","批量删除角色","none",[],"只删自定义角色，职务默认自动跳过",true)}
 else if(kind==="storeacct"){C.title="旗下门店";C.perm="op_people";
  var gc=(typeof grpCtx==="function"?grpCtx():{own:S.storeAccounts||[]});
  (gc.own||[]).forEach(function(x){it(x.id,x.storeName||x.name||x.id,(x.status==="active"?"正常":"已停用")+" · 到期"+(x.expire||"—")+(x.id===S.currentStoreId?" · 当前门店":""),"门店",x)});
  op("on","批量启用门店","none",[],"当前门店自动跳过");
  op("off","批量停用门店","none",[],"当前门店自动跳过",true);
  op("expire","改到期日","date");
  op("remove","批量移出集团","none",[],"当前门店自动跳过",true)}
 else if(kind==="reserve"){C.title="预订";C.perm="op_reserveOp";
  (S.reservations||[]).forEach(function(r){it(r.id,r.name,(r.date||"")+" "+(r.time||"")+" · "+(r.table||"")+" · "+(r.status||""),r.status||"预订",r)});
  op("status","改状态","sel",bulkOpts(["待到店","已到店","已取消","爽约"]));
  op("sales","改销售经理","sel",bulkOpts(typeof salesManagers==="function"?salesManagers():[]));
  op("delete","批量删除预订","none",[],"只删已取消/爽约的，待到店自动跳过",true)}
 return C}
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
function bulkDo(){
 var kind=_bulkKind,C=bulkCfg(kind);
 var sel=document.getElementById("bulk-op");if(!sel)return;
 var o=C.ops.filter(function(x){return x.v===sel.value})[0];if(!o)return;
 if(C.perm&&typeof permCan==="function"&&!permCan(C.perm)){
  toast("当前职务「"+currentRoleName()+"」没有这个权限，请店长在人员角色里勾选");return}
 if((kind==="people"||kind==="storeacct")&&typeof grpCtx==="function"&&!grpCtx().logged){
  toast("登录集团账号后才能批量改");return}
 var ids=[].slice.call(document.querySelectorAll(".bulk-item:checked")).map(function(c){return c.value});
 if(!ids.length){toast("先勾选要批量设置的"+C.title);return}
 if(o.danger&&!document.getElementById("bulk-confirm").checked){
  toast("先勾「我确认批量执行这个操作」");return}
 var val="";
 if(o.field==="sel")val=document.getElementById("bulk-val-sel").value;
 else if(o.field==="num"){val=parseFloat(document.getElementById("bulk-val-num").value);
  if(isNaN(val)){toast("填数值");return}}
 else if(o.field==="text")val=document.getElementById("bulk-val-text").value.trim();
 else if(o.field==="date"){val=document.getElementById("bulk-val-date").value;
  if(!/^\d{4}-\d{2}-\d{2}$/.test(val)){toast("选日期");return}}
 var items=C.items.filter(function(x){return ids.indexOf(x.id)>=0});
 var done=0,skip=0,delIds=[];
 function pct(old,p){return Math.max(0,Math.round((old||0)*(1+p/100)*100)/100)}
 items.forEach(function(x){
  var d=x.obj,ok=true;
  if(kind==="dish"){
   if(o.v==="soldout-on")d.soldout=true;
   else if(o.v==="soldout-off")d.soldout=false;
   else if(o.v==="cat")d.cat=val;
   else if(o.v==="station")d.station=val;
   else if(o.v==="price-pct"){d.price=pct(d.price,val);if(d.member)d.member=pct(d.member,val)}
   else if(o.v==="price-add"){d.price=Math.max(0,Math.round(((d.price||0)+val)*100)/100);
    if(d.member)d.member=Math.max(0,Math.round(((d.member||0)+val)*100)/100)}
   else if(o.v==="member-pct")d.member=pct(d.member||d.price,val);
   else if(o.v==="member-disc")d.member=Math.round((d.price||0)*val/10*100)/100;
   else if(o.v==="pack-fee")d.packFee=Math.max(0,val);
   else if(o.v==="addon-fee")d.addonFee=Math.max(0,val);
   else if(o.v==="unit")d.unit=val;
   else if(o.v==="taste")d.taste=val;
   else if(o.v==="method")d.method=val;
   else if(o.v==="flag-on")d[val]=true;
   else if(o.v==="flag-off")d[val]=false;
   else if(o.v==="delete")delIds.push(d.id)}
  else if(kind==="cat"){
   if(o.v==="combo-on"){if(!Array.isArray(S.comboCats))S.comboCats=[];
    if(S.comboCats.indexOf(d)<0)S.comboCats.push(d)}
   else if(o.v==="combo-off")S.comboCats=(S.comboCats||[]).filter(function(c){return c!==d});
   else if(o.v==="delete"){
    if((S.dishes||[]).some(function(x2){return x2.cat===d}))ok=false;
    else delIds.push(d)}}
  else if(kind==="table"){
   if(o.v==="area")d.area=val;
   else if(o.v==="type"){d.type=val;
    var ty=(S.types||[]).filter(function(t){return t.name===val})[0];
    if(ty)d.seats=ty.seats}
   else if(o.v==="seats")d.seats=Math.max(1,Math.round(val));
   else if(o.v==="delete"){
    if(d.status!=="free"||(d.order&&d.order.length))ok=false;
    else delIds.push(d.id)}}
  else if(kind==="area"){
   if(o.v==="merge"){
    if(d===val)ok=false;
    else{(S.tables||[]).forEach(function(t){if(t.area===d)t.area=val});
     (S.printers||[]).forEach(function(pr){
      pr.areas=bulkUniq((pr.areas||[]).map(function(a){return a===d?val:a}))});
     delIds.push(d)}}
   else if(o.v==="delete"){
    if((S.tables||[]).some(function(t){return t.area===d}))ok=false;
    else delIds.push(d)}}
  else if(kind==="type"){
   if(o.v==="seats"){d.seats=Math.max(1,Math.round(val));
    (S.tables||[]).forEach(function(t){if(t.type===d.name)t.seats=d.seats})}
   else if(o.v==="min")d.min=Math.max(0,val);
   else if(o.v==="fee")d.fee=Math.max(0,val);
   else if(o.v==="delete"){
    if((S.tables||[]).some(function(t){return t.type===d.name}))ok=false;
    else delIds.push(d.name)}}
  else if(kind==="market"){
   if(o.v==="on")d.on=true;
   else if(o.v==="off")d.on=false;
   else if(o.v==="delete")delIds.push(d.id)}
  else if(kind==="temp"){
   if(o.v==="cat")d.cat=val;
   else if(o.v==="price-pct"){d.price=pct(d.price,val);if(d.member)d.member=pct(d.member,val)}
   else if(o.v==="delete")delIds.push(d.id)}
  else if(kind==="member"){
   if(o.v==="level")d.level=val;
   else if(o.v==="status")d.cardStatus=val;
   else if(o.v==="tag-add"){if(!val)ok=false;
    else{d.tags=d.tags||[];if(d.tags.indexOf(val)<0)d.tags.push(val)}}
   else if(o.v==="tag-del"){if(!val)ok=false;
    else d.tags=(d.tags||[]).filter(function(t){return t!==val})}
   else if(o.v==="channel")d.channel=val;
   else if(o.v==="cardtype")d.cardType=val;
   else if(o.v==="black-on"){d.blacklist=true;d.blackReason=val||d.blackReason||""}
   else if(o.v==="black-off"){d.blacklist=false;d.blackReason=""}}
  else if(kind==="level"){
   if(o.v==="discount")d.discount=Math.max(1,Math.min(100,Math.round(val*10)));
   else if(o.v==="rate")d.pointsRate=Math.max(0,val);
   else if(o.v==="delete"){
    if(S.memberLevels.length-delIds.length<=1)ok=false;
    else if((S.members||[]).some(function(m){return m.level===d.name}))ok=false;
    else delIds.push(d.id)}}
  else if(kind==="mpromo"||kind==="promo"||kind==="pack"||kind==="coupon"){
   if(o.v==="on")d.on=true;
   else if(o.v==="off")d.on=false;
   else if(o.v==="level")d.level=val;
   else if(o.v==="channels")d.channels=val;
   else if(o.v==="channel")d.channel=val;
   else if(o.v==="audience")d.audience=val;
   else if(o.v==="start")d.start=val;
   else if(o.v==="end")d.end=val;
   else if(o.v==="budget")d.budget=Math.max(0,val);
   else if(o.v==="perlimit")d.perLimit=Math.max(0,Math.round(val));
   else if(o.v==="dailylimit")d.dailyLimit=Math.max(0,Math.round(val));
   else if(o.v==="quota")d.quota=Math.max(0,Math.round(val));
   else if(o.v==="stack-on")d.stackable=true;
   else if(o.v==="stack-off")d.stackable=false;
   else if(o.v==="giftratio"){d.giftRatio=Math.max(0,val);d.giftMode="ratio"}
   else if(o.v==="pointsratio"){d.pointsRatio=Math.max(0,val);d.pointsMode="ratio"}
   else if(o.v==="tag")d.tag=val;
   else if(o.v==="stock-add")d.stock=Math.max(0,(d.stock||0)+Math.round(val));
   else if(o.v==="stock-set")d.stock=Math.max(0,Math.round(val));
   else if(o.v==="days")d.days=Math.max(1,Math.round(val));
   else if(o.v==="cat")d.cat=val;
   else if(o.v==="refund-on")d.refundReturn=true;
   else if(o.v==="refund-off")d.refundReturn=false;
   else if(o.v==="transfer-on")d.transferable=true;
   else if(o.v==="transfer-off")d.transferable=false;
   else if(o.v==="delete")delIds.push(d.id)}
  else if(kind==="stock"){
   if(o.v==="warn")d.warn=Math.max(0,val);
   else if(o.v==="maxqty")d.maxQty=Math.max(0,val);
   else if(o.v==="warehouse")d.warehouse=val;
   else if(o.v==="supplier")d.supplier=val;
   else if(o.v==="unit")d.unit=val;
   else if(o.v==="cost-pct")d.cost=pct(d.cost,val);
   else if(o.v==="location")d.location=val;
   else if(o.v==="delete"){
    if((d.qty||0)>0)ok=false;else delIds.push(d.id)}}
  else if(kind==="supplier"){
   if(o.v==="terms")d.terms=val;
   else if(o.v==="cats")d.cats=val;
   else if(o.v==="delete"){
    var used=(S.inventory||[]).some(function(i){return i.supplier===d.name});
    var pend=(S.purchaseOrders||[]).some(function(p){
     return p.supplier===d.name&&(p.status==="待到货"||p.status==="部分到货")});
    if(used||pend)ok=false;else delIds.push(d.id)}}
  else if(kind==="printer"){
   if(o.v==="on")d.on=true;
   else if(o.v==="off")d.on=false;
   else if(o.v==="paper")d.paper=val;
   else if(o.v==="interface")d.interface=val;
   else if(o.v==="kind"){d.kind=val;d.cat=val}
   else if(o.v==="areas")d.areas=val?[val]:[];
   else if(o.v==="fault"){d.fault=val;d.on=val!=="离线"}
   else if(o.v==="delete")delIds.push(d.id)}
  else if(kind==="device"){
   var dv=ensureDevices();
   if(d==="scale")ok=false;
   else if(o.v==="on"){if(!dv[d])ok=false;else dv[d].on=true}
   else if(o.v==="off"){if(!dv[d])ok=false;else dv[d].on=false}
   else if(o.v==="iface"){
    if(!dv[d]||(DEV_IFACES[d]||[]).indexOf(val)<0)ok=false;
    else dv[d].iface=val}}
  else if(kind==="people"){
   if(o.v==="store")d.store=val;
   else if(o.v==="dept")d.dept=val;
   else if(o.v==="title")d.title=val;
   else if(o.v==="role")d.roleId=val;
   else if(o.v==="admin-on"){if(d.id==="me")ok=false;else d.admin=true}
   else if(o.v==="admin-off"){if(d.id==="me")ok=false;else d.admin=false}
   else if(o.v==="discMin"){if(val<1||val>100)ok=false;else d.discMin=val}
   else if(o.v==="discAmt"){if(val<0)ok=false;else d.discAmt=val}
   else if(o.v==="roundAmt"){if(val<0)ok=false;else d.roundAmt=val}
   else if(o.v==="delete"){
    if(d.id==="me")ok=false;else delIds.push(d.id)}}
  else if(kind==="role"){
   if(o.v==="mod-on"||o.v==="op-on")d.perms[val]=true;
   else if(o.v==="mod-off"||o.v==="op-off")d.perms[val]=false;
   else if(o.v==="delete"){
    if(d.builtin)ok=false;else delIds.push(d.id)}}
  else if(kind==="storeacct"){
   if(o.v==="on"){if(d.id===S.currentStoreId)ok=false;
    else if(typeof openStoreAcct==="function")openStoreAcct(d);else d.status="active"}
   else if(o.v==="off"){if(d.id===S.currentStoreId)ok=false;
    else if(typeof closeStoreAcct==="function")closeStoreAcct(d);else d.status="disabled"}
   else if(o.v==="expire")d.expire=val;
   else if(o.v==="remove"){if(d.id===S.currentStoreId)ok=false;else d.groupId=""}}
  else if(kind==="reserve"){
   if(o.v==="status")d.status=val;
   else if(o.v==="sales")d.sales=val;
   else if(o.v==="delete"){
    if(d.status!=="已取消"&&d.status!=="爽约")ok=false;
    else delIds.push(d.id)}}
  if(ok)done++;else skip++});
 if(delIds.length){
  if(kind==="dish")S.dishes=S.dishes.filter(function(d){return delIds.indexOf(d.id)<0});
  else if(kind==="cat"){S.cats=S.cats.filter(function(c){return delIds.indexOf(c)<0});
   S.comboCats=(S.comboCats||[]).filter(function(c){return delIds.indexOf(c)<0})}
  else if(kind==="table")S.tables=S.tables.filter(function(t){return delIds.indexOf(t.id)<0});
  else if(kind==="area"){S.areas=S.areas.filter(function(a){return delIds.indexOf(a)<0});
   (S.printers||[]).forEach(function(pr){
    pr.areas=(pr.areas||[]).filter(function(a){return delIds.indexOf(a)<0})})}
  else if(kind==="type")S.types=S.types.filter(function(t){return delIds.indexOf(t.name)<0});
  else if(kind==="market"){var pc=ensurePriceCfg();
   pc.markets=pc.markets.filter(function(m){return delIds.indexOf(m.id)<0})}
  else if(kind==="temp")S.settings.tempPresets=tempPresets().filter(function(p){return delIds.indexOf(p.id)<0});
  else if(kind==="level")S.memberLevels=S.memberLevels.filter(function(l){return delIds.indexOf(l.id)<0});
  else if(kind==="mpromo"){S.memberPromos=S.memberPromos.filter(function(p){return delIds.indexOf(p.id)<0});
   if(delIds.indexOf(mpEditId)>=0)mpEditId=""}
  else if(kind==="pack")S.rechargePacks=S.rechargePacks.filter(function(p){return delIds.indexOf(p.id)<0});
  else if(kind==="promo"){S.promos=S.promos.filter(function(p){return delIds.indexOf(p.id)<0});
   if(delIds.indexOf(promoEditId)>=0)promoEditId=""}
  else if(kind==="coupon")S.coupons=S.coupons.filter(function(c){return delIds.indexOf(c.id)<0});
  else if(kind==="stock")S.inventory=S.inventory.filter(function(i){return delIds.indexOf(i.id)<0});
  else if(kind==="supplier")S.suppliers=S.suppliers.filter(function(s){return delIds.indexOf(s.id)<0});
  else if(kind==="printer")S.printers=S.printers.filter(function(p){return delIds.indexOf(p.id)<0});
  else if(kind==="people"){var cx=cxEnsure();
   cx.people=cx.people.filter(function(p){return delIds.indexOf(p.id)<0})}
  else if(kind==="role")S.staffRoles=S.staffRoles.filter(function(r){return delIds.indexOf(r.id)<0});
  else if(kind==="reserve")S.reservations=S.reservations.filter(function(r){return delIds.indexOf(r.id)<0})}
 log("批量设置",C.title+" · "+o.label+" · 成功"+done+"个"+(skip?" · 跳过"+skip+"个":""));
 closeModal();render();
 toast("批量设置完成："+C.title+" "+o.label+" 成功 "+done+" 个"+(skip?"，跳过 "+skip+" 个":""))}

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
