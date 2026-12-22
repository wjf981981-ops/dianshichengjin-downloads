import {launch,goto,login,closeModal,sleep,goView} from '../final-accept-20261219/run.mjs';
import fs from 'node:fs';
const out=[];let pass=0,fail=0;
function chk(name,cond,detail){out.push((cond?'PASS ':'FAIL ')+name+' '+JSON.stringify(detail));cond?pass++:fail++}
const c=await launch('/tmp/prof-actual0-'+Date.now(),1600,1000);
await goto(c);await login(c);await sleep(700);await closeModal(c);
await goView(c,'biz');await sleep(800);await closeModal(c);
await c.ev(`(function(){S.settings.tableware=false;try{bizSettings().serviceFeePct=0}catch(e){}
 try{ensurePriceCfg().taxRate=0}catch(e){} ensureCheckoutCfg().cashRequireReceived=false;
 window.__open160=function(){var t=S.tables[0];t.status='busy';t.people=0;t.memberId='';t.noMemberPrice=false;
  t.deposit=0;t.openedAt='10:48';t.openedAtISO=new Date().toISOString();
  t.order=[{key:'pa'+Date.now()+'a',dishId:'',name:'探针菜A',price:88,qty:1,note:'',status:'sent',weight:0},
           {key:'pa'+Date.now()+'b',dishId:'',name:'探针菜B',price:68,qty:1,note:'',status:'sent',weight:0},
           {key:'pa'+Date.now()+'c',dishId:'',name:'探针餐具',price:4,qty:1,note:'',status:'sent',weight:0}];
  curTable=t.id;view='biz';render();checkoutModal(t.order,'table',t.name,0,t.id,'');
  var p=document.getElementById('co-print-on');if(p)p.checked=false;
  var d=document.getElementById('co-drawer-on');if(d)d.checked=false;
  return t.name};
 window.__st=function(){var r=document.getElementById('co-received');
  return{method:typeof co!=='undefined'&&co?co.method:null,
   payable:document.getElementById('co-payable')?.textContent,
   received:r?r.value:null,change:document.getElementById('co-change')?.textContent,
   bills:S.bills.length,last:(function(){var b=S.bills.slice().sort(function(x,y){return (y._u||y.ts||0)-(x._u||x.ts||0)})[0];
    return b?{method:b.method,paid:b.paid,received:b.received,change:b.change}:null})(),
   modal:!!document.getElementById('co-received'),
   toast:document.getElementById('toast')?.textContent||''}};
 window.__setRec=function(v){var r=document.getElementById('co-received');r.focus();r.value=v;
  r.dispatchEvent(new Event('input',{bubbles:true}));return window.__st()};
 window.__pay=function(m){var b=[...document.querySelectorAll('#co-pays [data-act="pay-method"]')]
  .find(x=>x.getAttribute('data-p')===m);if(b)b.click();return window.__st()};
 window.__confirm=function(){document.getElementById('co-confirm-btn').click();return true};
 return true})()`);
async function open(){await c.ev(`window.__open160()`);await sleep(600);return c.ev(`window.__st()`)}
async function st(){await sleep(350);return c.ev(`window.__st()`)}
//1 默认打开(微信)实收应=应收160不是0
let s=await open();chk('open-default-received=payable',s.payable==='160.00'&&parseFloat(s.received)===160&&s.change==='0.00',s);
//2 切现金不填直接确认:received160入账
s=await c.ev(`window.__pay('现金')`);await sleep(300);s=await st();
chk('cash-switch-received=160',parseFloat(s.received)===160,s);
let bills0=s.bills;await c.ev(`window.__confirm()`);s=await st();
chk('cash-exact-bill',s.bills===bills0+1&&s.last.method==='现金'&&s.last.paid===160&&s.last.received===160&&s.last.change===0,s);
//3 微信默认确认:received160不是0
s=await open();bills0=s.bills;await c.ev(`window.__confirm()`);s=await st();
chk('wechat-bill-received=160',s.bills===bills0+1&&s.last.paid===160&&s.last.received===160,s);
//4 现金手填200找零40
s=await open();await c.ev(`window.__pay('现金')`);await sleep(200);
s=await c.ev(`window.__setRec('200')`);await sleep(200);s=await st();
chk('cash-200-change40',s.change==='40.00',s);
bills0=s.bills;await c.ev(`window.__confirm()`);s=await st();
chk('cash-200-bill',s.bills===bills0+1&&s.last.received===200&&s.last.change===40,s);
//5 现金手填100不够:拦下不入账
s=await open();await c.ev(`window.__pay('现金')`);await sleep(200);
await c.ev(`window.__setRec('100')`);await sleep(200);s=await st();bills0=s.bills;
await c.ev(`window.__confirm()`);s=await st();
chk('cash-100-blocked',s.bills===bills0&&s.modal===true,s);
await c.ev(`(function(){var b=document.querySelector('.modal.co-modal [data-act="close"]');if(b)b.click();return true})()`);await sleep(400);
//6 未手填时优惠改应收:实收自动跟150
s=await open();await c.ev(`window.__pay('现金')`);await sleep(200);
await c.ev(`(function(){var e=document.getElementById('co-disc-amt');e.value='10';
 e.dispatchEvent(new Event('input',{bubbles:true}));return true})()`);await sleep(300);s=await st();
chk('discount-autosync-150',s.payable==='150.00'&&parseFloat(s.received)===150&&s.change==='0.00',s);
await c.ev(`(function(){var b=document.querySelector('.modal.co-modal [data-act="close"]');if(b)b.click();return true})()`);await sleep(400);
//7 手填200后优惠:实收保持200找零50
s=await open();await c.ev(`window.__pay('现金')`);await sleep(200);
await c.ev(`window.__setRec('200')`);await sleep(200);
await c.ev(`(function(){var e=document.getElementById('co-disc-amt');e.value='10';
 e.dispatchEvent(new Event('input',{bubbles:true}));return true})()`);await sleep(300);s=await st();
chk('manual-kept-200-change50',s.payable==='150.00'&&parseFloat(s.received)===200&&s.change==='50.00',s);
//8 切支付方式重置手填:微信=应收,挂账=0,现金=应收
await c.ev(`window.__pay('微信')`);await sleep(300);s=await st();
chk('switch-wechat-reset',parseFloat(s.received)===150&&s.change==='0.00',s);
await c.ev(`window.__pay('挂账')`);await sleep(300);s=await st();
chk('switch-credit-0',parseFloat(s.received)===0,s);
await c.ev(`window.__pay('现金')`);await sleep(300);s=await st();
chk('switch-cash-back-150',parseFloat(s.received)===150,s);
await c.ev(`(function(){var b=document.querySelector('.modal.co-modal [data-act="close"]');if(b)b.click();return true})()`);await sleep(400);
//9 cashRequireReceived=true:清空实收拦下;填刚好放行
await c.ev(`ensureCheckoutCfg().cashRequireReceived=true`);
s=await open();await c.ev(`window.__pay('现金')`);await sleep(200);
await c.ev(`window.__setRec('')`);await sleep(200);s=await st();bills0=s.bills;
await c.ev(`window.__confirm()`);s=await st();
chk('require-empty-blocked',s.bills===bills0&&s.modal===true,s);
await c.ev(`window.__setRec('160')`);await sleep(200);
await c.ev(`window.__confirm()`);s=await st();
chk('require-exact-ok',s.bills===bills0+1&&s.last.received===160,s);
//10 require=false:清空=刚好,落账received归一160
await c.ev(`ensureCheckoutCfg().cashRequireReceived=false`);
s=await open();await c.ev(`window.__pay('现金')`);await sleep(200);
await c.ev(`window.__setRec('')`);await sleep(200);s=await st();bills0=s.bills;
await c.ev(`window.__confirm()`);s=await st();
chk('empty-exact-normalized',s.bills===bills0+1&&s.last.received===160&&s.last.change===0,s);
//11 组合支付现金60+微信100:实收自动=现金部分60,手填100找零40
s=await open();
await c.ev(`(function(){var cb=document.getElementById('co-combo-on');cb.checked=true;
 cb.dispatchEvent(new Event('change',{bubbles:true}));
 var m1=document.getElementById('co-combo-m1'),a1=document.getElementById('co-combo-a1');
 var m2=document.getElementById('co-combo-m2'),a2=document.getElementById('co-combo-a2');
 m1.value='现金';a1.value='60';a1.dispatchEvent(new Event('input',{bubbles:true}));
 m2.value='微信';a2.value='100';a2.dispatchEvent(new Event('input',{bubbles:true}));return true})()`);
await sleep(400);s=await st();
chk('combo-received=cash60',parseFloat(s.received)===60&&s.change==='0.00',s);
await c.ev(`window.__setRec('100')`);await sleep(200);s=await st();
chk('combo-manual100-change40',s.change==='40.00',s);
bills0=s.bills;await c.ev(`window.__confirm()`);s=await st();
chk('combo-bill',s.bills===bills0+1&&s.last.received===100&&s.last.change===40&&s.last.paid===160,s);
//12 免单实收0
s=await open();await c.ev(`window.__pay('免单')`);await sleep(300);s=await st();
chk('free-received0',parseFloat(s.received)===0,s);
await c.ev(`(function(){var b=document.querySelector('.modal.co-modal [data-act="close"]');if(b)b.click();return true})()`);await sleep(400);
//截图:现金结账160,红圈实收+找零
s=await open();await c.ev(`window.__pay('现金')`);await sleep(400);
await c.ev(`(function(){var r=document.getElementById('co-received');
 r.scrollIntoView({block:'center'});return true})()`);await sleep(500);
await c.ev(`(function(){document.activeElement&&document.activeElement.blur();
 [document.getElementById('co-received'),document.getElementById('co-change')].forEach(function(el){
  var a=el.getBoundingClientRect(),d=document.createElement('div');
  d.style.cssText='position:fixed;z-index:999999;pointer-events:none;border:5px solid red;border-radius:50%;left:'+(a.left-14)+'px;top:'+(a.top-10)+'px;width:'+(a.width+28)+'px;height:'+(a.height+20)+'px;box-sizing:border-box';
  document.body.appendChild(d)});return true})()`);
await sleep(300);
let shot=await c.send('Page.captureScreenshot',{format:'png'});
fs.writeFileSync(process.env.HOME+'/workspace/proactivity/checkout-actual0/shots/checkout-actual0-circled.png',Buffer.from(shot.result.data,'base64'));
const errs=c.errors.filter(e=>!e.includes('vibrate')&&!e.includes('ERR_'));
out.push('pageerrors='+errs.length+' '+errs.slice(0,3).join(' | '));
out.push(`TOTAL pass=${pass} fail=${fail}`);
console.log(out.join('\n'));
fs.writeFileSync(process.env.HOME+'/workspace/proactivity/checkout-actual0/probe-'+(process.env.TAG||'run')+'.log',out.join('\n')+'\n');
try{c.chrome.kill()}catch(_){}
process.exit(fail?1:0);
