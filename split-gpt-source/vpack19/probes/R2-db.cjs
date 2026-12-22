'use strict';
/* R2 db层复测: T146归档查询 / T159服务员回调金额null / T134支付记录落库重启
   Node真跑 db.js + node:sqlite垫片, 独立临时目录 */
const fs=require('fs'),os=require('os'),path=require('path');
const APP=path.join(os.homedir(),'workspace/.dscj-build/app');
const {DatabaseSync}=require('node:sqlite');
class Database{
 constructor(file){this.db=new DatabaseSync(file)}
 pragma(s,opts){if(/=/.test(s)){try{this.db.exec('PRAGMA '+s)}catch(e){}return}
  const rows=this.db.prepare('PRAGMA '+s).all();
  if(opts&&opts.simple){const r=rows[0]||{};return r[Object.keys(r)[0]]}return rows}
 exec(s){return this.db.exec(s)}
 prepare(s){const st=this.db.prepare(s);return{
  get:(...a)=>st.get(...a),all:(...a)=>st.all(...a),
  run:(...a)=>{const r=st.run(...a);return{changes:Number(r.changes)}}}}
 transaction(fn){const self=this;
  const run=(...a)=>{self.db.exec('BEGIN IMMEDIATE');
   try{const r=fn(...a);self.db.exec('COMMIT');return r}
   catch(e){try{self.db.exec('ROLLBACK')}catch(_){}throw e}};
  run.immediate=run;return run}
 async backup(dest){this.db.exec("VACUUM INTO '"+String(dest).replace(/'/g,"''")+"'")}
 close(){try{this.db.close()}catch(e){}}
}
const {createDb}=require(path.join(APP,'db.js'));
const out={};
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'R2-db-'));
let r=createDb({dataDir:dir,Database});
out.dbOpen=r.ok;
/* T146: 1600张旧账单入主表->归档->bigPage分页 */
const bills=[];
const base=new Date('2025-01-01T10:00:00').getTime();
for(let i=0;i<1600;i++){
 const d=new Date(base+i*3600000);
 const ds=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
 bills.push({id:'R2ARC-'+i,date:ds,bizDate:ds,time:'10:00',label:'A1',method:'现金',paid:10,subtotal:10,payable:10,items:[{name:'菜',qty:1,price:10}]});
}
let sv=r.save('pcpos_test_v1',JSON.stringify({store:{name:'R2店'},bills:bills,payRecords:[
 {outTradeNo:'R2OT-RESTART',tradeNo:'TR-RESTART',method:'wechat',amount:80,amountFen:8000,status:'已支付未记账',label:'A1',tableId:'tbl-r2'}]}),0,'w',false);
out.save=sv;
const arch=r.archiveOld('pcpos_test_v1',Date.now());
out.archiveOld=arch;
const p1=r.bigPage('pcpos_test_v1','bills',{archive:true,limit:1000,offset:0});
const p2=r.bigPage('pcpos_test_v1','bills',{archive:true,limit:1000,offset:1000});
const pMain=r.bigPage('pcpos_test_v1','bills',{archive:false,limit:1000,offset:0});
out.T146={archiveTotal:p1.total,page1Rows:p1.rows.length,page2Rows:p2.rows.length,
 mainTotal:pMain.total,page1First:p1.rows[0]&&p1.rows[0].id,
 sumPage1:p1.rows.reduce((a,b)=>a+b.paid,0),sumAll1600:16000};
/* T159 waiter: 金额null / 不符 / 正确 / 重复 */
out.T159={};
let c1=r.waiterPayCreate({out_trade_no:'R2W-NULL',table_id:'t1',table_name:'A1',amount_fen:8000,channel:'wechat',emp_no:'001'});
out.T159.createNull=c1;
out.T159.markNull=r.waiterPayMarkPaid('R2W-NULL','TR-NULL',null);
out.T159.getNull=r.waiterPayGet?r.waiterPayGet('R2W-NULL'):null;
let c2=r.waiterPayCreate({out_trade_no:'R2W-MIS',table_id:'t2',table_name:'A2',amount_fen:8000,channel:'wechat',emp_no:'001'});
out.T159.markMismatch=r.waiterPayMarkPaid('R2W-MIS','TR-MIS',7999);
out.T159.markCorrect=r.waiterPayMarkPaid('R2W-MIS','TR-MIS',8000);
out.T159.markDup=r.waiterPayMarkPaid('R2W-MIS','TR-MIS2',8000);
out.T159.markOrphan=r.waiterPayMarkPaid('R2W-NONE','TR-X',8000);
/* T134: 关库重开, payRecords仍在 */
r.close();
r=createDb({dataDir:dir,Database});
const loaded=JSON.parse(r.load('pcpos_test_v1').payload||'{}');
out.T134db={reopenOk:r.ok,payRecords:loaded.payRecords,billsInState:(loaded.bills||[]).length};
const p1b=r.bigPage('pcpos_test_v1','bills',{archive:true,limit:5,offset:0});
out.T146.afterReopenTotal=p1b.total;
r.close();
console.log(JSON.stringify(out,null,1));
