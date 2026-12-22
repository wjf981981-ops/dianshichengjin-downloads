/* 支付退款链路探针: 抽 index.html 真实函数 eval, 假通道可控响应。
   用法: node probe.cjs [index.html路径] */
const fs = require("fs");
const SRC = process.argv[2] || "/home/hatch/workspace/.dscj-build/app/index.html";
const html = fs.readFileSync(SRC, "utf8");

function extractFn(name) {
  const i = html.indexOf("function " + name + "(");
  if (i < 0) throw new Error("找不到函数 " + name);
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
  throw new Error("函数未闭合 " + name);
}

/* ---- 假环境 ---- */
let payHandler = null; // (path, body) => Promise<resp>
let records = [];
let logs = [];
const sandbox = {
  console, Promise, Math, JSON, String, Number, Object, Array, Error, Date,
  ensurePayCfg: () => ({ mchId: "M1", enabled: true }),
  payReady: () => true,
  money: (n) => (+n || 0).toFixed(2),
  log: (a, b) => logs.push(a + " " + b),
  payReq: (path, body) => payHandler(path, body),
  payRecordAdd: (rec) => { records.push(Object.assign({}, rec)); return rec; },
  payRecordsAll: () => records,
  save: () => {},
};
sandbox.window = sandbox;
const vm = require("vm");
vm.createContext(sandbox);
const fns = ["refundChannelStatusOk", "payStatusOf", "payBizFailMsg",
  "payMethodCode", "refundBillReal"];
for (const f of fns) vm.runInContext(extractFn(f), sandbox, { filename: f });
/* 修后新增的辅助函数若存在一并抽 */
for (const f of ["refundResponseFen"]) {
  if (html.includes("function " + f + "("))
    vm.runInContext(extractFn(f), sandbox, { filename: f });
}

let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function bill(paid) {
  return { id: "B1", label: "A1桌", method: "微信", paid: paid == null ? 100 : paid,
    payTradeNo: "T123", payOutTradeNo: "O123" };
}
async function attempt(handler, amount, key) {
  records = []; logs = []; payHandler = handler;
  try {
    await sandbox.refundBillReal(bill(), amount == null ? 100 : amount, "退单", key || "B1-R1");
    return { ok: true };
  } catch (e) { return { ok: false, pending: !!e.pending, msg: e.message }; }
}

(async () => {
  /* 1. 明确退款成功才落账 */
  let r = await attempt(() => Promise.resolve({ refundStatus: "refund_success" }));
  check("refundStatus=refund_success 落账", r.ok);
  r = await attempt(() => Promise.resolve({ status: "refunded" }));
  check("status=refunded 落账", r.ok);
  r = await attempt(() => Promise.resolve({ refundStatus: "success" }));
  check("refundStatus=success(退款字段) 落账", r.ok);

  /* 2. 假成功: 退款 pending, 查单返回原支付 success 不能当退款成功 */
  r = await attempt((path) => Promise.resolve(
    path === "/refund" ? { status: "pending" } : { status: "success" }));
  check("查单 status=success(原支付成功) 不当退款成功", !r.ok && r.pending,
    "ok=" + r.ok + " pending=" + r.pending);
  check("假成功不记已退款流水",
    !records.some((x) => x.status === "已退款"),
    JSON.stringify(records.map((x) => x.status)));

  /* 3. 退款响应 generic success 不直接落账(只算受理, 须查到明确退款状态) */
  r = await attempt((path) => Promise.resolve(
    path === "/refund" ? { status: "success" } : { status: "pending" }));
  check("退款 status=success+查单pending 不落账", !r.ok && r.pending,
    "ok=" + r.ok);

  /* 4. 金额核对: 通道退的金额与请求不一致不落账 */
  r = await attempt(() => Promise.resolve(
    { refundStatus: "refund_success", refundAmountFen: 100 }));
  check("退款金额分不符(退1元/应100元) 不落账", !r.ok && r.pending, "ok=" + r.ok);
  r = await attempt(() => Promise.resolve(
    { refundStatus: "refund_success", refundAmountFen: 10000 }));
  check("退款金额分相符 落账", r.ok);
  r = await attempt(() => Promise.resolve(
    { refundStatus: "refund_success", refundAmount: 1 }));
  check("退款金额(元)不符 不落账", !r.ok && r.pending, "ok=" + r.ok);

  /* 5. 单号核对 */
  r = await attempt(() => Promise.resolve(
    { refundStatus: "refund_success", outRefundNo: "OTHER-R9" }));
  check("退款单号不符 不落账", !r.ok && r.pending, "ok=" + r.ok);
  r = await attempt(() => Promise.resolve(
    { refundStatus: "refund_success", outTradeNo: "O999" }));
  check("商户单号不符 不落账", !r.ok && r.pending, "ok=" + r.ok);
  r = await attempt(() => Promise.resolve(
    { refundStatus: "refund_success", outRefundNo: "B1-R1", outTradeNo: "O123" }));
  check("单号相符 落账", r.ok);

  /* 6. 业务失败/明确失败不落账 */
  r = await attempt(() => Promise.resolve(
    { refundStatus: "refund_failed", message: "余额不足" }));
  check("refund_failed 不落账且非pending", !r.ok && !r.pending, JSON.stringify(r));
  r = await attempt(() => Promise.resolve({ code: 500, message: "通道错" }));
  check("业务失败 code 不落账", !r.ok, JSON.stringify(r));

  /* 7. 超额/无交易号拦下不发通道 */
  let called = 0;
  r = await attempt(() => { called++; return Promise.resolve({ refundStatus: "refund_success" }); }, 100.01);
  check("退款超可退金额拦下", !r.ok && called === 0);

  /* 8. 同一退款单号重试不重复记流水 */
  records = []; logs = [];
  payHandler = () => Promise.resolve({ status: "pending" });
  // 第一次 pending(查单也 pending)
  try { await sandbox.refundBillReal(bill(), 100, "退单", "B1-R1"); } catch (e) {}
  payHandler = () => Promise.resolve({ refundStatus: "refund_success" });
  try { await sandbox.refundBillReal(bill(), 100, "退单", "B1-R1"); } catch (e) {}
  try { await sandbox.refundBillReal(bill(), 100, "退单", "B1-R1"); } catch (e) {}
  const okRecs = records.filter((x) => x.status === "已退款");
  const pendRecs = records.filter((x) => x.status === "退款待确认");
  check("同单号重试只记一笔已退款", okRecs.length === 1,
    "已退款=" + okRecs.length + " 待确认=" + pendRecs.length);
  check("成功后不留待确认流水", pendRecs.length === 0,
    "待确认=" + pendRecs.length);

  /* 9. 静态: 两条退款入口发通道前真落账(flushSave), 幂等键崩溃不丢 */
  const voidSeg = html.slice(html.indexOf("b._voiding=true;"),
    html.indexOf("refundBillReal(b,calc.refundChannel"));
  check("退单入口发通道前 flushSave 落幂等键",
    /flushSave\(\)/.test(voidSeg), voidSeg.slice(-200));
  const brIdx = html.indexOf('case "bill-refund":');
  const brSeg = html.slice(brIdx, html.indexOf("refundBillReal(b3", brIdx));
  check("整单退款入口发通道前 flushSave 落幂等键",
    /flushSave\(\)/.test(brSeg), brSeg.slice(-200));

  /* 10. 静态: 启动清理卡死标记(崩溃后 _voiding/_refunding 不永久挡退款) */
  check("启动清理 _voiding/_refunding 卡死标记",
    /delete b\._voiding|_voiding=false/.test(html.slice(0, html.indexOf("repairAllOrderKeys();") + 2000)) &&
    /_refunding/.test(html.slice(html.indexOf("repairAllOrderKeys();"),
      html.indexOf("repairAllOrderKeys();") + 2000)));

  console.log("\n" + pass + "/" + (pass + fail));
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
