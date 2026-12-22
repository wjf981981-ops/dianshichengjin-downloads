'use strict';
/* R020 点菜宝TCP同帧重发真运行: tools-agent真监听19421, 同一JSON订单发2次计数 */
const fs=require('fs'),os=require('os'),path=require('path'),net=require('net');
const APP=path.join(os.homedir(),'workspace/.dscj-build/app');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'r1-dianbao-'));
const {createToolsAgent}=require(path.join(APP,'tools-agent.js'));
const orders=[];
const agent=createToolsAgent({
 app:{getPath:()=>tmp},shell:{},dialog:{},BrowserWindow:{getAllWindows:()=>[]},
 getWindow:()=>null,onDianbaoOrder:rec=>orders.push(rec)});
(async()=>{
 const r=await agent.dispatch('dianbaoStart',{mode:'tcp',port:19421});
 console.log('start',JSON.stringify(r).slice(0,200));
 const frame=JSON.stringify({cmd:'order',device:'db1',table:'A1',
  orderId:'DB-R1-001',items:[{name:'回锅肉',qty:1,price:42}]})+'\n';
 const sendOnce=()=>new Promise((res,rej)=>{
  const s=net.connect(19421,'127.0.0.1',()=>{s.write(frame);
   setTimeout(()=>{s.end();res()},300)});
  s.on('error',rej)});
 await sendOnce();await sendOnce();
 await new Promise(r=>setTimeout(r,500));
 console.log('orders received=',orders.length,JSON.stringify(orders).slice(0,400));
 console.log('state orders=',agent.dianbaoState().orders.length);
 await agent.dispatch('dianbaoStop',{});
 agent.shutdown();process.exit(0);
})().catch(e=>{console.error(e);process.exit(1)});
