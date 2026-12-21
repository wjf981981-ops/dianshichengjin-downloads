'use strict';
/* split-deep: 原 db.js 第3130-3957行逐字切分 (多机同步/跨店会员/跨店库存调拨)
   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */
module.exports = function register(ctx) {
const { crypto, sha256 } = ctx;
const applyDeletedMembers = (...a) => ctx.applyDeletedMembers(...a);
const bigFieldActive = (...a) => ctx.bigFieldActive(...a);
const dedupeBillsArr = (...a) => ctx.dedupeBillsArr(...a);
const deletedMembers = (...a) => ctx.deletedMembers(...a);
const ensureSentinel = (...a) => ctx.ensureSentinel(...a);
const extractImages = (...a) => ctx.extractImages(...a);
const indexBig = (...a) => ctx.indexBig(...a);
const mmPreserveSecrets = (...a) => ctx.mmPreserveSecrets(...a);
const scrubSecrets = (...a) => ctx.scrubSecrets(...a);
const validateBigArrays = (...a) => ctx.validateBigArrays(...a);
const validateFieldTypes = (...a) => ctx.validateFieldTypes(...a);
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
  /* 大数据模式下 members/bills/memberLedger 的权威值在行级表, mm 对外 hash 统一为
     截断缓存快照的 hash(mmGetFields/mmHashes/mmApply 三处一致), 否则副机永远 CAS 冲突 */
  function mmBigSnapshot(key, field) {
    const order = field === 'members' ? 'total_spent DESC, id DESC' : 'ts DESC, id DESC';
    const ex = field === 'members' ? " AND id<>''" : ''; // 哨兵会员不同步给副机
    return ctx.db.prepare('SELECT json FROM ' + ctx.BIG_FIELDS[field] + ' WHERE store_key=?' + ex + ' ORDER BY ' + order + ' LIMIT ?')
      .all(key, ctx.BIG_CACHE[field]).map(r => JSON.parse(r.json));
  }
  function mmBigHash(key, field) {
    return sha256(Buffer.from(JSON.stringify(mmBigSnapshot(key, field)), 'utf8'));
  }
  function mmHashes(key) {
    try {
      const meta = ctx.qMeta.get(key);
      const hashes = {};
      for (const r of ctx.qHashes.all(key)) if (!ctx.MM_EXCLUDE[r.field] && ctx.MM_ALLOW[r.field]) hashes[r.field] = r.hash;
      for (const f of Object.keys(ctx.BIG_FIELDS))
        if (bigFieldActive(key, f)) hashes[f] = mmBigHash(key, f);
      return { ok: true, rev: meta ? (meta.rev || 0) : 0, writer: meta ? (meta.writer || '') : '', hashes };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), hashes: {} }; }
  }
  function mmGetFields(key, fields) {
    try {
      const want = (Array.isArray(fields) ? fields : []).filter(f => f && !ctx.MM_EXCLUDE[f] && ctx.MM_ALLOW[f]).slice(0, 300);
      const out = {}; const hashes = {};
      for (const f of want) {
        if (bigFieldActive(key, f)) {
          out[f] = scrubSecrets(mmBigSnapshot(key, f)); // T450
          hashes[f] = sha256(Buffer.from(JSON.stringify(out[f]), 'utf8'));
          continue;
        }
        const r = ctx.db.prepare('SELECT json,hash FROM state_fields WHERE store_key=? AND field=?').get(key, f);
        if (r) { try { out[f] = scrubSecrets(JSON.parse(r.json)); } catch (e) { out[f] = null; } hashes[f] = r.hash; }
        else { out[f] = null; hashes[f] = null; }
      }
      const meta = ctx.qMeta.get(key);
      return { ok: true, rev: meta ? (meta.rev || 0) : 0, fields: out, hashes };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), fields: {}, hashes: {} }; }
  }
  /* 推送批次幂等: 副机推送已落主机但响应丢失时, 同 batchId 重推直接回原结果,
     不进冲突合并——否则客户端三方合并把同一笔扣款/储值增量叠加两次。 */
  function mmBatchGet(key, batchId, writer) {
    if (!batchId) return null;
    try {
      const r = ctx.qKv.get(key + ':mm_batches');
      const list = r ? JSON.parse(r.v) : [];
      return list.find(b => b.id === batchId && b.writer === String(writer || 'mm')) || null;
    } catch (e) { return null; }
  }
  function mmBatchPut(key, rec) {
    try {
      const r = ctx.qKv.get(key + ':mm_batches');
      let list = r ? JSON.parse(r.v) : [];
      if (!Array.isArray(list)) list = [];
      list = list.filter(b => !(b.id === rec.id && b.writer === rec.writer));
      list.push(rec);
      if (list.length > 200) list = list.slice(list.length - 200);
      ctx.upKv.run(key + ':mm_batches', JSON.stringify(list), Date.now());
    } catch (e) { throw e; } // 审计189: 幂等记录写失败整批回滚, 不吞
  }
  /* T446 members增额守卫: 余额/积分/赠送余额增加必须同批带 memberLedger 流水且增额<=流水额,
     否则整字段拒绝(防副机把balance改88888); 扣减/正常营业放行, 负数拒绝 */
  function mmMemberGuard(key, fields) {
    const item = fields && fields.members;
    if (!item || !Array.isArray(item.value)) return null;
    const cur = mmFieldVal(key, 'members');
    if (!Array.isArray(cur)) return null;
    const curMap = {}; cur.forEach(m => { if (m && m.id != null) curMap[String(m.id)] = m; });
    const led = (fields.memberLedger && Array.isArray(fields.memberLedger.value))
      ? fields.memberLedger.value : [];
    const ledIds = new Set(); const curLed = mmFieldVal(key, 'memberLedger');
    (Array.isArray(curLed) ? curLed : []).forEach(x => { if (x && x.id != null) ledIds.add(String(x.id)); });
    const credit = {};
    led.forEach(x => { if (!x || x.id == null || ledIds.has(String(x.id))) return;
      const c = credit[String(x.memberId)] || (credit[String(x.memberId)] = { bal: 0, pts: 0 });
      if ((+x.amount || 0) > 0) c.bal += +x.amount;
      if ((+x.points || 0) > 0) c.pts += +x.points; });
    for (const m of item.value) {
      if (!m || m.id == null) continue;
      if ((+m.balance || 0) < 0 || (+m.points || 0) < 0 || (+m.giftBalance || 0) < 0)
        return 'member_negative';
      const o = curMap[String(m.id)]; const c = credit[String(m.id)] || { bal: 0, pts: 0 };
      const balUp = (+m.balance || 0) - (o ? (+o.balance || 0) : 0);
      const giftUp = (+m.giftBalance || 0) - (o ? (+o.giftBalance || 0) : 0);
      const ptsUp = (+m.points || 0) - (o ? (+o.points || 0) : 0);
      if (balUp > c.bal + 0.01 || giftUp > c.bal + 0.01 || ptsUp > c.pts + 0.01)
        return 'member_increase_without_ledger';
    }
    return null;
  }
  function mmApply(key, writer, fields, batchId, dev) {
    try {
      if (ctx.corruptBlock) return { ok: false, error: 'db_corrupt_no_backup', applied: [], conflicts: {} }; // T745
      batchId = batchId ? String(batchId).slice(0, 80) : '';
      /* T443 token绑store_key: 副机只能写配对时绑定的库 */
      if (dev && dev.storeKey && dev.storeKey !== key)
        return { ok: false, error: 'store_key_mismatch', applied: [], conflicts: {},
          rejected: Object.keys(fields || {}) };
      /* T446: 白名单外/主机专属/staff写敏感配置 一律拒绝并回报 rejected, 不落库 */
      const isBoss = !dev || dev.role === 'boss'; // 本机直调(dev空)=主机
      const rejected = Object.keys(fields || {})
        .filter(f => f && (ctx.MM_EXCLUDE[f] || !ctx.MM_ALLOW[f] || ctx.MM_HOST_ONLY[f]
          || (!isBoss && ctx.MM_BOSS_ONLY[f])));
      const memberGuardErr = (!isBoss && fields && fields.members) ? mmMemberGuard(key, fields) : null;
      if (memberGuardErr && !rejected.includes('members')) rejected.push('members');
      /* T757 副机推送字段类型错同样拒绝该字段, 不落库 */
      for (const f of Object.keys(fields || {})) {
        const v = fields[f] && fields[f].value;
        if (v !== undefined && !(fields[f] && fields[f].del) &&
            validateFieldTypes({ [f]: v }).length && !rejected.includes(f))
          rejected.push(f);
      }
      const names = Object.keys(fields || {})
        .filter(f => f && !rejected.includes(f) && !ctx.MM_EXCLUDE[f] && ctx.MM_ALLOW[f] && !ctx.MM_HOST_ONLY[f]).slice(0, 300);
      const prevBatch = mmBatchGet(key, batchId, writer);
      if (prevBatch) {
        const conflicts = {};
        for (const f of (prevBatch.conflictFields || [])) {
          if (!names.includes(f)) continue;
          const isBigField = bigFieldActive(key, f);
          const cur = ctx.db.prepare('SELECT json,hash FROM state_fields WHERE store_key=? AND field=?').get(key, f);
          let v = null;
          if (isBigField) v = mmBigSnapshot(key, f);
          else try { v = cur ? scrubSecrets(JSON.parse(cur.json)) : null; } catch (e) {}
          conflicts[f] = { value: v, hash: isBigField ? mmBigHash(key, f) : (cur ? cur.hash : null) };
        }
        const meta0 = ctx.qMeta.get(key);
        return { ok: true, rev: meta0 ? (meta0.rev || 0) : 0, applied: prevBatch.applied || [],
          conflicts, hashes: prevBatch.hashes || {}, duplicateBatch: true, rejected };
      }
      const applied = [], conflicts = {}, rejectedBills = [], hashes = {};
      let orphanDetached = 0; // T562 副机孤儿账单断开关联计数, 回报不静默
      const parsedForBig = {};
      const tx = writeTx(() => {
        for (const f of names) {
          const item = fields[f] || {};
          const isBigField = bigFieldActive(key, f);
          const cur = ctx.db.prepare('SELECT json,hash FROM state_fields WHERE store_key=? AND field=?').get(key, f);
          const curHash = isBigField ? mmBigHash(key, f) : (cur ? cur.hash : null);
          if ((item.baseHash || null) !== curHash) {
            let v = null;
            if (isBigField) v = mmBigSnapshot(key, f);
            else try { v = cur ? scrubSecrets(JSON.parse(cur.json)) : null; } catch (e) {}
            conflicts[f] = { value: v, hash: curHash };
            continue;
          }
          if (item.value === undefined || (item.value === null && !item.del)) {
            /* 多机并发: 缺 value 又没显式 del:true 不是删除指令(旧逻辑 staff
               副机只报 baseHash 就能删掉 tables 等字段), 按冲突回报主机现值 */
            let v = null;
            if (isBigField) v = mmBigSnapshot(key, f);
            else try { v = cur ? scrubSecrets(JSON.parse(cur.json)) : null; } catch (e) {}
            conflicts[f] = { value: v, hash: curHash, error: 'missing_value' };
            continue;
          }
          if (item.value === null && item.del) {
            if (isBigField) { conflicts[f] = { value: scrubSecrets(mmBigSnapshot(key, f)), hash: curHash }; continue; }
            if (cur) ctx.delField.run(key, f);
          } else {
            let clean = scrubSecrets(item.value);
            if (cur) { try { mmPreserveSecrets(JSON.parse(cur.json), clean); } catch (e) {} } // T450 主机敏感键不被剥空覆盖
            if (f === 'bills' && Array.isArray(clean)) {
              dedupeBillsArr(clean);
              /* T447 未来账单拒绝: 日期晚于明天/时间戳晚于24h的账单剔除不落库, 其余正常 */
              const maxDate = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
              const before = clean.length;
              clean = clean.filter(b => {
                const d = b && String(b.date || '').slice(0, 10);
                const ts = b && (+b.ts || +b.createdAt || 0);
                const future = (d && d > maxDate) || (ts > Date.now() + 86400000);
                if (future) rejectedBills.push(String((b && b.id) || 'future'));
                return !future;
              });
              if (clean.length !== before) { /* 已记录 rejectedBills */ }
            }
            /* T557/T562/T589/T591 多机同口径: 坏金额/坏日期字段整字段冲突拒绝不落库;
               墓碑会员过滤; 孤儿账单 memberId 断开保留账目并计数回报。 */
            if (ctx.BIG_FIELDS[f] && Array.isArray(clean)) {
              const wrap = {}; wrap[f] = clean;
              const val = validateBigArrays(wrap, false);
              clean = wrap[f];
              if (val.issues.length) {
                let v = null;
                if (isBigField) v = mmBigSnapshot(key, f);
                else try { v = cur ? scrubSecrets(JSON.parse(cur.json)) : null; } catch (e) {}
                conflicts[f] = { value: v, hash: curHash, error: 'invalid_data: ' + val.issues.slice(0, 3).join('；') };
                continue;
              }
              applyDeletedMembers(key, wrap); clean = wrap[f];
              if (f === 'bills' || f === 'memberLedger') {
                const batchMemberIds = {};
                const mv = fields.members && fields.members.value;
                if (Array.isArray(mv)) for (const m of mv) if (m && m.id != null) batchMemberIds[String(m.id)] = 1;
                for (const o of clean) {
                  if (!o || o.memberId == null || o.memberId === '' || batchMemberIds[String(o.memberId)]) continue;
                  if (!ctx.db.prepare('SELECT 1 x FROM big_members WHERE store_key=? AND id=?').get(key, String(o.memberId))) {
                    o.memberId = ''; o.memberDeleted = true; orphanDetached++;
                  }
                }
              }
            }
            let json = JSON.stringify(clean);
            if (json.indexOf('data:image') >= 0) {
              clean = extractImages(JSON.parse(json));
              json = JSON.stringify(clean);
            }
            /* 大字段只落行级表, 不拿截断缓存覆盖 state_fields 全量兜底 */
            if (!isBigField) ctx.upField.run(key, f, json, sha256(Buffer.from(json, 'utf8')));
            if (ctx.BIG_FIELDS[f] && Array.isArray(clean)) parsedForBig[f] = clean;
          }
          applied.push(f);
        }
        if (applied.length) {
          const meta = ctx.qMeta.get(key);
          ctx.upMeta.run(key, ((meta && meta.rev) || 0) + 1, String(writer || 'mm'), Date.now());
        }
        /* T688 多机推送同样同事务: 索引失败整批回滚, 不吞错误 */
        if (Object.keys(parsedForBig).length) indexBig(key, parsedForBig, true, null);
        /* 审计189横扫事务: 批次幂等记录与本批落库同一事务, 崩溃窗口不重复叠加增量 */
        for (const f of applied) {
          if (bigFieldActive(key, f)) { hashes[f] = mmBigHash(key, f); continue; }
          const r = ctx.db.prepare('SELECT hash FROM state_fields WHERE store_key=? AND field=?').get(key, f);
          hashes[f] = r ? r.hash : null;
        }
        if (batchId) mmBatchPut(key, { id: batchId, writer: String(writer || 'mm'),
          applied, hashes, conflictFields: Object.keys(conflicts), at: Date.now() });
      });
      try { tx(); } catch (e) { ctx._bigRowCache = {}; throw e; }
      const meta = ctx.qMeta.get(key);
      return { ok: true, rev: meta ? (meta.rev || 0) : 0, applied, conflicts, hashes, rejected,
        rejectedBills, orphanDetached, memberGuardErr: memberGuardErr || undefined };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), applied: [], conflicts: {} }; }
  }

  /* T444 跨店会员互通: 集团内(本机各store_key)按手机号/卡号/姓名/id 精确查询会员,
     核销扣余额/积分/券/权益卡次数并写流水, redeemId幂等防重复核销。
     审计189: (1)负金额/负积分/非有限/空核销一律拒绝(旧逻辑负数反向刷余额积分);
     (2)查-扣-流水-幂等记录同一 immediate 事务, 任一步失败整单回滚;
     (3)大数据模式 members/memberLedger 权威值在 big 行级表(state_fields 只是
     _bigField 标记), 查询/核销走行级表, 不再查不到人/覆盖标记丢全量。 */
  function mmCrossParseNonNeg(v) {
    if (v === undefined) return 0;
    if (typeof v === 'number') return isFinite(v) ? v : NaN;
    if (typeof v === 'string' && /^-?\d+(\.\d+)?$/.test(v.trim())) return +v;
    return NaN;
  }
  /* 某店某大字段是否走行级表: 超限/marker 时行级表权威; state 非数组(marker/缺失)
     也走行级表兜底, 不拿截断缓存/标记当全量。 */
  function mmCrossBigMode(key, field) {
    if (bigFieldActive(key, field)) return true;
    return !Array.isArray(mmFieldVal(key, field));
  }
  function mmCrossMembersExact(key, q) {
    const dead = {}; for (const id of deletedMembers(key)) dead[id] = 1;
    let list;
    if (mmCrossBigMode(key, 'members')) {
      list = ctx.db.prepare("SELECT json FROM big_members WHERE store_key=? AND id<>''" +
        ' AND (id=? OR phone=? OR card_no=? OR name=?)').all(key, q, q, q, q)
        .map(r => { try { return JSON.parse(r.json); } catch (e) { return null; } })
        .filter(m => m && typeof m === 'object');
    } else {
      list = (mmFieldVal(key, 'members') || []).filter(m => m &&
        (String(m.phone || '') === q || String(m.cardNo || '') === q ||
         String(m.id || '') === q || String(m.name || '') === q));
    }
    return list.filter(m => !dead[String(m.id)]);
  }
  function mmCrossMemberQuery(query) {
    const q = String(query || '').trim(); if (!q) return { ok: false, error: 'empty_query', members: [] };
    const out = [];
    for (const key of Object.keys(ctx.MM_STORE_KEYS)) {
      const rules = mmFieldVal(key, 'memberRules');
      if (rules && rules.crossStore === false) continue;
      for (const m of mmCrossMembersExact(key, q)) {
        out.push({ storeKey: key, id: m.id, name: m.name || '', phone: m.phone || '',
          cardNo: m.cardNo || '', balance: +m.balance || 0, points: +m.points || 0,
          coupons: (Array.isArray(m.coupons) ? m.coupons : []).filter(c => c && !c.used)
            .map(c => ({ id: c.id, name: c.name || '' })),
          cards: (Array.isArray(m.cards) ? m.cards : [])
            .map(c => ({ id: c.id, name: c.name || '', usesLeft: c.usesLeft })) });
      }
    }
    return { ok: true, members: out };
  }
  function mmCrossUpsertBigMember(key, m, pendingCache) {
    ensureSentinel(key);
    const json = JSON.stringify(m);
    const h = sha256(Buffer.from(json, 'utf8'));
    ctx.db.prepare('INSERT INTO big_members(store_key,id,phone,card_no,name,level,balance,points,total_spent,joined_at,phone_rev,hash,json)' +
      ' VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(store_key,id) DO UPDATE SET phone=excluded.phone,' +
      'card_no=excluded.card_no,name=excluded.name,level=excluded.level,balance=excluded.balance,' +
      'points=excluded.points,total_spent=excluded.total_spent,joined_at=excluded.joined_at,' +
      'phone_rev=excluded.phone_rev,hash=excluded.hash,json=excluded.json')
      .run(key, String(m.id), String(m.phone || ''), String(m.cardNo || ''), String(m.name || ''),
        String(m.level || ''), +m.balance || 0, +m.points || 0, +m.totalSpent || 0,
        String(m.joinedAt || ''), String(m.phone || '').split('').reverse().join(''), h, json);
    pendingCache.push([key + '|members', String(m.id), json]);
  }
  function mmCrossMemberRedeem(body) {
    body = body || {};
    const redeemId = String(body.redeemId || '').slice(0, 80);
    if (!redeemId) return { ok: false, error: 'redeem_id_required' };
    const amtRaw = mmCrossParseNonNeg(body.amount);
    const ptsRaw = mmCrossParseNonNeg(body.points);
    if (!isFinite(amtRaw) || amtRaw < 0) return { ok: false, error: 'bad_amount' };
    if (!isFinite(ptsRaw) || ptsRaw < 0) return { ok: false, error: 'bad_points' };
    const amount = Math.round(amtRaw * 100) / 100;
    const points = Math.round(ptsRaw);
    if (!amount && !points && !body.couponId && !body.cardId)
      return { ok: false, error: 'empty_redeem' };
    if (body.storeKey && !ctx.MM_STORE_KEYS[body.storeKey])
      return { ok: false, error: 'bad_store_key' };
    const doneKey = 'mm_cross_redeem:' + redeemId;
    const pendingCache = [];
    let out = null;
    try {
      const tx = writeTx(() => {
        const done = ctx.qKv.get(doneKey);
        if (done) { out = Object.assign(JSON.parse(done.v), { duplicate: true }); return; }
        const q = String(body.memberId || body.phone || body.cardNo || '').trim();
        if (!q) { out = { ok: false, error: 'member_not_found' }; return; }
        /* 指定店只查该店, 不回退到别店同号会员; 未指定按店序找第一家命中 */
        const keys = body.storeKey ? [body.storeKey] : Object.keys(ctx.MM_STORE_KEYS);
        let key = '', hit = null;
        for (const k of keys) {
          const rules = mmFieldVal(k, 'memberRules');
          if (rules && rules.crossStore === false) continue;
          const rows = mmCrossMembersExact(k, q);
          /* memberId 精确优先于同号/同名多命中 */
          hit = (body.memberId && rows.find(m => String(m.id) === String(body.memberId))) || rows[0] || null;
          if (hit) { key = k; break; }
        }
        if (!hit) { out = { ok: false, error: 'member_not_found' }; return; }
        const membersBig = mmCrossBigMode(key, 'members');
        let ms = null, m = hit;
        if (!membersBig) {
          ms = mmFieldVal(key, 'members') || [];
          m = ms.find(x => x && String(x.id) === String(hit.id));
          if (!m) { out = { ok: false, error: 'member_not_found' }; return; }
        }
        const bal = +m.balance, pts = +m.points;
        if (!isFinite(bal) || !isFinite(pts)) { out = { ok: false, error: 'member_data_invalid' }; return; }
        if (amount > bal) { out = { ok: false, error: 'insufficient_balance', balance: bal }; return; }
        if (points > pts) { out = { ok: false, error: 'insufficient_points', points: pts }; return; }
        let coupon = null, card = null;
        if (body.couponId) {
          coupon = (Array.isArray(m.coupons) ? m.coupons : [])
            .find(c => c && String(c.id) === String(body.couponId));
          if (!coupon || coupon.used) { out = { ok: false, error: 'coupon_used_or_missing' }; return; }
        }
        if (body.cardId) {
          card = (Array.isArray(m.cards) ? m.cards : [])
            .find(c => c && String(c.id) === String(body.cardId));
          if (!card || !isFinite(+card.usesLeft) || !(+card.usesLeft > 0)) {
            out = { ok: false, error: 'card_no_uses_left' }; return;
          }
        }
        if (amount) m.balance = Math.round((bal - amount) * 100) / 100;
        if (points) m.points = pts - points;
        if (coupon) { coupon.used = true; coupon.usedAt = new Date().toISOString(); coupon.crossStore = true; }
        if (card) card.usesLeft = (+card.usesLeft || 0) - 1;
        let revBumped = false;
        if (membersBig) {
          mmCrossUpsertBigMember(key, m, pendingCache);
        } else {
          mmSetField(key, 'members', ms, 'mm-cross'); revBumped = true;
          mmCrossUpsertBigMember(key, m, pendingCache); // 行级镜像同事务, bigSearch/统计不 stale
        }
        const now = Date.now();
        const entry = { id: 'cross-' + redeemId, memberId: m.id,
          phone: m.phone || '', memberPhone: m.phone || '', type: '跨店核销',
          amount: -amount, points: -points, couponId: body.couponId || '', cardId: body.cardId || '',
          fromStoreKey: body.fromStoreKey || '', at: now, ts: now,
          balanceAfter: +m.balance || 0, pointsAfter: +m.points || 0 };
        if (mmCrossBigMode(key, 'memberLedger')) {
          const json = JSON.stringify(entry);
          ctx.db.prepare('INSERT INTO big_ledger(store_key,id,member_id,member_phone,ts,type,amount,hash,json)' +
            ' VALUES(?,?,?,?,?,?,?,?,?)')
            .run(key, entry.id, String(m.id), String(m.phone || ''), now, entry.type,
              entry.amount, sha256(Buffer.from(json, 'utf8')), json);
          pendingCache.push([key + '|memberLedger', entry.id, json]);
        } else {
          const led = mmFieldVal(key, 'memberLedger') || [];
          if (led.some(x => x && String(x.id) === entry.id))
            throw new Error('duplicate_ledger:' + entry.id);
          led.unshift(entry);
          mmSetField(key, 'memberLedger', led.slice(0, 5000), 'mm-cross'); revBumped = true;
          const json = JSON.stringify(entry);
          ctx.db.prepare('INSERT INTO big_ledger(store_key,id,member_id,member_phone,ts,type,amount,hash,json)' +
            ' VALUES(?,?,?,?,?,?,?,?,?)')
            .run(key, entry.id, String(m.id), String(m.phone || ''), now, entry.type,
              entry.amount, sha256(Buffer.from(json, 'utf8')), json);
          pendingCache.push([key + '|memberLedger', entry.id, json]);
        }
        if (!revBumped) mmBumpRev(key, 'mm-cross'); // 纯大数据核销也涨 rev, 旧窗口 CAS 失效重载
        out = { ok: true, storeKey: key, memberId: m.id, balance: m.balance, points: m.points,
          couponUsed: !!coupon, cardUsesLeft: card ? card.usesLeft : undefined };
        ctx.upKv.run(doneKey, JSON.stringify(out), Date.now()); // 幂等记录同事务, 写失败整单回滚
      });
      tx();
    } catch (e) {
      ctx._bigRowCache = {}; // 回滚后行缓存可能超前于库
      return { ok: false, error: String((e && e.message) || e) };
    }
    for (const [ck, id, json] of pendingCache) {
      const cache = ctx._bigRowCache[ck];
      if (cache && typeof cache.set === 'function') cache.set(id, json);
    }
    return out;
  }
  /* T445 跨店库存: 集团汇总 + 调拨(扣出店/入入店, transferId幂等, 不足拒绝)。
     审计189: 单位不一致拒绝(kg 不直加到斤; 入店无此货按出店单位建行,
     入店单位为空时补出店单位); 查-扣-入-幂等记录同一 immediate 事务。 */
  function mmCrossUnit(u) { return String(u || '').trim().toLowerCase(); }
  function mmCrossInventorySummary() {
    const stores = {}, totals = {}, totalsByUnit = {};
    for (const key of Object.keys(ctx.MM_STORE_KEYS)) {
      const inv = mmFieldVal(key, 'inventory');
      stores[key] = (Array.isArray(inv) ? inv : [])
        .filter(i => i && typeof i === 'object')
        .map(i => ({ id: i.id, name: i.name || '', qty: +i.qty || 0, unit: i.unit || '' }));
      stores[key].forEach(i => {
        const k = String(i.name || i.id);
        totals[k] = Math.round(((totals[k] || 0) + i.qty) * 100) / 100;
        const bu = totalsByUnit[k] || (totalsByUnit[k] = {});
        const u = String(i.unit || '');
        bu[u] = Math.round(((bu[u] || 0) + i.qty) * 100) / 100;
      });
    }
    return { ok: true, stores, totals, totalsByUnit };
  }
  /* 跨店调拨批次: 只改 qty 会让批次合计与 qty 脱节, 加载对账再猜着
     扣/补批。调出按出店计价方式扣真实批次记 alloc, 调入按 alloc
     建批保留价/效期/原批次ID; 待检批次不算可调量。 */
  ctx.mmR3 = n => Math.round(n * 1000) / 1000;
  function mmInvReconcileBatches(item) {
    if (!Array.isArray(item.batches)) item.batches = [];
    item.batches = item.batches.filter(b => b && +b.qty > 0.0001);
    const sum = item.batches.reduce((n, b) => n + (+b.qty || 0), 0);
    const diff = ctx.mmR3((+item.qty || 0) - sum);
    if (diff > 0.0001) item.batches.push({ qty: diff,
      price: +item.cost || 0, expire: item.expire || '', inAt: '期初',
      wh: item.warehouse || '后厨仓' });
    else if (diff < -0.0001) {
      let left = -diff;
      for (const b of item.batches) {
        if (left <= 0.0001) break;
        const take = Math.min(+b.qty || 0, left);
        b.qty = ctx.mmR3(b.qty - take); left = ctx.mmR3(left - take);
      }
      item.batches = item.batches.filter(b => +b.qty > 0.0001);
    }
    mmInvSyncBatches(item);
  }
  function mmInvSyncBatches(item) {
    if (!Array.isArray(item.batches)) item.batches = [];
    item.batches = item.batches.filter(b => b && +b.qty > 0.0001);
    const seen = {};
    item.batches.forEach(b => {
      if (!b.id || seen[b.id])
        b.id = 'bt' + Date.now().toString(36)
          + Math.random().toString(36).slice(2, 9);
      seen[b.id] = 1;
    });
    const q = item.batches.reduce((n, b) => n + (+b.qty || 0), 0);
    item.qty = ctx.mmR3(q - (+item._qtyDebt || 0));
    if (q > 0) {
      item.cost = Math.round(item.batches.reduce(
        (n, b) => n + (+b.qty || 0) * (+b.price || 0), 0) / q * 10000) / 10000;
      const ex = item.batches.map(b => b.expire || '').filter(Boolean).sort();
      if (ex.length) item.expire = ex[0];
    }
  }
  function mmCrossInventoryTransfer(body) {
    body = body || {};
    const tid = String(body.transferId || '').slice(0, 80);
    if (!tid) return { ok: false, error: 'transfer_id_required' };
    const from = body.fromKey, to = body.toKey;
    if (!ctx.MM_STORE_KEYS[from] || !ctx.MM_STORE_KEYS[to] || from === to)
      return { ok: false, error: 'bad_store_key' };
    const qtyRaw = mmCrossParseNonNeg(body.qty);
    if (!isFinite(qtyRaw) || qtyRaw <= 0) return { ok: false, error: 'bad_qty' };
    const qty = Math.round(qtyRaw * 100) / 100;
    if (!(qty > 0)) return { ok: false, error: 'bad_qty' };
    const doneKey = 'mm_cross_transfer:' + tid;
    let out = null;
    try {
      const tx = writeTx(() => {
        const done = ctx.qKv.get(doneKey);
        if (done) { out = Object.assign(JSON.parse(done.v), { duplicate: true }); return; }
        const fromInv = mmFieldVal(from, 'inventory');
        if (!Array.isArray(fromInv)) { out = { ok: false, error: 'item_not_found' }; return; }
        /* 给 id 只认 id, 给名只认名, 不 id 查不到拿同名另一货顶替 */
        const item = body.itemId != null && String(body.itemId) !== ''
          ? fromInv.find(i => i && String(i.id) === String(body.itemId))
          : (body.itemName ? fromInv.find(i => i && String(i.name) === String(body.itemName)) : null);
        if (!item) { out = { ok: false, error: 'item_not_found' }; return; }
        if (body.unit != null && String(body.unit).trim() !== '' &&
            mmCrossUnit(body.unit) !== mmCrossUnit(item.unit)) {
          out = { ok: false, error: 'unit_mismatch', unit: item.unit || '', bodyUnit: body.unit };
          return;
        }
        const fromQty = +item.qty;
        if (!isFinite(fromQty) || fromQty < qty) {
          out = { ok: false, error: 'insufficient_stock', qty: isFinite(fromQty) ? fromQty : 0 };
          return;
        }
        mmInvReconcileBatches(item);
        const availQty = ctx.mmR3(item.batches.filter(b => !b.quarantine)
          .reduce((n, b) => n + (+b.qty || 0), 0));
        if (availQty < qty - 0.0001) {
          out = { ok: false, error: 'insufficient_stock', qty: availQty };
          return;
        }
        const toInvRaw = mmFieldVal(to, 'inventory');
        const toInv = Array.isArray(toInvRaw) ? toInvRaw : [];
        let dst = toInv.find(i => i && String(i.id) === String(item.id)) ||
          toInv.find(i => i && String(i.name) === String(item.name));
        if (dst) {
          const du = mmCrossUnit(dst.unit), iu = mmCrossUnit(item.unit);
          if (du && iu && du !== iu) {
            out = { ok: false, error: 'unit_mismatch', unit: item.unit || '', dstUnit: dst.unit || '' };
            return;
          }
          if (!isFinite(+dst.qty) || +dst.qty < 0) {
            out = { ok: false, error: 'dst_stock_invalid', qty: +dst.qty || 0 }; return;
          }
          if (!du && iu) dst.unit = item.unit; // 入店单位缺失补齐, 之后不一致可判
        } else {
          dst = { id: item.id, name: item.name, qty: 0, unit: item.unit || '',
            cost: +item.cost || 0, warehouse: item.warehouse || '后厨仓',
            expire: item.expire || '', batches: [] };
          toInv.push(dst);
        }
        mmInvReconcileBatches(dst);
        const rules = mmFieldVal(from, 'stockRules');
        const mode = (rules && rules.costMode) || '加权平均';
        const elig = item.batches.filter(b => !b.quarantine);
        const batchAlloc = [];
        let amt = 0;
        const allocPush = (b, take, price) => {
          if (take <= 0.0001) return;
          batchAlloc.push({ batchId: b.id || '',
            qty: ctx.mmR3(take), price, expire: b.expire || '',
            inAt: b.inAt || '', wh: b.wh || item.warehouse || '后厨仓',
            restored: 0 });
          amt += take * price;
        };
        if (mode === '加权平均' || mode === '移动平均') {
          const tot = elig.reduce((n, b) => n + (+b.qty || 0), 0);
          const avg = tot > 0 ? elig.reduce(
            (n, b) => n + (+b.qty || 0) * (+b.price || 0), 0) / tot
            : (+item.cost || 0);
          elig.forEach(b => {
            const take = (+b.qty || 0) * qty / tot;
            allocPush(b, take, Math.round(avg * 10000) / 10000);
            b.qty = Math.round((b.qty - take) * 1000000) / 1000000;
          });
          mmInvSyncBatches(item);
          const rem = item.batches.filter(b => !b.quarantine);
          const remQty = rem.reduce((n, b) => n + (+b.qty || 0), 0);
          const remVal = rem.reduce(
            (n, b) => n + (+b.qty || 0) * (+b.price || 0), 0);
          if (remQty > 0 && remVal > 0 && avg > 0) {
            const factor = remQty * avg / remVal;
            if (Math.abs(factor - 1) > 0.000001) rem.forEach(b => {
              b.price = Math.round((+b.price || 0) * factor * 10000) / 10000;
            });
            mmInvSyncBatches(item);
          }
        } else {
          let order = elig.slice();
          if (mode === '后进先出') order.reverse();
          else if (mode === '批次') order.sort((a, b) =>
            String(a.expire || '9999') < String(b.expire || '9999') ? -1 : 1);
          let left = qty;
          for (const b of order) {
            if (left <= 0.0001) break;
            const take = Math.min(+b.qty || 0, left);
            allocPush(b, take, +b.price || 0);
            b.qty = Math.round((b.qty - take) * 1000000) / 1000000;
            left = ctx.mmR3(left - take);
          }
          mmInvSyncBatches(item);
        }
        batchAlloc.forEach(a => {
          dst.batches.push({ qty: a.qty, price: a.price,
            expire: a.expire, inAt: a.inAt || '调拨',
            wh: dst.warehouse || a.wh || '后厨仓',
            origBatchId: a.batchId || '' });
        });
        mmInvSyncBatches(dst);
        mmSetField(from, 'inventory', fromInv, 'mm-cross');
        mmSetField(to, 'inventory', toInv, 'mm-cross');
        out = { ok: true, itemId: item.id, name: item.name, qty,
          unit: item.unit || '', fromQty: item.qty, toQty: dst.qty,
          amt: Math.round(amt * 100) / 100, batchAlloc };
        ctx.upKv.run(doneKey, JSON.stringify(out), Date.now()); // 幂等记录同事务
      });
      tx();
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
    return out;
  }
  /* 多连接并发写: busy_timeout 排队仍可能超时(慢盘 fsync), save/mmApply 锁失败整单重试,
     事务已回滚故重试安全; 单进程正常路径不触发 */
Object.assign(ctx, { mmFieldVal, mmSetField, mmBumpRev, mmDeviceExpired, mmCfgRead, mmCfgWrite, mmNewPairCode, mmPairingEnabled, mmSetPairing, mmEnsureConfig, mmSubnet, mmPair, mmAuth, mmDeviceValid, mmRevoke, mmRotateToken, mmBigSnapshot, mmBigHash, mmHashes, mmGetFields, mmBatchGet, mmBatchPut, mmMemberGuard, mmApply, mmCrossParseNonNeg, mmCrossBigMode, mmCrossMembersExact, mmCrossMemberQuery, mmCrossUpsertBigMember, mmCrossMemberRedeem, mmCrossUnit, mmCrossInventorySummary, mmInvReconcileBatches, mmInvSyncBatches, mmCrossInventoryTransfer });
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
mmBigSnapshot = function (...a) { return ctx.mmBigSnapshot(...a); };
mmBigHash = function (...a) { return ctx.mmBigHash(...a); };
mmHashes = function (...a) { return ctx.mmHashes(...a); };
mmGetFields = function (...a) { return ctx.mmGetFields(...a); };
mmBatchGet = function (...a) { return ctx.mmBatchGet(...a); };
mmBatchPut = function (...a) { return ctx.mmBatchPut(...a); };
mmMemberGuard = function (...a) { return ctx.mmMemberGuard(...a); };
mmApply = function (...a) { return ctx.mmApply(...a); };
mmCrossParseNonNeg = function (...a) { return ctx.mmCrossParseNonNeg(...a); };
mmCrossBigMode = function (...a) { return ctx.mmCrossBigMode(...a); };
mmCrossMembersExact = function (...a) { return ctx.mmCrossMembersExact(...a); };
mmCrossMemberQuery = function (...a) { return ctx.mmCrossMemberQuery(...a); };
mmCrossUpsertBigMember = function (...a) { return ctx.mmCrossUpsertBigMember(...a); };
mmCrossMemberRedeem = function (...a) { return ctx.mmCrossMemberRedeem(...a); };
mmCrossUnit = function (...a) { return ctx.mmCrossUnit(...a); };
mmCrossInventorySummary = function (...a) { return ctx.mmCrossInventorySummary(...a); };
mmInvReconcileBatches = function (...a) { return ctx.mmInvReconcileBatches(...a); };
mmInvSyncBatches = function (...a) { return ctx.mmInvSyncBatches(...a); };
mmCrossInventoryTransfer = function (...a) { return ctx.mmCrossInventoryTransfer(...a); };
};
