'use strict';
/* audit-fail-fix: 多机同步核心: 字段原语/配对/鉴权/设备
   原 split-deep repositories/multi-machine.js 第18-243行 逐字切分, 函数体未改写; 跨模块经 ctx 转发。 */
function __fsc1219(L){
L.c=(L.__up.mmCfgRead());
if (!L.c.devices || typeof L.c.devices !== 'object') L.c.devices = {};
L.pairingEnabled=(L.__up.mmPairingEnabled(L.c));
if (L.c.pairingEnabled === undefined) L.c.pairingEnabled = L.pairingEnabled;
if (L.pairingEnabled) {
      if (!L.__up.ctx._pairCodePlain || Date.now() > L.__up.ctx._pairCodeExpiresAt || !L.c.pairCodeHash) L.__up.mmNewPairCode(L.c);
      else delete L.c.pairCode;
    } else { L.__up.ctx._pairCodePlain = ''; delete L.c.pairCode; }
L.__up.mmCfgWrite(L.c);
}
function __fsc1220(L){
return {__r:1,v:({ ok: true, pairingEnabled:L.pairingEnabled,
      pairCode: L.pairingEnabled ? L.__up.ctx._pairCodePlain : '', pairCodeExpiresAt: L.__up.ctx._pairCodeExpiresAt,
      devices: Object.keys(L.c.devices).map(id => ({ id, name: L.c.devices[id].name || id,
        ip: L.c.devices[id].ip || '', lastSeen: L.c.devices[id].lastSeen || 0,
        pairedAt: L.c.devices[id].pairedAt || 0,
        storeKey: L.c.devices[id].storeKey || 'pcpos_v1',
        role: L.c.devices[id].role || 'staff' })) })}
}
function __fsd1218(Lup,__this,__args){var L={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc1219,__fsc1220];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc1222(L){
L.c=(L.__up.mmCfgRead());
if (!L.__up.mmPairingEnabled(L.c)) return {__r:1,v:({ ok: false, error: 'pairing_disabled' })}
L.now=(Date.now());
L.failKey=((String(L.ip || 'unknown') + '|' + String(L.deviceId || 'nodev')).slice(0, 128));
L.ipKey=(('ip|' + String(L.ip || 'unknown')).slice(0, 80));
if (!L.c.pairFail || typeof L.c.pairFail !== 'object') L.c.pairFail = {};
for (L.k of Object.keys(L.c.pairFail)) {
        const f = L.c.pairFail[L.k] || {};
        if ((!f.lockedUntil || f.lockedUntil <= L.now) && L.now - (f.lastFailAt || 0) > L.__up.ctx.MM_PAIR_DECAY_MS)
          delete L.c.pairFail[L.k];
      }
}
function __fsc1223(L){
L.ipFail=(L.c.pairFail[L.ipKey] || { count: 0, lockedUntil: 0, lastFailAt: 0 });
if (L.ipFail.lockedUntil > L.now) { L.__up.mmCfgWrite(L.c);
        return {__r:1,v:({ ok: false, error: 'locked', retryAfterSec: Math.ceil((L.ipFail.lockedUntil - L.now) / 1000) })} }
L.fail=(L.c.pairFail[L.failKey] || { count: 0, lockedUntil: 0, lastFailAt: 0 });
if (L.fail.lockedUntil > L.now) {
        L.__up.mmCfgWrite(L.c);
        return {__r:1,v:({ ok: false, error: 'locked', retryAfterSec: Math.ceil((L.fail.lockedUntil - L.now) / 1000) })}
      }
if (L.fail.lockedUntil) { L.fail.count = 0; L.fail.lockedUntil = 0; }
L.given=(String(L.code || ''));
L.givenHash=(L.c.pairSalt ? L.__up.sha256(Buffer.from(L.c.pairSalt + ':' + L.given, 'utf8')) : '');
L.codeOk=(!!L.__up.ctx._pairCodePlain && Date.now() <= L.__up.ctx._pairCodeExpiresAt &&
        !!L.c.pairCodeHash && L.givenHash.length === String(L.c.pairCodeHash).length &&
        L.__up.crypto.timingSafeEqual(Buffer.from(L.givenHash), Buffer.from(String(L.c.pairCodeHash))));
}
function __fsc1224(L){
if (!L.codeOk) {
        if (L.now - (L.fail.lastFailAt || 0) > L.__up.ctx.MM_PAIR_DECAY_MS) L.fail.count = 0;
        L.fail.count = (L.fail.count || 0) + 1;
        L.fail.lastFailAt = L.now;
        if (L.now - (L.ipFail.lastFailAt || 0) > L.__up.ctx.MM_PAIR_DECAY_MS) L.ipFail.count = 0;
        L.ipFail.count = (L.ipFail.count || 0) + 1; L.ipFail.lastFailAt = L.now;
        if (L.ipFail.count >= 25) L.ipFail.lockedUntil = L.now + L.__up.ctx.MM_PAIR_LOCK_MS;
        L.c.pairFail[L.ipKey] = L.ipFail;
        if (L.fail.count >= L.__up.ctx.MM_PAIR_MAX_FAIL) {
          L.fail.lockedUntil = L.now + L.__up.ctx.MM_PAIR_LOCK_MS;
          L.c.pairFail[L.failKey] = L.fail; L.__up.mmCfgWrite(L.c);
          return {__r:1,v:({ ok: false, error: 'locked', retryAfterSec: Math.ceil(L.__up.ctx.MM_PAIR_LOCK_MS / 1000) })}
        }
        L.c.pairFail[L.failKey] = L.fail; L.__up.mmCfgWrite(L.c);
        return {__r:1,v:({ ok: false, error: 'bad_code', attemptsLeft: L.__up.ctx.MM_PAIR_MAX_FAIL - L.fail.count })}
      }
delete L.c.pairFail[L.failKey];
delete L.c.pairFail[L.ipKey];
L.id=(String(L.deviceId || '').slice(0, 64) || ('mm-' + L.__up.crypto.randomBytes(6).toString('hex')));
L.token=(L.__up.crypto.randomBytes(24).toString('hex'));
}
function __fsc1225(L){
if (!L.c.devices || typeof L.c.devices !== 'object') L.c.devices = {};
L.storeKey=(L.__up.ctx.MM_STORE_KEYS[L.opts && L.opts.storeKey] ? L.opts.storeKey : 'pcpos_v1');
L.role=((L.opts && L.opts.role === 'boss') ? 'boss' : 'staff');
L.c.devices[L.id] = { name: String(L.name || '副机').slice(0, 40), ip: String(L.ip || ''),
        boundSubnet: L.__up.mmSubnet(L.ip), // T650 token 绑配对网段
        storeKey:L.storeKey, role:L.role,
        tokenHash: L.__up.sha256(Buffer.from(L.token, 'utf8')),
        pairedAt: (L.c.devices[L.id] && L.c.devices[L.id].pairedAt) || Date.now(), lastSeen: Date.now(),
        tokenIssuedAt: Date.now(), tokenExpiresAt: Date.now() + L.__up.ctx.MM_TOKEN_TTL_MS };
L.__up.mmCfgWrite(L.c);
return {__r:1,v:({ ok: true, deviceId: L.id, token:L.token, tokenExpiresAt: L.c.devices[L.id].tokenExpiresAt,
        storeKey:L.storeKey, role:L.role })}
}
function __fsc1230(L){
return {__r:1,v:({ ok: false, error: String((L.e && L.e.message) || L.e) })}
}
function __fsc1234(L){
try{var __fshs1227=[__fsc1222,__fsc1223,__fsc1224,__fsc1225],__fso1226=null;for(var __fsi1228=0;__fsi1228<__fshs1227.length;__fsi1228++){__fso1226=__fshs1227[__fsi1228](L);if(__fso1226)break}if(__fso1226){if(__fso1226.__r)return __fso1226;}}catch(__fse1229){L.e=__fse1229;var __fshs1232=[__fsc1230],__fso1231=null;for(var __fsi1233=0;__fsi1233<__fshs1232.length;__fsi1233++){__fso1231=__fshs1232[__fsi1233](L);if(__fso1231)break}if(__fso1231){if(__fso1231.__r)return __fso1231;}}
}
function __fsd1221(Lup,__this,__args,code,deviceId,name,ip,opts){var L={__up:Lup,__this:__this,__args:__args};L.code=code;L.deviceId=deviceId;L.name=name;L.ip=ip;L.opts=opts;var __hs=[__fsc1234];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc1236(L){
if (L.deviceId && String(L.deviceId) !== L.id) return {__r:1,v:(null)}
L.subnet=(L.__up.mmSubnet(L.ip));
if (L.devs[L.id].boundSubnet && L.subnet && L.subnet !== L.devs[L.id].boundSubnet) return {__r:1,v:(null)}
if (!L.devs[L.id].boundSubnet && L.subnet) L.devs[L.id].boundSubnet = L.subnet;
if (L.devs[L.id].tokenExpiresAt && Date.now() > L.devs[L.id].tokenExpiresAt) return {__r:1,v:(null)}
if (!L.devs[L.id].tokenExpiresAt) {
            if (L.devs[L.id].pairedAt && Date.now() - L.devs[L.id].pairedAt > L.__up.ctx.MM_TOKEN_TTL_MS) return {__r:1,v:(null)} // T426
            L.devs[L.id].tokenExpiresAt = Date.now() + L.__up.ctx.MM_TOKEN_TTL_MS; // 旧设备宽限起算
          }
L.devs[L.id].lastSeen = Date.now();
}
function __fsc1237(L){
if (L.ip) L.devs[L.id].ip = String(L.ip);
L.__up.mmCfgWrite(L.c);
return {__r:1,v:({ id:L.id, name: L.devs[L.id].name || L.id, tokenExpiresAt: L.devs[L.id].tokenExpiresAt,
            storeKey: L.__up.ctx.MM_STORE_KEYS[L.devs[L.id].storeKey] ? L.devs[L.id].storeKey : 'pcpos_v1',
            role: L.devs[L.id].role === 'boss' ? 'boss' : 'staff' })}
}
function __fsc1241(L){
if(L.devs[L.id].tokenHash === L.h){var __fshs1239=[__fsc1236,__fsc1237],__fso1238=null;for(var __fsi1240=0;__fsi1240<__fshs1239.length;__fsi1240++){__fso1238=__fshs1239[__fsi1240](L);if(__fso1238)break}if(__fso1238){if(__fso1238.__r)return __fso1238;}}
}
function __fsc1245(L){
if (!L.token) return {__r:1,v:(null)}
L.h=(L.__up.sha256(Buffer.from(String(L.token), 'utf8')));
L.c=(L.__up.mmCfgRead());
L.devs=(L.c.devices || {});
for(L.id of Object.keys(L.devs)){var __fshs1243=[__fsc1241],__fso1242=null;for(var __fsi1244=0;__fsi1244<__fshs1243.length;__fsi1244++){__fso1242=__fshs1243[__fsi1244](L);if(__fso1242)break}if(__fso1242){if(__fso1242.__r)return __fso1242;if(__fso1242.__b)break;if(__fso1242.__c)continue;}}
return {__r:1,v:(null)}
}
function __fsc1250(L){
return {__r:1,v:(null)}
}
function __fsc1254(L){
try{var __fshs1247=[__fsc1245],__fso1246=null;for(var __fsi1248=0;__fsi1248<__fshs1247.length;__fsi1248++){__fso1246=__fshs1247[__fsi1248](L);if(__fso1246)break}if(__fso1246){if(__fso1246.__r)return __fso1246;}}catch(__fse1249){L.e=__fse1249;var __fshs1252=[__fsc1250],__fso1251=null;for(var __fsi1253=0;__fsi1253<__fshs1252.length;__fsi1253++){__fso1251=__fshs1252[__fsi1253](L);if(__fso1251)break}if(__fso1251){if(__fso1251.__r)return __fso1251;}}
}
function __fsd1235(Lup,__this,__args,token,ip,deviceId){var L={__up:Lup,__this:__this,__args:__args};L.token=token;L.ip=ip;L.deviceId=deviceId;var __hs=[__fsc1254];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc1255(L){
L.mmFieldVal=function mmFieldVal(key, f) {
    try { const r = L.ctx.db.prepare('SELECT json FROM state_fields WHERE store_key=? AND field=?').get(key, f);
      return r ? JSON.parse(r.json) : null; } catch (e) { return null; }
  };
L.mmSetField=function mmSetField(key, f, v, writer) {
    /* 审计189横扫事务: 字段+rev 同一事务(外层事务内可重入), 不留字段已改 rev 未涨 */
    const tx = L.writeTx(() => {
      const json = JSON.stringify(v);
      L.ctx.upField.run(key, f, json, L.sha256(Buffer.from(json, 'utf8')));
      const meta = L.ctx.qMeta.get(key);
      L.ctx.upMeta.run(key, ((meta && meta.rev) || 0) + 1, String(writer || 'mm'), Date.now());
    });
    tx();
  };
L.mmBumpRev=function mmBumpRev(key, writer) {
    const meta = L.ctx.qMeta.get(key);
    L.ctx.upMeta.run(key, ((meta && meta.rev) || 0) + 1, String(writer || 'mm'), Date.now());
  };
L.mmDeviceExpired=function mmDeviceExpired(d, now) { // T426: tokenExpiresAt 为准, 旧设备按 pairedAt+TTL
    if (!d) return true;
    const exp = d.tokenExpiresAt || (d.pairedAt ? d.pairedAt + L.ctx.MM_TOKEN_TTL_MS : 0);
    return !exp || (now || Date.now()) > exp;
  };
}
function __fsc1256(L){
L.mmCfgRead=function mmCfgRead() {
    try { const r = L.ctx.qKv.get('mm_config'); const c = r ? JSON.parse(r.v) : null;
      return c && typeof c === 'object' ? c : {}; } catch (e) { return {}; }
  };
L.mmCfgWrite=function mmCfgWrite(c) { try { L.ctx.upKv.run('mm_config', JSON.stringify(c), Date.now()); } catch (e) {} };
L.mmNewPairCode=function mmNewPairCode(c) {
    L.ctx._pairCodePlain = String(100000 + L.crypto.randomInt(900000));
    L.ctx._pairCodeExpiresAt = Date.now() + 24 * 3600000;
    c.pairSalt = L.crypto.randomBytes(16).toString('hex');
    c.pairCodeHash = L.sha256(Buffer.from(c.pairSalt + ':' + L.ctx._pairCodePlain, 'utf8'));
    c.pairCodeExpiresAt = L.ctx._pairCodeExpiresAt;
    delete c.pairCode; // 清掉旧版明文
  };
L.mmPairingEnabled=function mmPairingEnabled(c) {
    if (c.pairingEnabled !== undefined) return !!c.pairingEnabled;
    return !!(c.devices && Object.keys(c.devices).length);
  };
L.mmSetPairing=function mmSetPairing(enabled) {
    try {
      const c = L.mmCfgRead();
      c.pairingEnabled = !!enabled;
      if (!c.devices || typeof c.devices !== 'object') c.devices = {};
      if (enabled) L.mmNewPairCode(c);
      else { L.ctx._pairCodePlain = ''; L.ctx._pairCodeExpiresAt = 0; delete c.pairCodeHash; delete c.pairSalt; }
      L.mmCfgWrite(c);
      return { ok: true, pairingEnabled: !!enabled,
        pairCode: enabled ? L.ctx._pairCodePlain : '' };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  };
L.mmEnsureConfig=function mmEnsureConfig(){return __fsd1218(L,this,arguments)};
L.mmSubnet=function mmSubnet(ip) {
    const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.\d{1,3}$/.exec(String(ip || '').trim());
    return m ? m[1] + '.' + m[2] + '.' + m[3] : '';
  };
L.mmPair=function mmPair(code,deviceId,name,ip,opts){return __fsd1221(L,this,arguments,code,deviceId,name,ip,opts)};
L.mmAuth=function mmAuth(token,ip,deviceId){return __fsd1235(L,this,arguments,token,ip,deviceId)};
}
function __fsc1257(L){
L.mmDeviceValid=function mmDeviceValid(deviceId) {
    try {
      const c = L.mmCfgRead(); const d = c.devices && c.devices[String(deviceId || '')];
      return !!d && !L.mmDeviceExpired(d);
    } catch (e) { return false; }
  };
L.mmRevoke=function mmRevoke(deviceId) {
    try { const c = L.mmCfgRead();
      if (c.devices) delete c.devices[String(deviceId || '')];
      L.mmCfgWrite(c); return { ok: true };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  };
}
function __fsc1258(L){
L.mmRotateToken=function mmRotateToken(token, ip, deviceId) {
    const dev = L.mmAuth(token, ip, deviceId);
    if (!dev) return { ok: false, error: 'unauthorized' };
    try {
      const c = L.mmCfgRead();
      const nt = L.crypto.randomBytes(24).toString('hex');
      c.devices[dev.id].tokenHash = L.sha256(Buffer.from(nt, 'utf8'));
      c.devices[dev.id].tokenIssuedAt = Date.now();
      c.devices[dev.id].tokenExpiresAt = Date.now() + L.ctx.MM_TOKEN_TTL_MS;
      if (L.mmSubnet(ip)) c.devices[dev.id].boundSubnet = L.mmSubnet(ip);
      L.mmCfgWrite(c);
      return { ok: true, deviceId: dev.id, token: nt, tokenExpiresAt: c.devices[dev.id].tokenExpiresAt };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  };
}
function __fsc1259(L){
({crypto:L.crypto,sha256:L.sha256}=(L.ctx));
L.writeTx=((...a) => L.ctx.writeTx(...a));
L.ctx.MM_ALLOW = { _batchSoldoutPrev:1,_bfVoidReason:1,_bkVoidReason:1,_cfVoidReason:1,_demoClearedV1:1,_fastReverseCount:1,_fc2VoidReason:1,_grpLockDefaultFix:1,_mktSeeded:1,_mktSeeded2:1,_mtVoidReason:1,_permJialeifu:1,_permMiniapp:1,_permR3:1,_permRound1:1,_rtVoidReason:1,_seedLoginResetV1:1,_seedPromoOffV1:1,_stockSeeded:1,account:1,afterFullReset:1,apDevices:1,applications:1,areas:1,assetStock:1,backupMail:1,bakery:1,bakeryCfg:1,bakeryMemberId:1,bakerySeeded:1,barStorage:1,bills:1,bossAI:1,brand:1,brandArchiveMeta:1,brandArchives:1,buffetCfg:1,buffetSeeded:1,buffetWaitCare:1,buttonLayout:1,callLogs:1,cameraAlarms:1,cameraRecords:1,cameraSnaps:1,cameras:1,cardSizes:1,cats:1,checkoutCfg:1,cleanup:1,coffeeCfg:1,coffeeMemberId:1,coffeePickupMin:1,coffeeQueueAnomaly:1,coffeeQueueDay:1,coffeeSeeded:1,comboCats:1,comm:1,countSheets:1,couponLog:1,couponUseLog:1,couponVerifyLog:1,coupons:1,creditPayments:1,currentStoreId:1,currentUser:1,custFiles:1,customLabels:1,dangerAudit:1,dangerAuth:1,dayCloses:1,dayLockedDates:1,delivery:1,demoFillV1:1,dianbao:1,dishTrash:1,dishes:1,douyin:1,douyinQueue:1,dvrs:1,employees:1,expiryCfg:1,fastAddOnStats:1,fastCart:1,fastCfg:1,fastMemberId:1,fastNote:1,fastOrderType:1,fastQueueAnomaly:1,fastQueueDay:1,financeExtra:1,foldOrder:1,formalBiz:1,formalBizAt:1,gap:1,gap2:1,gap3:1,group:1,groupBuyLog:1,groupChannels:1,groupOps:1,groups:1,guideDone:1,handovers:1,holds:1,inboundDocs:1,inventory:1,inviteLogs:1,invoiceRecords:1,issueSheets:1,kds:1,lastAutoBackup:1,licClock:1,localeHabits:1,loginUser:1,lotteryRecords:1,memberCardSchemes:1,memberImportTpl:1,memberLedger:1,memberLevels:1,memberPromos:1,memberRules:1,memberTags:1,members:1,menuHidden:1,menuHiddenLabels:1,menuItemStyles:1,menuOrders:1,milkCfg:1,milkMemberId:1,milkQueueAnomaly:1,milkQueueDay:1,milkSeeded:1,milkSpec:1,mini2:1,miniDecor:1,miniOrder:1,mktChannels:1,mktExtra:1,mktPlans:1,mktRules:1,mmPrintJobs:1,mmPrinters:1,mobileQuota:1,modeAudit:1,modeCfg:1,moduleLayout:1,monthCloses:1,netDevices:1,ops:1,payCfg:1,payRecords:1,pointsGifts:1,priceCfg:1,promos:1,purchaseOrders:1,queue:1,receiptCfg:1,rechargePacks:1,rechargePending:1,recipes:1,reclaimLogs:1,repFavorites:1,resWaitlist:1,reservations:1,reserveCfg:1,reserveMenuOrder:1,reservePay:1,reserveTasks:1,reserveV2Seeded:1,retailCfg:1,retailExchanges:1,retailMemberId:1,retailPromoId:1,retailSeeded:1,reviews:1,riskLogs:1,salesTargets:1,semiJobs:1,seq:1,settings:1,shiftReserves:1,smsAccount:1,smsApplications:1,smsQueue:1,smsRecharges:1,smsTemplates:1,soldoutLog:1,staff:1,staffRoles:1,stk2:1,stockCatTree:1,stockCloses:1,stockDepts:1,stockItems:1,stockLedger:1,stockLedgerSeq:1,stockModeLog:1,stockMonthCloses:1,stockOpening:1,stockPeriod:1,stockRules:1,store:1,storeAccounts:1,suppliers:1,supply:1,supportDesk:1,sysBrand:1,tables:1,terminals:1,ticketCfg:1,todayCfg:1,toolLinks:1,toolNotes:1,topLayout:1,transferShortages:1,transfers:1,types:1,uiLang:1,waitCall:1,waiterSync:1,warehouses:1,wechat:1,unknownScans:1,mmAnomalies:1 };
L.ctx.MM_HOST_ONLY = { storeAccounts: 1, account: 1, groups: 1, employees: 1,
    staffRoles: 1, currentStoreId: 1, dangerAuth: 1, dangerAudit: 1 };
L.ctx.MM_BOSS_ONLY = { payCfg: 1, settings: 1, store: 1, brand: 1, sysBrand: 1,
    memberRules: 1, memberLevels: 1, memberCardSchemes: 1, rechargePacks: 1,
    priceCfg: 1, checkoutCfg: 1, receiptCfg: 1, modeCfg: 1, smsAccount: 1,
    group: 1, groupOps: 1, terminals: 1, netDevices: 1, cameras: 1, dvrs: 1 };
L.ctx.MM_STORE_KEYS = { pcpos_v1: 1, pcpos_test_v1: 1 };
L.ctx.MM_EXCLUDE = { _rev: 1, _writer: 1, _updatedAt: 1, _bigData: 1, _schemaVersion: 1, sec: 1, printers: 1, printQueue: 1, printRecords: 1, printFaults: 1, printCfg: 1, logs: 1, accountOps: 1, theme: 1, memberLedgerArchive: 1, stockLedgerArchive: 1, handoversArchive: 1, logsArchive: 1, payRecordsArchive: 1 };
L.ctx._pairCodePlain = '';
L.ctx._pairCodeExpiresAt = 0;
L.ctx.MM_TOKEN_TTL_MS = 90 * 86400000;
L.ctx.MM_PAIR_MAX_FAIL = 5;
L.ctx.MM_PAIR_LOCK_MS = 5 * 60 * 1000;
L.ctx.MM_PAIR_DECAY_MS = 15 * 60 * 1000;
Object.assign(L.ctx, { mmFieldVal:L.mmFieldVal, mmSetField:L.mmSetField, mmBumpRev:L.mmBumpRev, mmDeviceExpired:L.mmDeviceExpired, mmCfgRead:L.mmCfgRead, mmCfgWrite:L.mmCfgWrite, mmNewPairCode:L.mmNewPairCode, mmPairingEnabled:L.mmPairingEnabled, mmSetPairing:L.mmSetPairing, mmEnsureConfig:L.mmEnsureConfig, mmSubnet:L.mmSubnet, mmPair:L.mmPair, mmAuth:L.mmAuth, mmDeviceValid:L.mmDeviceValid, mmRevoke:L.mmRevoke, mmRotateToken:L.mmRotateToken });
L.mmFieldVal = function (...a) { return L.ctx.mmFieldVal(...a); };
L.mmSetField = function (...a) { return L.ctx.mmSetField(...a); };
L.mmBumpRev = function (...a) { return L.ctx.mmBumpRev(...a); };
L.mmDeviceExpired = function (...a) { return L.ctx.mmDeviceExpired(...a); };
L.mmCfgRead = function (...a) { return L.ctx.mmCfgRead(...a); };
L.mmCfgWrite = function (...a) { return L.ctx.mmCfgWrite(...a); };
L.mmNewPairCode = function (...a) { return L.ctx.mmNewPairCode(...a); };
L.mmPairingEnabled = function (...a) { return L.ctx.mmPairingEnabled(...a); };
L.mmSetPairing = function (...a) { return L.ctx.mmSetPairing(...a); };
L.mmEnsureConfig = function (...a) { return L.ctx.mmEnsureConfig(...a); };
L.mmSubnet = function (...a) { return L.ctx.mmSubnet(...a); };
L.mmPair = function (...a) { return L.ctx.mmPair(...a); };
L.mmAuth = function (...a) { return L.ctx.mmAuth(...a); };
L.mmDeviceValid = function (...a) { return L.ctx.mmDeviceValid(...a); };
L.mmRevoke = function (...a) { return L.ctx.mmRevoke(...a); };
L.mmRotateToken = function (...a) { return L.ctx.mmRotateToken(...a); };
}
module.exports = function register(ctx){var L={__this:this,__args:arguments};L.ctx=ctx;var __hs=[__fsc1255,__fsc1256,__fsc1257,__fsc1258,__fsc1259];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}};
