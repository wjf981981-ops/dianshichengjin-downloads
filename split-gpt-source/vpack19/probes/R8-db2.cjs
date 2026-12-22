'use strict';
/* R8补测: T718清理/T747干净目录/KDS吞吐复测(安静时段) */
const fs=require('fs'),os=require('os'),path=require('path');
const APP=path.join(os.homedir(),'workspace/.dscj-build/app');
const BASE=path.join(__dirname,'.r8tmp');fs.mkdirSync(BASE,{recursive:true});
const {DatabaseSync}=require('node:sqlite');
class Database{constructor(f){this.db=new DatabaseSync(f)}
 pragma(s,o){if(/=/.test(s)){try{this.db.exec('PRAGMA '+s)}catch(e){}return}const r=this.db.prepare('PRAGMA '+s).all();if(o&&o.simple){const x=r[0]||{};return x[Object.keys(x)[0]]}return r}
 exec(s){return this.db.exec(s)}
 prepare(s){const st=this.db.prepare(s);return{get:(...a)=>st.get(...a),all:(...a)=>st.all(...a),run:(...a)=>{const r=st.run(...a);return{changes:Number(r.changes),lastInsertRowid:Number(r.lastInsertRowid)}}}}
 transaction(fn){const self=this;const run=(...a)=>{self.db.exec('BEGIN IMMEDIATE');try{const r=fn(...a);self.db.exec('COMMIT');return r}catch(e){try{self.db.exec('ROLLBACK')}catch(_){}throw e}};run.immediate=run;return run}
 async backup(d){this.db.exec("VACUUM INTO '"+String(d).replace(/'/g,"''")+"'")}close(){try{this.db.close()}catch(e){}}}
const {createDb}=require(path.join(APP,'db.js'));
const mk=()=>fs.mkdtempSync(path.join(BASE,'r8b-'));
const R={};
(async()=>{
 // T718: 已读>7天清, 未读不清
 let dir=mk();let r=createDb({dataDir:dir,Database});
 for(let i=0;i<50;i++)r.kdsAddEvent('old-read',{client_order_id:'o1'});
 r.kdsPollEvents(1000);
 for(let i=0;i<50;i++)r.kdsAddEvent('unread',{client_order_id:'o1'});
 const before=r.kdsInfo();
 // 直接把已读事件read_at回拨30天(模拟时间流逝)
 r.close();
 {const d=new Database(path.join(dir,'点石成金.db'));
  d.prepare('UPDATE kds_local_events SET read_at=? WHERE read_at IS NOT NULL').run(Date.now()-30*864e5);d.close();}
 r=createDb({dataDir:dir,Database});
 const prune=r.pruneEventTables(true);
 const after=r.kdsInfo();
 R.T718={before:{events:before.events,unread:before.unreadEvents},prune,
  after:{events:after.events,unread:after.unreadEvents}};
 // KDS吞吐复测 500事件 + 200状态推进
 r.kdsSetState({orders:[{client_order_id:'o1',table_name:'A1',status:'open',
  items:Array.from({length:200},(_,i)=>({client_item_id:'i'+i,name:'菜'+i,qty:1,status:'pending'}))}]});
 let t=Date.now();for(let i=0;i<500;i++)r.kdsAddEvent('urge',{client_order_id:'o1'});
 const evMs=Date.now()-t;
 t=Date.now();let okN=0;for(let i=0;i<200;i++){if(r.kdsItemStatus('o1','i'+i,'cooking','dev','001').ok)okN++}
 const stMs=Date.now()-t;
 t=Date.now();const poll=r.kdsPollEvents(1000);const pollMs=Date.now()-t;
 R.T713={event500Ms:evMs,eventPerSec:Math.round(500/(evMs/1000)),status200Ms:stMs,statusOk:okN,
  pollEvents:poll.events.length,pollMs};
 r.close();
 // T747 干净目录降级
 dir=mk();r=createDb({dataDir:dir,Database});
 r.save('pcpos_v1',JSON.stringify({store:{name:'干净店'}}),0,'w',false);r.close();
 {const d=new Database(path.join(dir,'点石成金.db'));
  d.prepare("UPDATE meta SET v='99' WHERE k='schema_version'").run();d.close();}
 const r2=createDb({dataDir:dir,Database});
 R.T747={ok:r2.ok,error:r2.error||null,dbKept:fs.existsSync(path.join(dir,'点石成金.db')),
  quarantined:fs.readdirSync(dir).filter(n=>n.includes('.损坏-'))};
 if(r2.ok)r2.close();
 console.log(JSON.stringify(R,null,1));
 fs.writeFileSync(path.join(__dirname,'R8-db2-results.json'),JSON.stringify(R,null,1));
})().catch(e=>{console.error(e);process.exit(1)});
