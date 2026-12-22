'use strict';
/* split-deep: 原 main.js 第1676-2133行逐字切分 (DB 保存守卫/脱敏/DB IPC)
   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */
function __fsc101498(__fsL101496){
if (!__fsL101496.node || typeof __fsL101496.node !== 'object' || __fsL101496.depth > 14) return {__r:1,v:undefined};
if (Array.isArray(__fsL101496.node)) { __fsL101496.node.forEach(x => __fsL101496.__up.scrubSecrets(x, __fsL101496.depth + 1, __fsL101496.mode, __fsL101496.keepAuth)); return {__r:1,v:undefined}; }
}
function __fsc101499(__fsL101496){
for (__fsL101496.k of Object.keys(__fsL101496.node)) {
    if (__fsL101496.keepAuth && (__fsL101496.k === 'passHash' || __fsL101496.k === 'pass' || __fsL101496.k === 'pinHash')) continue;
    if (__fsL101496.__up.isSecretKey(__fsL101496.k)) {
      if (__fsL101496.mode === 'delete') delete __fsL101496.node[__fsL101496.k];
      else if (typeof __fsL101496.node[__fsL101496.k] === 'string' && __fsL101496.node[__fsL101496.k]) __fsL101496.node[__fsL101496.k] = __fsL101496.__up.ctx.DSCJ_SECRET_SENTINEL;
      else if (__fsL101496.node[__fsL101496.k] && typeof __fsL101496.node[__fsL101496.k] === 'object') __fsL101496.node[__fsL101496.k] = __fsL101496.__up.ctx.DSCJ_SECRET_SENTINEL;
    } else __fsL101496.__up.scrubSecrets(__fsL101496.node[__fsL101496.k], __fsL101496.depth + 1, __fsL101496.mode, __fsL101496.keepAuth);
  }
}
function __fsd101497(Lup,__this,__args,node,depth,mode,keepAuth){var __fsL101496={__up:Lup,__this:__this,__args:__args};__fsL101496.node=node;__fsL101496.depth=depth;__fsL101496.mode=mode;__fsL101496.keepAuth=keepAuth;var __hs=[__fsc101498,__fsc101499];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101496);if(__o&&__o.__r)return __o.v}}
function __fsc101501(__fsL101496){
if (!__fsL101496.node || typeof __fsL101496.node !== 'object' || __fsL101496.depth > 14) return {__r:1,v:undefined};
if (Array.isArray(__fsL101496.node)) {
    const curArr = Array.isArray(__fsL101496.cur) ? __fsL101496.cur : [];
    const byId = {};
    curArr.forEach(x => { if (x && typeof x === 'object' && x.id != null) byId[String(x.id)] = x; });
    __fsL101496.node.forEach((x, i) => {
      const c = (x && typeof x === 'object' && x.id != null && byId[String(x.id)]) || curArr[i];
      __fsL101496.__up.restoreSentinels(x, c, __fsL101496.depth + 1);
    });
    return {__r:1,v:undefined};
  }
}
function __fsc101502(__fsL101496){
__fsL101496.curObj=(__fsL101496.cur && typeof __fsL101496.cur === 'object' && !Array.isArray(__fsL101496.cur) ? __fsL101496.cur : {});
for (__fsL101496.k of Object.keys(__fsL101496.node)) {
    if (__fsL101496.node[__fsL101496.k] === __fsL101496.__up.ctx.DSCJ_SECRET_SENTINEL) __fsL101496.node[__fsL101496.k] = __fsL101496.curObj[__fsL101496.k] !== undefined ? __fsL101496.curObj[__fsL101496.k] : '';
    else __fsL101496.__up.restoreSentinels(__fsL101496.node[__fsL101496.k], __fsL101496.curObj[__fsL101496.k], __fsL101496.depth + 1);
  }
}
function __fsd101500(Lup,__this,__args,node,cur,depth){var __fsL101496={__up:Lup,__this:__this,__args:__args};__fsL101496.node=node;__fsL101496.cur=cur;__fsL101496.depth=depth;var __hs=[__fsc101501,__fsc101502];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101496);if(__o&&__o.__r)return __o.v}}
function __fsc101504(__fsL101496){
__fsL101496.obj.storeAccounts = __fsL101496.obj.storeAccounts.map(a => {
        const c = __fsL101496.curAccts.filter(x => x && a &&
          String(x.merchantId) === String(a.merchantId) && x.account === a.account)[0];
        if (!c) { __fsL101496.stripped.push('storeAccounts:new'); return null; }
        if (!c.passHash && a.passHash) { // 首设密码: 只带哈希与标记, 其余字段用库里的
          return Object.assign({}, c, { passHash: a.passHash, passChanged: a.passChanged || 1 });
        }
        if (JSON.stringify(a) !== JSON.stringify(c)) __fsL101496.stripped.push('storeAccounts');
        return c;
      }).filter(Boolean);
for (const c of __fsL101496.curAccts)
        if (!__fsL101496.obj.storeAccounts.some(a => String(a.merchantId) === String(c.merchantId) && a.account === c.account))
          __fsL101496.obj.storeAccounts.push(c);
}
function __fsc101506(__fsL101496){
__fsL101496.curAccts=(Array.isArray(__fsL101496.cur.storeAccounts) ? __fsL101496.cur.storeAccounts : []);
__fsL101496.anyPass=(__fsL101496.curAccts.some(a => a && a.passHash));
if(__fsL101496.curAccts.length && __fsL101496.anyPass){var __fso101505=__fsc101504(__fsL101496);if(__fso101505&&(__fso101505.__r||__fso101505.__b||__fso101505.__c))return __fso101505;}
}
function __fsc101508(__fsL101496){
if (__fsL101496.cur.storeAccounts !== undefined) __fsL101496.obj.storeAccounts = __fsL101496.cur.storeAccounts;
}
function __fsc101511(__fsL101496){
if (!Array.isArray(__fsL101496.curList) || !__fsL101496.curList.length) return {__r:1,v:(__fsL101496.list)};
if (!Array.isArray(__fsL101496.list)) { __fsL101496.__up.stripped.push(__fsL101496.label + ':restore'); return {__r:1,v:(__fsL101496.curList)}; }
__fsL101496.curById=({});
__fsL101496.curList.forEach(x => { if (x && x.id != null) __fsL101496.curById[String(x.id)] = x; });
__fsL101496.seen=({});
}
function __fsc101512(__fsL101496){
for (__fsL101496.x of __fsL101496.list) {
      if (!__fsL101496.x || typeof __fsL101496.x !== 'object' || __fsL101496.x.id == null) continue;
      __fsL101496.seen[String(__fsL101496.x.id)] = 1;
      const c = __fsL101496.curById[String(__fsL101496.x.id)];
      if (c) {
        for (__fsL101496.f of __fsL101496.__up.PERSON_PROTECT)
          if (c[__fsL101496.f] !== undefined && JSON.stringify(__fsL101496.x[__fsL101496.f]) !== JSON.stringify(c[__fsL101496.f])) {
            __fsL101496.x[__fsL101496.f] = c[__fsL101496.f]; __fsL101496.__up.stripped.push(__fsL101496.label + '.' + __fsL101496.f);
          }
      } else {
        // 低权限新增人员: 剥权限与管理员标记, 职务清空待管理员设置
        if (__fsL101496.x.permissions !== undefined) { delete __fsL101496.x.permissions; __fsL101496.__up.stripped.push(__fsL101496.label + '.permissions:new'); }
        if (__fsL101496.x.perms !== undefined) { delete __fsL101496.x.perms; __fsL101496.__up.stripped.push(__fsL101496.label + '.perms:new'); }
        if (__fsL101496.x.isAdmin) { delete __fsL101496.x.isAdmin; __fsL101496.__up.stripped.push(__fsL101496.label + '.isAdmin:new'); }
        if (__fsL101496.x.role) { __fsL101496.x.role = ''; __fsL101496.__up.stripped.push(__fsL101496.label + '.role:new'); }
      }
    }
}
function __fsc101513(__fsL101496){
for (__fsL101496.c of __fsL101496.curList)
      if (__fsL101496.c && __fsL101496.c.id != null && !__fsL101496.seen[String(__fsL101496.c.id)]) { __fsL101496.list.push(__fsL101496.c); __fsL101496.__up.stripped.push(__fsL101496.label + ':undeleted'); }
return {__r:1,v:(__fsL101496.list)};
}
function __fsd101510(Lup,__this,__args,list,curList,label){var __fsL101496={__up:Lup,__this:__this,__args:__args};__fsL101496.list=list;__fsL101496.curList=curList;__fsL101496.label=label;var __hs=[__fsc101511,__fsc101512,__fsc101513];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101496);if(__o&&__o.__r)return __o.v}}
function __fsc101514(__fsL101496){
if (__fsL101496.__up.ipcIsAdmin() && __fsL101496.payload.indexOf(__fsL101496.__up.ctx.DSCJ_SECRET_SENTINEL) < 0)
    return {__r:1,v:({ payload:__fsL101496.payload, stripped: [] })};
__fsL101496.obj=(null);
try { __fsL101496.obj = JSON.parse(__fsL101496.payload); } catch (e) { return {__r:1,v:({ payload:__fsL101496.payload, stripped: [] })}; }
if (!__fsL101496.obj || typeof __fsL101496.obj !== 'object' || Array.isArray(__fsL101496.obj)) return {__r:1,v:({ payload:__fsL101496.payload, stripped: [] })};
__fsL101496.cur=({});
try { const l = __fsL101496.db.load(__fsL101496.key); if (l && l.payload) __fsL101496.cur = JSON.parse(l.payload) || {}; } catch (e) {}
__fsL101496.__up.restoreSentinels(__fsL101496.obj, __fsL101496.cur, 0);
if (__fsL101496.__up.ipcIsAdmin()) return {__r:1,v:({ payload: JSON.stringify(__fsL101496.obj), stripped: [] })};
}
function __fsc101515(__fsL101496){
__fsL101496.allow=(Object.assign({}, __fsL101496.db.MM_ALLOW || {}, __fsL101496.db.MM_EXCLUDE || {}, __fsL101496.__up.ctx.DB_SAVE_EXTRA_ALLOW));
__fsL101496.stripped=([]);
for (__fsL101496.f of Object.keys(__fsL101496.obj)) {
    if (!__fsL101496.allow[__fsL101496.f] && !__fsL101496.__up.ctx.DB_SAVE_SENSITIVE[__fsL101496.f] && __fsL101496.f !== 'storeAccounts') {
      delete __fsL101496.obj[__fsL101496.f]; __fsL101496.stripped.push(__fsL101496.f); continue;
    }
    if (__fsL101496.__up.ctx.DB_SAVE_SENSITIVE[__fsL101496.f]) {
      if (__fsL101496.cur[__fsL101496.f] !== undefined) __fsL101496.obj[__fsL101496.f] = __fsL101496.cur[__fsL101496.f]; else delete __fsL101496.obj[__fsL101496.f];
      __fsL101496.stripped.push(__fsL101496.f);
    }
  }
}
function __fsc101516(__fsL101496){
if(Array.isArray(__fsL101496.obj.storeAccounts)){var __fso101507=__fsc101506(__fsL101496);if(__fso101507&&(__fso101507.__r||__fso101507.__b||__fso101507.__c))return __fso101507;}else{var __fso101509=__fsc101508(__fsL101496);if(__fso101509&&(__fso101509.__r||__fso101509.__b||__fso101509.__c))return __fso101509;}
}
function __fsc101517(__fsL101496){
__fsL101496.preserveHash=((list, curList) => {
    if (!Array.isArray(list) || !Array.isArray(curList)) return;
    for (const x of list) {
      if (!x || typeof x !== 'object') continue;
      const c = curList.filter(y => y && String(y.id) === String(x.id))[0];
      if (c && c.passHash !== undefined && x.passHash !== c.passHash) {
        x.passHash = c.passHash; __fsL101496.stripped.push('passHash');
      }
      if (x.kdsPin !== undefined) delete x.kdsPin;
    }
  });
__fsL101496.preserveHash(__fsL101496.obj.employees, __fsL101496.cur.employees);
if (__fsL101496.obj.comm && __fsL101496.cur.comm) __fsL101496.preserveHash(__fsL101496.obj.comm.people, __fsL101496.cur.comm.people);
__fsL101496.PERSON_PROTECT=(['role', 'permissions', 'perms', 'job', 'position',
    'title', 'dept', 'isAdmin', 'disabled', 'storeId']);
__fsL101496.guardPeople=((list,curList,label)=>__fsd101510(__fsL101496,__fsL101496.__this,__fsL101496.__args,list,curList,label));
__fsL101496.obj.employees = __fsL101496.guardPeople(__fsL101496.obj.employees, __fsL101496.cur.employees, 'employees');
}
function __fsc101518(__fsL101496){
if (__fsL101496.obj.comm && __fsL101496.cur.comm)
    __fsL101496.obj.comm.people = __fsL101496.guardPeople(__fsL101496.obj.comm.people, __fsL101496.cur.comm.people, 'comm.people');
__fsL101496.todayStart=(new Date());
__fsL101496.todayStart.setHours(0, 0, 0, 0);
__fsL101496.tsOf=((r) => {
    if (!r || typeof r !== 'object') return 0;
    for (__fsL101496.f of ['ts', 'time', 'createdAt', 'at', 'date', 'day']) {
      const v = r[__fsL101496.f];
      if (v == null || v === '') continue;
      if (typeof v === 'number' && v > 0) return v < 1e12 ? v * 1000 : v;
      const t = Date.parse(String(v));
      if (isFinite(t)) return t;
    }
    return 0;
  });
}
function __fsc101519(__fsL101496){
__fsL101496.guardHistory=((field) => {
    const curList = __fsL101496.cur[field];
    if (!Array.isArray(curList) || !curList.length) return;
    if (!Array.isArray(__fsL101496.obj[field])) { __fsL101496.obj[field] = curList; __fsL101496.stripped.push(field + ':restore'); return; }
    const inById = {};
    __fsL101496.obj[field].forEach((x, i) => { if (x && x.id != null) inById[String(x.id)] = i; });
    for (__fsL101496.c of curList) {
      if (!__fsL101496.c || __fsL101496.c.id == null) continue;
      const t = __fsL101496.tsOf(__fsL101496.c);
      if (!t || t >= __fsL101496.todayStart.getTime()) continue; // 当天记录可改
      const i = inById[String(__fsL101496.c.id)];
      if (i === undefined) { __fsL101496.obj[field].push(__fsL101496.c); __fsL101496.stripped.push(field + ':undeleted'); }
      else if (JSON.stringify(__fsL101496.obj[field][i]) !== JSON.stringify(__fsL101496.c)) {
        __fsL101496.obj[field][i] = __fsL101496.c; __fsL101496.stripped.push(field + ':history-restored');
      }
    }
  });
['bills', 'payRecords', 'creditPayments', 'memberLedger', 'handovers',
   'dayCloses', 'monthCloses', 'stockLedger', 'couponLog'].forEach(__fsL101496.guardHistory);
}
function __fsc101520(__fsL101496){
__fsL101496.guardNoDelete=((field) => {
    const curList = __fsL101496.cur[field];
    if (!Array.isArray(curList) || !curList.length) return;
    if (!Array.isArray(__fsL101496.obj[field])) { __fsL101496.obj[field] = curList; __fsL101496.stripped.push(field + ':restore'); return; }
    const seen = {};
    __fsL101496.obj[field].forEach(x => { if (x && x.id != null) seen[String(x.id)] = 1; });
    for (__fsL101496.c of curList)
      if (__fsL101496.c && __fsL101496.c.id != null && !seen[String(__fsL101496.c.id)]) { __fsL101496.obj[field].push(__fsL101496.c); __fsL101496.stripped.push(field + ':undeleted'); }
  });
['members', 'inventory', 'stockItems'].forEach(__fsL101496.guardNoDelete);
return {__r:1,v:({ payload: JSON.stringify(__fsL101496.obj), stripped:__fsL101496.stripped })};
}
function __fsd101503(Lup,__this,__args,db,key,payload){var __fsL101496={__up:Lup,__this:__this,__args:__args};__fsL101496.db=db;__fsL101496.key=key;__fsL101496.payload=payload;var __hs=[__fsc101514,__fsc101515,__fsc101516,__fsc101517,__fsc101518,__fsc101519,__fsc101520];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101496);if(__o&&__o.__r)return __o.v}}
function __fsc101521(__fsL101496){
__fsL101496.dbKeyOk=function dbKeyOk(key) {
  const k = String(key == null || key === '' ? 'pcpos_v1' : key);
  return __fsL101496.ctx.DB_KEY_ALLOW[k] ? k : null;
};
__fsL101496.isSecretKey=function isSecretKey(k) {
  return !!__fsL101496.ctx.DSCJ_SECRET_KEYS[k] || /Secret$/.test(k) || /secret$/i.test(k);
};
__fsL101496.scrubSecrets=function scrubSecrets(node,depth,mode,keepAuth){return __fsd101497(__fsL101496,this,arguments,node,depth,mode,keepAuth)};
__fsL101496.redactStatePayload=function redactStatePayload(payload) {
  let obj = null;
  try { obj = JSON.parse(payload); } catch (e) { return payload; }
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return payload;
  __fsL101496.scrubSecrets(obj, 0, 'sentinel', !__fsL101496.ctx.ipcSession.role || __fsL101496.ipcIsAdmin()); // 密钥全角色哨兵; 首载/管理员保留登录哈希
  if (obj.bossAI && typeof obj.bossAI === 'object' && obj.bossAI.key)
    obj.bossAI.key = __fsL101496.ctx.DSCJ_SECRET_SENTINEL;
  return JSON.stringify(obj);
};
__fsL101496.redactBigRows=function redactBigRows(rows) {
  if (!Array.isArray(rows)) return rows; // big 行密钥键对所有角色删键, 管理员也不下发
  rows.forEach(r => __fsL101496.scrubSecrets(r, 0, 'delete'));
  return rows;
};
__fsL101496.restoreSentinels=function restoreSentinels(node,cur,depth){return __fsd101500(__fsL101496,this,arguments,node,cur,depth)};
__fsL101496.dbSaveGuard=function dbSaveGuard(db,key,payload){return __fsd101503(__fsL101496,this,arguments,db,key,payload)};
}
function __fsc101524(__fsL101496){
__fsL101496.k=(__fsL101496.__up.dbKeyOk(__fsL101496.key));
if (!__fsL101496.k) { __fsL101496.event.returnValue = __fsL101496.__up.ctx.DB_KEY_ERR; return {__r:1,v:undefined}; }
if (typeof __fsL101496.payload !== 'string' || __fsL101496.payload.length > 256 * 1024 * 1024 ||
        (__fsL101496.expectedRev != null && (typeof __fsL101496.expectedRev !== 'number' || !Number.isFinite(__fsL101496.expectedRev))) ||
        (__fsL101496.writer != null && typeof __fsL101496.writer !== 'string')) {
      __fsL101496.event.returnValue = { ok: false, error: 'bad_params' }; return {__r:1,v:undefined};
    }
__fsL101496.db=(__fsL101496.__up.ctx.gotSingleLock ? __fsL101496.__up.getDb() : null);
if (!__fsL101496.db) { __fsL101496.event.returnValue = { ok: false, blocked: true,
      error: __fsL101496.__up.ipcErr(__fsL101496.__up.ctx.DSCJ_DB_BLOCKED || __fsL101496.__up.ctx.dscjDbError || 'db unavailable') }; return {__r:1,v:undefined}; }
__fsL101496.effForce=(!!__fsL101496.force && __fsL101496.__up.ipcIsAdmin());
}
function __fsc101525(__fsL101496){
if (__fsL101496.__up.ctx.DSCJ_DB_BLOCKED && !__fsL101496.effForce) {
      __fsL101496.event.returnValue = { ok: false, blocked: true, error: __fsL101496.__up.ctx.DSCJ_DB_BLOCKED };
      return {__r:1,v:undefined};
    }
__fsL101496.g=(__fsL101496.__up.dbSaveGuard(__fsL101496.db, __fsL101496.k, __fsL101496.payload));
if (__fsL101496.force && !__fsL101496.effForce) __fsL101496.g.stripped.push('force');
__fsL101496.r=(__fsL101496.db.save(__fsL101496.k, __fsL101496.g.payload, __fsL101496.expectedRev, String(__fsL101496.writer || '').slice(0, 64), __fsL101496.effForce));
if (__fsL101496.r && __fsL101496.r.ok && __fsL101496.effForce && __fsL101496.__up.ctx.DSCJ_DB_BLOCKED) __fsL101496.__up.ctx.DSCJ_DB_BLOCKED = '';
if (__fsL101496.r && __fsL101496.g.stripped.length) __fsL101496.r.strippedFields = __fsL101496.g.stripped;
__fsL101496.event.returnValue = __fsL101496.r;
}
function __fsc101528(__fsL101496){
__fsL101496.event.returnValue = { ok: false, error: __fsL101496.__up.ipcErr(__fsL101496.e) };
}
function __fsc101530(__fsL101496){
try{var __fso101526=__fsc101524(__fsL101496);if(!__fso101526)__fso101526=__fsc101525(__fsL101496);if(__fso101526&&(__fso101526.__r||__fso101526.__b||__fso101526.__c))return __fso101526;}catch(__fse101527){__fsL101496.e=__fse101527;var __fso101529=__fsc101528(__fsL101496);if(__fso101529&&(__fso101529.__r||__fso101529.__b||__fso101529.__c))return __fso101529;}
}
function __fsd101523(Lup,__this,__args,event,key,payload,expectedRev,writer,force){var __fsL101496={__up:Lup,__this:__this,__args:__args};__fsL101496.event=event;__fsL101496.key=key;__fsL101496.payload=payload;__fsL101496.expectedRev=expectedRev;__fsL101496.writer=writer;__fsL101496.force=force;var __hs=[__fsc101530];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101496);if(__o&&__o.__r)return __o.v}}
function __fsp101522(__fsL101496){return ((event,key,payload,expectedRev,writer,force)=>__fsd101523(__fsL101496,__fsL101496.__this,__fsL101496.__args,event,key,payload,expectedRev,writer,force))}
function __fsc101533(__fsL101496){
__fsL101496.k=(__fsL101496.__up.dbKeyOk(__fsL101496.key));
if (!__fsL101496.k) { __fsL101496.event.returnValue = __fsL101496.__up.ctx.DB_KEY_ERR; return {__r:1,v:undefined}; }
if (!__fsL101496.fieldJsons || typeof __fsL101496.fieldJsons !== 'object' || Array.isArray(__fsL101496.fieldJsons) ||
        (__fsL101496.expectedRev != null && (typeof __fsL101496.expectedRev !== 'number' || !Number.isFinite(__fsL101496.expectedRev)))) {
      __fsL101496.event.returnValue = { ok: false, error: 'bad_params' }; return {__r:1,v:undefined};
    }
__fsL101496.db=(__fsL101496.__up.ctx.gotSingleLock ? __fsL101496.__up.getDb() : null);
if (!__fsL101496.db || !__fsL101496.db.saveFields) { __fsL101496.event.returnValue = { ok: false, blocked: true,
      error: __fsL101496.__up.ipcErr(__fsL101496.__up.ctx.DSCJ_DB_BLOCKED || __fsL101496.__up.ctx.dscjDbError || 'db unavailable') }; return {__r:1,v:undefined}; }
if (__fsL101496.__up.ctx.DSCJ_DB_BLOCKED) { __fsL101496.event.returnValue = { ok: false, blocked: true, error: __fsL101496.__up.ctx.DSCJ_DB_BLOCKED }; return {__r:1,v:undefined}; }
__fsL101496.out=({});__fsL101496.stripped=([]);
}
function __fsc101534(__fsL101496){
for (__fsL101496.f of Object.keys(__fsL101496.fieldJsons)) {
      if (typeof __fsL101496.fieldJsons[__fsL101496.f] !== 'string') { __fsL101496.stripped.push(__fsL101496.f); continue; }
      if (!__fsL101496.__up.ipcIsAdmin() && (__fsL101496.__up.ctx.DB_SAVE_SENSITIVE[__fsL101496.f] || __fsL101496.f === 'storeAccounts')) { __fsL101496.stripped.push(__fsL101496.f); continue; }
      let v = __fsL101496.fieldJsons[__fsL101496.f];
      if (v.indexOf(__fsL101496.__up.ctx.DSCJ_SECRET_SENTINEL) >= 0) {
        let cur = null;
        try { const cj = __fsL101496.db.getField ? __fsL101496.db.getField(__fsL101496.k, __fsL101496.f) : null; if (cj) cur = JSON.parse(cj); } catch (e) {}
        let obj = null;
        try { obj = JSON.parse(v); } catch (e) { __fsL101496.stripped.push(__fsL101496.f); continue; }
        if (obj && typeof obj === 'object') __fsL101496.__up.restoreSentinels(obj, cur, 0);
        else if (obj === __fsL101496.__up.ctx.DSCJ_SECRET_SENTINEL) obj = cur;
        v = JSON.stringify(obj);
      }
      __fsL101496.out[__fsL101496.f] = v;
    }
}
function __fsc101535(__fsL101496){
if (!Object.keys(__fsL101496.out).length) { __fsL101496.event.returnValue = { ok: false, error: 'no_fields', strippedFields: __fsL101496.stripped }; return {__r:1,v:undefined}; }
__fsL101496.r=(__fsL101496.db.saveFields(__fsL101496.k, __fsL101496.out, __fsL101496.expectedRev, String(__fsL101496.writer || '').slice(0, 64)));
if (__fsL101496.r && __fsL101496.stripped.length) __fsL101496.r.strippedFields = __fsL101496.stripped;
__fsL101496.event.returnValue = __fsL101496.r;
}
function __fsc101538(__fsL101496){
__fsL101496.event.returnValue = { ok: false, error: __fsL101496.__up.ipcErr(__fsL101496.e) };
}
function __fsc101540(__fsL101496){
try{var __fso101536=__fsc101533(__fsL101496);if(!__fso101536)__fso101536=__fsc101534(__fsL101496);if(!__fso101536)__fso101536=__fsc101535(__fsL101496);if(__fso101536&&(__fso101536.__r||__fso101536.__b||__fso101536.__c))return __fso101536;}catch(__fse101537){__fsL101496.e=__fse101537;var __fso101539=__fsc101538(__fsL101496);if(__fso101539&&(__fso101539.__r||__fso101539.__b||__fso101539.__c))return __fso101539;}
}
function __fsd101532(Lup,__this,__args,event,key,fieldJsons,expectedRev,writer){var __fsL101496={__up:Lup,__this:__this,__args:__args};__fsL101496.event=event;__fsL101496.key=key;__fsL101496.fieldJsons=fieldJsons;__fsL101496.expectedRev=expectedRev;__fsL101496.writer=writer;var __hs=[__fsc101540];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101496);if(__o&&__o.__r)return __o.v}}
function __fsp101531(__fsL101496){return ((event,key,fieldJsons,expectedRev,writer)=>__fsd101532(__fsL101496,__fsL101496.__this,__fsL101496.__args,event,key,fieldJsons,expectedRev,writer))}
function __fsc101543(__fsL101496){
__fsL101496.k=(__fsL101496.__up.dbKeyOk(__fsL101496.key));
if (!__fsL101496.k) { __fsL101496.event.returnValue = __fsL101496.__up.ctx.DB_KEY_ERR; return {__r:1,v:undefined}; }
if (!__fsL101496.fieldJsons || typeof __fsL101496.fieldJsons !== 'object' || Array.isArray(__fsL101496.fieldJsons) ||
        !__fsL101496.rows || typeof __fsL101496.rows !== 'object' || Array.isArray(__fsL101496.rows) ||
        (__fsL101496.expectedRev != null && (typeof __fsL101496.expectedRev !== 'number' || !Number.isFinite(__fsL101496.expectedRev)))) {
      __fsL101496.event.returnValue = { ok: false, error: 'bad_params' }; return {__r:1,v:undefined};
    }
__fsL101496.db=(__fsL101496.__up.ctx.gotSingleLock ? __fsL101496.__up.getDb() : null);
}
function __fsc101544(__fsL101496){
if (!__fsL101496.db || !__fsL101496.db.saveRows) { __fsL101496.event.returnValue = { ok: false, blocked: true,
      error: __fsL101496.__up.ipcErr(__fsL101496.__up.ctx.DSCJ_DB_BLOCKED || __fsL101496.__up.ctx.dscjDbError || 'db unavailable') }; return {__r:1,v:undefined}; }
if (__fsL101496.__up.ctx.DSCJ_DB_BLOCKED) { __fsL101496.event.returnValue = { ok: false, blocked: true, error: __fsL101496.__up.ctx.DSCJ_DB_BLOCKED }; return {__r:1,v:undefined}; }
__fsL101496.out=({});__fsL101496.stripped=([]);
}
function __fsc101545(__fsL101496){
for (__fsL101496.f of Object.keys(__fsL101496.fieldJsons)) {
      if (typeof __fsL101496.fieldJsons[__fsL101496.f] !== 'string') { __fsL101496.stripped.push(__fsL101496.f); continue; }
      if (!__fsL101496.__up.ipcIsAdmin() && (__fsL101496.__up.ctx.DB_SAVE_SENSITIVE[__fsL101496.f] || __fsL101496.f === 'storeAccounts')) { __fsL101496.stripped.push(__fsL101496.f); continue; }
      let v = __fsL101496.fieldJsons[__fsL101496.f];
      if (v.indexOf(__fsL101496.__up.ctx.DSCJ_SECRET_SENTINEL) >= 0) {
        let cur = null;
        try { const cj = __fsL101496.db.getField ? __fsL101496.db.getField(__fsL101496.k, __fsL101496.f) : null; if (cj) cur = JSON.parse(cj); } catch (e) {}
        let obj = null;
        try { obj = JSON.parse(v); } catch (e) { __fsL101496.stripped.push(__fsL101496.f); continue; }
        if (obj && typeof obj === 'object') __fsL101496.__up.restoreSentinels(obj, cur, 0);
        else if (obj === __fsL101496.__up.ctx.DSCJ_SECRET_SENTINEL) obj = cur;
        v = JSON.stringify(obj);
      }
      __fsL101496.out[__fsL101496.f] = v;
    }
}
function __fsc101546(__fsL101496){
for (__fsL101496.f of Object.keys(__fsL101496.rows)) {
      const d = __fsL101496.rows[__fsL101496.f];
      if (d && Array.isArray(d.upsert) &&
          d.upsert.some(j => typeof j === 'string' && j.indexOf(__fsL101496.__up.ctx.DSCJ_SECRET_SENTINEL) >= 0)) {
        __fsL101496.event.returnValue = { ok: false, error: 'sentinel_in_rows' }; return {__r:1,v:undefined};
      }
    }
__fsL101496.r=(__fsL101496.db.saveRows(__fsL101496.k, __fsL101496.out, __fsL101496.rows, __fsL101496.expectedRev, String(__fsL101496.writer || '').slice(0, 64)));
if (__fsL101496.r && __fsL101496.stripped.length) __fsL101496.r.strippedFields = __fsL101496.stripped;
__fsL101496.event.returnValue = __fsL101496.r;
}
function __fsc101549(__fsL101496){
__fsL101496.event.returnValue = { ok: false, error: __fsL101496.__up.ipcErr(__fsL101496.e) };
}
function __fsc101551(__fsL101496){
try{var __fso101547=__fsc101543(__fsL101496);if(!__fso101547)__fso101547=__fsc101544(__fsL101496);if(!__fso101547)__fso101547=__fsc101545(__fsL101496);if(!__fso101547)__fso101547=__fsc101546(__fsL101496);if(__fso101547&&(__fso101547.__r||__fso101547.__b||__fso101547.__c))return __fso101547;}catch(__fse101548){__fsL101496.e=__fse101548;var __fso101550=__fsc101549(__fsL101496);if(__fso101550&&(__fso101550.__r||__fso101550.__b||__fso101550.__c))return __fso101550;}
}
function __fsd101542(Lup,__this,__args,event,key,fieldJsons,rows,expectedRev,writer){var __fsL101496={__up:Lup,__this:__this,__args:__args};__fsL101496.event=event;__fsL101496.key=key;__fsL101496.fieldJsons=fieldJsons;__fsL101496.rows=rows;__fsL101496.expectedRev=expectedRev;__fsL101496.writer=writer;var __hs=[__fsc101551];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101496);if(__o&&__o.__r)return __o.v}}
function __fsp101541(__fsL101496){return ((event,key,fieldJsons,rows,expectedRev,writer)=>__fsd101542(__fsL101496,__fsL101496.__this,__fsL101496.__args,event,key,fieldJsons,rows,expectedRev,writer))}
async function __fsc101554(__fsL101496){
__fsL101496.k=(__fsL101496.__up.dbKeyOk(__fsL101496.key));
if (!__fsL101496.k) return {__r:1,v:(__fsL101496.__up.ctx.DB_KEY_ERR)};
if (!['bills', 'members', 'ledger'].includes(__fsL101496.kind) ||
      (__fsL101496.opts != null && (typeof __fsL101496.opts !== 'object' || Array.isArray(__fsL101496.opts))))
    return {__r:1,v:({ ok: false, error: 'bad_params', rows: [], total: 0 })};
__fsL101496.o=({});
for (__fsL101496.f of ['limit', 'offset', 'fromTs', 'toTs', 'beforeTs']) {
    if (__fsL101496.opts && __fsL101496.opts[__fsL101496.f] != null) {
      if (typeof __fsL101496.opts[__fsL101496.f] !== 'number' || !Number.isFinite(__fsL101496.opts[__fsL101496.f]))
        return {__r:1,v:({ ok: false, error: 'bad_params', rows: [], total: 0 })};
      __fsL101496.o[__fsL101496.f] = __fsL101496.opts[__fsL101496.f];
    }
  }
}
async function __fsc101555(__fsL101496){
for (__fsL101496.f of ['memberId', 'memberPhone', 'level'])
    if (__fsL101496.opts && __fsL101496.opts[__fsL101496.f] != null) __fsL101496.o[__fsL101496.f] = String(__fsL101496.opts[__fsL101496.f]).slice(0, 64);
if (__fsL101496.opts && __fsL101496.opts.archive != null) __fsL101496.o.archive = !!__fsL101496.opts.archive;
__fsL101496.db=(__fsL101496.__up.ctx.gotSingleLock ? __fsL101496.__up.getDb() : null);
__fsL101496.r=(__fsL101496.db && __fsL101496.db.bigPage ? __fsL101496.db.bigPage(__fsL101496.k, __fsL101496.kind, __fsL101496.o) : { ok: false, rows: [], total: 0 });
if (__fsL101496.r && !__fsL101496.r.ok && __fsL101496.r.error) __fsL101496.r.error = __fsL101496.__up.ipcErr(__fsL101496.r.error);
if (__fsL101496.r && __fsL101496.r.rows) __fsL101496.r.rows = __fsL101496.__up.redactBigRows(__fsL101496.r.rows);
return {__r:1,v:(__fsL101496.r)};
}
async function __fsd101553(Lup,__this,__args,event,key,kind,opts){var __fsL101496={__up:Lup,__this:__this,__args:__args};__fsL101496.event=event;__fsL101496.key=key;__fsL101496.kind=kind;__fsL101496.opts=opts;var __hs=[__fsc101554,__fsc101555];for(var __i=0;__i<__hs.length;__i++){var __o=await __hs[__i](__fsL101496);if(__o&&__o.__r)return __o.v}}
function __fsp101552(__fsL101496){return (async (event,key,kind,opts)=>__fsd101553(__fsL101496,__fsL101496.__this,__fsL101496.__args,event,key,kind,opts))}
function __fsc101556(__fsL101496){
({app:__fsL101496.app,fs:__fsL101496.fs,ipcMain:__fsL101496.ipcMain,shell:__fsL101496.shell}=(__fsL101496.ctx));
__fsL101496.getDb=((...a) => __fsL101496.ctx.getDb(...a));
__fsL101496.ipcErr=((...a) => __fsL101496.ctx.ipcErr(...a));
__fsL101496.ipcIsAdmin=((...a) => __fsL101496.ctx.ipcIsAdmin(...a));
__fsL101496.ctx.DB_KEY_ALLOW = { pcpos_v1: 1, pcpos_test_v1: 1 };
__fsL101496.ctx.DB_KEY_ERR = { ok: false, error: 'db_key_not_allowed' };
__fsL101496.ctx.DB_SAVE_SENSITIVE = { sec: 1, staffRoles: 1, dangerAuth: 1, bossAI: 1,
  reservePay: 1, payCfg: 1, groups: 1, account: 1, admin: 1, subAdmins: 1,
  smsAccount: 1, wechat: 1, mini2: 1, miniapp: 1, backupMail: 1, expiryCfg: 1,
  licClock: 1, formalBiz: 1, formalBizAt: 1, afterFullReset: 1,
  currentUser: 1, loginUser: 1, currentStoreId: 1 };
__fsL101496.ctx.DB_SAVE_EXTRA_ALLOW = { _rev: 1, _writer: 1, _updatedAt: 1, _bigData: 1,
  _schemaVersion: 1, payReconLast: 1, billsArchive: 1, _importedBackupFps: 1 };
__fsL101496.ctx.DSCJ_SECRET_SENTINEL = '__DSCJ_SECRET_SAVED__';
__fsL101496.ctx.DSCJ_SECRET_KEYS = { passHash: 1, pass: 1, pinHash: 1, kdsPin: 1,
  secret: 1, appSecret: 1, miniSecret: 1, mpSecret: 1, mpToken: 1,
  apiKey: 1, api_key: 1, accessKeySecret: 1, privateKey: 1, mchKey: 1,
  unlockCode: 1, managerCode: 1, credential: 1, password: 1, token: 1 };
__fsL101496.ipcMain.on('dscj-db-load', (event, key) => {
  try {
    const k = __fsL101496.dbKeyOk(key);
    if (!k) { event.returnValue = __fsL101496.ctx.DB_KEY_ERR; return; }
    const db = __fsL101496.ctx.gotSingleLock ? __fsL101496.getDb() : null;
    if (!db) {
      event.returnValue = { ok: false, blocked: true,
        error: __fsL101496.ctx.DSCJ_DB_BLOCKED || __fsL101496.ctx.dscjDbError || 'db unavailable' };
      return;
    }
    const r = db.load(k);
    if (r && r.payload) r.payload = __fsL101496.redactStatePayload(r.payload); // S001 按角色脱敏
    if (__fsL101496.ctx.DSCJ_DB_BLOCKED) { r.blocked = true; r.blockReason = __fsL101496.ctx.DSCJ_DB_BLOCKED; }
    event.returnValue = r;
  } catch (e) { event.returnValue = { ok: false, error: String((e && e.message) || e) }; }
});
void((__fsL101496.ipcMain).on(('dscj-db-save'),__fsp101522(__fsL101496)));
void((__fsL101496.ipcMain).on(('dscj-db-save-fields'),__fsp101531(__fsL101496)));
void((__fsL101496.ipcMain).on(('dscj-db-save-rows'),__fsp101541(__fsL101496)));
}
function __fsc101557(__fsL101496){
__fsL101496.ipcMain.handle('dscj-db-info', async () => {
  const db = __fsL101496.ctx.gotSingleLock ? __fsL101496.getDb() : null;
  if (db) { const r = db.info(); if (__fsL101496.ctx.DSCJ_CONFIG_ERROR) r.configError = __fsL101496.ctx.DSCJ_CONFIG_ERROR; r.lastExitAbnormal = __fsL101496.ctx.DSCJ_LAST_EXIT_ABNORMAL;
    /* 组B: info().migrationWarnings/preMigrationBackup 透传界面显示
       (迁移数值异常要让商家/维护看见, 低权限也保留警告文本但脱路径) */
    if (r.migrationWarnings && !__fsL101496.ipcIsAdmin())
      r.migrationWarnings = __fsL101496.ipcErr(JSON.stringify(r.migrationWarnings)).slice(0, 500);
    if (__fsL101496.ctx.DSCJ_DB_BLOCKED) { r.blocked = true; r.blockReason = __fsL101496.ctx.DSCJ_DB_BLOCKED; }
    /* T661/T679: 低权限不给绝对路径/备份清单, 只给计数与图片缺失提示 */
    if (!__fsL101496.ipcIsAdmin()) {
      delete r.dbPath; delete r.imgDir; delete r.backupDir; delete r.backups;
      delete r.backupImages; delete r.recoveredFromCorrupt; delete r.recoveredFromBackup;
      delete r.preMigrationBackup;
      if (r.configError) r.configError = __fsL101496.ipcErr(r.configError);
    }
    return r; }
  const err = __fsL101496.ctx.DSCJ_DB_BLOCKED || __fsL101496.ctx.dscjDbError || 'db unavailable';
  const kind = /readonly|read-only|EACCES|EPERM|permission/i.test(err) ? 'readonly'
    : /ENOSPC|no space|disk.*full|disk I\/O/i.test(err) ? 'diskfull'
    : /locked|busy/i.test(err) ? 'locked' : 'unavailable';
  return { ok: false, blocked: true, error: __fsL101496.ipcErr(err), kind, configError: __fsL101496.ipcIsAdmin() ? (__fsL101496.ctx.DSCJ_CONFIG_ERROR || '') : __fsL101496.ipcErr(__fsL101496.ctx.DSCJ_CONFIG_ERROR || '') };
});
__fsL101496.ipcMain.handle('dscj-db-backup', async (event, keepDays) => {
  const db = __fsL101496.ctx.gotSingleLock ? __fsL101496.getDb() : null;
  return db ? db.backupNow(true, keepDays) : { ok: false, error: __fsL101496.ctx.dscjDbError || 'db unavailable' };
});
}
function __fsc101558(__fsL101496){
__fsL101496.ipcMain.handle('dscj-db-restore', async (event, name) => {
  const db = __fsL101496.ctx.gotSingleLock ? __fsL101496.getDb() : null;
  if (!db || !db.restoreBackup) return { ok: false, error: __fsL101496.ctx.dscjDbError || 'db unavailable' };
  return db.restoreBackup(String(name || ''));
});
__fsL101496.ipcMain.on('dscj-db-image-data', (event, name) => {
  try {
    const db = __fsL101496.ctx.gotSingleLock ? __fsL101496.getDb() : null;
    event.returnValue = db && db.imageData ? db.imageData(String(name || '')) : null;
  } catch (e) { event.returnValue = null; }
});
__fsL101496.ipcMain.handle('dscj-db-open-folder', async () => {
  try {
    const dir = __fsL101496.app.getPath('userData');
    __fsL101496.fs.mkdirSync(dir, { recursive: true });
    const err = await __fsL101496.shell.openPath(dir);
    return err ? { ok: false, error: err } : { ok: true, dir };
  } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
});
}
function __fsc101559(__fsL101496){
__fsL101496.ipcMain.on('dscj-db-big-search', (event, key, q, limit) => {
  try { const k = __fsL101496.dbKeyOk(key); if (!k) { event.returnValue = { ok: false, rows: [], error: 'db_key_not_allowed' }; return; }
    const db = __fsL101496.ctx.gotSingleLock ? __fsL101496.getDb() : null;
    const r = db && db.bigSearch ? db.bigSearch(k, q, limit) : { ok: false, rows: [] };
    if (r && r.rows) r.rows = __fsL101496.redactBigRows(r.rows); // S001 非管理员行级脱敏
    event.returnValue = r;
  } catch (e) { event.returnValue = { ok: false, rows: [], error: String((e && e.message) || e) }; }
});
__fsL101496.ipcMain.on('dscj-db-big-del-member', (event, key, id) => {
  try { const k = __fsL101496.dbKeyOk(key); if (!k) { event.returnValue = __fsL101496.ctx.DB_KEY_ERR; return; }
    const db = __fsL101496.ctx.gotSingleLock ? __fsL101496.getDb() : null;
    event.returnValue = db && db.bigDeleteMember ? db.bigDeleteMember(k, id) : { ok: false };
  } catch (e) { event.returnValue = { ok: false, error: String((e && e.message) || e) }; }
});
void((__fsL101496.ipcMain).handle(('dscj-db-big-page'),__fsp101552(__fsL101496)));
}
function __fsc101560(__fsL101496){
__fsL101496.ipcMain.handle('dscj-db-big-stats', async (event, key) => {
  const k = __fsL101496.dbKeyOk(key); if (!k) return __fsL101496.ctx.DB_KEY_ERR;
  const db = __fsL101496.ctx.gotSingleLock ? __fsL101496.getDb() : null;
  return db && db.bigStats ? db.bigStats(k) : { ok: false };
});
__fsL101496.ipcMain.handle('dscj-db-archive', async (event, key, cutoff) => {
  const k = __fsL101496.dbKeyOk(key); if (!k) return __fsL101496.ctx.DB_KEY_ERR;
  const db = __fsL101496.ctx.gotSingleLock ? __fsL101496.getDb() : null;
  return db && db.archiveOld ? db.archiveOld(k, cutoff) : { ok: false };
});
__fsL101496.ipcMain.handle('dscj-db-shard-backup', async (event, key) => {
  const k = __fsL101496.dbKeyOk(key); if (!k) return __fsL101496.ctx.DB_KEY_ERR;
  const db = __fsL101496.ctx.gotSingleLock ? __fsL101496.getDb() : null;
  return db && db.shardBackup ? db.shardBackup(k) : { ok: false };
});
__fsL101496.ipcMain.handle('dscj-db-shard-restore', async (event, key) => {
  const k = __fsL101496.dbKeyOk(key); if (!k) return __fsL101496.ctx.DB_KEY_ERR;
  const db = __fsL101496.ctx.gotSingleLock ? __fsL101496.getDb() : null;
  return db && db.shardRestore ? db.shardRestore(k) : { ok: false };
});
__fsL101496.ipcMain.handle('dscj-db-retention', async (event, days) => {
  const db = __fsL101496.ctx.gotSingleLock ? __fsL101496.getDb() : null;
  if (!db) return { ok: false, error: __fsL101496.ctx.dscjDbError || 'db unavailable' };
  const d = Math.max(1, Math.min(365, parseInt(days, 10) || 30));
  return { ok: true, days: d, removed: db.pruneBackups(d) };
});
}
function __fsc101561(__fsL101496){
__fsL101496.ipcMain.handle('dscj-db-cleanup-images', async (event, graceDays) => {
  const d = __fsL101496.getDb(); if (!d || !d.cleanupOrphanImages) return { ok: false, error: 'db_unavailable' };
  return d.cleanupOrphanImages(Math.max(0, Math.min(365, +graceDays || 0)));
});
Object.assign(__fsL101496.ctx, { dbKeyOk:__fsL101496.dbKeyOk, isSecretKey:__fsL101496.isSecretKey, scrubSecrets:__fsL101496.scrubSecrets, redactStatePayload:__fsL101496.redactStatePayload, redactBigRows:__fsL101496.redactBigRows, restoreSentinels:__fsL101496.restoreSentinels, dbSaveGuard:__fsL101496.dbSaveGuard });
__fsL101496.dbKeyOk = function (...a) { return __fsL101496.ctx.dbKeyOk(...a); };
__fsL101496.isSecretKey = function (...a) { return __fsL101496.ctx.isSecretKey(...a); };
__fsL101496.scrubSecrets = function (...a) { return __fsL101496.ctx.scrubSecrets(...a); };
__fsL101496.redactStatePayload = function (...a) { return __fsL101496.ctx.redactStatePayload(...a); };
__fsL101496.redactBigRows = function (...a) { return __fsL101496.ctx.redactBigRows(...a); };
__fsL101496.restoreSentinels = function (...a) { return __fsL101496.ctx.restoreSentinels(...a); };
__fsL101496.dbSaveGuard = function (...a) { return __fsL101496.ctx.dbSaveGuard(...a); };
}
module.exports = function register(ctx){var __fsL101496={__this:this,__args:arguments};__fsL101496.ctx=ctx;var __hs=[__fsc101521,__fsc101556,__fsc101557,__fsc101558,__fsc101559,__fsc101560,__fsc101561];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101496);if(__o&&__o.__r)return __o.v}};
