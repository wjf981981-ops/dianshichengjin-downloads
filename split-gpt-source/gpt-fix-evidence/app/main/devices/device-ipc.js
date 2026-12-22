'use strict';
/* split-deep: 原 main.js 第3118-3219行逐字切分 (电子秤/扫码枪/支付与大模型代理 IPC)
   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */
function __fsc101459(__fsL101458){
__fsL101458.deviceSend=function deviceSend(kind, payload) {
  __fsL101458.BrowserWindow.getAllWindows().forEach(w => {
    try { w.webContents.send('dscj-device-data', Object.assign({ kind }, payload)); } catch (e) {}
  });
};
}
function __fsc101464(__fsL101458){
__fsL101458.settled=(false);
__fsL101458.onLine=((line, meta) => {
        if (meta && meta.opened) {
          if (!__fsL101458.settled) { __fsL101458.settled = true; __fsL101458.resolve({ ok: true, kind:__fsL101458.__up.kind }); }
          __fsL101458.__up.__up.deviceSend(__fsL101458.__up.kind, { opened: true }); return;
        }
        if (__fsL101458.__up.kind === 'scale') {
          const w = __fsL101458.__up.__up.ctx.dscjDevices.parseWeight(line);
          if (w) __fsL101458.__up.__up.deviceSend(__fsL101458.__up.kind, { weight: w });
        } else {
          const code = __fsL101458.__up.__up.ctx.dscjDevices.parseScan(line);
          if (code) __fsL101458.__up.__up.deviceSend(__fsL101458.__up.kind, { code });
        }
      });
__fsL101458.onError=((e) => {
        if (!__fsL101458.settled) { __fsL101458.settled = true; __fsL101458.resolve({ ok: false, error: String(e && e.message || e) }); }
        __fsL101458.__up.__up.deviceSend(__fsL101458.__up.kind, { error: String(e && e.message || e) });
      });
try {
        __fsL101458.__up.__up.ctx.deviceConns[__fsL101458.__up.kind] = __fsL101458.__up.cfg.ip
          ? __fsL101458.__up.__up.ctx.dscjDevices.openTcp(__fsL101458.__up.cfg, __fsL101458.onLine, __fsL101458.onError)
          : __fsL101458.__up.__up.ctx.dscjDevices.openSerial(__fsL101458.__up.cfg, __fsL101458.onLine, __fsL101458.onError);
      } catch (e) { __fsL101458.onError(e); }
}
function __fsc101465(__fsL101458){
setTimeout(() => { if (!__fsL101458.settled) { __fsL101458.settled = true; __fsL101458.resolve({ ok: false, error: '设备连接超时，检查线缆/电源/COM口' }); } }, 9000);
}
function __fsd101463(Lup,__this,__args,resolve){var __fsL101458={__up:Lup,__this:__this,__args:__args};__fsL101458.resolve=resolve;var __hs=[__fsc101464,__fsc101465];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101458);if(__o&&__o.__r)return __o.v}}
function __fsp101462(__fsL101458){return ((resolve)=>__fsd101463(__fsL101458,__fsL101458.__this,__fsL101458.__args,resolve))}
async function __fsc101466(__fsL101458){
__fsL101458.kind = __fsL101458.kind === 'scanner' ? 'scanner' : 'scale';
if (__fsL101458.cfg != null && (typeof __fsL101458.cfg !== 'object' || Array.isArray(__fsL101458.cfg)))
      return {__r:1,v:({ ok: false, error: 'bad_params' })};
__fsL101458.cfg = __fsL101458.cfg || {};
__fsL101458.cfg = { ip: __fsL101458.cfg.ip ? String(__fsL101458.cfg.ip).slice(0, 45) : '',
      port: __fsL101458.cfg.port, com: __fsL101458.cfg.com ? String(__fsL101458.cfg.com).slice(0, 16) : '',
      baud: __fsL101458.cfg.baud };
if (__fsL101458.__up.ctx.deviceConns[__fsL101458.kind]) { try { __fsL101458.__up.ctx.deviceConns[__fsL101458.kind].close(); } catch (e) {} delete __fsL101458.__up.ctx.deviceConns[__fsL101458.kind]; }
return {__r:1,v:(new (Promise)(__fsp101462(__fsL101458)))};
}
async function __fsd101461(Lup,__this,__args,event,kind,cfg){var __fsL101458={__up:Lup,__this:__this,__args:__args};__fsL101458.event=event;__fsL101458.kind=kind;__fsL101458.cfg=cfg;var __hs=[__fsc101466];for(var __i=0;__i<__hs.length;__i++){var __o=await __hs[__i](__fsL101458);if(__o&&__o.__r)return __o.v}}
function __fsp101460(__fsL101458){return (async (event,kind,cfg)=>__fsd101461(__fsL101458,__fsL101458.__this,__fsL101458.__args,event,kind,cfg))}
async function __fsc101469(__fsL101458){
if (!__fsL101458.cfg || typeof __fsL101458.cfg !== 'object' || Array.isArray(__fsL101458.cfg) ||
        !Array.isArray(__fsL101458.messages) || !__fsL101458.messages.length || __fsL101458.messages.length > 50)
      return {__r:1,v:({ ok: false, error: 'bad_params' })};
__fsL101458.total=(0);
for (__fsL101458.msg of __fsL101458.messages) {
      if (!__fsL101458.msg || typeof __fsL101458.msg !== 'object' ||
          !['system', 'user', 'assistant'].includes(__fsL101458.msg.role) ||
          typeof __fsL101458.msg.content !== 'string' || __fsL101458.msg.content.length > 8000)
        return {__r:1,v:({ ok: false, error: 'bad_params' })};
      __fsL101458.total += __fsL101458.msg.content.length;
    }
}
async function __fsc101470(__fsL101458){
if (__fsL101458.total > 60000) return {__r:1,v:({ ok: false, error: 'messages_too_large' })};
try { return {__r:1,v:(await __fsL101458.__up.ctx.dscjDevices.llmChat(
      { provider: String(__fsL101458.cfg.provider || '').slice(0, 32),
        model: String(__fsL101458.cfg.model || '').slice(0, 100),
        key: String(__fsL101458.cfg.key || '').slice(0, 200) },
      __fsL101458.messages.map(m => ({ role: m.role, content: m.content }))))}; }
    catch (e) { return {__r:1,v:({ ok: false, error: __fsL101458.__up.ipcErr(e) })}; }
}
async function __fsd101468(Lup,__this,__args,event,cfg,messages){var __fsL101458={__up:Lup,__this:__this,__args:__args};__fsL101458.event=event;__fsL101458.cfg=cfg;__fsL101458.messages=messages;var __hs=[__fsc101469,__fsc101470];for(var __i=0;__i<__hs.length;__i++){var __o=await __hs[__i](__fsL101458);if(__o&&__o.__r)return __o.v}}
function __fsp101467(__fsL101458){return (async (event,cfg,messages)=>__fsd101468(__fsL101458,__fsL101458.__this,__fsL101458.__args,event,cfg,messages))}
function __fsc101471(__fsL101458){
__fsL101458.ipcMain.handle('dscj-serial-list', async () => __fsL101458.ctx.dscjDevices.serialList());
void((__fsL101458.ipcMain).handle(('dscj-device-connect'),__fsp101460(__fsL101458)));
__fsL101458.ipcMain.handle('dscj-device-disconnect', async (event, kind) => {
    if (__fsL101458.ctx.deviceConns[kind]) { try { __fsL101458.ctx.deviceConns[kind].close(); } catch (e) {} delete __fsL101458.ctx.deviceConns[kind]; }
    return { ok: true };
  });
__fsL101458.ipcMain.handle('dscj-device-command', async (event, kind, cmd) => {
    // 命令白名单: 只放行归零/去皮/读数, 未知命令一律拒绝不透传设备
    const map = { zero: 'Z', tare: 'T', read: 'R' };
    if (!Object.prototype.hasOwnProperty.call(map, cmd))
      return { ok: false, error: '未知设备命令，已拒绝' };
    const c = __fsL101458.ctx.deviceConns[kind === 'scanner' ? 'scanner' : 'scale'];
    if (!c) return { ok: false, error: '设备未连接' };
    return { ok: c.write(map[cmd]) };
  });
__fsL101458.ipcMain.handle('dscj-printer-status', async (event, ip, port) => {
    if (typeof ip !== 'string' || ip.length > 45 ||
        (port != null && typeof port !== 'number'))
      return { ok: false, error: 'bad_params' };
    return __fsL101458.ctx.dscjDevices.printerStatus(ip, port);
  });
}
function __fsc101472(__fsL101458){
__fsL101458.ipcMain.handle('dscj-pay-request', async (event, url, body) => {
    if (__fsL101458.ctx.DSCJ_DB_BLOCKED) return { ok: false, blocked: true, error: __fsL101458.ctx.DSCJ_DB_BLOCKED }; // DB003
    if (typeof url !== 'string' || url.length > 2048 ||
        (body != null && (typeof body !== 'object' || Array.isArray(body))))
      return { ok: false, error: 'bad_params' };
    try { return { ok: true, data: await __fsL101458.ctx.dscjDevices.payRequest(url, body) }; }
    catch (e) { return { ok: false, error: __fsL101458.ipcErr(e) }; }
  });
void((__fsL101458.ipcMain).handle(('dscj-llm-chat'),__fsp101467(__fsL101458)));
}
function __fsc101474(__fsL101458){
({BrowserWindow:__fsL101458.BrowserWindow,ipcMain:__fsL101458.ipcMain}=(__fsL101458.ctx));
__fsL101458.ipcErr=((...a) => __fsL101458.ctx.ipcErr(...a));
__fsL101458.ctx.dscjDevices = null;
try { __fsL101458.ctx.dscjDevices = require('./devices.js'); } catch (e) { __fsL101458.ctx.dscjDevices = null; }
__fsL101458.ctx.deviceConns = {};
if(__fsL101458.ctx.gotSingleLock && __fsL101458.ctx.dscjDevices){var __fso101473=__fsc101471(__fsL101458);if(!__fso101473)__fso101473=__fsc101472(__fsL101458);if(__fso101473&&(__fso101473.__r||__fso101473.__b||__fso101473.__c))return __fso101473;}
Object.assign(__fsL101458.ctx, { deviceSend:__fsL101458.deviceSend });
__fsL101458.deviceSend = function (...a) { return __fsL101458.ctx.deviceSend(...a); };
}
module.exports = function register(ctx){var __fsL101458={__this:this,__args:arguments};__fsL101458.ctx=ctx;var __hs=[__fsc101459,__fsc101474];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101458);if(__o&&__o.__r)return __o.v}};
