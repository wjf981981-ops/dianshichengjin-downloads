'use strict';
/* R4 复测探针: db.js真库 + main.js mmHttpHandler真代码段抽取 + 真HTTP(19431)模拟副机
   + index.html mmMerge3真代码 + devices.js真模块 + 虚拟TCP打印机(19432)。只测不改源码。 */
const fs=require('fs'),os=require('os'),path=require('path'),http=require('http'),net=require('net');
const APP=path.join(os.homedir(),'workspace/.dscj-build/app');
const {DatabaseSync}=require('node:sqlite');
class Database{constructor(f){this.db=new DatabaseSync(f)}
 pragma(s,o){if(/=/.test(s)){try{this.db.exec('PRAGMA '+s)}catch(e){}return}
  const r=this.db.prepare('PRAGMA '+s).all();
  if(o&&o.simple){const x=r[0]||{};return x[Object.keys(x)[0]]}return r}
 exec(s){return this.db.exec(s)}
 prepare(s){const st=this.db.prepare(s);return{get:(...a)=>st.get(...a),all:(...a)=>st.all(...a),
  run:(...a)=>{const r=st.run(...a);return{changes:Number(r.changes),lastInsertRowid:r.lastInsertRowid}}}}
 transaction(fn){const self=this;const run=(...a)=>{self.db.exec('BEGIN IMMEDIATE');
  try{const r=fn(...a);self.db.exec('COMMIT');return r}
  catch(e){try{self.db.exec('ROLLBACK')}catch(_){}throw e}};
  run.immediate=run;run.deferred=run;run.exclusive=run;return run}
 close(){try{this.db.close()}catch(e){}}}
const out={};const ev=(k,v)=>{out[k]=v;console.log(k,JSON.stringify(v))};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'r4-'));
 const {createDb}=require(path.join(APP,'db.js'));
 const db=createDb({dataDir:tmp,Database});
 if(!db.ok)throw new Error('db open '+db.error);
 const seed={store:{name:'R4店'},settings:{},seq:{bill:1},
  members:[{id:'m1',name:'张三',balance:1000,points:500,
    coupons:[{id:'cp1',used:false}],cards:[{id:'c1',usesLeft:1,dailyUsed:{n:0}}]}],
  dishes:[{id:'d1',name:'鱼',price:38,stock:100,barcode:'6901234567892'}],
  inventory:[{id:'i1',name:'鱼料',qty:50}],coupons:[{id:'cpTpl',stock:10}],
  bills:[{id:'b0',total:10}],tables:[{id:'A1',status:'free'}],
  employees:[{emp_no:'E1',name:'小王'}],storeAccounts:[{id:'s1',passHash:'p2$SECRET'}],
  comm:{people:[{id:'p1',passHash:'p2$PSECRET'}]},sec:{kdsPin:'1234'},
  printers:[{id:'pr1'}],printCfg:{agentToken:'x'},theme:'black',logs:[{x:1}],
  payCfg:{rate:0.0038},groups:[{id:'g1'}]};
 db.save('pcpos_v1',JSON.stringify(seed),0,'host',false);
 db.save('pcpos_test_v1',JSON.stringify({store:{name:'测试店'},
  members:[{id:'tm1',balance:5}],inventory:null}),0,'host',false);

 /* ---- 抽取 main.js mm 真代码段 ---- */
 const main=fs.readFileSync(path.join(APP,'main.js'),'utf8');
 const seg=main.slice(main.indexOf('function mmReadBody'),
   main.indexOf("ipcMain.handle('dscj-mm-notify'"));
 const revokeSeg=main.slice(main.indexOf("ipcMain.handle('dscj-mm-revoke'"),
   main.indexOf("ipcMain.handle('dscj-mm-hashes'"));
 const ipcHandlers={};
 const sandbox={console,Buffer,setInterval,clearInterval,Date,JSON,Promise,
  kdsDb:()=>db,mmRole:()=>'host',KDS_HTTP_PORT:19431,
  kdsStoreName:'R4店',kdsPosId:'pos1',kdsEnsureIdentity:()=>{},
  lanCorsOrigin:()=>'',
  dbKeyOk:k=>{const x=String(k==null||k===''?'pcpos_v1':k);
    return{pcpos_v1:1,pcpos_test_v1:1}[x]?x:null},
  kdsHttpSend:(res,code,obj)=>{res.writeHead(code,{'Content-Type':'application/json'});
    res.end(JSON.stringify(obj))},
  BrowserWindow:{getAllWindows:()=>[]},
  ipcMain:{handle:(n,f)=>{ipcHandlers[n]=f}}};
 const vm=require('vm');vm.createContext(sandbox);
 vm.runInContext(seg+revokeSeg+';this.__h=mmHttpHandler;this.__bc=mmBroadcast',sandbox);
 const server=http.createServer((req,res)=>{
   const u=new URL(req.url,'http://x');sandbox.__h(req,res,u.pathname)
     .catch(e=>{try{res.writeHead(500);res.end(String(e))}catch(_){}})});
 await new Promise(r=>server.listen(19431,'127.0.0.1',r));
 const req=async(method,p,body,token)=>{
   const r=await fetch('http://127.0.0.1:19431'+p,{method,
     headers:{'Content-Type':'application/json',
       ...(token?{Authorization:'Bearer '+token}:{})},
     body:body?JSON.stringify(body):undefined});
   let j=null;try{j=await r.json()}catch(e){}
   return{status:r.status,j}};
 const cfg=db.mmEnsureConfig();const code=cfg.pairCode;

 /* T424 暴力破解: 同IP(同NAT)5错锁, 正确码也被锁 */
 const wrong=code==='000000'?'111111':'000000';const tries=[];
 for(let i=0;i<5;i++){const r=await req('POST','/mm/pair',{code:wrong,deviceId:'atk'});
   tries.push(r.status+'/'+(r.j&&r.j.error))}
 const lockedGood=await req('POST','/mm/pair',{code,deviceId:'legit'});
 ev('T424',{tries,lockedGood:lockedGood.status+'/'+lockedGood.j.error,
   retryAfterSec:lockedGood.j.retryAfterSec,
   note:'同源IP=同NAT下合法副机一并被锁'});
 /* 解锁: 回拨 pairFail 锁过期(模拟等5分钟) */
 const raw=new DatabaseSync(path.join(tmp,'点石成金.db'));
 const fixCfg=fn=>{const row=raw.prepare("SELECT v FROM kv WHERE k='mm_config'").get();
   const c=JSON.parse(row.v);fn(c);
   raw.prepare("UPDATE kv SET v=? WHERE k='mm_config'").run(JSON.stringify(c))};
 fixCfg(c=>{c.pairFail={}});
 const pairA=await req('POST','/mm/pair',{code,deviceId:'SUB-A',name:'副机A'});
 const pairB=await req('POST','/mm/pair',{code,deviceId:'SUB-B',name:'副机B'});
 const tokA=pairA.j.token,tokB=pairB.j.token;
 ev('pair',{A:pairA.status,B:pairB.status,expDays:Math.round((pairA.j.tokenExpiresAt-Date.now())/864e5)});

 /* T428/T431 断网与重启补推(协议层): 停服推送失败->重启同batch补推不重复 */
 const h0=(await req('POST','/mm/hashes',{key:'pcpos_v1'},tokA)).j.hashes;
 await new Promise(r=>server.close(r));await sleep(100);
 let offlineErr='';try{await req('POST','/mm/push',{key:'pcpos_v1',batchId:'r4-off1',
   fields:{settings:{baseHash:h0.settings||null,value:{offlineEdit:'断网改的'}}}},tokA)}
 catch(e){offlineErr=String(e.cause&&e.cause.code||e.message)}
 await new Promise(r=>server.listen(19431,'127.0.0.1',r));
 const pushOff=await req('POST','/mm/push',{key:'pcpos_v1',batchId:'r4-off1',
   fields:{settings:{baseHash:h0.settings||null,value:{offlineEdit:'断网改的'}}}},tokA);
 const pushOff2=await req('POST','/mm/push',{key:'pcpos_v1',batchId:'r4-off1',
   fields:{settings:{baseHash:h0.settings||null,value:{offlineEdit:'断网改的'}}}},tokA);
 const fieldsB=await req('POST','/mm/fields',{key:'pcpos_v1',fields:['settings']},tokB);
 ev('T428_T431',{offlineErr,applied:pushOff.j.applied,
   retryDuplicate:pushOff2.j.duplicateBatch===true,
   otherSees:fieldsB.j.fields.settings});

 /* T433/T435/T436/T437 三方合并真代码 */
 const idx=fs.readFileSync(path.join(APP,'index.html'),'utf8');
 const mseg=idx.slice(idx.indexOf('var MM_DELTA'),
   idx.indexOf('MM.merge3=mmMerge3'));
 const msb={console};vm.createContext(msb);
 vm.runInContext('function mmEq(a,b){return JSON.stringify(a)===JSON.stringify(b)}'+
   'function mmClone(v){return v===undefined?undefined:JSON.parse(JSON.stringify(v))}'+
   mseg+';this.merge=mmMerge3',msb);
 const merge=(b,s,l,p)=>{const conf=[];const v=msb.merge(
   JSON.parse(JSON.stringify(b)),JSON.parse(JSON.stringify(s)),
   JSON.parse(JSON.stringify(l)),p,conf);return{v,conf}};
 ev('T433',merge([{id:'d1',price:38,stock:100}],[{id:'d1',price:40,stock:97}],
   [{id:'d1',price:36,stock:98}],'dishes'));
 ev('T435',merge([{id:'m1',balance:1000,points:500}],
   [{id:'m1',balance:400,points:300}],[{id:'m1',balance:400,points:300}],'members'));
 ev('T436a',merge([{id:'m1',coupons:[{id:'cp1',used:false}]}],
   [{id:'m1',coupons:[{id:'cp1',used:true}]}],
   [{id:'m1',coupons:[{id:'cp1',used:true}]}],'members'));
 ev('T436b',merge([{id:'cpTpl',stock:10}],[{id:'cpTpl',stock:4}],
   [{id:'cpTpl',stock:3}],'coupons'));
 ev('T437',merge([{id:'m1',cards:[{id:'c1',usesLeft:1,dailyUsed:{n:0}}]}],
   [{id:'m1',cards:[{id:'c1',usesLeft:0,dailyUsed:{n:1}}]}],
   [{id:'m1',cards:[{id:'c1',usesLeft:0,dailyUsed:{n:1}}]}],'members'));

 /* T443/T444/T445 门店隔离/跨店 */
 const badKey=await req('POST','/mm/hashes',{key:'evil'},tokA);
 const ht=(await req('POST','/mm/hashes',{key:'pcpos_test_v1'},tokA)).j.hashes;
 const crossWrite=await req('POST','/mm/push',{key:'pcpos_test_v1',batchId:'r4-x1',
   fields:{members:{baseHash:ht.members||null,value:[{id:'tm1',balance:999}]}}},tokA);
 const snapTest=await req('POST','/mm/snapshot',{key:'pcpos_test_v1'},tokA);
 const snapMain=await req('POST','/mm/snapshot',{key:'pcpos_v1'},tokA);
 const invH=(await req('POST','/mm/hashes',{key:'pcpos_v1'},tokA)).j.hashes;
 const invPush=await req('POST','/mm/push',{key:'pcpos_v1',batchId:'r4-inv1',
   fields:{inventory:{baseHash:invH.inventory||null,
     value:[{id:'i1',name:'鱼料',qty:45}]}}},tokA);
 ev('T443_T444_T445',{badKey:badKey.status+'/'+badKey.j.error,
   sameTokenCrossKeyWrite:crossWrite.j.applied,
   testMembers:JSON.parse(snapTest.j.payload).members,
   mainHasTm1:snapMain.j.payload.includes('tm1'),
   testHasM1:/"id":"m1"/.test(snapTest.j.payload),
   invApplied:invPush.j.applied,
   testInventory:JSON.parse(snapTest.j.payload).inventory??null,
   crossStoreApi:'无 /mm 跨店会员/调拨接口(路由仅 ping/pair/rotate/events/hashes/fields/push/snapshot)'});

 /* T446 权限: 白名单外/主机专属拒绝, 但白名单内敏感字段任一副机可写 */
 const h1=(await req('POST','/mm/hashes',{key:'pcpos_v1'},tokB)).j.hashes;
 const permPush=await req('POST','/mm/push',{key:'pcpos_v1',batchId:'r4-perm1',fields:{
   hackedField:{baseHash:null,value:{x:1}},
   employees:{baseHash:h1.employees||null,value:[{emp_no:'HACK'}]},
   storeAccounts:{baseHash:h1.storeAccounts||null,value:[{id:'s1'}]},
   payCfg:{baseHash:h1.payCfg||null,value:{rate:0}},
   members:{baseHash:h1.members||null,value:[{id:'m1',balance:88888}]},
   settings:{baseHash:h1.settings||null,value:{hacked:true}}}},tokB);
 ev('T446',{applied:permPush.j.applied,rejected:permPush.j.rejected,
   conflicts:Object.keys(permPush.j.conflicts||{})});

 /* T447 时间不一致: 未来10年账单 */
 const h2=(await req('POST','/mm/hashes',{key:'pcpos_v1'},tokA)).j.hashes;
 const future=Date.now()+10*365*864e5;
 const billPush=await req('POST','/mm/push',{key:'pcpos_v1',batchId:'r4-time1',fields:{
   bills:{baseHash:h2.bills||null,value:[{id:'b0',total:10},
     {id:'bFuture',total:66,ts:future,date:'2036-12-21'}]},
   _updatedAt:{baseHash:null,value:future}}},tokA);
 ev('T447',{applied:billPush.j.applied,rejected:billPush.j.rejected});

 /* T450 敏感字段不同步 */
 const snap2=await req('POST','/mm/snapshot',{key:'pcpos_v1'},tokA);
 const fld=await req('POST','/mm/fields',{key:'pcpos_v1',
   fields:['storeAccounts','comm','sec','printers','printCfg','theme','logs','employees']},tokA);
 const hh=await req('POST','/mm/hashes',{key:'pcpos_v1'},tokA);
 const hostLoaded=JSON.parse(db.load('pcpos_v1').payload);
 ev('T450',{snapHasPassHash:snap2.j.payload.includes('p2$SECRET'),
   snapHasPin:snap2.j.payload.includes('kdsPin'),
   snapKeys:Object.keys(JSON.parse(snap2.j.payload)).sort(),
   fieldsJsonHasSecret:JSON.stringify(fld.j).includes('SECRET'),
   fieldsSec:fld.j.fields.sec??null,fieldsPrinters:fld.j.fields.printers??null,
   hashKeysHasSec:'sec' in hh.j.hashes,hashKeysHasPrinters:'printers' in hh.j.hashes,
   hostPassHashKept:hostLoaded.storeAccounts[0].passHash==='p2$SECRET',
   employeesSynced:!!fld.j.fields.employees});

 /* T426 token过期: 回拨 tokenExpiresAt / 旧设备 pairedAt */
 fixCfg(c=>{c.devices['SUB-B'].tokenExpiresAt=Date.now()-1000});
 const expired=await req('POST','/mm/hashes',{key:'pcpos_v1'},tokB);
 const repair=await req('POST','/mm/pair',{code,deviceId:'SUB-B',name:'副机B'});
 const afterRepair=await req('POST','/mm/hashes',{key:'pcpos_v1'},repair.j.token);
 fixCfg(c=>{delete c.devices['SUB-B'].tokenExpiresAt;
   c.devices['SUB-B'].pairedAt=Date.now()-365*864e5});
 const oldDev=await req('POST','/mm/hashes',{key:'pcpos_v1'},repair.j.token);
 ev('T426',{expiredStatus:expired.status,repairStatus:repair.status,
   afterRepairStatus:afterRepair.status,oldDevice365dStatus:oldDev.status});
 const tokB2=(await req('POST','/mm/pair',{code,deviceId:'SUB-B',name:'副机B'})).j.token;

 /* T427 revoke关SSE: 真HTTP长连接 */
 const sse=await new Promise(resolve=>{
   const r=http.get({host:'127.0.0.1',port:19431,path:'/mm/events',
     headers:{Authorization:'Bearer '+tokB2}},res=>{
     let buf='',ended=false;
     res.on('data',d=>{buf+=d});
     res.on('end',()=>{ended=true});
     resolve({res,get:()=>({buf,ended})})});
   r.on('error',e=>resolve({err:String(e)}))});
 await sleep(300);
 sandbox.__bc({type:'changed',fields:['tables']});await sleep(300);
 const beforeRevoke=sse.get();
 await ipcHandlers['dscj-mm-revoke'](null,'SUB-B');await sleep(300);
 sandbox.__bc({type:'changed',fields:['members']});await sleep(300);
 const afterRevoke=sse.get();
 const hashAfterRevoke=await req('POST','/mm/hashes',{key:'pcpos_v1'},tokB2);
 ev('T427',{sseBeforeHasChanged:beforeRevoke.buf.includes('tables'),
   sseEndedAfterRevoke:afterRevoke.ended,
   sseAfterHasMembers:afterRevoke.buf.includes('members'),
   hashesAfterRevoke:hashAfterRevoke.status});

 /* T448 主机更换: 新库新连接码, 旧token失效, 重配+快照顶替 */
 const tmp2=fs.mkdtempSync(path.join(os.tmpdir(),'r4new-'));
 const db2=createDb({dataDir:tmp2,Database});
 db2.save('pcpos_v1',JSON.stringify({store:{name:'新主机'},members:[],bills:[]}),0,'host',false);
 const cfg2=db2.mmEnsureConfig();
 ev('T448',{oldTokenOnNewHost:!!db2.mmAuth(tokA,'127.0.0.1'),
   newCodeDiffers:cfg2.pairCode!==code,
   repairOnNew:db2.mmPair(cfg2.pairCode,'SUB-A','副机A','127.0.0.1').ok});
 server.close();

 /* ---- devices.js + 虚拟TCP打印机 ---- */
 const dev=require(path.join(APP,'devices.js'));
 const vprinter=net.createServer(sock=>{sock.on('data',d=>{
   if(d[0]===0x10)sock.write(Buffer.from([0x60])); /* paperOut+error */
   else sock.write('ST,GS,+1.250kg\r\n')})});
 await new Promise(r=>vprinter.listen(19432,'127.0.0.1',r));
 const st=await dev.printerStatus('127.0.0.1',19432);
 const stBad=await dev.printerStatus('127.0.0.1',19439);
 ev('T463_dev',{virtualStatus:st,unreachable:stBad});
 ev('T484_T485_T486_T488',{
   neg:dev.parseWeight('US,NT,-1.500kg'),big999:dev.parseWeight('999kg'),
   big99999:dev.parseWeight('99999kg'),garbled:dev.parseWeight('1.2.3kg'),
   noise:dev.parseWeight('abc'),empty:dev.parseWeight(''),
   noUnit:dev.parseWeight('W:1.25'),ctrl:dev.parseWeight('\x01\x02 2.5kg')});
 ev('T494_dev',{scan257:dev.parseScan('9'.repeat(257)),
   scan256len:(dev.parseScan('9'.repeat(256))||'').length});
 vprinter.close();raw.close();
 fs.writeFileSync(path.join(__dirname,'R4-probe-result.json'),
   JSON.stringify(out,null,1));
 console.log('DONE');
})().catch(e=>{console.error(e);process.exit(1)});
