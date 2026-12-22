async () => {
const R = [], D = {};
const rec = (id, pass, ev) => R.push({id, pass: !!pass, ev: String(ev)});
const cents = x => Math.round((+x || 0) * 100);
const eq = (a, b) => cents(a) === cents(b);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const TD = today();
const yday = daysAgo(1);
function reset() {
  try { closeModal(); } catch (e) {}
  S.bills = []; S.creditPayments = []; S.memberLedger = []; S.memberLedgerArchive = [];
  S.payRecords = []; S.payRecordsArchive = []; S.handovers = []; S.handoversArchive = [];
  S.dayCloses = []; S.dayLockedDates = []; S.holds = []; S.members = [];
  S.couponUseLog = []; S.stockLedger = []; S.purchaseOrders = []; S.suppliers = [];
  S.stk2 = {expenses: []}; S.ops = {cfg: {}}; S.shiftReserves = [];
  S.dishes = [
    {id: 'R5D1', name: 'R5回锅肉', cat: '热菜', price: 42, member: 40, cost: 20, unit: '份'},
    {id: 'R5D2', name: 'R5凉拌黄瓜', cat: '凉菜', price: 16, member: 15, cost: 5, unit: '份'},
    {id: 'R5D3', name: 'R5麻婆豆腐', cat: '热菜', price: 38, member: 36, cost: 12, unit: '份'}];
  (S.tables || []).forEach(t => { t.status = 'free'; t.order = []; t.people = 0; t.deposit = 0; t.memberId = ''; delete t.link; });
  S.settings.dayCloseMode = 'manual'; S.settings.dayCloseTime = '23:30'; S.settings.bizDayCutoff = '00:00';
  try { dataRangeMode = 'custom'; dataFrom = TD; dataTo = TD; dataPayF = ''; dataCtxF = ''; } catch (e) { D.rangeErr = String(e); }
  try { _syncPendingMeta = null; _syncRetryN = 0; _syncRetryTimer = null; _syncBusy = false; } catch (e) {}
  try { _rolePreview = null; } catch (e) {}
  window._hoSaveAt = 0; window._hoStash = null; window._autoDcWarn = '';
}
function bill(o) {
  const b = Object.assign({id: 'R5-' + Math.random().toString(36).slice(2, 8), date: TD, bizDate: TD,
    time: '12:00', label: 'A1', ctx: 'table', method: '现金', paid: 0, subtotal: 0, payable: 0,
    items: [], cashier: '小王', discount: 100, coupon: 0}, o);
  if (o.payable == null) b.payable = b.paid;
  S.bills.push(b); return b;
}
const paysMap = st => { const m = {}; st.pays.forEach(p => m[p.name] = p); return m; };
const fin = sub => repBuildTable('finance', sub);
const rowsMap = t => { const m = {}; (t.rows || []).forEach(r => m[r[0]] = r); return m; };
const modalText = () => { const el = document.querySelector('#modalBox'); return el ? el.innerText : ''; };
const toastText = () => document.body.innerText.slice(-400);

// ---------- 0 真结账点击（证据基线） ----------
reset();
{
  const t = S.tables[0]; t.status = 'busy'; t.people = 2; t.openedAt = '11:30'; t.openedAtISO = TD + 'T11:30:00';
  t.order = [{key: 'k1', dishId: 'R5D1', name: 'R5回锅肉', price: 42, qty: 2, status: 'sent'}];
  checkoutModal(t.order, 'table', t.name, 0, t.id);
  await sleep(300);
  const cashBtn = document.querySelector('#co-pays [data-act="pay-method"][data-p="现金"]');
  if (cashBtn) cashBtn.click();
  const recEl = document.querySelector('#co-received'); if (recEl) { recEl.value = '100'; recEl.dispatchEvent(new Event('input', {bubbles: true})); }
  await sleep(200);
  const payableShown = (document.querySelector('#co-payable') || {}).textContent;
  const confirmBtn = document.querySelector('[data-act="co-confirm"]');
  if (confirmBtn) confirmBtn.click();
  await sleep(600);
  const b = S.bills[0];
  D.checkout = {payableShown, bill: b && {id: b.id, paid: b.paid, method: b.method, received: b.received, change: b.change, subtotal: b.subtotal}, tableStatus: t.status};
}

// ---------- T498 未完成支付交班/日结 ----------
reset();
{
  bill({id: 'R5-498a', paid: 84, subtotal: 84});
  ['待支付', '待查单', '已支付未记账', '金额异常待核对', '单号异常待核对'].forEach((s, i) =>
    S.payRecords.push({outTradeNo: 'OT498-' + i, status: s, label: 'A1', amount: 50}));
  S.payRecordsArchive.push({outTradeNo: 'OT498-arch', status: '待查单', label: 'A2', amount: 30});
  S.payRecords.push({outTradeNo: 'OT498-done', status: '已支付已记账', label: 'A1', amount: 84});
  const u = unsettledList();
  const shownDaily = unsettledModal('daily'); await sleep(200);
  const dailyTxt = modalText(); const dailyHasForce = !!document.querySelector('[data-act="handover-force"]');
  try { closeModal(); } catch (e) {}
  dailyModal(); await sleep(200);
  const lockBtn = document.querySelector('[data-act="daily-lock"]'); if (lockBtn) lockBtn.click();
  await sleep(300);
  const afterDailyClick = {closes: S.dayCloses.length, modal: modalText().slice(0, 160)};
  try { closeModal(); } catch (e) {}
  const shownHo = unsettledModal('handover'); await sleep(200);
  const hoTxt = modalText(); const hoHasForce = !!document.querySelector('[data-act="handover-force"]');
  try { closeModal(); } catch (e) {}
  // 自动日结路径
  S.settings.dayCloseMode = 'auto'; S.settings.dayCloseTime = '00:01';
  checkAutoDayClose(); await sleep(200);
  const autoCloses = S.dayCloses.map(x => x.date);
  D.T498 = {payPend: u.payPend.length, shownDaily, dailyHasForce, afterDailyClick, shownHo, hoHasForce, autoCloses,
    dailyTxt: dailyTxt.slice(0, 200), hoTxt: hoTxt.slice(0, 200)};
  rec('T498', u.payPend.length === 6 && shownDaily && !dailyHasForce && afterDailyClick.closes === 0 && hoHasForce && autoCloses.length === 0,
    JSON.stringify(D.T498));
}

// ---------- T499 未同步交班/日结 ----------
reset();
{
  bill({id: 'R5-499a', paid: 84, subtotal: 84});
  _syncPendingMeta = {bills: {version: 1}};
  const u1 = unsettledList();
  const shownDaily = unsettledModal('daily'); await sleep(200);
  const dailyTxt = modalText(); const dailyHasForce = !!document.querySelector('[data-act="handover-force"]');
  try { closeModal(); } catch (e) {}
  _syncPendingMeta = null; _syncRetryN = 2;
  const u2 = unsettledList();
  _syncRetryN = 0; _syncBusy = true;
  const u3 = unsettledList(); // 仅同步进行中、无积压标记
  _syncBusy = false; _syncPendingMeta = {bills: {version: 1}};
  S.settings.dayCloseMode = 'auto'; S.settings.dayCloseTime = '00:01';
  checkAutoDayClose(); await sleep(200);
  const autoCloses = S.dayCloses.map(x => x.date);
  D.T499 = {metaPend: u1.syncPend, shownDaily, dailyHasForce, retryPend: u2.syncPend, busyOnlyPend: u3.syncPend, autoCloses, dailyTxt: dailyTxt.slice(0, 180)};
  rec('T499', u1.syncPend && shownDaily && !dailyHasForce && u2.syncPend && u3.syncPend && autoCloses.length === 0, JSON.stringify(D.T499));
}

// ---------- T501/T518/T521 基线 ----------
reset();
{
  bill({id: 'R5-cash84', paid: 84, subtotal: 84, items: [{dishId: 'R5D1', name: 'R5回锅肉', price: 42, qty: 2, status: 'sent'}]});
  S.memberLedger.push({id: 'ml1', time: TD + ' 12:05', type: '储值', amount: 500, note: '现金储值', memberId: 'm1'});
  let st = shiftStats();
  handoverModal(); await sleep(300);
  const setV = (id, v) => { const el = document.querySelector(id); if (el) { el.value = v; el.dispatchEvent(new Event('input', {bubbles: true})); } };
  setV('#ho-from', '小王'); setV('#ho-to', '小李'); setV('#ho-reserve', '200'); setV('#ho-counted', '784');
  handoverRefresh(); await sleep(200);
  const hoCheck = (document.querySelector('#ho-check') || {}).innerText || '';
  const saved = saveHandover(false, false);
  const hoRec = S.handovers[0];
  try { closeModal(); } catch (e) {}
  const phase1 = {cashAmt: st.cashAmt, gross: st.gross, paid: st.paid, storedIn: st.storedIn, storedCash: st.storedCash,
    shouldInModal: /784/.test(hoCheck), saved, hoRec: hoRec && {cashAmt: hoRec.cashAmt, reserve: hoRec.reserve, counted: hoRec.counted, diff: hoRec.diff}};
  rec('T501', eq(st.cashAmt, 584) && eq(st.gross, 84) && phase1.shouldInModal && hoRec && eq(hoRec.diff, 0), JSON.stringify(phase1));
  // T518/T521: 去储值, 加组合/微信/支付宝
  S.memberLedger = []; S.handovers = [];
  bill({id: 'R5-combo60', method: '组合支付', paid: 60, subtotal: 60, comboPays: [{method: '现金', amount: 20}, {method: '微信', amount: 40}]});
  bill({id: 'R5-wx50', method: '微信', paid: 50, subtotal: 50});
  bill({id: 'R5-ali30', method: '支付宝', paid: 30, subtotal: 30});
  st = dayStats(TD); const pm = paysMap(st);
  const phase2 = {cash: pm['现金'], wx: pm['微信'], ali: pm['支付宝'], paid: st.paid, gross: st.gross, channels: st.channels, cashAmt: st.cashAmt, cashN: st.cashN};
  rec('T518', eq(pm['现金'].amt, 104) && pm['现金'].n === 2 && eq(st.paid, 224) && eq(st.channels.dine.paid, 224), JSON.stringify(phase2));
  // T521 组合含挂账/余额防重
  bill({id: 'R5-comboCredit', method: '组合支付', paid: 30, subtotal: 80, creditAmt: 50, comboPays: [{method: '现金', amount: 30}, {method: '挂账', amount: 50}]});
  bill({id: 'R5-comboBal', method: '组合支付', paid: 50, subtotal: 50, balUsed: 20, _balInPaid: 1, comboPays: [{method: '现金', amount: 30}, {method: '会员余额', amount: 20}]});
  st = dayStats(TD); const pm2 = paysMap(st);
  const phase3 = {paid: st.paid, cash: pm2['现金'], wx: pm2['微信'], bal: pm2['会员余额'], creditNew: pm2['挂账新增'], receivableNew: st.receivableNew};
  // paid=224+30+50=304; 现金=104+30+30=164; 微信90; 余额20(不重复); 挂账新增50
  rec('T521', eq(pm['微信'].amt, 90) && eq(st.paid, 304) && eq(pm2['现金'].amt, 164) && eq(pm2['会员余额'].amt, 20) && eq(st.receivableNew, 50), JSON.stringify({phase2, phase3}));
}

// ---------- T522 退款统计 ----------
reset();
{
  bill({id: 'R5-refCombo', method: '组合支付', paid: 30, subtotal: 60, refundAmt: 30,
    comboPays: [{method: '现金', amount: 10}, {method: '微信', amount: 20}],
    refundPays: [{method: '现金', amount: 10}, {method: '微信', amount: 20}],
    items: [{dishId: 'R5D1', name: 'R5回锅肉', price: 30, qty: 1, status: 'sent'}, {dishId: 'R5D3', name: 'R5麻婆豆腐', price: 30, qty: 1, status: 'returned'}]});
  bill({id: 'R5-void40', method: '现金', paid: 0, subtotal: 40, voided: true, voidedAmt: 40, refundAmt: 40, refundPays: [{method: '现金', amount: 40}]});
  const st = dayStats(TD), sh = shiftStats(), pm = paysMap(st);
  const cf = rowsMap(fin('现金流量表'));
  const rf = fin('退款汇总');
  D.T522 = {paid: st.paid, voidedN: st.voidedN, voidedAmt: st.voidedAmt, cash: pm['现金'], wx: pm['微信'],
    shiftCashRefund: sh.cashRefund, cfCash: cf['现金收款'], cfOnline: cf['线上/刷卡收款'], cfRefund: cf['退款金额'],
    refundTableRows: rf.rows, refundTableTotal: rf.total, handoverHasRefund: /现金退款/.test(handoverText(sh, {reserve: 0, counted: 0}))};
  rec('T522', eq(st.paid, 30) && st.voidedN === 1 && eq(st.voidedAmt, 40) && eq(sh.cashRefund, 50) &&
    eq(cf['现金收款'][1], 20) && eq(cf['退款金额'][1], -30), JSON.stringify(D.T522));
}

// ---------- T504 公式一致 ----------
reset();
{
  bill({id: 'R5-504a', method: '现金', paid: 110, subtotal: 150, discount: 80, coupon: 10});
  const cb = bill({id: 'R5-504credit', method: '签单', paid: 0, subtotal: 100, creditAmt: 100, creditPaid: 0, sign: 'R5挂账单位'});
  const repay = repayCredit(cb.id, 40, '现金', 'R5-504-idem');
  const st = dayStats(TD);
  const dt = dailyText(st, null);
  const identity = st.gross - st.offs - st.receivableNew + st.creditRepay;
  D.T504 = {repayOk: repay.ok, owed: repay.owed, gross: st.gross, paid: st.paid, offs: st.offs,
    receivableNew: st.receivableNew, creditRepay: st.creditRepay, identity, dailyHasOffs40: /优惠\/抵扣差额\s*-40\.00/.test(dt.replace(/\s+/g, ' ')) || dt.includes('-40.00'),
    dailyLines: dt.split('\n').slice(0, 10)};
  rec('T504', repay.ok && eq(st.gross, 250) && eq(st.paid, 150) && eq(st.offs, 40) && eq(identity, st.paid) && D.T504.dailyHasOffs40, JSON.stringify(D.T504));
}

// ---------- T510 自动日结边界 (+跨午夜注入) ----------
reset();
{
  S.settings.dayCloseMode = 'auto'; S.settings.dayCloseTime = '00:01'; S.settings.bizDayCutoff = '00:00';
  checkAutoDayClose(); await sleep(200);
  const emptyCloses = S.dayCloses.map(x => x.date + ':' + (x.snapshot && x.snapshot.paid));
  reset();
  S.settings.dayCloseMode = 'auto'; S.settings.dayCloseTime = '23:30';
  bill({id: 'R5-510y', date: yday, bizDate: yday, paid: 66, subtotal: 66});
  checkAutoDayClose(); await sleep(200);
  const normalCloses = S.dayCloses.map(x => x.date + ':' + (x.snapshot && x.snapshot.paid));
  // 跨午夜: 注入假时间 次日00:10, 日切04:00
  let fake = null;
  try {
    const RealDate = Date; const fakeMs = new RealDate(TD + 'T00:10:00').getTime() + 86400000;
    window.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [fakeMs])); } static now() { return fakeMs; } };
    S.settings.bizDayCutoff = '04:00';
    fake = {today: today(), bizNow: bizDateOf(new Date()), biz0359: bizDateOf(new RealDate(TD + 'T03:59:00')), biz0400: bizDateOf(new RealDate(TD + 'T04:00:00'))};
    window.Date = RealDate;
  } catch (e) { fake = {err: String(e)}; try { window.Date = Date; } catch (_) {} }
  D.T510 = {emptyCloses, normalCloses, fake, todayReal: TD, yday};
  rec('T510', emptyCloses.length === 0 && normalCloses.length === 1 && fake && fake.biz0359 === daysAgo(1), JSON.stringify(D.T510));
}

// ---------- T512 日结后补单 / T513 日结后退款 / T532 历史核对 ----------
reset();
{
  bill({id: 'R5-512a', paid: 100, subtotal: 100, items: [{dishId: 'R5D1', name: 'R5回锅肉', price: 100, qty: 1, status: 'sent'}]});
  dailyModal(); await sleep(250);
  const lockBtn = document.querySelector('[data-act="daily-lock"]'); if (lockBtn) lockBtn.click();
  await sleep(400);
  const snap1 = S.dayCloses[0] && S.dayCloses[0].snapshot;
  // 补单: 已支付未记账 + 同桌结账确认
  const t = S.tables[0]; t.status = 'busy'; t.people = 1; t.openedAt = '13:00'; t.openedAtISO = TD + 'T13:00:00';
  t.order = [{key: 'k512', dishId: 'R5D2', name: 'R5凉拌黄瓜', price: 16, qty: 1, status: 'sent'}];
  S.payRecords.push({outTradeNo: 'OT512', status: '已支付未记账', label: t.name, tableId: t.id, amount: 16, amountFen: 1600, method: 'wechat', tradeNo: 'TN512'});
  checkoutModal(t.order, 'table', t.name, 0, t.id); await sleep(300);
  const billsBefore = S.bills.length;
  const confirmBtn = document.querySelector('[data-act="co-confirm"]'); if (confirmBtn) confirmBtn.click();
  await sleep(500);
  const afterBudan = {billsBefore, billsAfter: S.bills.length, toastTail: toastText().slice(-200), snapPaid: snap1 && snap1.paid, dayPaid: dayStats(TD).paid};
  try { closeModal(); } catch (e) {}
  rec('T512', afterBudan.billsAfter === billsBefore && eq(afterBudan.snapPaid, 100), JSON.stringify(afterBudan));
  // T513 非老板/老板退已锁单
  const b = S.bills.find(x => x.id === 'R5-512a');
  _rolePreview = '服务员'; billVoidModal(b); await sleep(250);
  const nonBossModal = modalText().slice(0, 120); const nonBossToast = toastText().slice(-160);
  try { closeModal(); } catch (e) {}
  _rolePreview = '集团总经理';
  let voidErr = '';
  try { applyBillVoid(b, null); } catch (e) { voidErr = String(e && e.message || e); }
  await sleep(400);
  try { closeModal(); } catch (e) {}
  const snapAfter = S.dayCloses[0] && S.dayCloses[0].snapshot;
  const recomputed = dayStats(TD);
  dailyModal(); await sleep(250);
  const lockedModalTxt = modalText();
  try { closeModal(); } catch (e) {}
  _rolePreview = null;
  D.T513 = {nonBossModal, nonBossToast, voidErr, billVoided: !!b.voided, billPaid: b.paid,
    snapPaid: snapAfter && snapAfter.paid, recomputedPaid: recomputed.paid, recomputedOrders: recomputed.orders,
    lockedModalShowsSnap100: /100\.00/.test(lockedModalTxt), lockedModalHasDiffWarn: /不一致|差异|已变化|重算/.test(lockedModalTxt)};
  rec('T513', !b.voided || (eq(snapAfter.paid, recomputed.paid)), JSON.stringify(D.T513));
  // T532 月报/日报/快照核对 (含上一步老板退单后的脱节)
  bill({id: 'R5-532y', date: yday, bizDate: yday, paid: 20, subtotal: 20});
  const prevMonth = TD.slice(0, 7) === yday.slice(0, 7) ? null : yday;
  dataFrom = TD.slice(0, 7) + '-01'; dataTo = TD;
  const month = repBuildTable('biz', '月报');
  const dayRep = repBuildTable('biz', '日报');
  const dcTable = fin('日结交班');
  const monthRow = (month.rows || []).find(r => String(r[0]).startsWith(TD.slice(0, 7)));
  D.T532 = {monthRows: month.rows, monthTotal: month.total, dayRows: (dayRep.rows || []).slice(0, 4),
    dcRows: dcTable.rows, snapPaid: snapAfter && snapAfter.paid, todayRecomputed: dayStats(TD).paid, ydayPaid: dayStats(yday).paid, prevMonth};
  const monthPaid = monthRow ? monthRow[2] : null;
  rec('T532', monthPaid != null && eq(monthPaid, dayStats(TD).paid + dayStats(yday).paid) && eq(snapAfter.paid, dayStats(TD).paid), JSON.stringify(D.T532));
}

// ---------- T523/T524/T525/T526/T527/T528/T529 维度统计 ----------
reset();
{
  S.members = [{id: 'm1', name: 'R5会员甲', phone: '13800000001', cardNo: '100001', balance: 440, points: 100, joinedAt: TD, level: '普通'},
               {id: 'm2', name: 'R5会员乙', phone: '13800000002', cardNo: '100002', balance: 0, points: 0, joinedAt: yday, level: '普通'}];
  bill({id: 'R5-dim1', label: 'A1', cashier: '小王', method: '现金', paid: 143, subtotal: 200, discount: 80, coupon: 10, memberCouponAmt: 10,
    promoOff: 5, roundOff: 2, memberId: 'm1', memberPhone: '13800000001',
    items: [{dishId: 'R5D1', name: 'R5回锅肉', price: 42, qty: 2, status: 'sent'}, {dishId: 'R5D2', name: 'R5凉拌黄瓜', price: 16, qty: 1, status: 'sent'}, {dishId: 'R5D3', name: 'R5麻婆豆腐', price: 100, qty: 1, status: 'sent'}]});
  // 200*0.8=160-10券-5活动-2抹零=143
  bill({id: 'R5-dim2', label: 'A2', cashier: '小李', method: '微信', paid: 50, subtotal: 50, balUsed: 0,
    items: [{dishId: 'R5D2', name: 'R5凉拌黄瓜', price: 16, qty: 2, status: 'sent'}, {dishId: 'R5D1', name: 'R5回锅肉', price: 18, qty: 1, status: 'returned'}]});
  bill({id: 'R5-dim3', label: 'A1', cashier: '小王', method: '会员余额', paid: 50, subtotal: 50, balUsed: 50, _balInPaid: 1, memberId: 'm1', memberPhone: '13800000001',
    items: [{dishId: 'R5D3', name: 'R5麻婆豆腐', price: 50, qty: 1, status: 'sent'}]});
  S.memberLedger.push({id: 'ml-a', time: TD + ' 10:00', type: '储值', amount: 500, note: '现金储值', memberId: 'm1'});
  S.memberLedger.push({id: 'ml-b', time: TD + ' 10:05', type: '储值', amount: 200, note: '微信储值', memberId: 'm1'});
  S.couponUseLog.push({time: TD + ' 12:00', name: '满减券', amount: 10, billId: 'R5-dim1'});
  S.memberLedger.push({id: 'ml-c', time: TD + ' 12:10', type: '储值消费', amount: -50, note: '结账抵扣', memberId: 'm1'});
  const st = dayStats(TD), sh = shiftStats();
  const hoTxt = handoverText(sh, {reserve: 0, counted: 0});
  const dailyTxt = dailyText(st, null);
  const promo = rowsMap(fin('优惠汇总'));
  const dishAgg = repDishAgg(repBills(false));
  const salesTxt = salesDataText();
  const catTable = repBuildTable('biz', '分类销售');
  const cashierTable = repBuildTable('biz', '收银汇总');
  const tableFlip = repBuildTable('biz', '桌台翻台');
  const tableArea = repBuildTable('biz', '桌台区域');
  const memDay = repBuildTable('member', '会员日变动表');
  const todayPrint = todayPrintText(['memberNew', 'memberStored', 'memberSpend', 'coupon']);
  D.dim = {st: {gross: st.gross, paid: st.paid, offs: st.offs, balanceUsed: st.balanceUsed, storedIn: st.storedIn, storedCash: st.storedCash},
    promoRows: promo, dishAgg, catRows: catTable.rows, cashierRows: cashierTable.rows,
    tableFlipRows: tableFlip.rows, tableFlipCols: tableFlip.cols, tableAreaRows: tableArea.rows, tableAreaCols: tableArea.cols,
    memDayRows: memDay.rows, memDayCols: memDay.cols, todayPrint,
    hoHas: {discount: /折扣/.test(hoTxt), coupon: /优惠券|券抵扣/.test(hoTxt), memberNew: /会员新增|新增会员/.test(hoTxt),
      memberOrders: /会员单/.test(hoTxt), dish: /R5回锅肉/.test(hoTxt), cat: /热菜|凉菜/.test(hoTxt),
      cashierSplit: /小王|小李/.test(hoTxt), tableRev: /A1.*193|A2.*50/.test(hoTxt)},
    dailyHas: {discount: /折扣/.test(dailyTxt), coupon: /优惠券|券抵扣/.test(dailyTxt), dish: /R5回锅肉/.test(dailyTxt)},
    salesHasDish: /R5回锅肉 ×3/.test(salesTxt) || salesTxt.includes('R5回锅肉')};
  const promoDisc = promo['整单折扣让利'] && promo['整单折扣让利'][1];
  const promoCoupon = promo['优惠券抵扣'] && promo['优惠券抵扣'][1];
  const promoRound = promo['抹零'] && promo['抹零'][1];
  const promoActivity = Object.keys(promo).filter(k => /活动/.test(k)).map(k => [k, promo[k][1]]);
  rec('T523', eq(promoDisc, 40) && eq(promoRound, 2) && promoActivity.some(x => eq(x[1], 5)) && D.dim.hoHas.discount,
    JSON.stringify({promoDisc, promoRound, promoActivity, hoDiscount: D.dim.hoHas.discount, offs: st.offs}));
  rec('T524', eq(promoCoupon, 10) && /优惠券核销\s*1 张/.test(todayPrint.replace(/\s+/g, ' ')) && D.dim.hoHas.coupon,
    JSON.stringify({promoCoupon, todayPrint, hoCoupon: D.dim.hoHas.coupon}));
  rec('T525', eq(st.balanceUsed, 50) && eq(st.storedIn, 700) && eq(st.storedCash, 500) && D.dim.hoHas.memberNew && D.dim.hoHas.memberOrders,
    JSON.stringify({st: D.dim.st, memDayRows: memDay.rows, todayPrint, hoHas: D.dim.hoHas}));
  const hg = dishAgg.find(d => d.name === 'R5回锅肉'), lg = dishAgg.find(d => d.name === 'R5凉拌黄瓜'), mp = dishAgg.find(d => d.name === 'R5麻婆豆腐');
  rec('T526', hg && hg.qty === 2 && eq(hg.rev, 84) && lg && lg.qty === 3 && eq(lg.rev, 48) && mp && mp.qty === 2 && eq(mp.rev, 150) && D.dim.salesHasDish,
    JSON.stringify({dishAgg, salesHasDish: D.dim.salesHasDish, hoDish: D.dim.hoHas.dish}));
  const catMap = rowsMap(catTable);
  rec('T527', catMap['热菜'] && eq(catMap['热菜'][2], 234) && catMap['凉菜'] && eq(catMap['凉菜'][2], 48),
    JSON.stringify({catRows: catTable.rows, hoCat: D.dim.hoHas.cat}));
  const cashMap = rowsMap(cashierTable);
  rec('T528', cashMap['小王'] && eq(cashMap['小王'][2], 193) && cashMap['小李'] && eq(cashMap['小李'][2], 50) && D.dim.hoHas.cashierSplit,
    JSON.stringify({cashierRows: cashierTable.rows, hoCashierSplit: D.dim.hoHas.cashierSplit, shiftCashAmt: sh.cashAmt}));
  rec('T529', D.dim.hoHas.tableRev, JSON.stringify({tableFlipCols: tableFlip.cols, tableFlipRows: tableFlip.rows,
    tableAreaCols: tableArea.cols, tableAreaRows: tableArea.rows, busy: st.busy, pendingAmt: st.pendingAmt, holds: st.holds, hoTableRev: D.dim.hoHas.tableRev}));
}

// ---------- G17 基准场景 T534/T539/T541/T547/T549/T550/T552 ----------
reset();
{
  bill({id: 'R5-g-cash100', method: '现金', paid: 100, subtotal: 100, items: [{dishId: 'R5D1', name: 'R5回锅肉', price: 100, qty: 1, status: 'sent'}]});
  bill({id: 'R5-g-wx80', method: '微信', paid: 80, subtotal: 80, items: [{dishId: 'R5D1', name: 'R5回锅肉', price: 80, qty: 1, status: 'sent'}]});
  bill({id: 'R5-g-combo80', method: '组合支付', paid: 80, subtotal: 80, comboPays: [{method: '现金', amount: 30}, {method: '微信', amount: 50}], items: [{dishId: 'R5D1', name: 'R5回锅肉', price: 80, qty: 1, status: 'sent'}]});
  bill({id: 'R5-g-bal60', method: '会员余额', paid: 60, subtotal: 60, balUsed: 60, _balInPaid: 1, items: [{dishId: 'R5D1', name: 'R5回锅肉', price: 60, qty: 1, status: 'sent'}]});
  const creditBill = bill({id: 'R5-g-credit100', method: '签单', paid: 0, subtotal: 100, creditAmt: 100, creditPaid: 0, sign: 'R5挂账', items: [{dishId: 'R5D1', name: 'R5回锅肉', price: 100, qty: 1, status: 'sent'}]});
  bill({id: 'R5-g-refund', method: '现金', paid: 70, subtotal: 100, refundAmt: 30, refundPays: [{method: '现金', amount: 30}],
    items: [{dishId: 'R5D1', name: 'R5回锅肉', price: 70, qty: 1, status: 'sent'}, {dishId: 'R5D3', name: 'R5麻婆豆腐', price: 30, qty: 1, status: 'returned'}]});
  bill({id: 'R5-g-void999', method: '现金', paid: 0, subtotal: 999, voided: true, voidedAmt: 999, refundAmt: 999, refundPays: [{method: '现金', amount: 999}], items: [{dishId: 'R5D1', name: 'R5回锅肉', price: 999, qty: 1, status: 'sent'}]});
  bill({id: 'R5-g-y777', date: yday, bizDate: yday, method: '现金', paid: 777, subtotal: 777});
  S.memberLedger.push({id: 'ml-g1', time: TD + ' 09:00', type: '储值', amount: 500, note: '现金储值', memberId: 'm1'});
  S.memberLedger.push({id: 'ml-g2', time: TD + ' 09:05', type: '储值', amount: 200, note: '微信储值', memberId: 'm1'});
  S.stockLedger.push({id: 'sl1', time: TD + ' 08:00', type: '采购入库', amt: 400});
  S.stockLedger.push({id: 'sl2', time: TD + ' 08:10', type: '损耗', amt: 20});
  S.stk2.expenses.push({date: TD, amt: 120, note: '报销'});
  S.stk2.expenses.push({date: yday, amt: 999, note: '昨日报销'});
  S.ops.cfg = {rent: 3000, labor: 4000, food: 2000, otherFixed: 500};
  let st = dayStats(TD); let pm = paysMap(st);
  const base = {gross: st.gross, paid: st.paid, orders: st.orders, voidedN: st.voidedN, voidedAmt: st.voidedAmt,
    cash: pm['现金'], wx: pm['微信'], bal: pm['会员余额'], storedIn: st.storedIn};
  D.G17base = base;
  // T534
  const exp = fin('费用支出'); const expMap = rowsMap(exp);
  D.T534 = {rows: exp.rows, total: exp.total, note: exp.note};
  rec('T534', eq(expMap['采购入库支出'][1], 400) && eq(expMap['库存损耗'][1], 20) && eq(expMap['报销登记'][1], 120) && eq(exp.total[1], 540),
    JSON.stringify(D.T534));
  // T539
  const rf = fin('退款汇总');
  D.T539 = {rows: rf.rows, total: rf.total, note: rf.note};
  rec('T539', eq(rf.total[4], 30), JSON.stringify(D.T539));
  // T547/T550/T549/T552 (还款前)
  const ps = fin('支付汇总'); const psMap = rowsMap(ps);
  const psRowSum = ps.rows.reduce((a, r) => a + r[2], 0);
  const dayPaysSumExCredit = st.pays.filter(p => p.name !== '挂账新增').reduce((a, p) => a + p.amt, 0);
  D.T547 = {base, dayPaysSumExCredit, paidPlusStored: st.paid + st.storedIn, psRows: ps.rows, psTotal: ps.total, psRowSum, psNote: ps.note};
  rec('T547', eq(dayPaysSumExCredit, 1090) && eq(ps.total[2], 390) && eq(psRowSum, ps.total[2]), JSON.stringify(D.T547));
  rec('T550', psMap['现金'] && eq(psMap['现金'][2], 200) && psMap['微信'] && eq(psMap['微信'][2], 130) && !psMap['组合支付'] &&
    eq(pm['现金'].amt, 700) && eq(pm['微信'].amt, 330),
    JSON.stringify({psCash: psMap['现金'], psWx: psMap['微信'], psCombo: psMap['组合支付'] || null, dayCash: pm['现金'], dayWx: pm['微信']}));
  const cf = fin('现金流量表'); const cfMap = rowsMap(cf);
  D.T549 = {rows: cf.rows, total: cf.total, note: cf.note};
  // 现金收款=现金单100+组合现金30+退款单毛额100=230; 线上=80+50=130; 余额等=60; 充值700; 采购-400; 损耗-20; 退款-30; 净670
  rec('T549', eq(cfMap['现金收款'][1], 230) && eq(cfMap['线上/刷卡收款'][1], 130) && eq(cfMap['会员余额/挂账/免单等'][1], 60) &&
    eq(cfMap['退款金额'][1], -30) && eq(cf.total[1], 670), JSON.stringify(D.T549));
  rec('T552', st.orders === 6 && eq(st.paid, 390) && st.voidedN === 1 && eq(st.voidedAmt, 999) &&
    eq(cfMap['现金收款'][1], 230) && eq(cfMap['退款金额'][1], -30),
    JSON.stringify({base, cfRows: cf.rows}));
  // T541 挂账部分还款真操作
  const repay = repayCredit(creditBill.id, 40, '现金', 'R5-g-idem');
  const repayDup = repayCredit(creditBill.id, 40, '现金', 'R5-g-idem');
  const repayOver = repayCredit(creditBill.id, 61, '现金', 'R5-g-idem2');
  st = dayStats(TD); pm = paysMap(st);
  const ps2 = rowsMap(fin('支付汇总')); const cf2 = rowsMap(fin('现金流量表'));
  D.T541 = {repay: {ok: repay.ok, owed: repay.owed}, dup: {ok: repayDup.ok, duplicate: !!repayDup.duplicate},
    over: repayOver, creditPaid: creditBill.creditPaid, paid: st.paid, creditRepay: st.creditRepay,
    creditRepayCash: st.creditRepayCash, cashRow: pm['现金'], psCash: ps2['现金'], cfCash: cf2['现金收款'], cfTotal: fin('现金流量表').total};
  rec('T541', repay.ok && eq(repay.owed, 60) && repayDup.duplicate && !repayOver.ok && eq(st.paid, 430) &&
    eq(st.creditRepay, 40) && eq(pm['现金'].amt, 740), JSON.stringify(D.T541));
}

// ---------- T544/T546 供应商 ----------
reset();
{
  S.suppliers = [{name: '甲供应商'}, {name: '乙供应商'}];
  S.purchaseOrders = [
    {id: 'po1', no: 'CG1', supplier: '甲供应商', status: '已到货', payAmt: 150, payStatus: '部分已付', items: [{name: '肉', qty: 10, receivedQty: 10, price: 40}], payments: [{amt: 150}]},
    {id: 'po2', no: 'CG2', supplier: '甲供应商', status: '待到货', payAmt: 0, items: [{name: '菜', qty: 5, receivedQty: 0, price: 10}]},
    {id: 'po3', no: 'CG3', supplier: '乙供应商', status: '已到货', payAmt: 100, payStatus: '已付', returnAmt: 30,
     items: [{name: '鱼', qty: 5, receivedQty: 3.5, price: 20}], payments: [{amt: 100}],
     supplierRefunds: [{status: '待供应商退款/抵扣', amt: 30}]}];
  const recon = supplierRecon();
  const ap = fin('应付账款');
  D.T544 = {recon: recon.map(r => ({name: r.s.name, n: r.n, bought: r.bought, paid: r.paid, owe: r.owe, refundDue: r.refundDue, pending: r.pending})),
    apCols: ap.cols, apRows: ap.rows, apTotal: ap.total, apNote: ap.note};
  const jia = ap.rows.find(r => r[0] === '甲供应商');
  rec('T544', jia && eq(jia[2], 400) && eq(jia[3], 150) && eq(jia[4], 250) && jia[6] === 1, JSON.stringify(D.T544));
  const yiBefore = recon.find(r => r.s.name === '乙供应商');
  const apYiBefore = ap.rows.find(r => r[0] === '乙供应商');
  handlePoAct('po-refund-settle', null, 'po3'); await sleep(300);
  try { closeModal(); } catch (e) {}
  const po3 = S.purchaseOrders.find(p => p.id === 'po3');
  const recon2 = supplierRecon().find(r => r.s.name === '乙供应商');
  D.T546 = {before: {bought: yiBefore.bought, paid: yiBefore.paid, owe: yiBefore.owe, refundDue: yiBefore.refundDue, apRow: apYiBefore},
    after: {payAmt: po3.payAmt, refundDue: po3.refundDue, payStatus: po3.payStatus,
      refundStatus: po3.supplierRefunds[0].status, payments: po3.payments, reconOwe: recon2.owe, reconRefundDue: recon2.refundDue}};
  rec('T546', eq(yiBefore.bought, 70) && eq(yiBefore.refundDue, 30) && yiBefore.owe >= 0 &&
    eq(po3.payAmt, 70) && eq(po3.refundDue, 0) && po3.supplierRefunds[0].status === '已退款/已抵扣',
    JSON.stringify(D.T546));
}

// ---------- T554/T555 精度/四舍五入 ----------
reset();
{
  bill({id: 'R5-prec', method: '组合支付', paid: 100, subtotal: 100,
    comboPays: [{method: '现金', amount: 33.33}, {method: '微信', amount: 33.33}, {method: '支付宝', amount: 33.34}]});
  const st = dayStats(TD); const pm = paysMap(st);
  const half = {m1005: money(1.005), m1015: money(1.015), m2675: money(2.675), m0125: money(0.125),
    mNeg: money(-1.005), vp1005: validPrice(1.005), vp2675: validPrice(2.675), r2_1005: r2(1.005)};
  // 真结账折扣半分: 20.01 五折 = 10.005
  const t = S.tables[0]; t.status = 'busy'; t.people = 1; t.openedAt = '14:00'; t.openedAtISO = TD + 'T14:00:00';
  t.order = [{key: 'kp', dishId: 'R5D1', name: 'R5回锅肉', price: 20.01, qty: 1, status: 'sent'}];
  checkoutModal(t.order, 'table', t.name, 0, t.id); await sleep(300);
  const twEl = document.querySelector('#co-tableware'); if (twEl) { twEl.value = '0'; twEl.dispatchEvent(new Event('input', {bubbles: true})); }
  const discEl = document.querySelector('#co-disc'); if (discEl) { discEl.value = '50'; discEl.dispatchEvent(new Event('input', {bubbles: true})); }
  await sleep(250);
  const calc = (typeof coCalc === 'function') ? coCalc() : null;
  const payableShown = (document.querySelector('#co-payable') || {}).textContent;
  try { closeModal(); } catch (e) {}
  D.T554 = {cash: pm['现金'], wx: pm['微信'], ali: pm['支付宝'], paid: st.paid, half, discPayable: calc && calc.payable, payableShown};
  rec('T554', eq(pm['现金'].amt, 33.33) && eq(pm['微信'].amt, 33.33) && eq(pm['支付宝'].amt, 33.34) && eq(st.paid, 100) &&
    half.m1005 === '1.01', JSON.stringify(D.T554));
  rec('T555', half.m1005 === '1.01' && half.m1015 === '1.02' && half.m2675 === '2.68' && half.vp1005 === 1.01,
    JSON.stringify(half));
}

return {results: R, details: D, today: TD, yday};
}
