function seed(){
 var dishes=[
  ["招牌水煮鱼","招牌菜",88,79],["毛血旺","招牌菜",68,61],["辣子鸡","招牌菜",58,52],["回锅肉","热菜",42,38],
  ["麻婆豆腐","热菜",28,25],["鱼香肉丝","热菜",38,34],["宫保鸡丁","热菜",36,32],["干煸豆角","热菜",26,23],
  ["蒜蓉西兰花","素菜",22,20],["清炒时蔬","素菜",18,16],["凉拌黄瓜","凉菜",14,12],["夫妻肺片","凉菜",38,34],
  ["口水鸡","凉菜",36,32],["番茄蛋汤","汤类",20,18],["酸辣汤","汤类",22,20],["米饭","主食",3,3],
  ["担担面","主食",16,14],["手工水饺","主食",24,21],["冰粉","甜品饮品",10,9],["酸梅汤","甜品饮品",12,10],
  ["可乐","甜品饮品",6,6],["鲜榨橙汁","甜品饮品",18,16]
 ].map(function(d,i){return{id:"d"+i,name:d[0],cat:d[1],price:d[2],member:d[3],cost:Math.round(d[2]*0.35*10)/10,soldout:false,stock:99}});
 dishes.push({id:"dw",name:"现称活鱼（称重）",cat:"招牌菜",price:68,member:61,cost:30,soldout:false,stock:20,weighed:true,unit:"斤"});
 dishes.push({id:"dc1",name:"双人套餐（固定+随机）",cat:"套餐",price:128,member:115,cost:52,soldout:false,stock:99,combo:"固定主菜：招牌水煮鱼；随机配菜抽1道；饮品2选1"});
 dishes.push({id:"dc2",name:"四人家庭套餐",cat:"套餐",price:238,member:214,cost:98,soldout:false,stock:99,combo:"固定4菜1汤+主食4份，可加价换菜"});
 var areas=["一楼大厅","二楼包间","露台区","吧台区"];
 var types=[{name:"散台",shape:"⬜",seats:4,min:0,fee:0},{name:"圆桌",shape:"⭕",seats:8,min:0,fee:0},
  {name:"包间",shape:"🚪",seats:10,min:300,fee:30},{name:"卡座",shape:"🛋️",seats:4,min:0,fee:0},
  {name:"吧台",shape:"🍸",seats:2,min:0,fee:0},{name:"雅间",shape:"🏮",seats:6,min:200,fee:20}];
 var tables=[];
 for(var i=1;i<=8;i++)tables.push(mkTable("A"+i,"一楼大厅",i%3?"散台":"圆桌"));
 for(var j=1;j<=4;j++)tables.push(mkTable("B"+j+"包间","二楼包间","包间"));
 for(var k=1;k<=3;k++)tables.push(mkTable("C"+k,"露台区","卡座"));
 for(var m=1;m<=3;m++)tables.push(mkTable("吧"+m,"吧台区","吧台"));
 function mkTable(n,a,t){var ty=types.filter(function(x){return x.name===t})[0];
  return{id:uid("t"),name:n,area:a,type:t,seats:ty.seats,status:"free",people:0,waiter:"",openedAt:"",deposit:0,order:[]};}
 tables[0].status="busy";tables[0].people=3;tables[0].waiter="小王";tables[0].openedAt=nowT();tables[0].openedAtISO=new Date().toISOString();tables[0].deposit=100;
 tables[0].order=[item(dishes[0],1,"sent"),item(dishes[4],1,"sent"),item(dishes[15],3,"sent")];
 tables[8].status="reserved";
 function item(d,q,st){return{key:uid("i"),dishId:d.id,name:d.name,price:d.price,qty:q,note:"",status:st||"new"}}
 return{
  store:{name:"川香小馆",phone:"",address:"",mode:"正餐+快餐",modeChosen:false,slogan:"",logo:"",qr:"",memberLink:"",orderLink:"",joinPoints:100,joinCoupon:10,joinCouponThreshold:50,
   tableQr:{template:"blackgold",size:"standard",title:"扫码点餐",sub:"",showSlogan:false,showPerk:true,showPhone:false}},
  areas:areas,types:types,tables:tables,
  cats:["招牌菜","热菜","素菜","凉菜","汤类","主食","甜品饮品","套餐"],
  dishes:dishes,bills:[],holds:[],queue:[],fastCart:[],
  members:[{id:uid("m"),name:"张先生",phone:"138****8888",level:"金卡",balance:520,points:1260,totalSpent:3680,cardNo:"100001",cardStatus:"正常",birthday:"12-20",source:"手动添加",joinedAt:"",coupon:null,coupons:[]},
           {id:uid("m"),name:"李女士",phone:"139****6666",level:"银卡",balance:180,points:430,totalSpent:1420,cardNo:"100002",cardStatus:"正常",birthday:"12-18",source:"扫码自助",joinedAt:"",coupon:null,coupons:[]}],
  memberLevels:defaultMemberLevels(),memberPromos:defaultMemberPromos(),memberLedger:[],
  memberRules:{autoUpgrade:true,priceMode:"both",pointsExchange:100,pointsExchangeAmt:10},
  smsAccount:{balance:386,totalRecharged:1000,totalUsed:614},smsQueue:[],smsRecharges:smsSeedRecharges(),
  coupons:[{id:uid("c"),name:"满100减15",amount:15,threshold:100,stock:200,on:false},
           {id:uid("c"),name:"新客立减10",amount:10,threshold:50,stock:500,on:false}],
  promos:[{id:uid("p"),name:"工作日午市8.8折",type:"时段特惠",desc:"周一至周五 11:00-14:00 全场8.8折",scope:"全场",channel:"堂食,扫码点餐",weekdays:"1,2,3,4,5",timeFrom:"11:00",timeTo:"14:00",discount:8.8,budget:3000,on:false},
          {id:uid("p"),name:"生日赠冰粉",type:"赠品活动",desc:"会员生日当天赠冰粉一份",scope:"甜品饮品",channel:"堂食",amount:10,budget:1000,on:false}],
  inventory:[{id:uid("s"),name:"草鱼",qty:18,unit:"条",warn:5},{id:uid("s"),name:"五花肉",qty:12,unit:"斤",warn:5},
   {id:uid("s"),name:"干辣椒",qty:3,unit:"斤",warn:5},{id:uid("s"),name:"豆腐",qty:30,unit:"块",warn:10},
   {id:uid("s"),name:"米饭原料大米",qty:40,unit:"斤",warn:10}],
  printers:[{id:uid("pr"),name:"收银台打印机",kind:"收银",ip:"192.168.1.101",port:9100,on:true},
            {id:uid("pr"),name:"后厨热菜打印机",kind:"后厨",ip:"192.168.1.102",port:9100,on:true},
            {id:uid("pr"),name:"凉菜打印机",kind:"凉菜",ip:"192.168.1.103",port:9100,on:false},
            {id:uid("pr"),name:"标签打印机",kind:"标签",ip:"192.168.1.104",port:9100,on:true}],
  account:{role:"merchant",groupId:""},applications:[],terminals:defaultTerminals(),accountOps:defaultAccountOps(),
 groups:[{id:"g1",name:"川香餐饮集团",contact:"王总",phone:"13800002222",pass:"",status:"active",expire:"2027-12-31",
  sync:{menu:true,member:true,marketing:true,stock:false},
  syncStores:{menu:["st1","st2"],member:["st1","st2"],marketing:["st1","st2"],stock:["st1","st2"]}}],
 storeAccounts:[
  {id:"st1",storeName:"川香小馆（总店）",type:"集团门店",groupId:"g1",phone:"13800002222",status:"active",expire:"2027-12-31",openedAt:""},
  {id:"st2",storeName:"川香小馆（二店）",type:"集团门店",groupId:"g1",phone:"13800003333",status:"active",expire:"2026-12-31",openedAt:""},
  {id:"st3",storeName:"老街面馆",type:"单店",groupId:"",phone:"13700004444",status:"active",expire:"2027-06-30",openedAt:""}],wechat:{miniAppId:"",miniSecret:"",mpAppId:"",mpSecret:"",mpToken:"",tplOrder:"",tplPay:"",tplMember:"",tplQueue:"",pushLog:[]},bossAI:{chargeOn:true,price:299,period:"年",trialDays:7,trialStart:"",unlocked:false,unlockCode:""},logs:[],seq:{bill:1001,queue:1,hold:1},reservations:[{id:uid("r"),name:"王先生",phone:"137****2222",date:localToday(),time:"18:30",people:6,table:"B1包间",note:"生日宴",status:"待到店"},{id:uid("r"),name:"赵女士",phone:"136****3333",date:localToday(),time:"19:00",people:4,table:"A3",note:"靠窗",status:"待到店"}],theme:{primary:"#a97c3f",accent:"#b98a45",side:"#141519",bg:"#F5EFE6",border:"#cdbb92",text:"#191b20",muted:"#7c7769",radius:20,fontsize:15,shape:"round",borderWidth:1,btnPad:9,uiFont:"songti",bgImage:"",bgOpacity:0.35,bgBlur:0},
  settings:{screenKb:"auto",tableClickMode:"double",tempDish:true,tempCat:"热菜",tempPrice:0,tableware:true,tablewarePrice:2,
   payWechat:true,payAlipay:true,payCash:true,payCard:true,scaleBrand:"顶尖",scaleConn:"USB",scaleUnit:"斤",scaleAuto:true,scaleStable:true,scaleTare:true,bizVersion:"both",
   dayCloseShow:true,dayCloseMode:"manual",dayCloseTime:"23:30",bizDayCutoff:"00:00",
   serviceLink:"",serviceMeeting:"",serviceQr:"",discountMax:30,printerBase:"192.168.1.200",
   voice:{on:true,volume:1,rate:0.92,pitch:1,type:"meadow",lang:"zh-CN",recordings:[],activeRecordingId:"",
    events:{pay:true,scan:true,waiter:true,call:true,reserve:true,stock:true,print:true}}}
 };
}
/* 测试账号只进测试店：测试数据单独存 pcpos_test_v1，和真实客户店数据完全隔离，不能当后门进真实店 */
var testMode=false;
try{testMode=sessionStorage.getItem("dscj_test_mode")==="1"}catch(e){}
var S;
/* 部分损坏自愈：JSON合法但缺字段/类型错时补默认，不白屏、不丢已有数据 */
function repairState(st){var d=seed();
 for(var k in d){var dv=d[k],v=st[k];
  if(Array.isArray(dv)){if(!Array.isArray(v))st[k]=[];
   else st[k]=v.filter(function(x){return x!==null&&x!==undefined})}
  else if(dv&&typeof dv==="object"){
   if(!v||typeof v!=="object"||Array.isArray(v))st[k]=dv;
   else for(var k2 in dv)if(v[k2]===undefined)v[k2]=dv[k2]}
  else if(v===undefined)st[k]=dv}
 st.tables=st.tables.filter(function(x){return x&&typeof x==="object"});
 st.dishes=st.dishes.filter(function(x){return x&&typeof x==="object"});
 if(!st.storeAccounts.length&&!st._demoClearedV1&&!st.afterFullReset&&!st.formalBiz)st.storeAccounts=d.storeAccounts;
 if(!st.storeAccounts.some(function(x){return x.id===st.currentStoreId}))st.currentStoreId=(st.storeAccounts[0]||{}).id;
 return st}
/* 加载取新: SQLite 与 localStorage 比 rev/_updatedAt, 谁新用谁。
   数据库写失败回退浏览器存储后重启, 绝不读旧库回退丢最新营业数据。 */
function _pickNewerState(dbPayload,dbRev,lsPayload){
 function metaOf(raw){if(!raw)return null;try{var o=JSON.parse(raw);
   if(!o||typeof o!=="object"||o.__dscjIdbStub)return null;
   return{rev:o._rev||o.rev||0,at:o._updatedAt||0}}catch(e){return null}}
 var dm=metaOf(dbPayload),lm=metaOf(lsPayload);
 var dRev=Math.max(dbRev||0,dm?dm.rev:0),lRev=lm?lm.rev:0;
 if(lsPayload&&lm&&(!dbPayload||lRev>dRev||(lRev===dRev&&lm.at>(dm?dm.at:0))))
  return{source:"ls",payload:lsPayload,rev:lRev,dbRev:dRev};
 if(dbPayload)return{source:"db",payload:dbPayload,rev:dRev,dbRev:dRev};
 if(lsPayload&&lm)return{source:"ls",payload:lsPayload,rev:lRev,dbRev:dRev};
 return{source:"none",payload:null,rev:0,dbRev:dRev}}
/* 单号高水位: 恢复旧备份/导入旧备份后 seq 只升不降, 已开出的单号绝不重发 */
function _raiseSeq(st,keep){
 if(!st||typeof st!=="object")return st;
 if(!st.seq||typeof st.seq!=="object")st.seq={};
 var hw={};
 try{if(typeof localStorage!=="undefined")
  hw=JSON.parse(localStorage.getItem("dscj_seq_highwater")||"{}")||{}}catch(e){}
 ["bill","queue","hold","waitCall"].forEach(function(k){
  var v=parseInt(st.seq[k],10)||0;
  if(keep&&(parseInt(keep[k],10)||0)>v)v=parseInt(keep[k],10)||0;
  if((parseInt(hw[k],10)||0)>v)v=parseInt(hw[k],10)||0;
  st.seq[k]=v});
 var maxBill=0;
 (Array.isArray(st.bills)?st.bills:[]).forEach(function(b){
  var m=/(\d+)$/.exec(String((b&&b.id)||""));
  if(m)maxBill=Math.max(maxBill,parseInt(m[1],10)||0)});
 if(st.seq.bill<=maxBill)st.seq.bill=maxBill+1;
 if(!st.seq.bill)st.seq.bill=1001;
 if(!st.seq.queue)st.seq.queue=1;
 if(!st.seq.hold)st.seq.hold=1;
 if(!st.seq.waitCall)st.seq.waitCall=1;
 return st}
function _seqHighWaterSave(){
 try{if(typeof localStorage==="undefined"||!S||!S.seq)return;
  var hw={};try{hw=JSON.parse(localStorage.getItem("dscj_seq_highwater")||"{}")||{}}catch(e){}
  ["bill","queue","hold","waitCall"].forEach(function(k){
   hw[k]=Math.max(parseInt(hw[k],10)||0,parseInt(S.seq[k],10)||0)});
  localStorage.setItem("dscj_seq_highwater",JSON.stringify(hw))}catch(e){}}
var _dbMode=false,_dbMigrated=false,_dbRev=0,_dbFallback=false;
try{var _rawS=null,_dbKey=testMode?"pcpos_test_v1":"pcpos_v1";
 if(window.dscjDb){try{var _dl=window.dscjDb.load(_dbKey);
  if(_dl&&_dl.ok){_dbMode=true;_dbRev=_dl.rev||0;
   var _pick=_pickNewerState(_dl.payload||null,_dl.rev||0,localStorage.getItem(_dbKey));
   _rawS=_pick.payload;_dbRev=_pick.dbRev||0;
   if(_pick.source==="ls"){_dbMigrated=true;_dbFallback=true}}
  else if(_dl&&_dl.corruptFields&&_dl.corruptFields.length){window._dbCorruptFields=_dl.corruptFields;window._dbUnavailable="数据库字段损坏";
   setTimeout(function(){try{toast("数据库字段损坏（"+_dl.corruptFields.join("、")+"），已停止用残缺数据营业，请恢复备份或联系维护")}catch(_e){}},800)}}catch(_de){_dbMode=false}}
 if(!_dbMode&&window.__dscjPreload&&window.__dscjPreload.key===_dbKey){
  if(window.__dscjPreload.state)S=window.__dscjPreload.state;
  else _rawS=window.__dscjPreload.payload}
 if(!_dbMode&&!S&&!_rawS){var _lr=localStorage.getItem(_dbKey);
  try{if(_lr&&JSON.parse(_lr).__dscjIdbStub)_lr=null}catch(_e){}
  _rawS=_lr}
 S=S||(_rawS?JSON.parse(_rawS):seed());if(!S||typeof S!=="object"||Array.isArray(S)||!S.store||typeof S.store!=="object"||!Array.isArray(S.tables)||!Array.isArray(S.dishes))throw new Error("bad state");S=repairState(S);_raiseSeq(S,null)}catch(e){try{if(_rawS)localStorage.setItem("pcpos_corrupt_"+Date.now(),_rawS)}catch(_e){}S=seed();setTimeout(function(){try{toast("本机数据损坏，已隔离备份并用新数据打开，请导入备份恢复")}catch(_e){}},800)}
var _saveT=null;
var _writerId="w"+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
var _lastRev=(S&&S._rev)||0,_saveConflict=false,_forceSaveOnce=false;
var _saveWarnAt=0;
function _clearSaveBanners(){
 ["save-conflict-banner","save-fail-banner"].forEach(function(id){
  var b=document.getElementById(id);if(b)b.remove()})}
