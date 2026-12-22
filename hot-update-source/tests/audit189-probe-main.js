'use strict';
const fs=require('fs'), https=require('https'), {EventEmitter}=require('events');
const APP='/home/hatch/workspace/.dscj-build/app/';
const dev=require(APP+'devices.js');
let pass=0,fail=0; const T=(name,cond,extra='')=>{cond?pass++:fail++;console.log((cond?'PASS ':'FAIL ')+name+(extra?' '+extra:''));};
// IPv6 transition / special
for(const ip of ['2002:7f00:0001::1','2002:c0a8:0101::','2001:0000:4136:e378:8000:63bf:3fff:fdd2','2001:0::1','64:ff9b::7f00:1','64:ff9b:1::a9fe:a9fe','::ffff:127.0.0.1','::ffff:7f00:1','::ffff:0:7f00:1','::7f00:1','::1','fe80::1','fd00::1','fec0::1','ff02::1','2001:db8::1','2001:2::1','2001:10::1','2001:20::1','3fff::1','100::1','4000::1','5f00::1'])
  T('isPublicIp block '+ip, dev.isPublicIp(ip)===false);
for(const ip of ['2606:4700:4700::1111','2001:4860:4860::8888','2400:3200::1','::ffff:8.8.8.8','8.8.8.8','1.1.1.1'])
  T('isPublicIp allow '+ip, dev.isPublicIp(ip)===true);
for(const ip of ['127.0.0.1','10.0.0.1','192.168.1.1','172.16.0.1','169.254.169.254','100.64.0.1','0.0.0.0','224.0.0.1','192.88.99.1','198.18.0.1'])
  T('isPublicIp block v4 '+ip, dev.isPublicIp(ip)===false);
// DNS resolving to 6to4/Teredo blocked
(async()=>{
  const lk=ip=>(h,o,cb)=>cb(null,[{address:ip,family:6}]);
  for(const ip of ['2002:7f00:1::1','2001:0::1','::ffff:127.0.0.1']){
    let blocked=false; try{await dev.resolvePublicHost('pay.example.com',lk(ip))}catch(e){blocked=true}
    T('resolvePublicHost block '+ip,blocked);
  }
  T('resolvePublicHost allow public', await dev.resolvePublicHost('pay.example.com',lk('2606:4700:4700::1111'))==='2606:4700:4700::1111');
  // httpsPostJson: http/internal/port/creds rejected pre-connect
  for(const [name,url] of [['http','http://93.184.216.34/pay'],['internal','https://127.0.0.1/pay'],['6to4','https://[2002:7f00:1::]/pay'],['teredo','https://[2001:0::1]/pay'],['badport','https://93.184.216.34:22/pay'],['creds','https://u:p@93.184.216.34/pay']]){
    let blocked=false; try{await dev.httpsPostJson(url,{})}catch(e){blocked=true}
    T('httpsPostJson reject '+name,blocked);
  }
  // redirect rejection + pinned IP + CRLF header strip via stubbed https.request
  const orig=https.request; let seen=null;
  https.request=(opts,cb)=>{seen=opts;const req=new EventEmitter();req.end=()=>{const res=new EventEmitter();res.statusCode=302;res.resume=()=>{};cb(res);};req.destroy=()=>{};return req;};
  let redirErr=''; try{await dev.httpsPostJson('https://93.184.216.34/pay/create',{a:1},{'x-sign':'abc\r\nInjected: 1'})}catch(e){redirErr=e.message}
  T('httpsPostJson 302 rejected',/重定向/.test(redirErr),redirErr);
  T('httpsPostJson pinned hostname=IP',seen&&seen.hostname==='93.184.216.34');
  T('header CRLF stripped',seen&&!/[\r\n]/.test(seen.headers['x-sign']));
  // 200 ok path
  https.request=(opts,cb)=>{const req=new EventEmitter();req.end=()=>{const res=new EventEmitter();res.statusCode=200;cb(res);res.emit('data','{"ok":true}');res.emit('end');};req.destroy=()=>{};return req;};
  const ok=await dev.httpsPostJson('https://93.184.216.34/pay/create',{a:1},{'x-sign':'abc'});
  T('httpsPostJson 200 ok',ok.status===200&&ok.data.ok===true);
  https.request=orig;
  // main.js static + extracted logic
  const main=fs.readFileSync(APP+'main.js','utf8');
  const payFn=main.slice(main.indexOf('async function payChannelCall'),main.indexOf('function payAmountFen'));
  T('payChannelCall uses httpsPostJson',payFn.includes('dscjDevices.httpsPostJson'));
  T('payChannelCall no native fetch',!/\bfetch\s*\(/.test(payFn));
  T('payChannelCall route allowlist',payFn.includes("['/pay/create','/pay/query']"));
  for(const route of ['/mm/cross-member/redeem','/mm/cross-inventory/transfer']){
    const i=main.indexOf("pathname === '"+route+"'"); const seg=main.slice(i,i+420);
    T('boss gate '+route, seg.includes("dev.role !== 'boss'")&&seg.includes('403'));
  }
  T('drawer channel gated in ipcAllowed',main.includes("channel === 'dscj-print-drawer' && !ipcCanDrawer()"));
  T('doQuit awaits flushSaveDone',main.includes('await flushSaveDone()'));
  T('LAN bearer accepted-risk recorded',main.includes('已接受风险, 不改 TLS'));
  // extract ipcCanDrawer + stripDrawerKick and run
  const drawerSrc=main.slice(main.indexOf('const IPC_DRAWER_ROLES'),main.indexOf('function ipcAllowed'));
  const stripSrc=main.slice(main.indexOf('function stripDrawerKick'),main.indexOf('async function doPrintRaw'));
  const run=(session)=>{const ipcSession=session;const IPC_ADMIN_ROLES={'老板':1,'集团总经理':1,'店长':1};const ipcIsAdmin=()=>!!(IPC_ADMIN_ROLES[ipcSession.role]&&ipcSession.verified);return eval(drawerSrc+';ipcCanDrawer()');};
  T('drawer unauth blocked',run({role:'',person:'',verified:false,checkout:false})===false);
  T('drawer waiter preview blocked',run({role:'服务员',person:'小王',verified:true,checkout:false})===false);
  T('drawer kitchen blocked',run({role:'后厨',person:'老李',verified:true,checkout:false})===false);
  T('drawer cashier allowed',run({role:'收银',person:'小刘',verified:true,checkout:true})===true);
  T('drawer custom checkout role allowed',run({role:'前台主管',person:'小赵',verified:true,checkout:true})===true);
  T('drawer verified boss allowed',run({role:'老板',person:'罗夏',verified:true,checkout:true})===true);
  T('drawer checkout flag without person blocked',run({role:'',person:'',verified:false,checkout:true})===false);
  const strip=eval(stripSrc+';stripDrawerKick');
  const receipt=Buffer.from([0x1B,0x40,0x48,0x69,0x1B,0x70,0x00,0x19,0xFA,0x0A]);
  const r=strip(receipt);
  T('stripDrawerKick removes ESC p, keeps receipt',r.stripped&&r.buf.equals(Buffer.from([0x1B,0x40,0x48,0x69,0x0A])));
  T('stripDrawerKick no-op clean',strip(Buffer.from([0x48,0x69])).stripped===false);
  // index flushSaveDone extracted
  const idx=fs.readFileSync(APP+'index.html','utf8');
  T('index quit-confirm awaits flushSaveDone',idx.includes('await flushSaveDone():flushSave()'));
  T('index session sync sends checkout perm',idx.includes('permCan("op_checkout")'));
  const fsd=idx.slice(idx.indexOf('function flushSaveDone()'),idx.indexOf('if(_dbMigrated)'));
  let drained=false;
  global.window={_pendingIdbSave:Promise.resolve(true),_saveFailed:false,_idbSaveFailed:false,
    dscjIdb:{flush:()=>new Promise(res=>setTimeout(()=>{drained=true;res(true)},30))}};
  global.flushSave=()=>true;
  const flushSaveDone=eval(fsd+';flushSaveDone');
  const t0=Date.now(); const fr=await flushSaveDone();
  T('flushSaveDone waits IDB drain',fr===true&&drained&&Date.now()-t0>=25,(Date.now()-t0)+'ms');
  global.window._idbSaveFailed=true;
  T('flushSaveDone reports IDB failure',(await flushSaveDone())===false);
  console.log(`\nTOTAL pass=${pass} fail=${fail}`);
  process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(2)});
