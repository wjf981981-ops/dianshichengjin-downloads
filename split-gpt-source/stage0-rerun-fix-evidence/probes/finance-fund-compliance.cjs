/* 资金合规探针: 抽 index.html 真实函数 eval。
   用法: node probe.cjs [index.html路径] */
const fs = require("fs");
const SRC = process.argv[2] || "/home/hatch/workspace/.dscj-build/app/index.html";
const html = fs.readFileSync(SRC, "utf8");

function extractFn(name) {
  const i = html.indexOf("function " + name + "(");
  if (i < 0) return null;
  let j = html.indexOf("{", i), depth = 0, inS = null, esc = false;
  for (let k = j; k < html.length; k++) {
    const ch = html[k];
    if (inS) {
      if (esc) esc = false;
      else if (ch === "\\") esc = true;
      else if (ch === inS) inS = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") { inS = ch; continue; }
    if (ch === "{") depth++;
    else if (ch === "}") { depth--; if (!depth) return html.slice(i, k + 1); }
  }
  return null;
}
function caseBlock(act) {
  const i = html.indexOf('case "' + act + '":');
  if (i < 0) return "";
  const j = html.indexOf('case "', i + 10);
  return html.slice(i, j < 0 ? i + 4000 : j);
}

let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}

/* ---- 假环境 ---- */
let locals = [];
let cloudResp = null, verifyResult = true, supCb = null, limitMsg = "";
const sandbox = {
  console, Promise, Math, JSON, String, Number, Object, Array, Error, Date,
  RegExp, isFinite, parseFloat, parseInt, setTimeout, clearTimeout,
  S: { payCfg: { enabled: true, mode: "provider", apiUrl: "https://pay.example.com",
        mchId: "M1", secret: "__DSCJ_SECRET_SAVED__", signType: "md5", rate: "3.8" },
       payRecords: [] },
  money: (n) => (+n || 0).toFixed(2),
  log: () => {}, save: () => {},
  localToday: () => "2026-12-22", nowT: () => "02:00",
  payRecordsAll: () => locals,
  payAdminOk: () => true,
  cloudToken: () => "tok",
  cloudReq: () => Promise.resolve(cloudResp),
  limitCheck: () => limitMsg,
  supAuthModal: (t, d, cb) => { supCb = cb; },
  authLog: () => {},
  fetch: () => Promise.reject(new Error("no fetch in probe")),
};
sandbox.window = sandbox;
sandbox.dscjPay = { sign: () => Promise.resolve({ ok: true, sign: "SIG" }),
  verify: () => Promise.resolve({ ok: true, verified: verifyResult }) };
const vm = require("vm");
vm.createContext(sandbox);
const fns = ["ensurePayCfg", "md5hex", "payLocalSecret", "paySign",
  "payVerifyResponse", "payBizFailMsg", "payReq", "payReqSend",
  "payReconSplitLine", "payReconParseCsv", "payReconLocalFen", "payReconcileCsv",
  "payReconStatusKind", "payCfgValidate", "payCfgCandidate", "refundSupGate"];
for (const f of fns) {
  const src = extractFn(f);
  if (src) vm.runInContext(src, sandbox, { filename: f });
}
const HEAD = "商户订单号,平台交易号,金额,状态\n";
function recon(rows, loc) {
  locals = loc; sandbox.S.payReconLast = null;
  return sandbox.payReconcileCsv(HEAD + rows);
}
const payRec = (o) => Object.assign({ id: "p1", outTradeNo: "O1", tradeNo: "T1",
  amount: 100, amountFen: 10000, status: "已支付" }, o || {});

(async () => {
  /* 1. 对账: 正常匹配 */
  let r = recon("O1,T1,100,已支付\n", [payRec()]);
  check("对账正常已支付匹配", r.matched === 1 && r.diffCount === 0, JSON.stringify(r));

  /* 2. 对账: 平台已退款 vs 本地已支付, 金额相同不能算对上 */
  r = recon("O1,T1,100,已退款\n", [payRec()]);
  check("对账状态不符(平台已退款/本地已支付)报差异",
    r.matched === 0 && r.diffCount >= 1, JSON.stringify(r));

  /* 3. 对账: 平台已支付 vs 本地已退款(负额)不能 abs 匹配 */
  r = recon("O1,T1,100,已支付\n",
    [payRec({ id: "p2", amount: -100, amountFen: -10000, status: "已退款" })]);
  check("对账状态不符(平台已支付/本地已退款)报差异",
    r.matched === 0 && r.diffCount >= 1, JSON.stringify(r));

  /* 4. 对账: 平台重复行不能重复匹配同一本地单 */
  r = recon("O1,T1,100,已支付\nO1,T1,100,已支付\n", [payRec()]);
  check("对账平台重复行报差异且只匹配1笔",
    r.matched === 1 && r.diffCount >= 1, JSON.stringify(r));

  /* 5. 对账: 收款行+退款行分别匹配同单号两条本地流水 */
  r = recon("O1,T1,100,已支付\nO1,T1,100,已退款\n",
    [payRec(), payRec({ id: "p2", amount: -100, amountFen: -10000, status: "已退款" })]);
  check("对账收款+退款两行各匹配一条流水",
    r.matched === 2 && r.diffCount === 0, JSON.stringify(r));

  /* 6. 对账: 平台失败 vs 本地已支付 */
  r = recon("O1,T1,100,支付失败\n", [payRec()]);
  check("对账平台失败/本地已支付报差异",
    r.matched === 0 && r.diffCount >= 1, JSON.stringify(r));

  /* 7. 对账: 金额符号反了(平台-100已支付) */
  r = recon("O1,T1,-100,已支付\n", [payRec()]);
  check("对账金额符号不符报差异",
    r.matched === 0 && r.diffCount >= 1, JSON.stringify(r));

  /* 8. 配置校验 helper */
  check("payCfgValidate 存在", typeof sandbox.payCfgValidate === "function");
  if (typeof sandbox.payCfgValidate === "function") {
    const base = { enabled: true, mode: "provider",
      apiUrl: "https://pay.example.com", mchId: "M1",
      secret: "k", signType: "md5", rate: "3.8" };
    check("配置 http 接口拒绝",
      !sandbox.payCfgValidate(Object.assign({}, base, { apiUrl: "http://pay.example.com" })).ok);
    check("配置开通无商户号拒绝",
      !sandbox.payCfgValidate(Object.assign({}, base, { mchId: "" })).ok);
    check("配置 MD5 无密钥拒绝",
      !sandbox.payCfgValidate(Object.assign({}, base, { secret: "" })).ok);
    check("配置 MD5 已保存密钥(哨兵)通过",
      sandbox.payCfgValidate(Object.assign({}, base,
        { secret: "__DSCJ_SECRET_SAVED__" })).ok);
    check("配置费率负数拒绝",
      !sandbox.payCfgValidate(Object.assign({}, base, { rate: "-1" })).ok);
    check("配置费率超100拒绝",
      !sandbox.payCfgValidate(Object.assign({}, base, { rate: "999" })).ok);
    const none = sandbox.payCfgValidate(Object.assign({}, base, { signType: "none" }));
    check("配置不签名通过但带风险警告", none.ok && !!none.warn, JSON.stringify(none));
    check("配置云端模式不要求接口地址",
      sandbox.payCfgValidate({ enabled: true, mode: "cloud", apiUrl: "",
        mchId: "", secret: "", signType: "md5", rate: "3.8" }).ok);
  }

  /* 9. 测试配置不改正式配置 */
  check("payCfgCandidate 存在", typeof sandbox.payCfgCandidate === "function");
  if (typeof sandbox.payCfgCandidate === "function") {
    sandbox.ensurePayCfg();
    const before = JSON.stringify(sandbox.S.payCfg);
    const cand = sandbox.payCfgCandidate({ mode: "provider",
      apiUrl: "https://other.example.com", mchId: "M-OTHER",
      secret: "typed", signType: "md5" });
    check("候选配置带新商户号", cand.mchId === "M-OTHER");
    check("候选配置不改正式配置",
      JSON.stringify(sandbox.S.payCfg) === before, JSON.stringify(sandbox.S.payCfg));
    const cand2 = sandbox.payCfgCandidate({ mchId: "M2", secret: "" });
    check("候选配置密钥留空保留已保存",
      cand2.secret === "__DSCJ_SECRET_SAVED__");
  }

  /* 10. 保存/测试 case 原子性(源码断言) */
  const saveCase = caseBlock("pay-gateway-save");
  check("保存先校验后改配置",
    saveCase.indexOf("payCfgValidate") >= 0 &&
    saveCase.indexOf("payCfgValidate") < saveCase.indexOf("pg.enabled="),
    saveCase.slice(0, 200));
  const testCase = caseBlock("pay-gateway-test");
  check("测试接口不直接改正式配置字段",
    !/pg2\.(mode|apiUrl|mchId|secret|signType)=/.test(testCase),
    testCase.slice(0, 200));

  /* 11. 云端响应带签名必须验签 */
  sandbox.S.payCfg.mode = "cloud";
  cloudResp = { status: "paid", amountFen: 10000, sign: "BADSIG" };
  verifyResult = false;
  let cloudOk = true;
  try { await sandbox.payReq("/query", { outTradeNo: "O1" }); }
  catch (e) { cloudOk = false; }
  check("云端响应签名不对拦下", !cloudOk);
  verifyResult = true;
  cloudOk = true;
  try { await sandbox.payReq("/query", { outTradeNo: "O1" }); }
  catch (e) { cloudOk = false; }
  check("云端响应签名正确放行", cloudOk);
  sandbox.S.payCfg.mode = "provider";

  /* 12. 整单退款超限主管授权 gate */
  check("refundSupGate 存在", typeof sandbox.refundSupGate === "function");
  if (typeof sandbox.refundSupGate === "function") {
    limitMsg = ""; supCb = null;
    check("退款未超限直接放行",
      sandbox.refundSupGate({ id: "B1" }, 50, () => {}) === true);
    limitMsg = "退款 500 超过上限 100"; supCb = null;
    let retried = false;
    const bill = { id: "B1" };
    const allowed = sandbox.refundSupGate(bill, 500, () => { retried = true; });
    check("退款超限先拦下等授权", allowed === false && !retried && !!supCb);
    if (supCb) supCb();
    check("主管授权后重试且标记已授权", retried && bill._refundSupAuthed === true);
    limitMsg = "";
  }
  const refundCase = caseBlock("bill-refund");
  check("整单退款入口走超限授权gate",
    refundCase.indexOf("refundSupGate") >= 0 &&
    refundCase.indexOf("refundSupGate") < refundCase.indexOf("refundBillReal"),
    refundCase.slice(0, 200));

  console.log("RESULT " + pass + "/" + (pass + fail));
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.log("PROBE ERROR " + (e && e.stack || e)); process.exit(2); });
