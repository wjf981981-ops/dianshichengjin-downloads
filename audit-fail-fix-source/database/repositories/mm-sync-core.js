'use strict';
/* audit-fail-fix: 多机同步核心: 字段原语/配对/鉴权/设备
   原 split-deep repositories/multi-machine.js 第18-243行 逐字切分, 函数体未改写; 跨模块经 ctx 转发。 */
module.exports = function register(ctx) {
const { crypto, sha256 } = ctx;
const writeTx = (...a) => ctx.writeTx(...a);

  /* ---------- 多机同步核心: 主机权威, 字段级 CAS ----------
     副机(完整系统)经局域网 HTTP 连主机, 读写主机同一 state_fields;
     每字段带 hash, 副机推送时报 baseHash: 与主机现值一致才落, 不一致
     返回冲突+主机现值, 副机三方合并后重推。主机渲染层靠 rev 变化拉取。
     配对: 主机生成 6 位连接码(存 kv), 副机填码验证通过直接发 token,
     不需主机确认; 主机可看已连副机并断开(revoke)。 */
  /* T446: 副机字段白名单(系统真实字段, 由 index.html S.* 提取); 白名单外新字段
     一律拒绝推送/不下发。MM_HOST_ONLY: 账号/人员/集团类只许主机改, 副机只读拉取 */
ctx.MM_ALLOW = { _batchSoldoutPrev:1,_bfVoidReason:1,_bkVoidReason:1,_cfVoidReason:1,_demoClearedV1:1,_fastReverseCount:1,_fc2VoidReason:1,_grpLockDefaultFix:1,_mktSeeded:1,_mktSeeded2:1,_mtVoidReason:1,_permJialeifu:1,_permMiniapp:1,_permR3:1,_permRound1:1,_rtVoidReason:1,_seedLoginResetV1:1,_seedPromoOffV1:1,_stockSeeded:1,account:1,afterFullReset:1,apDevices:1,applications:1,areas:1,assetStock:1,backupMail:1,bakery:1,bakeryCfg:1,bakeryMemberId:1,bakerySeeded:1,barStorage:1,bills:1,bossAI:1,brand:1,brandArchiveMeta:1,brandArchives:1,buffetCfg:1,buffetSeeded:1,buffetWaitCare:1,buttonLayout:1,callLogs:1,cameraAlarms:1,cameraRecords:1,cameraSnaps:1,cameras:1,cardSizes:1,cats:1,checkoutCfg:1,cleanup:1,coffeeCfg:1,coffeeMemberId:1,coffeePickupMin:1,coffeeQueueAnomaly:1,coffeeQueueDay:1,coffeeSeeded:1,comboCats:1,comm:1,countSheets:1,couponLog:1,couponUseLog:1,couponVerifyLog:1,coupons:1,creditPayments:1,currentStoreId:1,currentUser:1,custFiles:1,customLabels:1,dangerAudit:1,dangerAuth:1,dayCloses:1,dayLockedDates:1,delivery:1,demoFillV1:1,dianbao:1,dishTrash:1,dishes:1,douyin:1,douyinQueue:1,dvrs:1,employees:1,expiryCfg:1,fastAddOnStats:1,fastCart:1,fastCfg:1,fastMemberId:1,fastNote:1,fastOrderType:1,fastQueueAnomaly:1,fastQueueDay:1,financeExtra:1,foldOrder:1,formalBiz:1,formalBizAt:1,gap:1,gap2:1,gap3:1,group:1,groupBuyLog:1,groupChannels:1,groupOps:1,groups:1,guideDone:1,handovers:1,holds:1,inboundDocs:1,inventory:1,inviteLogs:1,invoiceRecords:1,issueSheets:1,kds:1,lastAutoBackup:1,licClock:1,localeHabits:1,loginUser:1,lotteryRecords:1,memberCardSchemes:1,memberImportTpl:1,memberLedger:1,memberLevels:1,memberPromos:1,memberRules:1,memberTags:1,members:1,menuHidden:1,menuHiddenLabels:1,menuItemStyles:1,menuOrders:1,milkCfg:1,milkMemberId:1,milkQueueAnomaly:1,milkQueueDay:1,milkSeeded:1,milkSpec:1,mini2:1,miniDecor:1,miniOrder:1,mktChannels:1,mktExtra:1,mktPlans:1,mktRules:1,mmPrintJobs:1,mmPrinters:1,mobileQuota:1,modeAudit:1,modeCfg:1,moduleLayout:1,monthCloses:1,netDevices:1,ops:1,payCfg:1,payRecords:1,pointsGifts:1,priceCfg:1,promos:1,purchaseOrders:1,queue:1,receiptCfg:1,rechargePacks:1,rechargePending:1,recipes:1,reclaimLogs:1,repFavorites:1,resWaitlist:1,reservations:1,reserveCfg:1,reserveMenuOrder:1,reservePay:1,reserveTasks:1,reserveV2Seeded:1,retailCfg:1,retailExchanges:1,retailMemberId:1,retailPromoId:1,retailSeeded:1,reviews:1,riskLogs:1,salesTargets:1,semiJobs:1,seq:1,settings:1,shiftReserves:1,smsAccount:1,smsApplications:1,smsQueue:1,smsRecharges:1,smsTemplates:1,soldoutLog:1,staff:1,staffRoles:1,stk2:1,stockCatTree:1,stockCloses:1,stockDepts:1,stockItems:1,stockLedger:1,stockLedgerSeq:1,stockModeLog:1,stockMonthCloses:1,stockOpening:1,stockPeriod:1,stockRules:1,store:1,storeAccounts:1,suppliers:1,supply:1,supportDesk:1,sysBrand:1,tables:1,terminals:1,ticketCfg:1,todayCfg:1,toolLinks:1,toolNotes:1,topLayout:1,transferShortages:1,transfers:1,types:1,uiLang:1,waitCall:1,waiterSync:1,warehouses:1,wechat:1,unknownScans:1,mmAnomalies:1 };
  ctx.MM_HOST_ONLY = { storeAccounts: 1, account: 1, groups: 1, employees: 1,
    staffRoles: 1, currentStoreId: 1, dangerAuth: 1, dangerAudit: 1 };
  /* T446 服务端角色校验: 敏感配置字段只有 boss 角色副机可写, staff 副机只读拉取;
     members 单独做增额守卫(见 mmMemberGuard), 正常扣款/储值(带流水)放行 */
  ctx.MM_BOSS_ONLY = { payCfg: 1, settings: 1, store: 1, brand: 1, sysBrand: 1,
    memberRules: 1, memberLevels: 1, memberCardSchemes: 1, rechargePacks: 1,
    priceCfg: 1, checkoutCfg: 1, receiptCfg: 1, modeCfg: 1, smsAccount: 1,
    group: 1, groupOps: 1, terminals: 1, netDevices: 1, cameras: 1, dvrs: 1 };
  ctx.MM_STORE_KEYS = { pcpos_v1: 1, pcpos_test_v1: 1 };
  function mmFieldVal(key, f) {
    try { const r = ctx.db.prepare('SELECT json FROM state_fields WHERE store_key=? AND field=?').get(key, f);
      return r ? JSON.parse(r.json) : null; } catch (e) { return null; }
  }
  function mmSetField(key, f, v, writer) {
    /* 审计189横扫事务: 字段+rev 同一事务(外层事务内可重入), 不留字段已改 rev 未涨 */
    const tx = writeTx(() => {
      const json = JSON.stringify(v);
      ctx.upField.run(key, f, json, sha256(Buffer.from(json, 'utf8')));
      const meta = ctx.qMeta.get(key);
      ctx.upMeta.run(key, ((meta && meta.rev) || 0) + 1, String(writer || 'mm'), Date.now());
    });
    tx();
  }
  function mmBumpRev(key, writer) {
    const meta = ctx.qMeta.get(key);
    ctx.upMeta.run(key, ((meta && meta.rev) || 0) + 1, String(writer || 'mm'), Date.now());
  }
  function mmDeviceExpired(d, now) { // T426: tokenExpiresAt 为准, 旧设备按 pairedAt+TTL
    if (!d) return true;
    const exp = d.tokenExpiresAt || (d.pairedAt ? d.pairedAt + ctx.MM_TOKEN_TTL_MS : 0);
    return !exp || (now || Date.now()) > exp;
  }
  ctx.MM_EXCLUDE = { _rev: 1, _writer: 1, _updatedAt: 1, _bigData: 1, _schemaVersion: 1, sec: 1, printers: 1, printQueue: 1, printRecords: 1, printFaults: 1, printCfg: 1, logs: 1, accountOps: 1, theme: 1, memberLedgerArchive: 1, stockLedgerArchive: 1, handoversArchive: 1, logsArchive: 1, payRecordsArchive: 1 }; // printers/logs/theme 每台本地, 不同步覆盖
  function mmCfgRead() {
    try { const r = ctx.qKv.get('mm_config'); const c = r ? JSON.parse(r.v) : null;
      return c && typeof c === 'object' ? c : {}; } catch (e) { return {}; }
  }
  function mmCfgWrite(c) { try { ctx.upKv.run('mm_config', JSON.stringify(c), Date.now()); } catch (e) {} }
  /* T673: 配对码明文只在本进程内存, 库里只存加盐哈希+过期; 重启后旧码作废,
     主机打开多机设置看新码。副机 token 90 天过期, 重配对即轮换。 */
  ctx._pairCodePlain = '';
ctx._pairCodeExpiresAt = 0;
  ctx.MM_TOKEN_TTL_MS = 90 * 86400000;
  function mmNewPairCode(c) {
    ctx._pairCodePlain = String(100000 + crypto.randomInt(900000));
    ctx._pairCodeExpiresAt = Date.now() + 24 * 3600000;
    c.pairSalt = crypto.randomBytes(16).toString('hex');
    c.pairCodeHash = sha256(Buffer.from(c.pairSalt + ':' + ctx._pairCodePlain, 'utf8'));
    c.pairCodeExpiresAt = ctx._pairCodeExpiresAt;
    delete c.pairCode; // 清掉旧版明文
  }
  /* T670 配对默认关闭: 新装/无已连副机时不生成配对码, 商家在多机设置里
     点「开启配对」才生成; 已有副机的老商家保持开启不打断重配对。 */
  function mmPairingEnabled(c) {
    if (c.pairingEnabled !== undefined) return !!c.pairingEnabled;
    return !!(c.devices && Object.keys(c.devices).length);
  }
  function mmSetPairing(enabled) {
    try {
      const c = mmCfgRead();
      c.pairingEnabled = !!enabled;
      if (!c.devices || typeof c.devices !== 'object') c.devices = {};
      if (enabled) mmNewPairCode(c);
      else { ctx._pairCodePlain = ''; ctx._pairCodeExpiresAt = 0; delete c.pairCodeHash; delete c.pairSalt; }
      mmCfgWrite(c);
      return { ok: true, pairingEnabled: !!enabled,
        pairCode: enabled ? ctx._pairCodePlain : '' };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }
  function mmEnsureConfig() {
    const c = mmCfgRead();
    if (!c.devices || typeof c.devices !== 'object') c.devices = {};
    const pairingEnabled = mmPairingEnabled(c);
    if (c.pairingEnabled === undefined) c.pairingEnabled = pairingEnabled;
    if (pairingEnabled) {
      if (!ctx._pairCodePlain || Date.now() > ctx._pairCodeExpiresAt || !c.pairCodeHash) mmNewPairCode(c);
      else delete c.pairCode;
    } else { ctx._pairCodePlain = ''; delete c.pairCode; }
    mmCfgWrite(c);
    return { ok: true, pairingEnabled,
      pairCode: pairingEnabled ? ctx._pairCodePlain : '', pairCodeExpiresAt: ctx._pairCodeExpiresAt,
      devices: Object.keys(c.devices).map(id => ({ id, name: c.devices[id].name || id,
        ip: c.devices[id].ip || '', lastSeen: c.devices[id].lastSeen || 0,
        pairedAt: c.devices[id].pairedAt || 0,
        storeKey: c.devices[id].storeKey || 'pcpos_v1',
        role: c.devices[id].role || 'staff' })) };
  }
  // 配对失败限流: 同一来源IP连续错5次锁5分钟(锁定期间正确码也拒),
  // 成功清零, 15分钟无失败计数衰减清零; 状态存 mm_config.pairFail
  // 持久化, 重启不解除。按IP锁: 攻击者锁的是自己, 正常副机不受影响。
  ctx.MM_PAIR_MAX_FAIL = 5;
ctx.MM_PAIR_LOCK_MS = 5 * 60 * 1000;
ctx.MM_PAIR_DECAY_MS = 15 * 60 * 1000;
  function mmSubnet(ip) {
    const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.\d{1,3}$/.exec(String(ip || '').trim());
    return m ? m[1] + '.' + m[2] + '.' + m[3] : '';
  }
  function mmPair(code, deviceId, name, ip, opts) {
    try {
      const c = mmCfgRead();
      if (!mmPairingEnabled(c)) return { ok: false, error: 'pairing_disabled' }; // T670
      const now = Date.now();
      /* T424 锁定按 IP+deviceId: 同NAT下攻击者锁自己设备, 合法副机(不同deviceId)不受连带;
         同IP总失败>25次仍锁IP防换deviceId爆破 */
      const failKey = (String(ip || 'unknown') + '|' + String(deviceId || 'nodev')).slice(0, 128);
      const ipKey = ('ip|' + String(ip || 'unknown')).slice(0, 80);
      if (!c.pairFail || typeof c.pairFail !== 'object') c.pairFail = {};
      for (const k of Object.keys(c.pairFail)) {
        const f = c.pairFail[k] || {};
        if ((!f.lockedUntil || f.lockedUntil <= now) && now - (f.lastFailAt || 0) > ctx.MM_PAIR_DECAY_MS)
          delete c.pairFail[k];
      }
      const ipFail = c.pairFail[ipKey] || { count: 0, lockedUntil: 0, lastFailAt: 0 };
      if (ipFail.lockedUntil > now) { mmCfgWrite(c);
        return { ok: false, error: 'locked', retryAfterSec: Math.ceil((ipFail.lockedUntil - now) / 1000) }; }
      const fail = c.pairFail[failKey] || { count: 0, lockedUntil: 0, lastFailAt: 0 };
      if (fail.lockedUntil > now) {
        mmCfgWrite(c);
        return { ok: false, error: 'locked', retryAfterSec: Math.ceil((fail.lockedUntil - now) / 1000) };
      }
      if (fail.lockedUntil) { fail.count = 0; fail.lockedUntil = 0; } // 锁过期, 重新计数
      const given = String(code || '');
      const givenHash = c.pairSalt ? sha256(Buffer.from(c.pairSalt + ':' + given, 'utf8')) : '';
      const codeOk = !!ctx._pairCodePlain && Date.now() <= ctx._pairCodeExpiresAt &&
        !!c.pairCodeHash && givenHash.length === String(c.pairCodeHash).length &&
        crypto.timingSafeEqual(Buffer.from(givenHash), Buffer.from(String(c.pairCodeHash)));
      if (!codeOk) {
        if (now - (fail.lastFailAt || 0) > ctx.MM_PAIR_DECAY_MS) fail.count = 0;
        fail.count = (fail.count || 0) + 1;
        fail.lastFailAt = now;
        if (now - (ipFail.lastFailAt || 0) > ctx.MM_PAIR_DECAY_MS) ipFail.count = 0;
        ipFail.count = (ipFail.count || 0) + 1; ipFail.lastFailAt = now;
        if (ipFail.count >= 25) ipFail.lockedUntil = now + ctx.MM_PAIR_LOCK_MS;
        c.pairFail[ipKey] = ipFail;
        if (fail.count >= ctx.MM_PAIR_MAX_FAIL) {
          fail.lockedUntil = now + ctx.MM_PAIR_LOCK_MS;
          c.pairFail[failKey] = fail; mmCfgWrite(c);
          return { ok: false, error: 'locked', retryAfterSec: Math.ceil(ctx.MM_PAIR_LOCK_MS / 1000) };
        }
        c.pairFail[failKey] = fail; mmCfgWrite(c);
        return { ok: false, error: 'bad_code', attemptsLeft: ctx.MM_PAIR_MAX_FAIL - fail.count };
      }
      delete c.pairFail[failKey]; delete c.pairFail[ipKey]; // 成功清零
      const id = String(deviceId || '').slice(0, 64) || ('mm-' + crypto.randomBytes(6).toString('hex'));
      const token = crypto.randomBytes(24).toString('hex');
      if (!c.devices || typeof c.devices !== 'object') c.devices = {};
      const storeKey = ctx.MM_STORE_KEYS[opts && opts.storeKey] ? opts.storeKey : 'pcpos_v1'; // T443 token绑store_key
      const role = (opts && opts.role === 'boss') ? 'boss' : 'staff'; // T446 角色
      c.devices[id] = { name: String(name || '副机').slice(0, 40), ip: String(ip || ''),
        boundSubnet: mmSubnet(ip), // T650 token 绑配对网段
        storeKey, role,
        tokenHash: sha256(Buffer.from(token, 'utf8')),
        pairedAt: (c.devices[id] && c.devices[id].pairedAt) || Date.now(), lastSeen: Date.now(),
        tokenIssuedAt: Date.now(), tokenExpiresAt: Date.now() + ctx.MM_TOKEN_TTL_MS }; // T673 过期+重配对轮换
      mmCfgWrite(c);
      return { ok: true, deviceId: id, token, tokenExpiresAt: c.devices[id].tokenExpiresAt,
        storeKey, role };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }
  function mmAuth(token, ip, deviceId) {
    try {
      if (!token) return null;
      const h = sha256(Buffer.from(String(token), 'utf8'));
      const c = mmCfgRead(); const devs = c.devices || {};
      for (const id of Object.keys(devs)) {
        if (devs[id].tokenHash === h) {
          /* T650 防重放: 设备ID对不上拒; 来源网段与配对网段不同拒
             (同网段 DHCP 换 IP 放行并更新, 明文局域网已接受风险的残留);
             老设备无绑定网段首次验真时补绑。 */
          if (deviceId && String(deviceId) !== id) return null;
          const subnet = mmSubnet(ip);
          if (devs[id].boundSubnet && subnet && subnet !== devs[id].boundSubnet) return null;
          if (!devs[id].boundSubnet && subnet) devs[id].boundSubnet = subnet;
          if (devs[id].tokenExpiresAt && Date.now() > devs[id].tokenExpiresAt) return null; // T673 过期须重新配对
          if (!devs[id].tokenExpiresAt) {
            if (devs[id].pairedAt && Date.now() - devs[id].pairedAt > ctx.MM_TOKEN_TTL_MS) return null; // T426
            devs[id].tokenExpiresAt = Date.now() + ctx.MM_TOKEN_TTL_MS; // 旧设备宽限起算
          }
          devs[id].lastSeen = Date.now(); if (ip) devs[id].ip = String(ip);
          mmCfgWrite(c);
          return { id, name: devs[id].name || id, tokenExpiresAt: devs[id].tokenExpiresAt,
            storeKey: ctx.MM_STORE_KEYS[devs[id].storeKey] ? devs[id].storeKey : 'pcpos_v1',
            role: devs[id].role === 'boss' ? 'boss' : 'staff' };
        }
      }
      return null;
    } catch (e) { return null; }
  }
  /* T427: SSE 心跳查设备仍有效(未撤销/未过期), 无效即断开长连接 */
  function mmDeviceValid(deviceId) {
    try {
      const c = mmCfgRead(); const d = c.devices && c.devices[String(deviceId || '')];
      return !!d && !mmDeviceExpired(d);
    } catch (e) { return false; }
  }
  function mmRevoke(deviceId) {
    try { const c = mmCfgRead();
      if (c.devices) delete c.devices[String(deviceId || '')];
      mmCfgWrite(c); return { ok: true };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }
  /* T673 token 轮换: 持现 token 的副机换新 token, 旧 token 立即作废 */
  function mmRotateToken(token, ip, deviceId) {
    const dev = mmAuth(token, ip, deviceId);
    if (!dev) return { ok: false, error: 'unauthorized' };
    try {
      const c = mmCfgRead();
      const nt = crypto.randomBytes(24).toString('hex');
      c.devices[dev.id].tokenHash = sha256(Buffer.from(nt, 'utf8'));
      c.devices[dev.id].tokenIssuedAt = Date.now();
      c.devices[dev.id].tokenExpiresAt = Date.now() + ctx.MM_TOKEN_TTL_MS;
      if (mmSubnet(ip)) c.devices[dev.id].boundSubnet = mmSubnet(ip);
      mmCfgWrite(c);
      return { ok: true, deviceId: dev.id, token: nt, tokenExpiresAt: c.devices[dev.id].tokenExpiresAt };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }
Object.assign(ctx, { mmFieldVal, mmSetField, mmBumpRev, mmDeviceExpired, mmCfgRead, mmCfgWrite, mmNewPairCode, mmPairingEnabled, mmSetPairing, mmEnsureConfig, mmSubnet, mmPair, mmAuth, mmDeviceValid, mmRevoke, mmRotateToken });
mmFieldVal = function (...a) { return ctx.mmFieldVal(...a); };
mmSetField = function (...a) { return ctx.mmSetField(...a); };
mmBumpRev = function (...a) { return ctx.mmBumpRev(...a); };
mmDeviceExpired = function (...a) { return ctx.mmDeviceExpired(...a); };
mmCfgRead = function (...a) { return ctx.mmCfgRead(...a); };
mmCfgWrite = function (...a) { return ctx.mmCfgWrite(...a); };
mmNewPairCode = function (...a) { return ctx.mmNewPairCode(...a); };
mmPairingEnabled = function (...a) { return ctx.mmPairingEnabled(...a); };
mmSetPairing = function (...a) { return ctx.mmSetPairing(...a); };
mmEnsureConfig = function (...a) { return ctx.mmEnsureConfig(...a); };
mmSubnet = function (...a) { return ctx.mmSubnet(...a); };
mmPair = function (...a) { return ctx.mmPair(...a); };
mmAuth = function (...a) { return ctx.mmAuth(...a); };
mmDeviceValid = function (...a) { return ctx.mmDeviceValid(...a); };
mmRevoke = function (...a) { return ctx.mmRevoke(...a); };
mmRotateToken = function (...a) { return ctx.mmRotateToken(...a); };
};
