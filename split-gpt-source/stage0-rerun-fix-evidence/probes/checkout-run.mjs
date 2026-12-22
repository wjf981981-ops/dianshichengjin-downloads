import { spawn } from 'node:child_process';
import fs from 'node:fs';
const HOME = process.env.HOME;
const DIR = HOME + '/workspace/proactivity/final-accept-20261219/';
const SHOTS = DIR + 'shots-final/';
fs.mkdirSync(SHOTS, { recursive: true });
const URL = 'file://' + HOME + '/workspace/.dscj-build/app/index.html';
const CHROME = HOME + '/.cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell';
export const sleep = ms => new Promise(r => setTimeout(r, ms));

export async function launch(prof, w = 1600, h = 1100, extraArgs = []) {
  const port = 9500 + Math.floor(Math.random() * 400);
  fs.mkdirSync(prof, { recursive: true });
  const chrome = spawn(CHROME, ['--headless', '--disable-gpu', '--no-sandbox',
    '--remote-debugging-port=' + port, '--user-data-dir=' + prof,
    '--window-size=' + w + ',' + h, ...extraArgs, 'about:blank'], { stdio: 'ignore' });
  let targets;
  for (let i = 0; i < 80; i++) {
    try { targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); break; }
    catch { await sleep(200); }
  }
  const ws = new WebSocket(targets[0].webSocketDebuggerUrl);
  await new Promise(r => ws.onopen = r);
  let id = 0; const pend = new Map(); const errors = []; const net = []; const dialogs = [];
  const send = (method, params = {}) => new Promise(res => {
    const i = ++id; pend.set(i, res);
    ws.send(JSON.stringify({ id: i, method, params }));
  });
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
    if (m.method === 'Runtime.exceptionThrown')
      errors.push((m.params.exceptionDetails?.exception?.description || 'exc').slice(0, 300));
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error')
      errors.push('LOG:' + m.params.entry.text.slice(0, 200));
    if (m.method === 'Page.javascriptDialogOpening') {
      dialogs.push(m.params.type + ':' + (m.params.message || '').slice(0, 80));
      send('Page.handleJavaScriptDialog', { accept: false });
    }
    if (m.method === 'Network.requestWillBeSent') {
      const r = m.params.request;
      net.push({ url: r.url.slice(0, 160), method: r.method, post: (r.postData || '').slice(0, 400) });
    }
    if (m.method === 'Page.fileChooserOpened') {
      send('Page.handleFileChooser', { action: 'cancel' });
    }
  };
  await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable'); await send('Network.enable');
  await send('Page.setInterceptFileChooserDialog', { enabled: true }).catch(() => {});
  await send('Browser.setDownloadBehavior', { behavior: 'deny' }).catch(() => {});
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 600 });
  const ev = async expr => {
    const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.result?.exceptionDetails)
      return { __err: (r.result.exceptionDetails.exception?.description || '').slice(0, 500) };
    return r.result?.result?.value;
  };
  const shot = async name => {
    const s = await send('Page.captureScreenshot', { format: 'png' });
    if (s.result?.data) fs.writeFileSync(SHOTS + name, Buffer.from(s.result.data, 'base64'));
    return name;
  };
  const clickXY = async (x, y) => {
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
  };
  const setSize = async (w2, h2) => {
    await send('Emulation.setDeviceMetricsOverride', { width: w2, height: h2, deviceScaleFactor: 1, mobile: w2 < 600 });
    await sleep(350);
  };
  return { chrome, ws, send, ev, errors, net, dialogs, shot, clickXY, setSize, port };
}
export async function goto(c) { await c.send('Page.navigate', { url: URL }); await sleep(2800); }
export async function login(c, mid = '100001', acc = '13800002222', pw = '888888') {
  await c.ev(`(function(){var set=(el,v)=>{if(!el)return;el.focus();el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))};
    set(document.getElementById('login-mid'),'${mid}');set(document.getElementById('login-account'),'${acc}');set(document.getElementById('login-pass'),'${pw}');
    var btn=[...document.querySelectorAll('#view button')].find(b=>b.textContent.trim()==='登录');if(btn)btn.click();return !!btn})()`);
  await sleep(2200);
  await closeModal(c); await closeModal(c);
}
export async function closeModal(c) {
  await c.ev(`(function(){var bs=[...document.querySelectorAll('#mask button,.modal button')].filter(b=>b.getClientRects().length);
    var b=bs.find(x=>/^(关闭|取消|知道了|稍后登记|稍后|×|✕)$/.test(x.textContent.trim()))||bs.find(x=>/关闭|取消|知道了|稍后/.test(x.textContent));
    if(b){b.click();return b.textContent.trim()} return ''})()`);
  await sleep(220);
}
export const VIEWS = ['home','biz','fast','reserve','call','delivery','members','marketing','stock','finance','reports','people','store','miniapp','system','printers','devices','monitor','tools','chat','group','security','smart','waiter','service','bakery','boss','bills','holds','data','apply','join','remote'];
export async function goView(c, v) {
  await c.ev(`(function(){try{curTable=null}catch(e){} view='${v}';render();return view})()`);
  await sleep(420); await closeModal(c);
}
