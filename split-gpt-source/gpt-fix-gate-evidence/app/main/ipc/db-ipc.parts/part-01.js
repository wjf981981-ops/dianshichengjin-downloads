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
