'use strict';
/* split-deep: 原 db.js 第2870-3123行逐字切分 (服务员快照/订单/支付单)
   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */
module.exports = function register(ctx) {
const kdsMarkItemUrged = (...a) => ctx.kdsMarkItemUrged(...a);
const kdsParse = (...a) => ctx.kdsParse(...a);
const writeTx = (...a) => ctx.writeTx(...a);
  function waiterSetSnapshot(snap){try{ctx.db.prepare("INSERT INTO waiter_snapshot(id,json,updated_at) VALUES(1,?,?) ON CONFLICT(id) DO UPDATE SET json=excluded.json,updated_at=excluded.updated_at").run(JSON.stringify(snap||{}),Date.now());return{ok:true}}catch(e){return{ok:false,error:String((e&&e.message)||e)}}}
  function waiterGetSnapshot(){try{const r=ctx.db.prepare('SELECT json,updated_at FROM waiter_snapshot WHERE id=1').get();return{ok:true,snapshot:r?kdsParse(r.json,{}):{},updated_at:r?r.updated_at:0}}catch(e){return{ok:false,error:String((e&&e.message)||e),snapshot:{}}}}
  function waiterAddOrder(o){try{const now=Date.now();const oid=String(o.client_order_id||('waiter-'+now));
    const items=(Array.isArray(o.items)?o.items:[]).slice(0,200);
    let dup=false;
    const tx=writeTx(()=>{
      const prev=ctx.db.prepare('SELECT op_id FROM waiter_ops WHERE op_id=?').get(oid);
      if(prev){dup=true;return}
      ctx.db.prepare('INSERT INTO waiter_ops(op_id,type,table_id,table_name,emp_no,event_id,json,created_at) VALUES(?,?,?,?,?,NULL,?,?)')
        .run(oid,'order',String(o.table_id||''),String(o.table_name||''),String(o.emp_no||''),
          JSON.stringify({items:items,people:o.people||0,order_note:o.order_note||''}),now);
      ctx.db.prepare(`INSERT INTO kds_local_orders(client_order_id,status,table_name,store_name,urge_count,urged_at,json,created_at,updated_at,checked_out_at) VALUES(?,'open',?,'',0,NULL,?,?,?,NULL) ON CONFLICT(client_order_id) DO UPDATE SET json=excluded.json,updated_at=excluded.updated_at`)
        .run(oid,String(o.table_name||''),JSON.stringify({client_order_id:oid,tableId:o.table_id,table_no:o.table_name,source:'服务员点餐',emp_no:o.emp_no,emp_name:o.emp_name,people:o.people||0,order_note:o.order_note||''}),now,now);
      const up=ctx.db.prepare(`INSERT INTO kds_local_items(client_order_id,client_item_id,name,qty,status,present,json,updated_at) VALUES(?,?,?,?, 'pending',1,?,?) ON CONFLICT(client_order_id,client_item_id) DO UPDATE SET qty=excluded.qty,json=excluded.json,updated_at=excluded.updated_at`);
      items.forEach((it,i)=>{const iid=String(it.key||it.client_item_id||(oid+':'+i));
        /* 审计189横扫负数: 负/非有限数量价钱不落库(数量兜底1, 价钱兜底0) */
        const _q=(isFinite(+it.qty)&&+it.qty>0)?+it.qty:1;
        const _pr=(isFinite(+it.price)&&+it.price>0)?+it.price:0;
        up.run(oid,iid,String(it.name||''),_q,JSON.stringify({key:iid,client_item_id:iid,dishId:it.dishId||'',name:it.name||'',qty:_q,price:_pr,note:it.note||'',cat:it.cat||'',tableId:o.table_id,table_no:o.table_name,status:'pending',waitCall:!!it.waitCall,
          data:{key:iid,dishId:it.dishId||'',note:it.note||'',cat:it.cat||'',tableId:o.table_id,table_no:o.table_name,waitCall:!!it.waitCall}}),now)});
      const ev=ctx.db.prepare('INSERT INTO kds_local_events(type,client_order_id,client_item_id,device_id,json,created_at,read_at) VALUES(?,?,?,?,?,?,NULL)')
        .run('waiter-order',oid,'',String(o.device_id||''),JSON.stringify({type:'waiter-order',op_id:oid,client_order_id:oid,tableId:o.table_id,table_no:o.table_name,emp_no:o.emp_no,emp_name:o.emp_name,people:o.people||0,order_note:o.order_note||'',items:items}),now);
      ctx.db.prepare('UPDATE waiter_ops SET event_id=? WHERE op_id=?').run(Number(ev.lastInsertRowid),oid);
    });tx();return{ok:true,client_order_id:oid,op_id:oid,duplicate:dup,stage:1}}catch(e){return{ok:false,error:String((e&&e.message)||e)}}}

  /* 服务员操作(开台/退菜/催菜/等叫/叫起/换台/结账记账/删未落): 幂等落 waiter_ops + 事件给收银应用;
     催/等叫/叫起/退同时标记后厨单(tbl-桌id)对应菜行, KDS轮询能看到。 */
  function waiterKitchenMark(tableId,itemKey,patch){
    try{
      patch=(patch&&typeof patch==='object')?patch:{};
      /* 审计189横扫状态/事务: patch.status 白名单外不落库; 多行标记同一事务
         (waiterOpAdd 内调用时 writeTx 可重入同事务) */
      let n=0;
      const tx=writeTx(()=>{
        const oid='tbl-'+String(tableId||'');
        const rows=itemKey
          ? ctx.db.prepare('SELECT client_item_id,json,status FROM kds_local_items WHERE client_order_id=? AND client_item_id=?').all(oid,String(itemKey))
          : ctx.db.prepare('SELECT client_item_id,json,status FROM kds_local_items WHERE client_order_id=? AND present=1').all(oid);
        const now=Date.now();
        for(const r of rows){
          const j=kdsParse(r.json,{});
          j.data=Object.assign({},(j.data&&typeof j.data==='object')?j.data:{});
          for(const k of Object.keys(patch)){j[k]=patch[k];j.data[k]=patch[k]}
          if(patch.urged)kdsMarkItemUrged(j);
          let st=String(patch.status||j.status||r.status||'pending');
          if(!ctx.KDS_ITEM_STATUSES[st]){st=ctx.KDS_ITEM_STATUSES[r.status]?r.status:'pending';j.status=st;j.data.status=st}
          ctx.db.prepare('UPDATE kds_local_items SET json=?,status=?,updated_at=? WHERE client_order_id=? AND client_item_id=?')
            .run(JSON.stringify(j),st,now,oid,r.client_item_id);
        }
        n=rows.length;
      });tx();
      return n;
    }catch(e){return 0}
  }
  /* 部分退菜: 只减数量保留原状态, 退光才整行 returned (幂等由 waiter_ops 去重保证) */
  function waiterKitchenReturn(tableId,itemKey,qty,reason){
    try{
      /* 审计189横扫负数: 负退菜数量直接拒绝不动作(旧逻辑落 else 整行 returned);
         qty=0 仍是整行退(主进程口径), 正数部分退。 */
      if(qty!=null&&qty!==''&&(!isFinite(+qty)||+qty<0))return 0;
      let n=0;
      const tx=writeTx(()=>{
      const oid='tbl-'+String(tableId||'');
      const rows=ctx.db.prepare('SELECT client_item_id,qty,status,json FROM kds_local_items WHERE client_order_id=? AND client_item_id=?')
        .all(oid,String(itemKey));
      const now=Date.now();
      for(const r of rows){
        const j=kdsParse(r.json,{});
        j.data=Object.assign({},(j.data&&typeof j.data==='object')?j.data:{});
        const cur=Number(j.qty!=null?j.qty:(j.data.qty!=null?j.data.qty:r.qty))||0;
        const rq=parseInt(qty,10)||0;
        if(rq>0&&cur>rq){
          const left=Math.round((cur-rq)*1000)/1000;
          const retQty=(Number(j.returnedQty||j.data.returnedQty)||0)+rq;
          j.qty=left;j.data.qty=left;
          j.returnedQty=retQty;j.data.returnedQty=retQty;
          j.returnReason=reason;j.data.returnReason=reason;
          delete j.returned;delete j.data.returned;
          const st=j.status||r.status||'pending';
          ctx.db.prepare('UPDATE kds_local_items SET json=?,qty=?,status=?,updated_at=? WHERE client_order_id=? AND client_item_id=?')
            .run(JSON.stringify(j),left,st,now,oid,r.client_item_id);
        }else{
          j.status='returned';j.data.status='returned';
          j.returned=true;j.data.returned=true;
          j.returnReason=reason;j.data.returnReason=reason;
          ctx.db.prepare('UPDATE kds_local_items SET json=?,status=?,updated_at=? WHERE client_order_id=? AND client_item_id=?')
            .run(JSON.stringify(j),'returned',now,oid,r.client_item_id);
        }
      }
      n=rows.length;
      });tx();
      return n;
    }catch(e){return 0}
  }
  function waiterOpAdd(o){try{const now=Date.now();const oid=String(o.op_id||('wop-'+now+'-'+Math.random().toString(36).slice(2,8)));
    const type=String(o.type||'');if(!type)return{ok:false,error:'missing type'};
    /* 审计189横扫状态/负数: 操作类型白名单; 结账记账金额须正数; 退菜数量不得为负 */
    if(!['order','open','delete-new','urge','wait','call','move','return','checkout-record'].includes(type))
      return{ok:false,error:'bad_type'};
    if(type==='checkout-record'&&!(isFinite(+((o.payload&&o.payload.amount)))&&+o.payload.amount>0))
      return{ok:false,error:'bad_amount'};
    if(type==='return'&&o.payload&&o.payload.qty!=null&&o.payload.qty!==''&&
       (!isFinite(+o.payload.qty)||+o.payload.qty<0))return{ok:false,error:'bad_qty'};
    let dup=false,eventId=0,alreadyRecorded=false;
    const tx=writeTx(()=>{
      const prev=ctx.db.prepare('SELECT op_id,event_id FROM waiter_ops WHERE op_id=?').get(oid);
      if(prev){dup=true;eventId=prev.event_id||0;return}
      /* T388: 同桌同开台已记账拦截(多手机不同 op_id 重复记账): 以 opened_at+amount
         标识本桌次; 无 opened_at 时同桌同金额 2 分钟内视为同一次, 防并发双记 */
      if(type==='checkout-record'){
        const _sess=String((o.payload&&o.payload.opened_at)||'');
        const _amt=+((o.payload&&o.payload.amount)||0);
        const _rows=ctx.db.prepare("SELECT json,created_at FROM waiter_ops WHERE type='checkout-record' AND table_id=? ORDER BY created_at DESC LIMIT 5").all(String(o.table_id||''));
        for(const _r of _rows){
          const _j=kdsParse(_r.json,{});
          const _sameAmt=Math.abs((+_j.amount||0)-_amt)<0.005;
          if(!_sameAmt)continue;
          if(_sess&&String(_j.opened_at||'')===_sess){alreadyRecorded=true;break}
          if(!_sess&&!_j.opened_at&&now-(_r.created_at||0)<120000){alreadyRecorded=true;break}
        }
        if(alreadyRecorded)return;
      }
      const payload=Object.assign({},o.payload||{},{type:'waiter-'+type,op_id:oid,tableId:o.table_id,table_no:o.table_name,emp_no:o.emp_no,emp_name:o.emp_name});
      const ev=ctx.db.prepare('INSERT INTO kds_local_events(type,client_order_id,client_item_id,device_id,json,created_at,read_at) VALUES(?,?,?,?,?,?,NULL)')
        .run('waiter-'+type,oid,String((o.payload&&o.payload.item_key)||''),String(o.device_id||''),JSON.stringify(payload),now);
      eventId=Number(ev.lastInsertRowid);
      ctx.db.prepare('INSERT INTO waiter_ops(op_id,type,table_id,table_name,emp_no,event_id,json,created_at) VALUES(?,?,?,?,?,?,?,?)')
        .run(oid,type,String(o.table_id||''),String(o.table_name||''),String(o.emp_no||''),eventId,JSON.stringify(payload),now);
      const itemKey=o.payload&&o.payload.item_key;
      if(type==='urge'&&!itemKey){
        /* 整桌催: 同事务内给后厨单(tbl-桌id)加催菜计数+菜行徽标, 不套kdsUrge(免嵌套事务/双事件) */
        const _oid='tbl-'+String(o.table_id||'');
        const _row=ctx.db.prepare('SELECT json,urge_count FROM kds_local_orders WHERE client_order_id=?').get(_oid);
        if(_row){const _j=kdsParse(_row.json,{});_j.urge_count=(_row.urge_count||0)+1;
          _j.urged_at=now;_j.urgent=true;_j.urged=true;
          ctx.db.prepare('UPDATE kds_local_orders SET urge_count=?,urged_at=?,json=?,updated_at=? WHERE client_order_id=?')
            .run(_j.urge_count,now,JSON.stringify(_j),now,_oid);
          waiterKitchenMark(o.table_id,'',{urged:true})}}
      else if(type==='urge')waiterKitchenMark(o.table_id,itemKey,{urged:true});
      else if(type==='wait')waiterKitchenMark(o.table_id,itemKey||'',{waitCall:!!(o.payload&&o.payload.on),called:false});
      else if(type==='call')waiterKitchenMark(o.table_id,itemKey||'',{waitCall:false,called:true});
      else if(type==='return'&&itemKey)waiterKitchenReturn(o.table_id,itemKey,o.payload&&o.payload.qty,String((o.payload&&o.payload.reason)||''));
    });tx();if(alreadyRecorded)return{ok:false,error:'already_recorded',op_id:oid};
    return{ok:true,op_id:oid,duplicate:dup,event_id:eventId,stage:1}}catch(e){return{ok:false,error:String((e&&e.message)||e)}}}

  /* 三级状态: 1=已到收银机数据库(事件待收银应用) 2=收银已读事件(已应用) 3=后厨单已含本单/已更新。
     本机未发出(已录本机)由服务员端队列自己标, 这里查不到的op不回, 客户端保持已录本机。 */
  /* 106: 事件/操作/支付表清理: 已读事件留7天, 服务员操作留30天(幂等窗口),
     已支付单留180天。T718 未读事件不再永不清: 超30天未读删除(订单状态在
     kds_local_orders 仍可查), 且未读总数封顶10000条只留最新, KDS长期离线
     +高频催菜时事件表不再只增不减。poll/写入时节流触发。 */
  ctx._lastPruneAt = 0;
ctx._evSincePrune = 0;
  ctx.KDS_UNREAD_CAP = 10000;
ctx.KDS_UNREAD_MAX_AGE_DAYS = 30;
  function pruneEventTables(force, opts) {
    try {
      const now = Date.now();
      if (!force && now - ctx._lastPruneAt < 3600e3) return { ok: true, skipped: true };
      ctx._lastPruneAt = now;
      const cap = Math.max(1, (opts && +opts.unreadCap) || ctx.KDS_UNREAD_CAP);
      const ageDays = Math.max(1, (opts && +opts.unreadMaxAgeDays) || ctx.KDS_UNREAD_MAX_AGE_DAYS);
      const tx = writeTx(() => {
        var r1 = ctx.db.prepare('DELETE FROM kds_local_events WHERE read_at IS NOT NULL AND read_at<?').run(now - 7 * 86400e3);
        var rU1 = ctx.db.prepare('DELETE FROM kds_local_events WHERE read_at IS NULL AND created_at<? ' +
          'AND (claimed_until IS NULL OR claimed_until<=?)').run(now - ageDays * 86400e3, now);
        var rU2 = ctx.db.prepare('DELETE FROM kds_local_events WHERE read_at IS NULL ' +
          'AND (claimed_until IS NULL OR claimed_until<=?) AND id NOT IN ' +
          '(SELECT id FROM kds_local_events WHERE read_at IS NULL ORDER BY id DESC LIMIT ?)').run(now, cap);
        var unreadLeft = ctx.db.prepare('SELECT COUNT(*) c FROM kds_local_events WHERE read_at IS NULL').get().c || 0;
        var r2 = ctx.db.prepare('DELETE FROM waiter_ops WHERE created_at<?').run(now - 30 * 86400e3);
        var r3 = ctx.db.prepare("DELETE FROM waiter_pay_orders WHERE status='paid' AND paid_at IS NOT NULL AND paid_at<?").run(now - 180 * 86400e3);
        ctx.db.prepare("DELETE FROM kds_local_items WHERE client_order_id IN (SELECT client_order_id FROM kds_local_orders WHERE status='checked_out' AND checked_out_at IS NOT NULL AND checked_out_at<?)").run(now - 30 * 86400e3);
        var r4 = ctx.db.prepare("DELETE FROM kds_local_orders WHERE status='checked_out' AND checked_out_at IS NOT NULL AND checked_out_at<?").run(now - 30 * 86400e3);
        pruneEventTables._last = { events: r1.changes || 0, ops: r2.changes || 0,
          payOrders: r3.changes || 0, kdsOrders: r4.changes || 0, at: now,
          unreadExpired: rU1.changes || 0, unreadCapped: rU2.changes || 0,
          unreadLeft, unreadCap: cap };
      });
      tx();
      return Object.assign({ ok: true }, pruneEventTables._last);
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }
  function waiterOpStatus(ids, empNo){try{
    const list=(Array.isArray(ids)?ids:[]).slice(0,50).map(String).filter(Boolean);
    const out=[];
    for(const id of list){
      const r=ctx.db.prepare('SELECT * FROM waiter_ops WHERE op_id=?').get(id);
      if(!r)continue;
      if(empNo!=null&&String(r.emp_no||'')!==String(empNo))continue; /* 103: 不查别人单 */
      let stage=1;
      const ev=r.event_id?ctx.db.prepare('SELECT read_at FROM kds_local_events WHERE id=?').get(r.event_id):null;
      if(ev&&ev.read_at)stage=2;
      else if(r.event_id&&!ev)stage=2; /* 事件已读后被清理=收银已应用 */
      if(stage>=2&&['order','urge','wait','call','return'].includes(r.type)){
        const tbl=ctx.db.prepare('SELECT updated_at FROM kds_local_orders WHERE client_order_id=?').get('tbl-'+r.table_id);
        if(tbl&&tbl.updated_at>=r.created_at){
          if(r.type==='order'){
            const payload=kdsParse(r.json,{});
            const keys=(payload.items||[]).map(it=>String(it.key||it.client_item_id||'')).filter(Boolean);
            const hit=keys.length?ctx.db.prepare('SELECT COUNT(*) c FROM kds_local_items WHERE client_order_id=? AND present=1 AND client_item_id IN ('+keys.map(()=>'?').join(',')+')').get('tbl-'+r.table_id,...keys):null;
            if(hit&&hit.c>0)stage=3;
          }else stage=3;
        }
      }
      out.push({op_id:id,type:r.type,table_id:r.table_id,stage:stage,created_at:r.created_at});
    }
    return{ok:true,ops:out}}catch(e){return{ok:false,error:String((e&&e.message)||e),ops:[]}}}

  /* 97: 同桌只许一笔 pending——查+插同一 immediate 事务原子完成, 并发连点/多服务员
     不同 idem_key 也只建一笔; 已有 pending 直接复用其 out_trade_no 回给调用方
     (金额是否一致由主进程判: 同额复用出码, 异额 409 拒绝第二笔, 不再新建)。 */
  function waiterPayCreate(o) {
    try {
      if (!o || !o.out_trade_no) return { ok: false, error: 'missing out_trade_no' };
      /* 审计189横扫负数: 支付金额(分)须正整数, 负/零/非有限/小数不建单
         (旧逻辑 amount_fen|0 负数直落 pending) */
      if (!Number.isInteger(+o.amount_fen) || +o.amount_fen <= 0 ||
          typeof o.amount_fen === 'boolean')
        return { ok: false, error: 'bad_amount' };
      o = Object.assign({}, o, { amount_fen: +o.amount_fen });
      const now = Date.now(); let out = null;
      const tx = writeTx(() => {
        const cur = ctx.db.prepare('SELECT out_trade_no,status,amount_fen,table_id,emp_no FROM waiter_pay_orders WHERE out_trade_no=?').get(String(o.out_trade_no));
        if (cur) { out = { ok: true, duplicate: true, out_trade_no: cur.out_trade_no, status: cur.status, amount_fen: cur.amount_fen, table_id: cur.table_id, emp_no: cur.emp_no || '' }; return; }
        const tableId = String(o.table_id || '');
        if (tableId) {
          /* T379 同桌同开台周期已付同额: 换新幂等键也不许再建 pending 重复收款。
             开台周期以 json.opened_at 为准(新开台 opened_at 变化即放行);
             无周期标记的旧单: 同桌同额已付且在12小时内同样拦截, 防无标记串收。 */
          const openedAt = String((o.json && o.json.opened_at) || o.opened_at || '');
          const paidRows = ctx.db.prepare("SELECT out_trade_no,amount_fen,emp_no,json,paid_at FROM waiter_pay_orders WHERE table_id=? AND status='paid' AND amount_fen=? ORDER BY paid_at DESC,rowid DESC LIMIT 20").all(tableId, o.amount_fen | 0);
          for (const pr of paidRows) {
            let prOpened = '';
            try { prOpened = String((JSON.parse(pr.json || '{}') || {}).opened_at || ''); } catch (e) {}
            const sameCycle = openedAt && prOpened ? openedAt === prOpened
              : !!(pr.paid_at && now - pr.paid_at < 12 * 3600e3);
            if (sameCycle) {
              out = { ok: false, error: 'already_paid', duplicate: true, already_paid: true,
                out_trade_no: pr.out_trade_no, status: 'paid', amount_fen: pr.amount_fen,
                table_id: tableId, emp_no: pr.emp_no || '' };
              return;
            }
          }
          const pend = ctx.db.prepare("SELECT out_trade_no,status,amount_fen,table_id,emp_no FROM waiter_pay_orders WHERE table_id=? AND status='pending' ORDER BY created_at DESC,rowid DESC LIMIT 1").get(tableId);
          if (pend) { out = { ok: true, duplicate: true, reused_pending: true, out_trade_no: pend.out_trade_no, status: pend.status, amount_fen: pend.amount_fen, table_id: pend.table_id, emp_no: pend.emp_no || '' }; return; }
        }
        ctx.db.prepare("INSERT INTO waiter_pay_orders(out_trade_no,table_id,table_name,amount_fen,status,channel,trade_no,emp_no,json,created_at,paid_at) VALUES(?,?,?,?, 'pending',?,'',?,?,?,NULL)")
          .run(String(o.out_trade_no), tableId, String(o.table_name || ''), o.amount_fen | 0, String(o.channel || ''), String(o.emp_no || ''), JSON.stringify(o.json || {}), now);
        out = { ok: true, duplicate: false, out_trade_no: String(o.out_trade_no), status: 'pending', amount_fen: o.amount_fen | 0, table_id: tableId, emp_no: String(o.emp_no || '') };
      });
      tx(); return out;
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }
  function waiterPayGet(no){try{const r=ctx.db.prepare('SELECT * FROM waiter_pay_orders WHERE out_trade_no=?').get(String(no||''));return{ok:true,order:r||null}}catch(e){return{ok:false,error:String((e&&e.message)||e),order:null}}}
  function waiterPayMarkPaid(no,tradeNo,amountFen){try{const now=Date.now();let out=null;const tx=writeTx(()=>{const o=ctx.db.prepare('SELECT * FROM waiter_pay_orders WHERE out_trade_no=?').get(String(no||''));const anomaly=(type,extra)=>{const ex=ctx.db.prepare('SELECT id FROM kds_local_events WHERE type=? AND client_order_id=?').get(type,String(no||''));if(!ex)ctx.db.prepare('INSERT INTO kds_local_events(type,client_order_id,client_item_id,device_id,json,created_at,read_at) VALUES(?,?,?,?,?,?,NULL)').run(type,String(no||''),'','',JSON.stringify(Object.assign({type:type,out_trade_no:String(no||''),trade_no:String(tradeNo||'')},extra||{})),now);};if(!o){anomaly('pay-orphan-notify',{amount_fen:amountFen==null?null:amountFen});out={ok:false,error:'order_not_found',changed:false};return}if(amountFen==null||!isFinite(+amountFen)){anomaly('pay-amount-missing',{amount_fen:null,order_amount_fen:o.amount_fen,tableId:o.table_id,table_no:o.table_name,emp_no:o.emp_no});out={ok:false,error:'amount_missing',changed:false,amount_fen:o.amount_fen};return}if(Math.round(+amountFen)!==o.amount_fen){anomaly('pay-amount-mismatch',{amount_fen:Math.round(+amountFen),order_amount_fen:o.amount_fen,tableId:o.table_id,table_no:o.table_name,emp_no:o.emp_no});out={ok:false,error:'amount_mismatch',changed:false,amount_fen:o.amount_fen};return}if(o.status==='paid'){out={ok:true,changed:false,already_paid:true,amount_fen:o.amount_fen};return}const r=ctx.db.prepare("UPDATE waiter_pay_orders SET status='paid',trade_no=?,paid_at=? WHERE out_trade_no=? AND status!='paid'").run(String(tradeNo||''),now,String(no||''));if(r.changes)ctx.db.prepare('INSERT INTO kds_local_events(type,client_order_id,client_item_id,device_id,json,created_at,read_at) VALUES(?,?,?,?,?,?,NULL)').run('waiter-paid',String(no),'','',JSON.stringify({type:'waiter-paid',out_trade_no:String(no),tableId:o.table_id,table_no:o.table_name,amount_fen:o.amount_fen,trade_no:String(tradeNo||''),emp_no:o.emp_no}),now);out={ok:true,changed:!!r.changes,amount_fen:o.amount_fen};});tx();return out}catch(e){return{ok:false,error:String((e&&e.message)||e)}}}
  ctx.kds = { setState: ctx.kdsSetState, getOrders: ctx.kdsGetOrders, itemStatus: ctx.kdsItemStatus,
    urge: ctx.kdsUrge, pollEvents: ctx.kdsPollEvents, addEvent: ctx.kdsAddEvent,
    approveDevice: ctx.kdsApproveDevice, rejectDevice: ctx.kdsRejectDevice, getDevice: ctx.kdsGetDevice,
    listDevices: ctx.kdsListDevices, deviceByToken: ctx.kdsDeviceByToken,
    upsertEmployees: ctx.kdsUpsertEmployees, getEmployee: ctx.kdsGetEmployee,
    getMeta: ctx.kdsGetMeta, setMeta: ctx.kdsSetMeta, info: ctx.kdsInfo };
Object.assign(ctx, { waiterSetSnapshot, waiterGetSnapshot, waiterAddOrder, waiterKitchenMark, waiterKitchenReturn, waiterOpAdd, pruneEventTables, waiterOpStatus, waiterPayCreate, waiterPayGet, waiterPayMarkPaid });
waiterSetSnapshot = function (...a) { return ctx.waiterSetSnapshot(...a); };
waiterGetSnapshot = function (...a) { return ctx.waiterGetSnapshot(...a); };
waiterAddOrder = function (...a) { return ctx.waiterAddOrder(...a); };
waiterKitchenMark = function (...a) { return ctx.waiterKitchenMark(...a); };
waiterKitchenReturn = function (...a) { return ctx.waiterKitchenReturn(...a); };
waiterOpAdd = function (...a) { return ctx.waiterOpAdd(...a); };
pruneEventTables = function (...a) { return ctx.pruneEventTables(...a); };
waiterOpStatus = function (...a) { return ctx.waiterOpStatus(...a); };
waiterPayCreate = function (...a) { return ctx.waiterPayCreate(...a); };
waiterPayGet = function (...a) { return ctx.waiterPayGet(...a); };
waiterPayMarkPaid = function (...a) { return ctx.waiterPayMarkPaid(...a); };
};
