'use strict';
/* split-deep: 原 main.js 第3118-3219行逐字切分 (电子秤/扫码枪/支付与大模型代理 IPC)
   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */
module.exports = function register(ctx) {
const { BrowserWindow, ipcMain } = ctx;
const ipcErr = (...a) => ctx.ipcErr(...a);
// ---- 设备接口层: 串口/网口电子秤·扫码枪, 打印机状态, 支付/大模型HTTPS代理 ----
ctx.dscjDevices = null;
try { ctx.dscjDevices = require('./devices.js'); } catch (e) { ctx.dscjDevices = null; }
ctx.deviceConns = {}; // kind -> conn
function deviceSend(kind, payload) {
  BrowserWindow.getAllWindows().forEach(w => {
    try { w.webContents.send('dscj-device-data', Object.assign({ kind }, payload)); } catch (e) {}
  });
}
if (ctx.gotSingleLock && ctx.dscjDevices) {
  ipcMain.handle('dscj-serial-list', async () => ctx.dscjDevices.serialList());
  ipcMain.handle('dscj-device-connect', async (event, kind, cfg) => {
    kind = kind === 'scanner' ? 'scanner' : 'scale';
    if (cfg != null && (typeof cfg !== 'object' || Array.isArray(cfg)))
      return { ok: false, error: 'bad_params' };
    cfg = cfg || {};
    cfg = { ip: cfg.ip ? String(cfg.ip).slice(0, 45) : '',
      port: cfg.port, com: cfg.com ? String(cfg.com).slice(0, 16) : '',
      baud: cfg.baud };
    if (ctx.deviceConns[kind]) { try { ctx.deviceConns[kind].close(); } catch (e) {} delete ctx.deviceConns[kind]; }
    return new Promise((resolve) => {
      let settled = false;
      const onLine = (line, meta) => {
        if (meta && meta.opened) {
          if (!settled) { settled = true; resolve({ ok: true, kind }); }
          deviceSend(kind, { opened: true }); return;
        }
        if (kind === 'scale') {
          const w = ctx.dscjDevices.parseWeight(line);
          if (w) deviceSend(kind, { weight: w });
        } else {
          const code = ctx.dscjDevices.parseScan(line);
          if (code) deviceSend(kind, { code });
        }
      };
      const onError = (e) => {
        if (!settled) { settled = true; resolve({ ok: false, error: String(e && e.message || e) }); }
        deviceSend(kind, { error: String(e && e.message || e) });
      };
      try {
        ctx.deviceConns[kind] = cfg.ip
          ? ctx.dscjDevices.openTcp(cfg, onLine, onError)
          : ctx.dscjDevices.openSerial(cfg, onLine, onError);
      } catch (e) { onError(e); }
      setTimeout(() => { if (!settled) { settled = true; resolve({ ok: false, error: '设备连接超时，检查线缆/电源/COM口' }); } }, 9000);
    });
  });
  ipcMain.handle('dscj-device-disconnect', async (event, kind) => {
    if (ctx.deviceConns[kind]) { try { ctx.deviceConns[kind].close(); } catch (e) {} delete ctx.deviceConns[kind]; }
    return { ok: true };
  });
  ipcMain.handle('dscj-device-command', async (event, kind, cmd) => {
    // 命令白名单: 只放行归零/去皮/读数, 未知命令一律拒绝不透传设备
    const map = { zero: 'Z', tare: 'T', read: 'R' };
    if (!Object.prototype.hasOwnProperty.call(map, cmd))
      return { ok: false, error: '未知设备命令，已拒绝' };
    const c = ctx.deviceConns[kind === 'scanner' ? 'scanner' : 'scale'];
    if (!c) return { ok: false, error: '设备未连接' };
    return { ok: c.write(map[cmd]) };
  });
  ipcMain.handle('dscj-printer-status', async (event, ip, port) => {
    if (typeof ip !== 'string' || ip.length > 45 ||
        (port != null && typeof port !== 'number'))
      return { ok: false, error: 'bad_params' };
    return ctx.dscjDevices.printerStatus(ip, port);
  });
  ipcMain.handle('dscj-pay-request', async (event, url, body) => {
    if (ctx.DSCJ_DB_BLOCKED) return { ok: false, blocked: true, error: ctx.DSCJ_DB_BLOCKED }; // DB003
    if (typeof url !== 'string' || url.length > 2048 ||
        (body != null && (typeof body !== 'object' || Array.isArray(body))))
      return { ok: false, error: 'bad_params' };
    try { return { ok: true, data: await ctx.dscjDevices.payRequest(url, body) }; }
    catch (e) { return { ok: false, error: ipcErr(e) }; }
  });
  ipcMain.handle('dscj-llm-chat', async (event, cfg, messages) => {
    /* T638/T640: cfg/messages 结构与大小先验, 不原样转发任意结构 */
    if (!cfg || typeof cfg !== 'object' || Array.isArray(cfg) ||
        !Array.isArray(messages) || !messages.length || messages.length > 50)
      return { ok: false, error: 'bad_params' };
    let total = 0;
    for (const msg of messages) {
      if (!msg || typeof msg !== 'object' ||
          !['system', 'user', 'assistant'].includes(msg.role) ||
          typeof msg.content !== 'string' || msg.content.length > 8000)
        return { ok: false, error: 'bad_params' };
      total += msg.content.length;
    }
    if (total > 60000) return { ok: false, error: 'messages_too_large' };
    try { return await ctx.dscjDevices.llmChat(
      { provider: String(cfg.provider || '').slice(0, 32),
        model: String(cfg.model || '').slice(0, 100),
        key: String(cfg.key || '').slice(0, 200) },
      messages.map(m => ({ role: m.role, content: m.content }))); }
    catch (e) { return { ok: false, error: ipcErr(e) }; }
  });
}

// ---- KDS 局域网自动发现: 收银与 KDS 同一数据库(点石成金.db 的 kds_local_* 表) ----
// KDS 开屏即用: UDP 17889 每2秒广播收银地址, KDS 连 HTTP 17888,
// 员工账号登录即发 token 直接进(无收银确认步骤, pair 仅兼容不产生事件)。
// 局域网 HTTP 只是通道: 订单/菜品/事件/设备/员工全读写同一 SQLite 库
// (db.js 的 kds* 方法)。端口占用/无网卡/库不可用只记日志(内存兜底), 不崩溃。
Object.assign(ctx, { deviceSend });
deviceSend = function (...a) { return ctx.deviceSend(...a); };
};
