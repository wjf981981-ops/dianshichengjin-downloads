/* 押金流水探针：抽真实 depositLedgerAdd/depositCashNetCalc/新helper eval + 调用点静态核查 */
const fs=require('fs');
const SRC=process.argv[2]||'/home/hatch/workspace/.dscj-build/app/index.html';
const html=fs.readFileSync(SRC,'utf8');
let pass=0,fail=0;const out=[];
function ok(name,cond,extra){(cond?pass++:fail++);out.push((cond?'PASS ':'FAIL ')+name+(extra?' '+extra:''))}
function extractFn(name){
  const i=html.indexOf('function '+name+'(');if(i<0)return null;
  let d=0,j=html.indexOf('{',i);
  for(let k=j;k<html.length;k++){if(html[k]==='{')d++;else if(html[k]==='}'){d--;if(!d)return html.slice(i,k+1)}}
  return null}
let S={depositLedger:[]};let _uid=0;
const uid=p=>p+(++_uid), today=()=>'2026-12-22', nowT=()=>'01:40';
const currentShiftLabel=()=>'早班', loginPersonName=()=>'收银员';
for(const fn of ['depositCashNetCalc','depositLedgerAdd','depositRefundOnClear','depositTransferLedger']){
  const code=extractFn(fn); if(code) eval(code+';globalThis.'+fn+'='+fn);
}
ok('depositLedgerAdd存在',typeof depositLedgerAdd==='function');
ok('depositCashNetCalc存在',typeof depositCashNetCalc==='function');
/* 行为：收100现金 -> 清台退100 -> 交班现金净额0；已结账桌清台不重复退 */
if(typeof depositRefundOnClear==='function'){
  S={depositLedger:[]};
  depositLedgerAdd('收押金',100,'现金','','已收',{tableId:'t1',table:'A1'},'开台押金');
  const busy={id:'t1',name:'A1',status:'busy',deposit:100,depositMethod:'现金',depositTradeNo:''};
  const r1=depositRefundOnClear(busy,'清台退押金');
  ok('营业中清台退押金记流水',r1===100&&S.depositLedger.some(x=>x.kind==='退押金'&&x.amount===100&&x.status==='已退'),'ledger='+JSON.stringify(S.depositLedger.map(x=>x.kind+x.amount)));
  ok('收退后交班现金净额=0',depositCashNetCalc(S.depositLedger,'2026-12-22','')===0,'net='+depositCashNetCalc(S.depositLedger,'2026-12-22',''));
  const paid={id:'t2',name:'A2',status:'paid',deposit:100,depositMethod:'现金'};
  const before=S.depositLedger.length;
  const r2=depositRefundOnClear(paid,'清台退押金');
  ok('已结账清台不重复退(结账已抵扣/退)',r2===0&&S.depositLedger.length===before);
  const zero={id:'t3',name:'A3',status:'busy',deposit:0};
  ok('无押金清台不记',depositRefundOnClear(zero,'x')===0&&S.depositLedger.length===before);
  const wx={id:'t4',name:'A4',status:'busy',deposit:50.005,depositMethod:'微信',depositTradeNo:'T9'};
  depositRefundOnClear(wx,'清台退押金');
  const last=S.depositLedger[0];
  ok('微信押金退回原方式+交易号',last.method==='微信'&&last.tradeNo==='T9'&&last.amount===50.01,JSON.stringify(last));
  ok('微信退押金不进现金净额',depositCashNetCalc(S.depositLedger,'2026-12-22','')===0);
}else{ok('depositRefundOnClear helper存在',false,'缺失=清台押金无流水消失')}
if(typeof depositTransferLedger==='function'){
  S={depositLedger:[]};
  depositTransferLedger({id:'t1',name:'A1',depositMethod:'现金'},{id:'t2',name:'A2'},80,'转台押金转桌');
  ok('转桌记押金转桌流水',S.depositLedger.length===1&&S.depositLedger[0].kind==='押金转桌'&&S.depositLedger[0].amount===80);
  ok('转桌不进交班现金(无现金流动)',depositCashNetCalc(S.depositLedger,'2026-12-22','')===0);
  ok('转桌0元不记',depositTransferLedger({name:'A1'},{name:'A2'},0,'x')===0&&S.depositLedger.length===1);
}else ok('depositTransferLedger helper存在',false,'缺失=转/并/拆台押金无审计流水');
/* 调用点静态核查（每处押金消失/移动都要有流水） */
function seg(marker,len){const i=html.indexOf(marker);return i<0?'':html.slice(i,i+(len||900))}
ok('开台改小押金记退押金',/ot\.deposit<_otDepOld[\s\S]{0,300}depositLedgerAdd\("退押金"/.test(seg('case "open-table"',1600)));
ok('开台押金负数钳制>=0',/ot\.deposit=Math\.max\(0/.test(seg('case "open-table"',1600)));
ok('清台(clear-table)退押金流水',seg('case "clear-table"',700).includes('depositRefundOnClear'));
ok('清台(table-clear-do)退押金流水',seg('case "table-clear-do"',900).includes('depositRefundOnClear'));
ok('删挂单退押金流水',/case "hold-del"[\s\S]{0,600}depositLedgerAdd\("退押金"/.test(html));
ok('挂单保存押金方式',seg('case "hold-table"',500).includes('depositMethod'));
ok('反结账收回退押金+恢复待抵扣',/反结账收回退押金/.test(html)&&/反结账押金恢复待抵扣/.test(html));
ok('转台/并台(move-to)押金转桌流水',seg('case "move-to"',1800).includes('depositTransferLedger'));
ok('并台(mergeInto)押金转桌流水',seg('function mergeInto',900).includes('depositTransferLedger'));
ok('联台(applyLink)押金转桌流水',seg('function applyLink',700).includes('depositTransferLedger'));
ok('拆台押金转桌流水',/splitDepositMove[\s\S]{0,1200}depositTransferLedger/.test(html)||seg('case "table-split-do"',2500).includes('depositTransferLedger'));
ok('转菜空桌押金转桌流水',seg('transfer-dish-do',4000).includes('depositTransferLedger')||/srcT\.deposit[\s\S]{0,400}depositTransferLedger/.test(html));
ok('服务员换台押金转桌流水',seg('waiter-move',1400).includes('depositTransferLedger'));
ok('预付押金流水报表读真实流水',seg('if(sub==="预付押金流水")',1600).includes('S.depositLedger'));
console.log(out.join('\n'));
console.log(`RESULT ${pass}/${pass+fail} pass, ${fail} fail  src=${SRC}`);
process.exit(fail?1:0);
