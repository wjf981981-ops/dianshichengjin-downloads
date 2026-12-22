'use strict';
/* split-gpt 渲染层探针: 语法全量 / I18N_EXTRA 等值 / Chromium 加载+登录+模块巡检+主链结账
   内部 headless 验证, 非实机。 */
const fs = require('fs'), path = require('path'), vm = require('vm');
const APP = process.env.RENDERER_APP || path.join(__dirname,'..','..','gpt-fix-gate-evidence/dist/luxury/app');
let pass = 0, fail = 0; const fails = [];
const SHOTS = process.env.SHOTS_DIR || path.join(__dirname,'..','shots'); fs.mkdirSync(SHOTS,{recursive:true});
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('PASS', name); }
  else { fail++; fails.push(name); console.log('FAIL', name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 300)); }
}
function walk(d, out) { for (const n of fs.readdirSync(d)) { const p = path.join(d, n);
  if (fs.statSync(p).isDirectory()) walk(p, out); else out.push(p); } return out; }

// 1. 全 app JS 语法
const jsFiles = walk(APP, []).filter(f => f.endsWith('.js'));
let synFail = [];
for (const f of jsFiles) { try { new vm.Script(fs.readFileSync(f, 'utf8'), { filename: f }); }
  catch (e) { synFail.push(path.relative(APP, f) + ': ' + e.message); } }
ok('syntax all js (' + jsFiles.length + ')', synFail.length === 0, synFail);

// 2. I18N_EXTRA 原版 vs part 拼接等值
{
  const orig = fs.readFileSync(process.env.I18N_ORIG || path.join(__dirname,'..','fixtures/orig-05-i18n.js'), 'utf8');
  const m = orig.match(/var I18N_EXTRA=\[[\s\S]*?\n\];/);
  const ctx1 = {}; vm.createContext(ctx1); vm.runInContext(m[0], ctx1);
  const dir = path.join(APP, 'renderer/modules/shared/05-i18n');
  const ctx2 = {}; vm.createContext(ctx2);
  for (const n of fs.readdirSync(dir).sort()) {
    const t = fs.readFileSync(path.join(dir, n), 'utf8');
    if (/I18N_EXTRA(\[|=|\.push)/.test(t) && !t.includes('I18N_EXTRA.forEach'))
      vm.runInContext(t.replace(/^\/\* split-deep2[^\n]*\n/, ''), ctx2);
  }
  ok('I18N_EXTRA equal', JSON.stringify(ctx1.I18N_EXTRA) === JSON.stringify(ctx2.I18N_EXTRA),
    [ctx1.I18N_EXTRA.length, ctx2.I18N_EXTRA && ctx2.I18N_EXTRA.length]);
}

// 3. loader 清单文件齐全 + defer 下标指向 26 段之后
const loader = fs.readFileSync(path.join(APP, 'renderer/app/loader.js'), 'utf8');
const mods = [...loader.match(/MODULES=\(\[(.*?)\]\)/s)[1].matchAll(/"([^"]+)"/g)].map(x => x[1]);
ok('loader entries exist (' + mods.length + ')',
  mods.every(m => fs.existsSync(path.join(APP, 'renderer', m))),
  mods.filter(m => !fs.existsSync(path.join(APP, 'renderer', m))));
const deferIdx = +loader.match(/if\(i===(\d+)&&/)[1];
ok('defer after 26-format-nop', /26-format-nop/.test(mods[deferIdx - 1]) && /patch-01/.test(mods[deferIdx]),
  [deferIdx, mods[deferIdx - 1], mods[deferIdx]]);

// 4. Chromium 加载/登录/巡检/主链
(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_CORE_PATH || 'playwright-core');
  const launchOpts = { args: ['--no-sandbox'] };
  if (process.env.CHROMIUM_PATH) launchOpts.executablePath = process.env.CHROMIUM_PATH;
  const browser = await chromium.launch(launchOpts);
  const page = await browser.newPage({ viewport: { width: 1600, height: 1100 } });
  const errors = [], failedReq = [];
  page.on('pageerror', e => errors.push(String(e.stack || e).split('\n')[0]));
  page.on('requestfailed', r => failedReq.push(r.url()));
  page.on('dialog', d => d.accept());
  await page.goto('file://' + path.join(APP, 'renderer/index.html'));
  await page.waitForFunction(() => window.__dscjModulesDone === true, { timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(2000);
  const loaded = await page.evaluate(() => window.__dscjModulesLoaded);
  ok('modules loaded ' + loaded + '/' + mods.length, loaded === mods.length);
  ok('pageerrors 0 after load', errors.length === 0, errors.slice(0, 5));
  ok('deferred errors empty', await page.evaluate(() => !(window.__dscjDeferredErrors || []).length),
    await page.evaluate(() => window.__dscjDeferredErrors));
  const cssFail = failedReq.filter(u => u.endsWith('.css'));
  ok('css all loaded', cssFail.length === 0, cssFail);
  await page.screenshot({ path: path.join(SHOTS,'01-login.png') });
  // 登录
  await page.evaluate(() => {
    const set = (el, v) => { if (!el) return; el.focus(); el.value = v;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true })); };
    document.querySelectorAll('#view input').forEach(i => {
      const p = (i.placeholder || '') + (i.id || '');
      if (/商户|merchant/i.test(p)) set(i, '100001');
      else if (/账号|手机|account|phone/i.test(p)) set(i, '13800002222');
      else if (i.type === 'password') set(i, '888888'); });
    const btn = [...document.querySelectorAll('#view button')].find(b => /登录|进入/.test(b.textContent));
    if (btn) btn.click();
  });
  await page.waitForTimeout(2500);
  const tiles = await page.evaluate(() =>
    [...document.querySelectorAll('#view [data-act="go"][data-v]')]
      .map(b => b.getAttribute('data-v')).filter((v, i, a) => a.indexOf(v) === i));
  ok('home tiles ' + tiles.length, tiles.length >= 20, tiles);
  await page.screenshot({ path: path.join(SHOTS,'02-home.png') });
  // 模块巡检
  let modPass = 0; const modFail = [];
  for (const v of tiles) {
    const before = errors.length;
    const len = await page.evaluate(async v => {
      view = v; curTable = null; render();
      await new Promise(r => setTimeout(r, 300));
      return document.getElementById('view').innerText.trim().length;
    }, v);
    if (len > 20 && errors.length === before) modPass++;
    else modFail.push(v + ':' + len + (errors.length > before ? ':' + errors[before] : ''));
  }
  ok('module sweep ' + modPass + '/' + tiles.length, modFail.length === 0, modFail);
  // 主链: 开台->点菜->送单->结账现金
  const chain = await page.evaluate(async () => {
    const out = []; const ck = (n, c, x) => out.push([n, !!c, x || '']);
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    view = 'biz'; curTable = null; render(); await sleep(500);
    const t = S.tables.find(x => x.status === 'free');
    ck('free table', !!t, t && t.name);
    openTableModal(t); await sleep(500);
    const openBtn = [...document.querySelectorAll('#modalBox button')]
      .find(b => b.textContent.trim() === '开台点菜');
    if (openBtn) { openBtn.click(); await sleep(600); }
    if (document.getElementById('modalBox').innerText.includes('开台 ·')) {
      const cancel = [...document.querySelectorAll('#modalBox button')]
        .find(b => b.textContent.trim() === '取消');
      if (cancel) { cancel.click(); await sleep(400); }
    }
    ck('opened', !!curTable, String(curTable));
    const dishBtn = document.querySelector('[data-act="dish-add"]') || document.querySelector('.dish');
    ck('dish btn', !!dishBtn, dishBtn && dishBtn.textContent.trim().slice(0, 20));
    if (dishBtn) { dishBtn.click(); await sleep(500); }
    const tt = S.tables.find(x => x.id === (curTable || t.id));
    ck('order item', !!(tt && tt.order && tt.order.length),
      tt && tt.order.map(i => i.name).join(','));
    const send = [...document.querySelectorAll('button')].find(b => b.textContent.trim() === '送单');
    if (send) { send.click(); await sleep(500); }
    ck('sent', tt.order.every(i => i.status !== 'new'), tt.order.map(i => i.status).join(','));
    const billsBefore = S.bills.length;
    const co = [...document.querySelectorAll('button')]
      .find(b => /^结账/.test(b.textContent.trim()) && b.offsetParent);
    ck('checkout btn', !!co);
    if (co) { co.click(); await sleep(700); }
    const modal = document.getElementById('modalBox').innerText;
    ck('checkout modal', /应收|实收/.test(modal), modal.slice(0, 60).replace(/\n/g, ' '));
    const cash = [...document.querySelectorAll('#modalBox button')].find(b => /现金/.test(b.textContent));
    if (cash) { cash.click(); await sleep(300); }
    const confirm = [...document.querySelectorAll('#modalBox button')]
      .find(b => /确认收款/.test(b.textContent));
    ck('confirm btn', !!confirm);
    if (confirm) { confirm.click(); await sleep(800); }
    ck('bill created', S.bills.length === billsBefore + 1,
      billsBefore + '->' + S.bills.length);
    const bill = S.bills[S.bills.length - 1];
    ck('bill paid', bill && (bill.paid > 0 || bill.received > 0 || bill.status === 'paid'),
      bill && JSON.stringify({ total: bill.total, paid: bill.paid, received: bill.received, status: bill.status }));
    return out;
  });
  chain.forEach(([n, c, x]) => ok('chain ' + n, c, x));
  await page.screenshot({ path: path.join(SHOTS,'03-chain.png') });
  ok('pageerrors 0 total', errors.length === 0, errors.slice(0, 5));
  await browser.close();
  console.log('\nTOTAL pass=' + pass + ' fail=' + fail + (fails.length ? ' fails=' + fails.join(' | ') : ''));
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('PROBE ERROR', e); process.exit(2); });
