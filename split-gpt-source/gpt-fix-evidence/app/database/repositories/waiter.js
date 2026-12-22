'use strict';
/* split-deep: 原 db.js 第2870-3123行逐字切分 (服务员快照/订单/支付单)
   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */
function __fsc1264(L){
L.prev=(L.__up.__up.ctx.db.prepare('SELECT op_id FROM waiter_ops WHERE op_id=?').get(L.__up.oid));
if(L.prev){L.__up.dup=true;return {__r:1,v:undefined}}
L.__up.__up.ctx.db.prepare('INSERT INTO waiter_ops(op_id,type,table_id,table_name,emp_no,event_id,json,created_at) VALUES(?,?,?,?,?,NULL,?,?)')
        .run(L.__up.oid,'order',String(L.__up.o.table_id||''),String(L.__up.o.table_name||''),String(L.__up.o.emp_no||''),
          JSON.stringify({items:L.__up.items,people:L.__up.o.people||0,order_note:L.__up.o.order_note||''}),L.__up.now);
L.__up.__up.ctx.db.prepare(`INSERT INTO kds_local_orders(client_order_id,status,table_name,store_name,urge_count,urged_at,json,created_at,updated_at,checked_out_at) VALUES(?,'open',?,'',0,NULL,?,?,?,NULL) ON CONFLICT(client_order_id) DO UPDATE SET json=excluded.json,updated_at=excluded.updated_at`)
        .run(L.__up.oid,String(L.__up.o.table_name||''),JSON.stringify({client_order_id:L.__up.oid,tableId:L.__up.o.table_id,table_no:L.__up.o.table_name,source:'服务员点餐',emp_no:L.__up.o.emp_no,emp_name:L.__up.o.emp_name,people:L.__up.o.people||0,order_note:L.__up.o.order_note||''}),L.__up.now,L.__up.now);
L.up=(L.__up.__up.ctx.db.prepare(`INSERT INTO kds_local_items(client_order_id,client_item_id,name,qty,status,present,json,updated_at) VALUES(?,?,?,?, 'pending',1,?,?) ON CONFLICT(client_order_id,client_item_id) DO UPDATE SET qty=excluded.qty,json=excluded.json,updated_at=excluded.updated_at`));
}
function __fsc1265(L){
L.__up.items.forEach((it,i)=>{const iid=String(it.key||it.client_item_id||(L.__up.oid+':'+i));
        /* 审计189横扫负数: 负/非有限数量价钱不落库(数量兜底1, 价钱兜底0) */
        const _q=(isFinite(+it.qty)&&+it.qty>0)?+it.qty:1;
        const _pr=(isFinite(+it.price)&&+it.price>0)?+it.price:0;
        L.up.run(L.__up.oid,iid,String(it.name||''),_q,JSON.stringify({key:iid,client_item_id:iid,dishId:it.dishId||'',name:it.name||'',qty:_q,price:_pr,note:it.note||'',cat:it.cat||'',tableId:L.__up.o.table_id,table_no:L.__up.o.table_name,status:'pending',waitCall:!!it.waitCall,
          data:{key:iid,dishId:it.dishId||'',note:it.note||'',cat:it.cat||'',tableId:L.__up.o.table_id,table_no:L.__up.o.table_name,waitCall:!!it.waitCall}}),L.__up.now)});
}
function __fsc1266(L){
L.ev=(L.__up.__up.ctx.db.prepare('INSERT INTO kds_local_events(type,client_order_id,client_item_id,device_id,json,created_at,read_at) VALUES(?,?,?,?,?,?,NULL)')
        .run('waiter-order',L.__up.oid,'',String(L.__up.o.device_id||''),JSON.stringify({type:'waiter-order',op_id:L.__up.oid,client_order_id:L.__up.oid,tableId:L.__up.o.table_id,table_no:L.__up.o.table_name,emp_no:L.__up.o.emp_no,emp_name:L.__up.o.emp_name,people:L.__up.o.people||0,order_note:L.__up.o.order_note||'',items:L.__up.items}),L.__up.now));
L.__up.__up.ctx.db.prepare('UPDATE waiter_ops SET event_id=? WHERE op_id=?').run(Number(L.ev.lastInsertRowid),L.__up.oid);
}
function __fsd1263(Lup,__this,__args){var L={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc1264,__fsc1265,__fsc1266];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp1262(L){return (()=>__fsd1263(L,L.__this,L.__args))}
function __fsc1267(L){
L.now=(Date.now());
L.oid=(String(L.o.client_order_id||('waiter-'+L.now)));
L.items=((Array.isArray(L.o.items)?L.o.items:[]).slice(0,200));
L.dup=(false);
L.tx=((L.__up.writeTx)(__fsp1262(L)));
L.tx();
return {__r:1,v:({ok:true,client_order_id:L.oid,op_id:L.oid,duplicate:L.dup,stage:1})}
}
function __fsc1272(L){
return {__r:1,v:({ok:false,error:String((L.e&&L.e.message)||L.e)})}
}
function __fsc1276(L){
try{var __fshs1269=[__fsc1267],__fso1268=null;for(var __fsi1270=0;__fsi1270<__fshs1269.length;__fsi1270++){__fso1268=__fshs1269[__fsi1270](L);if(__fso1268)break}if(__fso1268){if(__fso1268.__r)return __fso1268;}}catch(__fse1271){L.e=__fse1271;var __fshs1274=[__fsc1272],__fso1273=null;for(var __fsi1275=0;__fsi1275<__fshs1274.length;__fsi1275++){__fso1273=__fshs1274[__fsi1275](L);if(__fso1273)break}if(__fso1273){if(__fso1273.__r)return __fso1273;}}
}
function __fsd1261(Lup,__this,__args,o){var L={__up:Lup,__this:__this,__args:__args};L.o=o;var __hs=[__fsc1276];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc1278(L){
if(L.qty!=null&&L.qty!==''&&(!isFinite(+L.qty)||+L.qty<0))return {__r:1,v:(0)}
L.n=(0);
}
function __fsc1279(L){
L.tx=(L.__up.writeTx(()=>{
      const oid='tbl-'+String(L.tableId||'');
      const rows=L.__up.ctx.db.prepare('SELECT client_item_id,qty,status,json FROM kds_local_items WHERE client_order_id=? AND client_item_id=?')
        .all(oid,String(L.itemKey));
      const now=Date.now();
      for(L.r of rows){
        const j=L.__up.kdsParse(L.r.json,{});
        j.data=Object.assign({},(j.data&&typeof j.data==='object')?j.data:{});
        const cur=Number(j.qty!=null?j.qty:(j.data.qty!=null?j.data.qty:L.r.qty))||0;
        const rq=parseInt(L.qty,10)||0;
        if(rq>0&&cur>rq){
          const left=Math.round((cur-rq)*1000)/1000;
          const retQty=(Number(j.returnedQty||j.data.returnedQty)||0)+rq;
          j.qty=left;j.data.qty=left;
          j.returnedQty=retQty;j.data.returnedQty=retQty;
          j.returnReason=L.reason;j.data.returnReason=L.reason;
          delete j.returned;delete j.data.returned;
          const st=j.status||L.r.status||'pending';
          L.__up.ctx.db.prepare('UPDATE kds_local_items SET json=?,qty=?,status=?,updated_at=? WHERE client_order_id=? AND client_item_id=?')
            .run(JSON.stringify(j),left,st,now,oid,L.r.client_item_id);
        }else{
          j.status='returned';j.data.status='returned';
          j.returned=true;j.data.returned=true;
          j.returnReason=L.reason;j.data.returnReason=L.reason;
          L.__up.ctx.db.prepare('UPDATE kds_local_items SET json=?,status=?,updated_at=? WHERE client_order_id=? AND client_item_id=?')
            .run(JSON.stringify(j),'returned',now,oid,L.r.client_item_id);
        }
      }
      L.n=rows.length;
      }));
L.tx();
return {__r:1,v:(L.n)}
}
function __fsc1284(L){
return {__r:1,v:(0)}
}
function __fsc1288(L){
try{var __fshs1281=[__fsc1278,__fsc1279],__fso1280=null;for(var __fsi1282=0;__fsi1282<__fshs1281.length;__fsi1282++){__fso1280=__fshs1281[__fsi1282](L);if(__fso1280)break}if(__fso1280){if(__fso1280.__r)return __fso1280;}}catch(__fse1283){L.e=__fse1283;var __fshs1286=[__fsc1284],__fso1285=null;for(var __fsi1287=0;__fsi1287<__fshs1286.length;__fsi1287++){__fso1285=__fshs1286[__fsi1287](L);if(__fso1285)break}if(__fso1285){if(__fso1285.__r)return __fso1285;}}
}
function __fsd1277(Lup,__this,__args,tableId,itemKey,qty,reason){var L={__up:Lup,__this:__this,__args:__args};L.tableId=tableId;L.itemKey=itemKey;L.qty=qty;L.reason=reason;var __hs=[__fsc1288];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc1292(L){
L._sess=(String((L.__up.o.payload&&L.__up.o.payload.opened_at)||''));
L._amt=(+((L.__up.o.payload&&L.__up.o.payload.amount)||0));
L._rows=(L.__up.__up.ctx.db.prepare("SELECT json,created_at FROM waiter_ops WHERE type='checkout-record' AND table_id=? ORDER BY created_at DESC LIMIT 5").all(String(L.__up.o.table_id||'')));
}
function __fsc1293(L){
for(L._r of L._rows){
          const _j=L.__up.__up.kdsParse(L._r.json,{});
          const _sameAmt=Math.abs((+_j.amount||0)-L._amt)<0.005;
          if(!_sameAmt)continue;
          if(L._sess&&String(_j.opened_at||'')===L._sess){L.__up.alreadyRecorded=true;break}
          if(!L._sess&&!_j.opened_at&&L.__up.now-(L._r.created_at||0)<120000){L.__up.alreadyRecorded=true;break}
        }
if(L.__up.alreadyRecorded)return {__r:1,v:undefined}
}
function __fsc1297(L){
L._oid=('tbl-'+String(L.__up.o.table_id||''));
L._row=(L.__up.__up.ctx.db.prepare('SELECT json,urge_count FROM kds_local_orders WHERE client_order_id=?').get(L._oid));
if(L._row){const _j=L.__up.__up.kdsParse(L._row.json,{});_j.urge_count=(L._row.urge_count||0)+1;
          _j.urged_at=L.__up.now;_j.urgent=true;_j.urged=true;
          L.__up.__up.ctx.db.prepare('UPDATE kds_local_orders SET urge_count=?,urged_at=?,json=?,updated_at=? WHERE client_order_id=?')
            .run(_j.urge_count,L.__up.now,JSON.stringify(_j),L.__up.now,L._oid);
          L.__up.__up.waiterKitchenMark(L.__up.o.table_id,'',{urged:true})}
}
function __fsc1301(L){
if(L.__up.type==='urge')L.__up.__up.waiterKitchenMark(L.__up.o.table_id,L.itemKey,{urged:true});
      else if(L.__up.type==='wait')L.__up.__up.waiterKitchenMark(L.__up.o.table_id,L.itemKey||'',{waitCall:!!(L.__up.o.payload&&L.__up.o.payload.on),called:false});
      else if(L.__up.type==='call')L.__up.__up.waiterKitchenMark(L.__up.o.table_id,L.itemKey||'',{waitCall:false,called:true});
      else if(L.__up.type==='return'&&L.itemKey)L.__up.__up.waiterKitchenReturn(L.__up.o.table_id,L.itemKey,L.__up.o.payload&&L.__up.o.payload.qty,String((L.__up.o.payload&&L.__up.o.payload.reason)||''));
}
function __fsc1305(L){
L.prev=(L.__up.__up.ctx.db.prepare('SELECT op_id,event_id FROM waiter_ops WHERE op_id=?').get(L.__up.oid));
if(L.prev){L.__up.dup=true;L.__up.eventId=L.prev.event_id||0;return {__r:1,v:undefined}}
if(L.__up.type==='checkout-record'){var __fshs1295=[__fsc1292,__fsc1293],__fso1294=null;for(var __fsi1296=0;__fsi1296<__fshs1295.length;__fsi1296++){__fso1294=__fshs1295[__fsi1296](L);if(__fso1294)break}if(__fso1294){if(__fso1294.__r)return __fso1294;}}
L.payload=(Object.assign({},L.__up.o.payload||{},{type:'waiter-'+L.__up.type,op_id:L.__up.oid,tableId:L.__up.o.table_id,table_no:L.__up.o.table_name,emp_no:L.__up.o.emp_no,emp_name:L.__up.o.emp_name}));
L.ev=(L.__up.__up.ctx.db.prepare('INSERT INTO kds_local_events(type,client_order_id,client_item_id,device_id,json,created_at,read_at) VALUES(?,?,?,?,?,?,NULL)')
        .run('waiter-'+L.__up.type,L.__up.oid,String((L.__up.o.payload&&L.__up.o.payload.item_key)||''),String(L.__up.o.device_id||''),JSON.stringify(L.payload),L.__up.now));
L.__up.eventId=Number(L.ev.lastInsertRowid);
}
function __fsc1306(L){
L.__up.__up.ctx.db.prepare('INSERT INTO waiter_ops(op_id,type,table_id,table_name,emp_no,event_id,json,created_at) VALUES(?,?,?,?,?,?,?,?)')
        .run(L.__up.oid,L.__up.type,String(L.__up.o.table_id||''),String(L.__up.o.table_name||''),String(L.__up.o.emp_no||''),L.__up.eventId,JSON.stringify(L.payload),L.__up.now);
L.itemKey=(L.__up.o.payload&&L.__up.o.payload.item_key);
}
function __fsc1307(L){
if(L.__up.type==='urge'&&!L.itemKey){var __fshs1299=[__fsc1297],__fso1298=null;for(var __fsi1300=0;__fsi1300<__fshs1299.length;__fsi1300++){__fso1298=__fshs1299[__fsi1300](L);if(__fso1298)break}if(__fso1298){if(__fso1298.__r)return __fso1298;}}else{var __fshs1303=[__fsc1301],__fso1302=null;for(var __fsi1304=0;__fsi1304<__fshs1303.length;__fsi1304++){__fso1302=__fshs1303[__fsi1304](L);if(__fso1302)break}if(__fso1302){if(__fso1302.__r)return __fso1302;}}
}
function __fsd1291(Lup,__this,__args){var L={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc1305,__fsc1306,__fsc1307];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp1290(L){return (()=>__fsd1291(L,L.__this,L.__args))}
function __fsc1308(L){
L.now=(Date.now());
L.oid=(String(L.o.op_id||('wop-'+L.now+'-'+Math.random().toString(36).slice(2,8))));
L.type=(String(L.o.type||''));
if(!L.type)return {__r:1,v:({ok:false,error:'missing type'})}
if(!['order','open','delete-new','urge','wait','call','move','return','checkout-record'].includes(L.type))
      return {__r:1,v:({ok:false,error:'bad_type'})}
if(L.type==='checkout-record'&&!(isFinite(+((L.o.payload&&L.o.payload.amount)))&&+L.o.payload.amount>0))
      return {__r:1,v:({ok:false,error:'bad_amount'})}
}
function __fsc1309(L){
if(L.type==='return'&&L.o.payload&&L.o.payload.qty!=null&&L.o.payload.qty!==''&&
       (!isFinite(+L.o.payload.qty)||+L.o.payload.qty<0))return {__r:1,v:({ok:false,error:'bad_qty'})}
L.dup=(false);L.eventId=(0);L.alreadyRecorded=(false);
L.tx=((L.__up.writeTx)(__fsp1290(L)));
L.tx();
if(L.alreadyRecorded)return {__r:1,v:({ok:false,error:'already_recorded',op_id:L.oid})}
return {__r:1,v:({ok:true,op_id:L.oid,duplicate:L.dup,event_id:L.eventId,stage:1})}
}
function __fsc1314(L){
return {__r:1,v:({ok:false,error:String((L.e&&L.e.message)||L.e)})}
}
function __fsc1318(L){
try{var __fshs1311=[__fsc1308,__fsc1309],__fso1310=null;for(var __fsi1312=0;__fsi1312<__fshs1311.length;__fsi1312++){__fso1310=__fshs1311[__fsi1312](L);if(__fso1310)break}if(__fso1310){if(__fso1310.__r)return __fso1310;}}catch(__fse1313){L.e=__fse1313;var __fshs1316=[__fsc1314],__fso1315=null;for(var __fsi1317=0;__fsi1317<__fshs1316.length;__fsi1317++){__fso1315=__fshs1316[__fsi1317](L);if(__fso1315)break}if(__fso1315){if(__fso1315.__r)return __fso1315;}}
}
function __fsd1289(Lup,__this,__args,o){var L={__up:Lup,__this:__this,__args:__args};L.o=o;var __hs=[__fsc1318];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc1320(L){
L.now=(Date.now());
if (!L.force && L.now - L.__up.ctx._lastPruneAt < 3600e3) return {__r:1,v:({ ok: true, skipped: true })}
L.__up.ctx._lastPruneAt = L.now;
L.cap=(Math.max(1, (L.opts && +L.opts.unreadCap) || L.__up.ctx.KDS_UNREAD_CAP));
L.ageDays=(Math.max(1, (L.opts && +L.opts.unreadMaxAgeDays) || L.__up.ctx.KDS_UNREAD_MAX_AGE_DAYS));
}
function __fsc1321(L){
L.tx=(L.__up.writeTx(() => {
        var r1 = L.__up.ctx.db.prepare('DELETE FROM kds_local_events WHERE read_at IS NOT NULL AND read_at<?').run(L.now - 7 * 86400e3);
        var rU1 = L.__up.ctx.db.prepare('DELETE FROM kds_local_events WHERE read_at IS NULL AND created_at<? ' +
          'AND (claimed_until IS NULL OR claimed_until<=?)').run(L.now - L.ageDays * 86400e3, L.now);
        var rU2 = L.__up.ctx.db.prepare('DELETE FROM kds_local_events WHERE read_at IS NULL ' +
          'AND (claimed_until IS NULL OR claimed_until<=?) AND id NOT IN ' +
          '(SELECT id FROM kds_local_events WHERE read_at IS NULL ORDER BY id DESC LIMIT ?)').run(L.now, L.cap);
        var unreadLeft = L.__up.ctx.db.prepare('SELECT COUNT(*) c FROM kds_local_events WHERE read_at IS NULL').get().c || 0;
        var r2 = L.__up.ctx.db.prepare('DELETE FROM waiter_ops WHERE created_at<?').run(L.now - 30 * 86400e3);
        var r3 = L.__up.ctx.db.prepare("DELETE FROM waiter_pay_orders WHERE status='paid' AND paid_at IS NOT NULL AND paid_at<?").run(L.now - 180 * 86400e3);
        L.__up.ctx.db.prepare("DELETE FROM kds_local_items WHERE client_order_id IN (SELECT client_order_id FROM kds_local_orders WHERE status='checked_out' AND checked_out_at IS NOT NULL AND checked_out_at<?)").run(L.now - 30 * 86400e3);
        var r4 = L.__up.ctx.db.prepare("DELETE FROM kds_local_orders WHERE status='checked_out' AND checked_out_at IS NOT NULL AND checked_out_at<?").run(L.now - 30 * 86400e3);
        L.pruneEventTables._last = { events: r1.changes || 0, ops: r2.changes || 0,
          payOrders: r3.changes || 0, kdsOrders: r4.changes || 0, at: L.now,
          unreadExpired: rU1.changes || 0, unreadCapped: rU2.changes || 0,
          unreadLeft, unreadCap: L.cap };
      }));
L.tx();
return {__r:1,v:(Object.assign({ ok: true }, L.pruneEventTables._last))}
}
function __fsc1326(L){
return {__r:1,v:({ ok: false, error: String((L.e && L.e.message) || L.e) })}
}
function __fsc1330(L){
try{var __fshs1323=[__fsc1320,__fsc1321],__fso1322=null;for(var __fsi1324=0;__fsi1324<__fshs1323.length;__fsi1324++){__fso1322=__fshs1323[__fsi1324](L);if(__fso1322)break}if(__fso1322){if(__fso1322.__r)return __fso1322;}}catch(__fse1325){L.e=__fse1325;var __fshs1328=[__fsc1326],__fso1327=null;for(var __fsi1329=0;__fsi1329<__fshs1328.length;__fsi1329++){__fso1327=__fshs1328[__fsi1329](L);if(__fso1327)break}if(__fso1327){if(__fso1327.__r)return __fso1327;}}
}
function __fsd1319(Lup,__this,__args,force,opts){var L={__up:Lup,__this:__this,__args:__args};L.force=force;L.opts=opts;var __hs=[__fsc1330];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc1332(L){
L.r=(L.__up.ctx.db.prepare('SELECT * FROM waiter_ops WHERE op_id=?').get(L.id));
if(!L.r)return {__c:1}
if(L.empNo!=null&&String(L.r.emp_no||'')!==String(L.empNo))return {__c:1}
L.stage=(1);
L.ev=(L.r.event_id?L.__up.ctx.db.prepare('SELECT read_at FROM kds_local_events WHERE id=?').get(L.r.event_id):null);
if(L.ev&&L.ev.read_at)L.stage=2;
      else if(L.r.event_id&&!L.ev)L.stage=2;
}
function __fsc1333(L){
if(L.stage>=2&&['order','urge','wait','call','return'].includes(L.r.type)){
        const tbl=L.__up.ctx.db.prepare('SELECT updated_at FROM kds_local_orders WHERE client_order_id=?').get('tbl-'+L.r.table_id);
        if(tbl&&tbl.updated_at>=L.r.created_at){
          if(L.r.type==='order'){
            const payload=L.__up.kdsParse(L.r.json,{});
            const keys=(payload.items||[]).map(it=>String(it.key||it.client_item_id||'')).filter(Boolean);
            const hit=keys.length?L.__up.ctx.db.prepare('SELECT COUNT(*) c FROM kds_local_items WHERE client_order_id=? AND present=1 AND client_item_id IN ('+keys.map(()=>'?').join(',')+')').get('tbl-'+L.r.table_id,...keys):null;
            if(hit&&hit.c>0)L.stage=3;
          }else L.stage=3;
        }
      }
L.out.push({op_id:L.id,type:L.r.type,table_id:L.r.table_id,stage:L.stage,created_at:L.r.created_at});
}
function __fsc1337(L){
L.list=((Array.isArray(L.ids)?L.ids:[]).slice(0,50).map(String).filter(Boolean));
L.out=([]);
for(L.id of L.list){var __fshs1335=[__fsc1332,__fsc1333],__fso1334=null;for(var __fsi1336=0;__fsi1336<__fshs1335.length;__fsi1336++){__fso1334=__fshs1335[__fsi1336](L);if(__fso1334)break}if(__fso1334){if(__fso1334.__r)return __fso1334;if(__fso1334.__b)break;if(__fso1334.__c)continue;}}
return {__r:1,v:({ok:true,ops:L.out})}
}
function __fsc1342(L){
return {__r:1,v:({ok:false,error:String((L.e&&L.e.message)||L.e),ops:[]})}
}
function __fsc1346(L){
try{var __fshs1339=[__fsc1337],__fso1338=null;for(var __fsi1340=0;__fsi1340<__fshs1339.length;__fsi1340++){__fso1338=__fshs1339[__fsi1340](L);if(__fso1338)break}if(__fso1338){if(__fso1338.__r)return __fso1338;}}catch(__fse1341){L.e=__fse1341;var __fshs1344=[__fsc1342],__fso1343=null;for(var __fsi1345=0;__fsi1345<__fshs1344.length;__fsi1345++){__fso1343=__fshs1344[__fsi1345](L);if(__fso1343)break}if(__fso1343){if(__fso1343.__r)return __fso1343;}}
}
function __fsd1331(Lup,__this,__args,ids,empNo){var L={__up:Lup,__this:__this,__args:__args};L.ids=ids;L.empNo=empNo;var __hs=[__fsc1346];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc1350(L){
L.openedAt=(String((L.__up.o.json && L.__up.o.json.opened_at) || L.__up.o.opened_at || ''));
L.paidRows=(L.__up.__up.ctx.db.prepare("SELECT out_trade_no,amount_fen,emp_no,json,paid_at FROM waiter_pay_orders WHERE table_id=? AND status='paid' AND amount_fen=? ORDER BY paid_at DESC,rowid DESC LIMIT 20").all(L.tableId, L.__up.o.amount_fen | 0));
for (L.pr of L.paidRows) {
            let prOpened = '';
            try { prOpened = String((JSON.parse(L.pr.json || '{}') || {}).opened_at || ''); } catch (e) {}
            const sameCycle = L.openedAt && prOpened ? L.openedAt === prOpened
              : !!(L.pr.paid_at && L.__up.now - L.pr.paid_at < 12 * 3600e3);
            if (sameCycle) {
              L.__up.out = { ok: false, error: 'already_paid', duplicate: true, already_paid: true,
                out_trade_no: L.pr.out_trade_no, status: 'paid', amount_fen: L.pr.amount_fen,
                table_id: L.tableId, emp_no: L.pr.emp_no || '' };
              return {__r:1,v:undefined}
            }
          }
L.pend=(L.__up.__up.ctx.db.prepare("SELECT out_trade_no,status,amount_fen,table_id,emp_no FROM waiter_pay_orders WHERE table_id=? AND status='pending' ORDER BY created_at DESC,rowid DESC LIMIT 1").get(L.tableId));
}
function __fsc1351(L){
if (L.pend) { L.__up.out = { ok: true, duplicate: true, reused_pending: true, out_trade_no: L.pend.out_trade_no, status: L.pend.status, amount_fen: L.pend.amount_fen, table_id: L.pend.table_id, emp_no: L.pend.emp_no || '' }; return {__r:1,v:undefined} }
}
function __fsc1355(L){
L.cur=(L.__up.__up.ctx.db.prepare('SELECT out_trade_no,status,amount_fen,table_id,emp_no FROM waiter_pay_orders WHERE out_trade_no=?').get(String(L.__up.o.out_trade_no)));
if (L.cur) { L.__up.out = { ok: true, duplicate: true, out_trade_no: L.cur.out_trade_no, status: L.cur.status, amount_fen: L.cur.amount_fen, table_id: L.cur.table_id, emp_no: L.cur.emp_no || '' }; return {__r:1,v:undefined} }
L.tableId=(String(L.__up.o.table_id || ''));
if(L.tableId){var __fshs1353=[__fsc1350,__fsc1351],__fso1352=null;for(var __fsi1354=0;__fsi1354<__fshs1353.length;__fsi1354++){__fso1352=__fshs1353[__fsi1354](L);if(__fso1352)break}if(__fso1352){if(__fso1352.__r)return __fso1352;}}
L.__up.__up.ctx.db.prepare("INSERT INTO waiter_pay_orders(out_trade_no,table_id,table_name,amount_fen,status,channel,trade_no,emp_no,json,created_at,paid_at) VALUES(?,?,?,?, 'pending',?,'',?,?,?,NULL)")
          .run(String(L.__up.o.out_trade_no), L.tableId, String(L.__up.o.table_name || ''), L.__up.o.amount_fen | 0, String(L.__up.o.channel || ''), String(L.__up.o.emp_no || ''), JSON.stringify(L.__up.o.json || {}), L.__up.now);
}
function __fsc1356(L){
L.__up.out = { ok: true, duplicate: false, out_trade_no: String(L.__up.o.out_trade_no), status: 'pending', amount_fen: L.__up.o.amount_fen | 0, table_id: L.tableId, emp_no: String(L.__up.o.emp_no || '') };
}
function __fsd1349(Lup,__this,__args){var L={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc1355,__fsc1356];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp1348(L){return (()=>__fsd1349(L,L.__this,L.__args))}
function __fsc1357(L){
if (!L.o || !L.o.out_trade_no) return {__r:1,v:({ ok: false, error: 'missing out_trade_no' })}
if (!Number.isInteger(+L.o.amount_fen) || +L.o.amount_fen <= 0 ||
          typeof L.o.amount_fen === 'boolean')
        return {__r:1,v:({ ok: false, error: 'bad_amount' })}
L.o = Object.assign({}, L.o, { amount_fen: +L.o.amount_fen });
L.now=(Date.now());
L.out=(null);
L.tx=((L.__up.writeTx)(__fsp1348(L)));
L.tx();
return {__r:1,v:(L.out)}
}
function __fsc1362(L){
return {__r:1,v:({ ok: false, error: String((L.e && L.e.message) || L.e) })}
}
function __fsc1366(L){
try{var __fshs1359=[__fsc1357],__fso1358=null;for(var __fsi1360=0;__fsi1360<__fshs1359.length;__fsi1360++){__fso1358=__fshs1359[__fsi1360](L);if(__fso1358)break}if(__fso1358){if(__fso1358.__r)return __fso1358;}}catch(__fse1361){L.e=__fse1361;var __fshs1364=[__fsc1362],__fso1363=null;for(var __fsi1365=0;__fsi1365<__fshs1364.length;__fsi1365++){__fso1363=__fshs1364[__fsi1365](L);if(__fso1363)break}if(__fso1363){if(__fso1363.__r)return __fso1363;}}
}
function __fsd1347(Lup,__this,__args,o){var L={__up:Lup,__this:__this,__args:__args};L.o=o;var __hs=[__fsc1366];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc1370(L){
L.o=(L.__up.__up.ctx.db.prepare('SELECT * FROM waiter_pay_orders WHERE out_trade_no=?').get(String(L.__up.no||'')));
L.anomaly=((type,extra)=>{const ex=L.__up.__up.ctx.db.prepare('SELECT id FROM kds_local_events WHERE type=? AND client_order_id=?').get(type,String(L.__up.no||''));if(!ex)L.__up.__up.ctx.db.prepare('INSERT INTO kds_local_events(type,client_order_id,client_item_id,device_id,json,created_at,read_at) VALUES(?,?,?,?,?,?,NULL)').run(type,String(L.__up.no||''),'','',JSON.stringify(Object.assign({type:type,out_trade_no:String(L.__up.no||''),trade_no:String(L.__up.tradeNo||'')},extra||{})),L.__up.now);});
if(!L.o){L.anomaly('pay-orphan-notify',{amount_fen:L.__up.amountFen==null?null:L.__up.amountFen});L.__up.out={ok:false,error:'order_not_found',changed:false};return {__r:1,v:undefined}}
if(L.__up.amountFen==null||!isFinite(+L.__up.amountFen)){L.anomaly('pay-amount-missing',{amount_fen:null,order_amount_fen:L.o.amount_fen,tableId:L.o.table_id,table_no:L.o.table_name,emp_no:L.o.emp_no});L.__up.out={ok:false,error:'amount_missing',changed:false,amount_fen:L.o.amount_fen};return {__r:1,v:undefined}}
if(Math.round(+L.__up.amountFen)!==L.o.amount_fen){L.anomaly('pay-amount-mismatch',{amount_fen:Math.round(+L.__up.amountFen),order_amount_fen:L.o.amount_fen,tableId:L.o.table_id,table_no:L.o.table_name,emp_no:L.o.emp_no});L.__up.out={ok:false,error:'amount_mismatch',changed:false,amount_fen:L.o.amount_fen};return {__r:1,v:undefined}}
if(L.o.status==='paid'){L.__up.out={ok:true,changed:false,already_paid:true,amount_fen:L.o.amount_fen};return {__r:1,v:undefined}}
}
function __fsc1371(L){
L.r=(L.__up.__up.ctx.db.prepare("UPDATE waiter_pay_orders SET status='paid',trade_no=?,paid_at=? WHERE out_trade_no=? AND status!='paid'").run(String(L.__up.tradeNo||''),L.__up.now,String(L.__up.no||'')));
if(L.r.changes)L.__up.__up.ctx.db.prepare('INSERT INTO kds_local_events(type,client_order_id,client_item_id,device_id,json,created_at,read_at) VALUES(?,?,?,?,?,?,NULL)').run('waiter-paid',String(L.__up.no),'','',JSON.stringify({type:'waiter-paid',out_trade_no:String(L.__up.no),tableId:L.o.table_id,table_no:L.o.table_name,amount_fen:L.o.amount_fen,trade_no:String(L.__up.tradeNo||''),emp_no:L.o.emp_no}),L.__up.now);
L.__up.out={ok:true,changed:!!L.r.changes,amount_fen:L.o.amount_fen};
}
function __fsd1369(Lup,__this,__args){var L={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc1370,__fsc1371];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp1368(L){return (()=>__fsd1369(L,L.__this,L.__args))}
function __fsc1372(L){
L.now=(Date.now());
L.out=(null);
L.tx=((L.__up.writeTx)(__fsp1368(L)));
L.tx();
return {__r:1,v:(L.out)}
}
function __fsc1377(L){
return {__r:1,v:({ok:false,error:String((L.e&&L.e.message)||L.e)})}
}
function __fsc1381(L){
try{var __fshs1374=[__fsc1372],__fso1373=null;for(var __fsi1375=0;__fsi1375<__fshs1374.length;__fsi1375++){__fso1373=__fshs1374[__fsi1375](L);if(__fso1373)break}if(__fso1373){if(__fso1373.__r)return __fso1373;}}catch(__fse1376){L.e=__fse1376;var __fshs1379=[__fsc1377],__fso1378=null;for(var __fsi1380=0;__fsi1380<__fshs1379.length;__fsi1380++){__fso1378=__fshs1379[__fsi1380](L);if(__fso1378)break}if(__fso1378){if(__fso1378.__r)return __fso1378;}}
}
function __fsd1367(Lup,__this,__args,no,tradeNo,amountFen){var L={__up:Lup,__this:__this,__args:__args};L.no=no;L.tradeNo=tradeNo;L.amountFen=amountFen;var __hs=[__fsc1381];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc1382(L){
L.waiterSetSnapshot=function waiterSetSnapshot(snap){try{L.ctx.db.prepare("INSERT INTO waiter_snapshot(id,json,updated_at) VALUES(1,?,?) ON CONFLICT(id) DO UPDATE SET json=excluded.json,updated_at=excluded.updated_at").run(JSON.stringify(snap||{}),Date.now());return{ok:true}}catch(e){return{ok:false,error:String((e&&e.message)||e)}}};
L.waiterGetSnapshot=function waiterGetSnapshot(){try{const r=L.ctx.db.prepare('SELECT json,updated_at FROM waiter_snapshot WHERE id=1').get();return{ok:true,snapshot:r?L.kdsParse(r.json,{}):{},updated_at:r?r.updated_at:0}}catch(e){return{ok:false,error:String((e&&e.message)||e),snapshot:{}}}};
L.waiterAddOrder=function waiterAddOrder(o){return __fsd1261(L,this,arguments,o)};
}
function __fsc1383(L){
L.waiterKitchenMark=function waiterKitchenMark(tableId,itemKey,patch){
    try{
      patch=(patch&&typeof patch==='object')?patch:{};
      /* 审计189横扫状态/事务: patch.status 白名单外不落库; 多行标记同一事务
         (waiterOpAdd 内调用时 writeTx 可重入同事务) */
      let n=0;
      const tx=L.writeTx(()=>{
        const oid='tbl-'+String(tableId||'');
        const rows=itemKey
          ? L.ctx.db.prepare('SELECT client_item_id,json,status FROM kds_local_items WHERE client_order_id=? AND client_item_id=?').all(oid,String(itemKey))
          : L.ctx.db.prepare('SELECT client_item_id,json,status FROM kds_local_items WHERE client_order_id=? AND present=1').all(oid);
        const now=Date.now();
        for(L.r of rows){
          const j=L.kdsParse(L.r.json,{});
          j.data=Object.assign({},(j.data&&typeof j.data==='object')?j.data:{});
          for(L.k of Object.keys(patch)){j[L.k]=patch[L.k];j.data[L.k]=patch[L.k]}
          if(patch.urged)L.kdsMarkItemUrged(j);
          let st=String(patch.status||j.status||L.r.status||'pending');
          if(!L.ctx.KDS_ITEM_STATUSES[st]){st=L.ctx.KDS_ITEM_STATUSES[L.r.status]?L.r.status:'pending';j.status=st;j.data.status=st}
          L.ctx.db.prepare('UPDATE kds_local_items SET json=?,status=?,updated_at=? WHERE client_order_id=? AND client_item_id=?')
            .run(JSON.stringify(j),st,now,oid,L.r.client_item_id);
        }
        n=rows.length;
      });tx();
      return n;
    }catch(e){return 0}
  };
L.waiterKitchenReturn=function waiterKitchenReturn(tableId,itemKey,qty,reason){return __fsd1277(L,this,arguments,tableId,itemKey,qty,reason)};
L.waiterOpAdd=function waiterOpAdd(o){return __fsd1289(L,this,arguments,o)};
L.pruneEventTables=function pruneEventTables(force,opts){return __fsd1319(L,this,arguments,force,opts)};
L.waiterOpStatus=function waiterOpStatus(ids,empNo){return __fsd1331(L,this,arguments,ids,empNo)};
L.waiterPayCreate=function waiterPayCreate(o){return __fsd1347(L,this,arguments,o)};
}
function __fsc1384(L){
L.waiterPayGet=function waiterPayGet(no){try{const r=L.ctx.db.prepare('SELECT * FROM waiter_pay_orders WHERE out_trade_no=?').get(String(no||''));return{ok:true,order:r||null}}catch(e){return{ok:false,error:String((e&&e.message)||e),order:null}}};
L.waiterPayMarkPaid=function waiterPayMarkPaid(no,tradeNo,amountFen){return __fsd1367(L,this,arguments,no,tradeNo,amountFen)};
}
function __fsc1385(L){
L.kdsMarkItemUrged=((...a) => L.ctx.kdsMarkItemUrged(...a));
L.kdsParse=((...a) => L.ctx.kdsParse(...a));
L.writeTx=((...a) => L.ctx.writeTx(...a));
L.ctx._lastPruneAt = 0;
L.ctx._evSincePrune = 0;
L.ctx.KDS_UNREAD_CAP = 10000;
L.ctx.KDS_UNREAD_MAX_AGE_DAYS = 30;
L.ctx.kds = { setState: L.ctx.kdsSetState, getOrders: L.ctx.kdsGetOrders, itemStatus: L.ctx.kdsItemStatus,
    urge: L.ctx.kdsUrge, pollEvents: L.ctx.kdsPollEvents, addEvent: L.ctx.kdsAddEvent,
    approveDevice: L.ctx.kdsApproveDevice, rejectDevice: L.ctx.kdsRejectDevice, getDevice: L.ctx.kdsGetDevice,
    listDevices: L.ctx.kdsListDevices, deviceByToken: L.ctx.kdsDeviceByToken,
    upsertEmployees: L.ctx.kdsUpsertEmployees, getEmployee: L.ctx.kdsGetEmployee,
    getMeta: L.ctx.kdsGetMeta, setMeta: L.ctx.kdsSetMeta, info: L.ctx.kdsInfo };
Object.assign(L.ctx, { waiterSetSnapshot:L.waiterSetSnapshot, waiterGetSnapshot:L.waiterGetSnapshot, waiterAddOrder:L.waiterAddOrder, waiterKitchenMark:L.waiterKitchenMark, waiterKitchenReturn:L.waiterKitchenReturn, waiterOpAdd:L.waiterOpAdd, pruneEventTables:L.pruneEventTables, waiterOpStatus:L.waiterOpStatus, waiterPayCreate:L.waiterPayCreate, waiterPayGet:L.waiterPayGet, waiterPayMarkPaid:L.waiterPayMarkPaid });
L.waiterSetSnapshot = function (...a) { return L.ctx.waiterSetSnapshot(...a); };
L.waiterGetSnapshot = function (...a) { return L.ctx.waiterGetSnapshot(...a); };
L.waiterAddOrder = function (...a) { return L.ctx.waiterAddOrder(...a); };
L.waiterKitchenMark = function (...a) { return L.ctx.waiterKitchenMark(...a); };
L.waiterKitchenReturn = function (...a) { return L.ctx.waiterKitchenReturn(...a); };
L.waiterOpAdd = function (...a) { return L.ctx.waiterOpAdd(...a); };
L.pruneEventTables = function (...a) { return L.ctx.pruneEventTables(...a); };
L.waiterOpStatus = function (...a) { return L.ctx.waiterOpStatus(...a); };
L.waiterPayCreate = function (...a) { return L.ctx.waiterPayCreate(...a); };
L.waiterPayGet = function (...a) { return L.ctx.waiterPayGet(...a); };
L.waiterPayMarkPaid = function (...a) { return L.ctx.waiterPayMarkPaid(...a); };
}
module.exports = function register(ctx){var L={__this:this,__args:arguments};L.ctx=ctx;var __hs=[__fsc1382,__fsc1383,__fsc1384,__fsc1385];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}};
