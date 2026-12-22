'use strict';
// R5 复测探针: 无头 Chromium CDP, 唯一端口 19441, 独立 profile, 只测不改源码
const fs = require('fs'), os = require('os'), path = require('path'), {spawn} = require('child_process');
const exe = path.join(os.homedir(), '.cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const prof = '/tmp/R5-profile-19441';
  fs.rmSync(prof, {recursive: true, force: true});
  const chrome = spawn(exe, ['--no-sandbox', '--disable-gpu', '--remote-debugging-port=19441',
    '--user-data-dir=' + prof, '--window-size=1440,900', 'about:blank'], {stdio: 'ignore'});
  try {
    let targets = null;
    for (let i = 0; i < 60; i++) {
      try { targets = await (await fetch('http://127.0.0.1:19441/json')).json(); break; }
      catch (e) { await sleep(200); }
    }
    if (!targets) throw new Error('CDP not up on 19441');
    const ws = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
    await new Promise(r => ws.onopen = r);
    let id = 0; const pend = new Map(); const errors = [];
    ws.onmessage = m => {
      const d = JSON.parse(m.data);
      if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); }
      if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.text + ' ' +
        ((d.params.exceptionDetails.exception || {}).description || '').slice(0, 300));
    };
    const send = (method, params) => new Promise(r => {
      const i = ++id; pend.set(i, r); ws.send(JSON.stringify({id: i, method, params: params || {}}));
    });
    await send('Page.enable'); await send('Runtime.enable');
    await send('Page.navigate', {url: 'file:///home/hatch/workspace/.dscj-build/app/index.html'});
    await sleep(6000);
    const inpage = fs.readFileSync(path.join(__dirname, 'R5-inpage.js'), 'utf8');
    const res = await send('Runtime.evaluate', {expression: '(' + inpage + ')()', awaitPromise: true, returnByValue: true});
    const rr = res.result && res.result.result;
    if (!rr || rr.subtype === 'error' || res.result.exceptionDetails) {
      console.log('EVAL ERROR', JSON.stringify(res.result.exceptionDetails || rr).slice(0, 2000));
      process.exitCode = 2;
    } else {
      const out = rr.value;
      out.pageerrors = errors;
      fs.writeFileSync(path.join(__dirname, 'R5-results.json'), JSON.stringify(out, null, 1));
      let pass = 0, fail = 0;
      for (const r of out.results) {
        console.log((r.pass ? 'PASS' : 'FAIL'), r.id, r.ev.slice(0, 500));
        r.pass ? pass++ : fail++;
      }
      console.log('checkout-evidence', JSON.stringify(out.details.checkout));
      console.log('pageerrors', errors.length, errors.slice(0, 5));
      console.log(`TOTAL ${pass} PASS ${fail} FAIL / ${out.results.length}`);
    }
    // 截图: 日结前检查弹窗(未完成支付)画圈
    await send('Runtime.evaluate', {expression: `(()=>{try{
      S.payRecords=[{outTradeNo:'OT-SHOT',status:'待查单',label:'A1',amount:50}];
      S.tables.forEach(t=>{t.status='free';t.order=[]}); S.holds=[];
      unsettledModal('daily');
      const els=[...document.querySelectorAll('div')].filter(e=>/日结前检查/.test(e.innerText||'')&&e.getBoundingClientRect().width>300&&e.getBoundingClientRect().width<1000);
      const t=els.sort((a,b)=>a.getBoundingClientRect().width-b.getBoundingClientRect().width)[0];
      if(t){const r=t.getBoundingClientRect();const ring=document.createElement('div');
        ring.style.cssText='position:fixed;left:'+(r.left-8)+'px;top:'+(r.top-8)+'px;width:'+(r.width+16)+'px;height:'+(r.height+16)+'px;border:5px solid red;border-radius:18px;z-index:999999;pointer-events:none';
        document.body.appendChild(ring);return 'ringed'}return 'no-modal'}catch(e){return 'ERR '+e.message}})()`, returnByValue: true});
    await sleep(400);
    const shot = await send('Page.captureScreenshot', {format: 'png'});
    fs.mkdirSync(path.join(__dirname, 'shots'), {recursive: true});
    fs.writeFileSync(path.join(__dirname, 'shots/R5-unsettled-circled.png'), Buffer.from(shot.result.data, 'base64'));
    console.log('shot saved shots/R5-unsettled-circled.png');
    ws.close();
  } finally { chrome.kill(); }
})().catch(e => { console.error(e); process.exit(2); });
