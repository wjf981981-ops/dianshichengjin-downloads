#!/usr/bin/env node
/* T122/T175 隔离修复探针: 从 src-fixed/index.html 抽取真实函数/守卫片段执行。
   正式源码只读; stub 仅 DOM/存档/格式化边界, 产品逻辑抽取原文。 */
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");
const vm = require("vm");
const crypto = require("crypto");

const PACK = path.join(__dirname, "..");
const ORIGINAL = path.join(os.homedir(), "workspace/.dscj-build/app/index.html");
const FIXED = path.join(PACK, "src-fixed/index.html");
const origSrc = fs.readFileSync(ORIGINAL, "utf8");
const fixedSrc = fs.readFileSync(FIXED, "utf8");
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");

function extractFn(src, name) {
  const marker = "function " + name + "(";
  /* 同名重复定义(如 md5hex 两处)时浏览器以最后定义为准, 抽最后一份 */
  const start = src.lastIndexOf(marker);
  if (start < 0) throw new Error("function not found: " + name);
  let i = src.indexOf("{", start), depth = 0, state = null;
  for (; i < src.length; i++) {
    const ch = src[i], nx = src[i + 1] || "";
    if (state === "line") { if (ch === "\n") state = null; continue; }
    if (state === "block") { if (ch === "*" && nx === "/") { state = null; i++; } continue; }
    if (state) { // string ' " `
      if (ch === "\\") { i++; continue; }
      if (ch === state) state = null;
      continue;
    }
    if (ch === "/" && nx === "/") { state = "line"; i++; continue; }
    if (ch === "/" && nx === "*") { state = "block"; i++; continue; }
    if (ch === "'" || ch === '"' || ch === "`") { state = ch; continue; }
    if (ch === "{") depth++;
    else if (ch === "}") { depth--; if (depth === 0) { i++; break; } }
  }
  const text = src.slice(start, i);
  return { label: "src-fixed/index.html:function " + name, offset: start,
           sha256: sha(text), bytes: Buffer.byteLength(text), text };
}
function extractSnippet(src, startMarker, endMarker, label) {
  const start = src.indexOf(startMarker);
  if (start < 0 || src.indexOf(startMarker, start + 1) >= 0)
    throw new Error("snippet start not unique: " + label);
  const endAt = src.indexOf(endMarker, start);
  if (endAt < 0) throw new Error("snippet end not found: " + label);
  const text = src.slice(start, endAt + endMarker.length);
  return { label, offset: start, sha256: sha(text),
           bytes: Buffer.byteLength(text), text };
}
const pub = (e) => ({ label: e.label, offset: e.offset, sha256: e.sha256, bytes: e.bytes });

function makeSandbox() {
  const sb = {
    console, S: {}, co: { method: "现金" }, __el: null, __toasts: [], __logs: [],
    money: (v) => Number(v || 0).toFixed(2),
    toast: (m) => { sb.__toasts.push(String(m)); },
    log: (a, b) => { sb.__logs.push(a + " " + (b || "")); },
    save: () => { sb.__saves = (sb.__saves || 0) + 1; },
    uid: (p) => p + "-probe-" + Math.random().toString(36).slice(2, 8),
    localToday: () => "2026-12-26", today: () => "2026-12-26", nowT: () => "10:00",
    archiveAll: (main, arch) => (sb.S[main] || []).concat(sb.S[arch] || []),
    isCreditMethod: (m) => m === "签单" || m === "挂账",
    $: () => sb.__el,
  };
  vm.createContext(sb);
  return sb;
}
function load(sb, extracts) {
  vm.runInContext(extracts.map((e) => e.text).join("\n"), sb);
}

let failures = [];
function check(id, name, cond, detail) {
  if (!cond) failures.push(id + " " + name + (detail ? " :: " + detail : ""));
  return !!cond;
}

/* ================= T122 ================= */
const t122Extracts = [
  extractFn(fixedSrc, "coCashDue"),
  extractFn(fixedSrc, "coReceivedExact"),
  extractFn(fixedSrc, "ensureCheckoutCfg"),
  extractSnippet(fixedSrc, ' var _recEl=$("#co-received");',
    " if(cashDue<=0)received=coReceivedExact(c);",
    "src-fixed/index.html:checkout received guard snippet"),
];
const sb1 = makeSandbox();
load(sb1, t122Extracts.slice(0, 3));
vm.runInContext("function __runGuard(c){\n" + t122Extracts[3].text +
  "\n return {received:received,cashDue:cashDue};\n}", sb1);

function guardCase(value, opts) {
  opts = opts || {};
  sb1.co = { method: opts.method || "现金" };
  sb1.__toasts = [];
  sb1.__el = { value: value, dataset: opts.numInvalid ? { numInvalid: "1" } : {} };
  const c = opts.c || { comboOn: false, payable: 80 };
  const r = sb1.__runGuard(c);
  return { blocked: r === undefined, received: r ? r.received : null,
           cashDue: r ? r.cashDue : null, toasts: sb1.__toasts.slice() };
}
const A122 = {};
A122.empty = guardCase("");
A122.zero = guardCase("0");
A122.spaces = guardCase("  ");
A122.insufficient50 = guardCase("50");
A122.insufficient7999 = guardCase("79.99");
A122.exact80 = guardCase("80");
A122.over100 = guardCase("100");
A122.negative = guardCase("-5");
A122.nonNumeric = guardCase("abc");
A122.nonNumericFlagged = guardCase("abc", { numInvalid: true });
sb1.co = { method: "现金" };
const defaultUiValue = sb1.coReceivedExact({ comboOn: false, payable: 80 }).toFixed(2);
A122.defaultUi = Object.assign({ inputValue: defaultUiValue }, guardCase(defaultUiValue));
A122.nonCashEmpty = guardCase("", { method: "微信" });
const comboC = { comboOn: true, payable: 80,
  comboPays: [{ method: "现金", amount: 50 }, { method: "微信", amount: 30 }] };
A122.comboCashZero = guardCase("0", { c: comboC });
A122.comboCash50 = guardCase("50", { c: comboC });
sb1.S = {};
A122.ensureCheckoutCfgDefault = sb1.ensureCheckoutCfg().cashRequireReceived;
A122.staticDefaults = {
  fixedTrueCount: (fixedSrc.match(/cashRequireReceived:true/g) || []).length,
  fixedFalseCount: (fixedSrc.match(/cashRequireReceived:false/g) || []).length,
  guardUsesSwitch: /ccfg\.cashRequireReceived/.test(t122Extracts[3].text),
  silentFillInFixed: /received\s*=\s*cashDue/.test(fixedSrc),
  silentFillInOriginal: /received\s*=\s*cashDue/.test(origSrc),
};
check("T122", "empty blocked", A122.empty.blocked && /还没填/.test(A122.empty.toasts[0] || ""));
check("T122", "zero blocked", A122.zero.blocked);
check("T122", "spaces blocked", A122.spaces.blocked);
check("T122", "50 blocked", A122.insufficient50.blocked && /不够/.test(A122.insufficient50.toasts[0] || ""));
check("T122", "79.99 blocked", A122.insufficient7999.blocked);
check("T122", "80 passes", !A122.exact80.blocked && A122.exact80.received === 80);
check("T122", "100 passes", !A122.over100.blocked && A122.over100.received === 100);
check("T122", "negative blocked", A122.negative.blocked);
check("T122", "non-numeric blocked", A122.nonNumeric.blocked);
check("T122", "non-numeric flagged blocked", A122.nonNumericFlagged.blocked);
check("T122", "default UI (=cashDue) passes", !A122.defaultUi.blocked && A122.defaultUi.received === 80);
check("T122", "non-cash empty passes exact", !A122.nonCashEmpty.blocked && A122.nonCashEmpty.received === 80);
check("T122", "combo cash 0 blocked", A122.comboCashZero.blocked);
check("T122", "combo cash 50 passes", !A122.comboCash50.blocked && A122.comboCash50.cashDue === 50);
check("T122", "ensureCheckoutCfg default true", A122.ensureCheckoutCfgDefault === true);
check("T122", "both defaults true, none false",
  A122.staticDefaults.fixedTrueCount === 2 && A122.staticDefaults.fixedFalseCount === 0,
  JSON.stringify(A122.staticDefaults));
check("T122", "guard no switch, no silent fill",
  !A122.staticDefaults.guardUsesSwitch && !A122.staticDefaults.silentFillInFixed
  && A122.staticDefaults.silentFillInOriginal);

/* ================= T175 ================= */
const t175Names = ["ensurePayCfg", "md5hex", "payLocalSecret", "paySign",
  "payVerifyResponse", "refundChannelStatusOk", "refundResponseFen",
  "payRecordsAll", "payRecordAdd", "refundNotifyHandler"];
const t175Extracts = t175Names.map((n) => extractFn(fixedSrc, n));
const sb2 = makeSandbox();
load(sb2, t175Extracts);
const SECRET = "probe-secret";
function seed(status) {
  sb2.S = {
    payCfg: { enabled: true, mode: "provider", apiUrl: "https://example.invalid",
      mchId: "MCH1", secret: SECRET, signType: "md5", rate: "3.8", timeoutSec: 120 },
    payRecords: status === null ? [] : [{
      id: "pay-seed", outTradeNo: "OT1", tradeNo: "T1", outRefundNo: "R1",
      method: "wechat", amount: -80, status: status, label: "1号桌",
      note: "退款单号 R1" }],
    payRecordsArchive: [],
  };
  sb2.__logs = []; sb2.__saves = 0;
}
function callback(over, signMode) {
  const d = Object.assign({ mchId: "MCH1", currency: "CNY", outTradeNo: "OT1",
    tradeNo: "T1", outRefundNo: "R1", refundStatus: "refunded",
    refundAmountFen: 8000 }, over || {});
  Object.keys(d).forEach((k) => { if (d[k] === undefined) delete d[k]; });
  if (signMode === "missing") return d;
  d.sign = sb2.paySign(d, signMode === "wrong" ? "other-secret" : SECRET);
  return d;
}
function snap() {
  return sb2.S.payRecords.map((r) => ({ outRefundNo: r.outRefundNo,
    outTradeNo: r.outTradeNo, amount: r.amount, status: r.status,
    notifyUnknown: r._notifyUnknown || 0 }));
}
function runSeq(status, calls) {
  seed(status);
  const results = calls.map((d) => sb2.refundNotifyHandler(d));
  return { results, records: snap() };
}
const A175 = {};
A175.success = runSeq("退款待确认", [callback()]);
A175.duplicateSuccess = runSeq("退款待确认", [callback(), callback(), callback()]);
A175.processingThenSuccess = runSeq("退款待确认",
  [callback({ refundStatus: "processing" }), callback()]);
A175.fail = runSeq("退款处理中",
  [callback({ refundStatus: "refund_failed" }), callback({ refundStatus: "refund_failed" })]);
A175.amountMismatchThenCorrect = runSeq("退款处理中",
  [callback({ refundAmountFen: 7000 }), callback()]);
A175.signWrong = runSeq("退款处理中", [callback({}, "wrong")]);
A175.signMissing = runSeq("退款处理中", [callback({}, "missing")]);
A175.merchantMismatch = runSeq("退款处理中", [callback({ mchId: "OTHER" })]);
A175.merchantMissing = runSeq("退款处理中", [callback({ mchId: undefined })]);
A175.outTradeMismatch = runSeq("退款处理中", [callback({ outTradeNo: "OT-OTHER" })]);
A175.outTradeMissing = runSeq("退款处理中", [callback({ outTradeNo: undefined })]);
A175.amountMissing = runSeq("退款处理中", [callback({ refundAmountFen: undefined })]);
A175.genericSuccessOnly = runSeq("退款处理中",
  [callback({ refundStatus: undefined, status: "success" })]);
A175.yuanAmountField = runSeq("退款待确认",
  [callback({ refundAmountFen: undefined, refundAmount: 80 })]);
A175.outOfOrderAfterSuccess = runSeq("退款待确认",
  [callback(), callback({ refundStatus: "refund_failed" }),
   callback({ refundStatus: "processing" })]);
A175.failThenProcessing = runSeq("退款处理中",
  [callback({ refundStatus: "refund_failed" }), callback({ refundStatus: "processing" })]);
A175.failThenSuccess = runSeq("退款处理中",
  [callback({ refundStatus: "refund_failed" }), callback()]);
A175.unknownRefundNo = runSeq(null,
  [callback({ outRefundNo: "R-UNKNOWN", outTradeNo: "OT-UNKNOWN" }),
   callback({ outRefundNo: "R-UNKNOWN", outTradeNo: "OT-UNKNOWN" })]);
A175.missingRefundNo = runSeq("退款处理中", [callback({ outRefundNo: undefined })]);
A175.staticHandler = {
  handlerInFixed: (fixedSrc.match(/function refundNotifyHandler\(/g) || []).length,
  handlerInOriginal: (origSrc.match(/function refundNotifyHandler\(/g) || []).length,
  entryNotConnectedComment: /回调入口尚未接通道服务器/.test(fixedSrc)
    && /待渠道\s*\n?\s*协议确认/.test(fixedSrc),
  processingKeptFromTruncation: /"退款待确认","退款处理中"\]/.test(fixedSrc),
};
const last = (s) => s.records[s.records.length - 1] || {};
const one = (s) => s.records.length === 1;
check("T175", "success -> 已退款 one record",
  one(A175.success) && last(A175.success).status === "已退款" && A175.success.results[0].ok === true);
check("T175", "duplicate success idempotent",
  one(A175.duplicateSuccess) && last(A175.duplicateSuccess).status === "已退款"
  && A175.duplicateSuccess.results[1].duplicate === true
  && A175.duplicateSuccess.results[2].duplicate === true
  && last(A175.duplicateSuccess).amount === -80);
check("T175", "processing -> success",
  A175.processingThenSuccess.results[0].status === "退款处理中"
  && last(A175.processingThenSuccess).status === "已退款" && one(A175.processingThenSuccess));
check("T175", "fail -> 退款失败, repeat duplicate",
  last(A175.fail).status === "退款失败" && A175.fail.results[1].duplicate === true && one(A175.fail));
check("T175", "amount mismatch -> 退款待确认 amount kept, then correct -> 已退款",
  A175.amountMismatchThenCorrect.results[0].status === "退款待确认"
  && A175.amountMismatchThenCorrect.results[0].ok === false
  && last(A175.amountMismatchThenCorrect).status === "已退款"
  && last(A175.amountMismatchThenCorrect).amount === -80
  && one(A175.amountMismatchThenCorrect));
check("T175", "wrong sign rejected unchanged",
  A175.signWrong.results[0].ok === false && last(A175.signWrong).status === "退款处理中" && one(A175.signWrong));
check("T175", "missing sign rejected unchanged",
  A175.signMissing.results[0].ok === false && last(A175.signMissing).status === "退款处理中");
check("T175", "merchant mismatch rejected unchanged",
  A175.merchantMismatch.results[0].ok === false && last(A175.merchantMismatch).status === "退款处理中");
check("T175", "merchant missing -> 待确认",
  last(A175.merchantMissing).status === "退款待确认" && A175.merchantMissing.results[0].ok === false);
check("T175", "outTradeNo mismatch -> 待确认", last(A175.outTradeMismatch).status === "退款待确认");
check("T175", "outTradeNo missing -> 待确认", last(A175.outTradeMissing).status === "退款待确认");
check("T175", "amount missing -> 待确认", last(A175.amountMissing).status === "退款待确认");
check("T175", "generic success not refund success",
  last(A175.genericSuccessOnly).status === "退款待确认");
check("T175", "refundAmount yuan field ok", last(A175.yuanAmountField).status === "已退款");
check("T175", "success terminal vs fail/processing out-of-order",
  last(A175.outOfOrderAfterSuccess).status === "已退款" && one(A175.outOfOrderAfterSuccess)
  && A175.outOfOrderAfterSuccess.results[1].duplicate === true);
check("T175", "fail not regressed by processing",
  last(A175.failThenProcessing).status === "退款失败");
check("T175", "fail overturned only by verified success",
  last(A175.failThenSuccess).status === "已退款" && one(A175.failThenSuccess));
check("T175", "unknown refundNo -> single 待确认, repeat no upgrade",
  one(A175.unknownRefundNo) && last(A175.unknownRefundNo).status === "退款待确认"
  && last(A175.unknownRefundNo).notifyUnknown === 1
  && A175.unknownRefundNo.results[1].status === "退款待确认");
check("T175", "missing refundNo rejected unchanged",
  A175.missingRefundNo.results[0].ok === false
  && last(A175.missingRefundNo).status === "退款处理中" && one(A175.missingRefundNo));
check("T175", "static handler + not-connected comment",
  A175.staticHandler.handlerInFixed === 1 && A175.staticHandler.handlerInOriginal === 0
  && A175.staticHandler.entryNotConnectedComment
  && A175.staticHandler.processingKeptFromTruncation,
  JSON.stringify(A175.staticHandler));

/* ================= logs ================= */
const probeSha = sha(fs.readFileSync(__filename, "utf8"));
function writeLogs(id, meta, actual, extracts) {
  const dir = path.join(PACK, "logs", id);
  fs.mkdirSync(dir, { recursive: true });
  const idFailures = failures.filter((f) => f.startsWith(id + " "));
  const verdict = idFailures.length ? "FAIL" : "PASS";
  const result = Object.assign({ id }, meta, {
    actual,
    evidence: { extracted: extracts.map(pub), notes: meta.notes },
    integrity_check: "original read-only sha256 " + sha(origSrc)
      + "; fixed copy sha256 " + sha(fixedSrc)
      + "; extracted source sha256 recorded in integrity.json",
    verdict, block_reason: "", failures: idFailures,
  });
  delete result.notes;
  fs.writeFileSync(path.join(dir, "result.json"), JSON.stringify(result, null, 2) + "\n");
  fs.writeFileSync(path.join(dir, "integrity.json"), JSON.stringify({
    id, source_file: "index.html", original_path: ORIGINAL,
    fixed_copy_path: FIXED,
    original_sha256: sha(origSrc), fixed_copy_sha256: sha(fixedSrc),
    extracted: extracts.map(pub),
    probe_script: __filename, probe_script_sha256: probeSha,
    isolated_copy: "cp of original index.html to src-fixed/index.html, edits only on copy; main.js untouched",
  }, null, 2) + "\n");
  const log = [
    "[" + id + "] " + meta.title,
    "module: " + meta.module,
    "entrypoint: " + meta.entrypoint,
    "probe_type: " + meta.probe_type,
    "precondition: " + meta.precondition,
    "input: " + meta.input,
    "expected: " + meta.expected,
    "actual: " + JSON.stringify(actual, null, 2),
    "notes: " + meta.notes,
    "extracted: " + JSON.stringify(extracts.map(pub)),
    "failures: " + JSON.stringify(idFailures),
    "verdict: " + verdict, "",
  ].join("\n");
  fs.writeFileSync(path.join(dir, "probe.log"), log);
  console.log(id, verdict, idFailures.length ? idFailures : "");
  return verdict;
}
const env = "node " + process.version
  + " vm extracted-function/snippet execution on isolated fixed copy src-fixed/index.html"
  + " (original sha256 " + sha(origSrc) + ", fixed sha256 " + sha(fixedSrc)
  + "); stubs only for DOM/archive/format boundaries, product logic extracted verbatim";
const v122 = writeLogs("T122", {
  title: "实收不足守卫修复", module: "index.html checkout",
  entrypoint: "finishCheckoutNow received guard",
  environment: env, precondition: "现金应收80(组合现金部分50)",
  input: "实收空/0/空格/50/79.99/80/100/负/非数字/非数字带numInvalid/默认UI值/非现金空/组合现金0与50",
  expected: "cashDue>0且received<cashDue一律拦截(含0/空/非数字); >=应收放行; 默认UI实收=cashDue不受影响",
  notes: "删除cashRequireReceived分支与静默补齐; 两处默认值改true(ensureCheckoutCfg动态核+静态计数); "
    + "正常UI实收默认=cashDue(coRecalc/coReceivedExact)不受影响, 只有手填改小/清空被拦; "
    + "设置页开关仍在但守卫不再受它控制(关掉也不能放行), 存量配置cashRequireReceived=false同样被无条件守卫覆盖。",
  probe_type: "dynamic_extracted_snippet+static_grep",
}, A122, t122Extracts);
const v175 = writeLogs("T175", {
  title: "退款回调处理新增", module: "index.html pay",
  entrypoint: "refundNotifyHandler(d)",
  environment: env,
  precondition: "已有退款流水amount=-80 outRefundNo=R1 outTradeNo=OT1, 商户MCH1, MD5签名",
  input: "成功/重复成功x3/处理中后成功/失败/金额不符后正确/验签错/缺签/商户不符/商户缺失/"
    + "outTradeNo不符与缺失/金额缺失/通用status=success/元字段/乱序(成功后失败处理中,失败后处理中,失败后成功)/未知退款单号重复/缺退款单号",
  expected: "验签+商户+单号+金额fen核对通过才推进状态机; 同outRefundNo只一笔流水; "
    + "重复不重复记账; 已退款不回退; 金额不符进退款待确认",
  notes: "回调入口未接通道服务器、待渠道协议确认: 本探针只验证本地refundNotifyHandler逻辑, "
    + "不证明渠道回调已接通; 字段别名/状态取值/应答格式沿用现有同步响应口径, 协议确认后须校准。"
    + "退款失败仅可被核对全通过的成功回调推翻; 未知退款单号只记一笔带_notifyUnknown的待确认, 重复不自升级。",
  probe_type: "dynamic_extracted_function+static_grep",
  caveat: "回调入口未接通道服务器, 待渠道协议确认; PASS仅指本地处理逻辑",
}, A175, t175Extracts);
process.exit(v122 === "PASS" && v175 === "PASS" ? 0 : 1);
