/* 管理员 Secret 探针: 抽 main.js 脱敏/还原段 + index.html 支付签名段真代码 eval。
   用法: node probe.cjs <main.js路径> <index.html路径> */
const fs = require('fs'), crypto = require('crypto');
const mainSrc = fs.readFileSync(process.argv[2], 'utf8');
const idxSrc = fs.readFileSync(process.argv[3], 'utf8');
let pass = 0, fail = 0;
function t(name, cond) { if (cond) { pass++; console.log('PASS', name); } else { fail++; console.log('FAIL', name); } }

/* ---- main.js 段 ---- */
const a = mainSrc.indexOf('const DSCJ_SECRET_SENTINEL');
const b = mainSrc.indexOf('// DSCJ_GUARD_END');
if (a < 0 || b < 0) { console.log('FAIL extract main segment'); process.exit(1); }
const seg = mainSrc.slice(a, b);
let ADMIN = false, ROLE = '';
const DB_SAVE_SENSITIVE = { payCfg: 1, wechat: 1, bossAI: 1 };
const ipcIsAdmin = () => ADMIN;
const ipcSession = { get role() { return ROLE; } };
const factory = new Function('ipcIsAdmin', 'ipcSession', 'DB_SAVE_SENSITIVE',
  seg + '; return { redactStatePayload, redactBigRows, dbSaveGuard, SENT: DSCJ_SECRET_SENTINEL };');
const M = factory(ipcIsAdmin, ipcSession, DB_SAVE_SENSITIVE);

const PAY = 'PAYSECRET-aaa111', WX = 'WXSECRET-bbb222', AI = 'AIKEY-ccc333', HASH = 'p2$120000$abcd$ef01';
const state = {
  payCfg: { enabled: true, mode: 'provider', apiUrl: 'https://pay.example.com', mchId: 'M1', secret: PAY, signType: 'md5' },
  wechat: { miniAppId: 'wx123', miniSecret: WX, mpSecret: WX, mpToken: 'TOK-ddd444' },
  douyin: { appId: 'dy1', secret: WX },
  financeExtra: { invoiceChannel: { provider: 'p', apiUrl: 'https://i.example.com', appKey: 'k', appSecret: WX } },
  bossAI: { key: AI, unlockCode: 'UNLOCK-eee555' },
  storeAccounts: [{ merchantId: '100001', account: '13800002222', passHash: HASH }],
  employees: [{ id: 'e1', name: '张三', passHash: HASH, kdsPin: '1234' }],
  dishes: [{ id: 'd1', name: '锅包肉', price: 38 }],
};
const payload = JSON.stringify(state);

function loadAs(admin, role) { ADMIN = admin; ROLE = role; return M.redactStatePayload(payload); }

// 1 管理员 load: secret 不下发
let out = loadAs(true, '老板');
t('admin load: pay secret not plaintext', !out.includes(PAY));
t('admin load: wechat/douyin/invoice secret not plaintext', !out.includes(WX));
t('admin load: AI key/unlock not plaintext', !out.includes(AI) && !out.includes('UNLOCK-eee555'));
t('admin load: sentinel present (已保存标记)', out.includes(M.SENT));
t('admin load: non-secret data intact', out.includes('锅包肉') && out.includes('M1'));
// 2 非管理员 / 首载仍脱敏
out = loadAs(false, '收银');
t('cashier load: secret not plaintext', !out.includes(PAY) && !out.includes(WX));
t('cashier load: passHash scrubbed', !out.includes(HASH));
out = loadAs(false, '');
t('first load: secret not plaintext', !out.includes(PAY) && !out.includes(WX) && !out.includes(AI));
// 3 big 行管理员也不带 secret
ADMIN = true; ROLE = '老板';
const rows = M.redactBigRows([{ id: 'm1', name: '会员', secret: PAY, payPassHash: HASH }]);
t('admin big rows: secret key removed', !JSON.stringify(rows).includes(PAY));
// 4 管理员保存哨兵还原真密钥, 不冲掉
ADMIN = true; ROLE = '老板';
const adminLoaded = JSON.parse(M.redactStatePayload(payload));
adminLoaded.dishes[0].price = 40; // 管理员改个菜价保存
const fakeDb = { load: () => ({ payload }), MM_ALLOW: { dishes: 1 }, MM_EXCLUDE: {} };
const g = M.dbSaveGuard(fakeDb, 'pcpos_v1', JSON.stringify(adminLoaded));
const saved = JSON.parse(g.payload);
t('admin save: sentinel restored to real pay secret in DB', saved.payCfg.secret === PAY);
t('admin save: wechat secret restored', saved.wechat.miniSecret === WX);
t('admin save: sentinel never persisted', !g.payload.includes(M.SENT));
t('admin save: dish edit kept', saved.dishes[0].price === 40);
// 5 管理员填新 secret 覆盖
const adminNew = JSON.parse(M.redactStatePayload(payload));
adminNew.payCfg.secret = 'NEWSECRET-fff666';
const g2 = M.dbSaveGuard(fakeDb, 'pcpos_v1', JSON.stringify(adminNew));
t('admin save: new secret overwrites', JSON.parse(g2.payload).payCfg.secret === 'NEWSECRET-fff666');

/* ---- index.html 支付段 ---- */
function extractFn(src, name) {
  const i = src.indexOf('function ' + name + '(');
  if (i < 0) return '';
  let d = 0, j = src.indexOf('{', i);
  for (let k = j; k < src.length; k++) {
    if (src[k] === '{') d++;
    else if (src[k] === '}') { d--; if (!d) return src.slice(i, k + 1); }
  }
  return '';
}
const fns = ['ensurePayCfg', 'payLocalSecret', 'paySign', 'payVerifyResponse', 'payReq', 'payReqSend']
  .map(n => extractFn(idxSrc, n)).filter(Boolean).join('\n');
let mainSignCalls = 0, fetchBody = null;
const S = { payCfg: { enabled: true, mode: 'provider', apiUrl: 'https://pay.example.com', mchId: 'M1', secret: M.SENT, signType: 'md5' } };
const window = { dscjPay: {
  sign: p => { mainSignCalls++; return Promise.resolve({ ok: true, sign: 'MAINSIGN' }); },
  verify: p => Promise.resolve({ ok: true, verified: p.sign === 'GOODSIGN' }),
} };
const md5hex = s => crypto.createHash('md5').update(s, 'utf8').digest('hex');
const fetchStub = (url, opt) => { fetchBody = JSON.parse(opt.body);
  return Promise.resolve({ ok: true, text: () => Promise.resolve(JSON.stringify({ status: 'paid', sign: 'GOODSIGN' })) }); };
const payFactory = new Function('S', 'window', 'md5hex', 'fetch', 'cloudToken', 'cloudReq',
  'var dscjPay = window.dscjPay;\n' + fns + '; return { payReq, payVerifyResponse, setPay: v => { dscjPay = v; window.dscjPay = v; } };');
const P = payFactory(S, window, md5hex, fetchStub, () => '', () => Promise.reject(new Error('no cloud')));

(async () => {
  // 6 哨兵 secret: 走主进程签名, 不拿哨兵本地签
  mainSignCalls = 0; fetchBody = null;
  try { await P.payReq('/pay', { mchId: 'M1', amountFen: 100 }); } catch (e) { console.log('payReq err', e.message); }
  t('sentinel secret: main-process sign used', mainSignCalls === 1);
  t('sentinel secret: sign sent is main sign, not sentinel-md5', fetchBody && fetchBody.sign === 'MAINSIGN');
  // 7 哨兵 secret 响应验签不误杀 (本地不验, 交主进程)
  t('sentinel secret: payVerifyResponse no false reject', P.payVerifyResponse({ sign: 'GOODSIGN', mchId: 'M1' }) === '');
  // 8 无 secret 无主进程: 明示失败不发无签名请求
  P.setPay(null); fetchBody = null;
  let rejected = false;
  try { await P.payReq('/pay', { mchId: 'M1', amountFen: 100 }); } catch (e) { rejected = true; }
  t('no secret no main sign: explicit reject, nothing sent', rejected && fetchBody === null);
  console.log(`RESULT ${pass}/${pass + fail}`);
  process.exit(fail ? 1 : 0);
})();
