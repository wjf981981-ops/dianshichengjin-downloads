'use strict';
/* split-deep 生成器: 把可用版 main.js / db.js 按连续行段逐字切到模块文件。
   函数体不改写; 跨模块函数用转发 const 调 ctx, 共享变量引用改 ctx.x
   (AST 作用域分析, 跳过被局部变量遮蔽的同名引用)。原可用版只读不写。
   用法: node build-deep.cjs   (需 acorn: 优先 require('acorn'), 否则用 code-scan 工具目录) */
const fs = require('fs');
const path = require('path');
let acorn;
try { acorn = require('acorn'); }
catch (e) { acorn = require(path.join(process.env.HOME, 'workspace/proactivity/code-scan-20261221/tools/node_modules/acorn')); }

const HOME = process.env.HOME;
const SRC_MAIN = path.join(HOME, 'workspace/.dscj-build/app/main.js');
const SRC_DB = path.join(HOME, 'workspace/.dscj-build/app/db.js');
const APP = path.join(HOME, 'workspace/proactivity/split-deep/app');

const MAIN_SLICES = [
  ['main/security/ipc-session.js', 26, 260, 'IPC 会话/角色校验'],
  ['main/window/data-dir.js', 261, 484, '磁盘/数据目录/崩溃日志/自启/记住登录'],
  ['main/ipc/db-open.js', 485, 794, '打开数据库/图片协议/退出/数据迁移'],
  ['main/update/update.js', 795, 1217, '自动升级'],
  ['main/window/window.js', 1218, 1675, '自检/窗口/全屏/CSP/防火墙/窗口IPC'],
  ['main/ipc/db-ipc.js', 1676, 2133, 'DB 保存守卫/脱敏/DB IPC'],
  ['main/ipc/pay-tools.js', 2134, 2524, '支付签名/工具助手/系统信息/软件安装/截图'],
  ['main/devices/control-drivers.js', 2525, 2716, '远程控制/驱动安装'],
  ['main/print/print-raw.js', 2717, 2951, '原始打印/驱动打印/钱箱'],
  ['main/network/print-agent.js', 2952, 3117, '局域网打印代理'],
  ['main/devices/device-ipc.js', 3118, 3219, '电子秤/扫码枪/支付与大模型代理 IPC'],
  ['main/network/kds-lan.js', 3220, 3732, 'KDS 发现/登录鉴权/内存镜像/服务员校验'],
  ['main/network/kds-http.js', 3733, 4285, 'KDS/服务员 HTTP 处理'],
  ['main/network/multi-machine.js', 4286, 4548, '多机配置/发现/同步 HTTP'],
  ['main/network/kds-ipc.js', 4549, 4767, 'KDS 局域网 IPC'],
];
const DB_SLICES = [
  ['database/backup/backup-files.js', 85, 308, '备份校验/加密/身份文件/损坏恢复/迁移前备份'],
  ['database/schema/schema-open.js', 309, 653, '表结构/约束迁移/开库/预编译语句/事务'],
  ['database/repositories/images-big.js', 654, 1239, '图片外置/字段校验/大表索引查询'],
  ['database/transactions/state-save.js', 1240, 1845, '分片备份/载入/保存/增量保存'],
  ['database/backup/backup-restore.js', 1846, 2207, '备份/恢复/图片同步/库信息'],
  ['database/repositories/kds.js', 2208, 2869, 'KDS 订单/事件/设备/员工'],
  ['database/repositories/waiter.js', 2870, 3123, '服务员快照/订单/支付单'],
  ['database/repositories/multi-machine.js', 3130, 3957, '多机同步/跨店会员/跨店库存调拨'],
];
const MAIN_IMMUTABLE = ['app','BrowserWindow','Menu','ipcMain','shell','dialog','protocol','electronNet','electronSession','fs','_os','spawn','execFile','execFileSync','https','path'];
const DB_IMMUTABLE = ['fs','path','crypto','zlib','dataDir','Database','dbPath','imgDir','backupDir','SCHEMA_VERSION','BACKUP_RE','IMG_RE','IMG_MIN','IMG_MAX_BYTES','imgMagicOk','sha256','todayStr'];

function patternNames(node, out) {
  if (!node) return out;
  if (node.type === 'Identifier') out.add(node.name);
  else if (node.type === 'ObjectPattern') node.properties.forEach(p => patternNames(p.value || p.argument, out));
  else if (node.type === 'ArrayPattern') node.elements.forEach(e => patternNames(e, out));
  else if (node.type === 'RestElement') patternNames(node.argument, out);
  else if (node.type === 'AssignmentPattern') patternNames(node.left, out);
  return out;
}
function collectVarHoist(node, out) {
  if (!node || typeof node.type !== 'string') return;
  if (node.type === 'FunctionDeclaration' || node.type === 'FunctionExpression' || node.type === 'ArrowFunctionExpression') return;
  if (node.type === 'VariableDeclaration' && node.kind === 'var')
    node.declarations.forEach(d => patternNames(d.id, out));
  for (const k of Object.keys(node)) {
    const v = node[k];
    if (Array.isArray(v)) v.forEach(c => { if (c && typeof c.type === 'string') collectVarHoist(c, out); });
    else if (v && typeof v.type === 'string') collectVarHoist(v, out);
  }
}
/* 遍历 AST, 对每个未被内层作用域遮蔽的标识符引用调用 cb(node, parent, key) */
const SKIP_SCOPE = new Set();
function walkRefs(node, scopes, cb, parent, key) {
  if (!node || typeof node.type !== 'string') return;
  const shadowed = name => scopes.some(s => s.has(name));
  const ref = (n, p, k) => { if (n && n.type === 'Identifier' && !shadowed(n.name)) cb(n, p, k); };
  switch (node.type) {
    case 'FunctionDeclaration': case 'FunctionExpression': case 'ArrowFunctionExpression': {
      const s = new Set();
      node.params.forEach(p => patternNames(p, s));
      if (node.type === 'FunctionExpression' && node.id) s.add(node.id.name);
      if (node.body && node.body.type === 'BlockStatement') collectVarHoist(node.body, s);
      const inner = scopes.concat([s]);
      node.params.forEach(p => { if (p.type === 'AssignmentPattern') walkRefs(p.right, inner, cb, p, 'right'); });
      walkRefs(node.body, inner, cb, node, 'body');
      return;
    }
    case 'BlockStatement': case 'StaticBlock': {
      if (SKIP_SCOPE.has(node)) { node.body.forEach(st => walkRefs(st, scopes, cb, node, 'body')); return; }
      const s = new Set();
      node.body.forEach(st => {
        if (st.type === 'VariableDeclaration' && st.kind !== 'var') st.declarations.forEach(d => patternNames(d.id, s));
        if (st.type === 'FunctionDeclaration' && st.id) s.add(st.id.name);
        if (st.type === 'ClassDeclaration' && st.id) s.add(st.id.name);
      });
      node.body.forEach(st => walkRefs(st, scopes.concat([s]), cb, node, 'body'));
      return;
    }
    case 'VariableDeclaration':
      node.declarations.forEach(d => { if (d.init) walkRefs(d.init, scopes, cb, d, 'init'); });
      return;
    case 'CatchClause': {
      const s = patternNames(node.param, new Set());
      walkRefs(node.body, scopes.concat([s]), cb, node, 'body');
      return;
    }
    case 'ForStatement': case 'ForInStatement': case 'ForOfStatement': {
      const s = new Set();
      const init = node.init || node.left;
      if (init && init.type === 'VariableDeclaration' && init.kind !== 'var')
        init.declarations.forEach(d => patternNames(d.id, s));
      const inner = scopes.concat([s]);
      ['init','left','test','update','right','body'].forEach(k => { if (node[k]) walkRefs(node[k], inner, cb, node, k); });
      return;
    }
    case 'SwitchStatement': {
      walkRefs(node.discriminant, scopes, cb, node, 'discriminant');
      const s = new Set();
      node.cases.forEach(c => c.consequent.forEach(st => {
        if (st.type === 'VariableDeclaration' && st.kind !== 'var') st.declarations.forEach(d => patternNames(d.id, s));
        if (st.type === 'FunctionDeclaration' && st.id) s.add(st.id.name);
      }));
      node.cases.forEach(c => {
        if (c.test) walkRefs(c.test, scopes.concat([s]), cb, c, 'test');
        c.consequent.forEach(st => walkRefs(st, scopes.concat([s]), cb, c, 'consequent'));
      });
      return;
    }
    case 'MemberExpression':
      walkRefs(node.object, scopes, cb, node, 'object');
      if (node.computed) walkRefs(node.property, scopes, cb, node, 'property');
      return;
    case 'Property': case 'PropertyDefinition': case 'MethodDefinition':
      if (node.computed) walkRefs(node.key, scopes, cb, node, 'key');
      if (node.value) {
        if (node.shorthand && node.value.type === 'Identifier') ref(node.value, node, 'value');
        else walkRefs(node.value, scopes, cb, node, 'value');
      }
      return;
    case 'Identifier':
      ref(node, parent, key);
      return;
    case 'LabeledStatement':
      walkRefs(node.body, scopes, cb, node, 'body');
      return;
    case 'BreakStatement': case 'ContinueStatement':
      return;
    default:
      for (const k of Object.keys(node)) {
        if (k === 'loc' || k === 'range') continue;
        const v = node[k];
        if (Array.isArray(v)) v.forEach(c => { if (c && typeof c.type === 'string') walkRefs(c, scopes, cb, node, k); });
        else if (v && typeof v.type === 'string') walkRefs(v, scopes, cb, node, k);
      }
  }
}
function applyEdits(text, base, edits) {
  const sorted = edits.slice().sort((a, b) => b.start - a.start);
  let out = text;
  for (const e of sorted) out = out.slice(0, e.start - base) + e.text + out.slice(e.end - base);
  return out;
}

function buildModules(srcPath, slices, immutable, topBody, label, skipScopeBody) {
  const src = fs.readFileSync(srcPath, 'utf8');
  const lines = src.split('\n');
  const lineStart = [0];
  for (let i = 0; i < src.length; i++) if (src[i] === '\n') lineStart.push(i + 1);
  const ast = acorn.parse(src, { ecmaVersion: 2022, locations: true });
  const body = topBody(ast);
  SKIP_SCOPE.clear(); if (skipScopeBody) SKIP_SCOPE.add(skipScopeBody(ast));
  const sharedFns = new Set(), sharedVars = new Set();
  for (const st of body) {
    if (st.type === 'FunctionDeclaration' && st.id && !immutable.includes(st.id.name)) sharedFns.add(st.id.name);
    if (st.type === 'VariableDeclaration')
      st.declarations.forEach(d => patternNames(d.id, new Set()).forEach(n => { if (!immutable.includes(n)) sharedVars.add(n); }));
  }
  const manifest = [];
  for (const [rel, startLine, endLine, desc] of slices) {
    const start = lineStart[startLine - 1];
    const end = endLine < lines.length ? lineStart[endLine] : src.length;
    const ownFns = [], ownVars = [];
    for (const st of body) {
      if (st.loc.start.line >= startLine && st.loc.start.line <= endLine) {
        if (st.type === 'FunctionDeclaration' && st.id) ownFns.push(st.id.name);
        if (st.type === 'VariableDeclaration')
          st.declarations.forEach(d => patternNames(d.id, new Set()).forEach(n => { if (sharedVars.has(n)) ownVars.push(n); }));
      }
    }
    const edits = [], crossFns = new Set(), usedImmutable = new Set();
    const declEdits = [];
    for (const st of body) {
      if (st.type !== 'VariableDeclaration') continue;
      if (st.loc.start.line < startLine || st.loc.start.line > endLine) continue;
      const names = [];
      st.declarations.forEach(d => patternNames(d.id, new Set()).forEach(n => names.push(n)));
      if (!names.some(n => sharedVars.has(n))) continue;
      if (!names.every(n => sharedVars.has(n))) throw new Error(label + ' mixed declaration at line ' + st.loc.start.line);
      declEdits.push(st);
    }
    const inDeclInit = n => declEdits.some(st => st.declarations.some(d => d.init && n.start >= d.init.start && n.end <= d.init.end));
    const refEdits = [];
    walkRefs(ast, [], (n, parent) => {
      if (n.start < start || n.start >= end) return;
      if (immutable.includes(n.name)) { usedImmutable.add(n.name); return; }
      if (n.name === '__dirname') { refEdits.push({ start: n.start, end: n.end, text: 'ctx.appDir' }); return; }
      if (sharedVars.has(n.name)) {
        const shorthand = parent && parent.type === 'Property' && parent.shorthand;
        refEdits.push({ start: n.start, end: n.end, text: shorthand ? n.name + ': ctx.' + n.name : 'ctx.' + n.name });
        return;
      }
      if (sharedFns.has(n.name) && !ownFns.includes(n.name)) crossFns.add(n.name);
    });
    for (const e of refEdits) if (!inDeclInit(e)) edits.push(e);
    for (const st of declEdits) {
      const parts = [];
      for (const d of st.declarations) {
        const initEdits = refEdits.filter(e => d.init && e.start >= d.init.start && e.end <= d.init.end);
        const initText = d.init ? applyEdits(src.slice(d.init.start, d.init.end), d.init.start, initEdits) : null;
        if (d.id.type === 'Identifier') {
          parts.push(initText != null ? 'ctx.' + d.id.name + ' = ' + initText + ';' : '/* let ' + d.id.name + ' (ctx) */');
        } else if (d.id.type === 'ObjectPattern') {
          const tmp = '__dscjTmp' + st.loc.start.line;
          parts.push('const ' + tmp + ' = ' + initText + ';');
          d.id.properties.forEach(p => parts.push('ctx.' + p.value.name + ' = ' + tmp + '.' + p.key.name + ';'));
        } else throw new Error(label + ' unsupported declaration pattern line ' + st.loc.start.line);
      }
      edits.push({ start: st.start, end: st.end, text: parts.join('\n') });
    }
    let text = applyEdits(src.slice(start, end), start, edits);
    const header =
      "'use strict';\n/* split-deep: 原 " + label + " 第" + startLine + '-' + endLine + '行逐字切分 (' + desc + ')\n' +
      '   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */\n' +
      'module.exports = function register(ctx) {\n' +
      (usedImmutable.size ? 'const { ' + [...usedImmutable].sort().join(', ') + ' } = ctx;\n' : '') +
      [...crossFns].sort().map(n => 'const ' + n + ' = (...a) => ctx.' + n + '(...a);').join('\n') +
      (crossFns.size ? '\n' : '');
    const footer =
      (ownFns.length ? 'Object.assign(ctx, { ' + ownFns.join(', ') + ' });\n' +
        ownFns.map(n => n + ' = function (...a) { return ctx.' + n + '(...a); };').join('\n') + '\n' : '') +
      '};\n';
    const outPath = path.join(APP, rel);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, header + text + footer);
    manifest.push({ file: rel, from: label, lines: [startLine, endLine], desc,
      ownFunctions: ownFns, ownVars, crossFunctions: [...crossFns].sort(),
      immutable: [...usedImmutable].sort(), varRefEdits: refEdits.length });
    console.log(rel, startLine + '-' + endLine, 'ownFn=' + ownFns.length, 'cross=' + crossFns.size, 'varEdits=' + refEdits.length);
  }
  return { manifest, sharedFns: [...sharedFns], sharedVars: [...sharedVars], src, lines };
}

const main = buildModules(SRC_MAIN, MAIN_SLICES, MAIN_IMMUTABLE, ast => ast.body, 'main.js');
const db = buildModules(SRC_DB, DB_SLICES, DB_IMMUTABLE, ast => {
  const createDb = ast.body.find(n => n.type === 'FunctionDeclaration' && n.id.name === 'createDb');
  return createDb.body.body;
}, 'db.js', ast => ast.body.find(n => n.type === 'FunctionDeclaration' && n.id.name === 'createDb').body);

/* 路径适配: 模块位置变了, require 与 __dirname 指向 app 根 */
function patchFile(rel, pairs) {
  const p = path.join(APP, rel);
  let t = fs.readFileSync(p, 'utf8');
  for (const [from, to] of pairs) {
    const n = t.split(from).length - 1;
    if (n !== 1) throw new Error(rel + ' patch count ' + n + ' for ' + from);
    t = t.replace(from, to);
  }
  fs.writeFileSync(p, t);
}
patchFile('main/ipc/db-open.js', [["require('./db.js')", "require('../../database/db.js')"]]);
patchFile('main/ipc/pay-tools.js', [["require('./tools-agent')", "require('../../tools-agent/tools-agent')"]]);
patchFile('main/devices/device-ipc.js', [["require('./devices.js')", "require('./devices.js')"]]);
patchFile('main/window/window.js', [
  ["path.join(ctx.appDir, 'preload.js')", "path.join(ctx.appDir, 'preload', 'index.js')"],
  ["path.join(ctx.appDir, 'index.html')", "path.join(ctx.appDir, 'renderer', 'index.html')"],
]);
patchFile('main/network/kds-http.js', [
  ['pathW.join(ctx.appDir, file)',
   "pathW.join(ctx.appDir, file === 'waiter.html' ? pathW.join('renderer', 'modules', 'waiter', file) : file)"],
]);

/* db 共享图片校验模块: 原 db.js 13-54 行逐字 */
{
  const lines = db.lines;
  const body = lines.slice(12, 54).join('\n');
  const p = path.join(APP, 'database/shared/image-validate.js');
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, "'use strict';\n/* split-deep: 原 db.js 第13-54行逐字切分 (图片结构校验/哈希/日期) */\nconst crypto = require('crypto');\n" +
    body + '\nmodule.exports = { IMG_RE, IMG_MIN, IMG_MAX_BYTES, imgMagicOk, sha256, todayStr };\n');
}
/* db busyRetry/close 模块: 原 3958-3968 + 3997 行 */
{
  const lines = db.lines;
  const busy = lines.slice(3957, 3968).join('\n');
  const p = path.join(APP, 'database/transactions/busy-close.js');
  fs.writeFileSync(p, "'use strict';\n/* split-deep: 原 db.js 第3958-3968行 busyRetry 逐字 + 3997行 close (db 改 ctx.db) */\n" +
    'module.exports = function register(ctx) {\n' + busy + '\n' +
    '  function close() { try { if (ctx.db) ctx.db.close(); } catch (e) {} ctx.db = null; }\n' +
    '  Object.assign(ctx, { busyRetry, close });\n};\n');
}
/* waiter 切片后的 kds 对象: 原 3124-3128 行, 捕获注册时的原函数 (不经 busyRetry 包装, 与原版一致) */
{
  const p = path.join(APP, 'database/repositories/waiter.js');
  let t = fs.readFileSync(p, 'utf8');
  const marker = 'Object.assign(ctx, { waiterSetSnapshot';
  const kdsObj = '  ctx.kds = { setState: ctx.kdsSetState, getOrders: ctx.kdsGetOrders, itemStatus: ctx.kdsItemStatus,\n' +
    '    urge: ctx.kdsUrge, pollEvents: ctx.kdsPollEvents, addEvent: ctx.kdsAddEvent,\n' +
    '    approveDevice: ctx.kdsApproveDevice, rejectDevice: ctx.kdsRejectDevice, getDevice: ctx.kdsGetDevice,\n' +
    '    listDevices: ctx.kdsListDevices, deviceByToken: ctx.kdsDeviceByToken,\n' +
    '    upsertEmployees: ctx.kdsUpsertEmployees, getEmployee: ctx.kdsGetEmployee,\n' +
    '    getMeta: ctx.kdsGetMeta, setMeta: ctx.kdsSetMeta, info: ctx.kdsInfo };\n';
  if (!t.includes(marker)) throw new Error('waiter footer marker missing');
  t = t.replace(marker, kdsObj + marker);
  fs.writeFileSync(p, t);
}

/* 主进程入口: 原 main.js 1-25 行逐字 + ctx + 按原顺序注册模块 */
{
  const head = main.lines.slice(0, 25).join('\n');
  const regs = MAIN_SLICES.map(([rel]) => "require('./" + rel.replace(/^main\//, '') + "')(ctx);").join('\n');
  const entry = head + '\n' +
    '/* split-deep 入口: 共享状态/函数全在 ctx, 模块按原 main.js 行序注册,\n' +
    '   顶层执行顺序与原版一致。appDir = app 根目录 (原 __dirname)。 */\n' +
    'const ctx = { app, BrowserWindow, Menu, ipcMain, shell, dialog, protocol,\n' +
    '  electronNet, electronSession, fs, _os, spawn, execFile, execFileSync, https, path,\n' +
    "  appDir: path.join(__dirname, '..') };\n" + regs + '\nmodule.exports = ctx;\n';
  fs.writeFileSync(path.join(APP, 'main/app.js'), entry);
}
/* 数据层入口: 原 db.js 头注释 + createDb 骨架, 模块按原行序注册 */
{
  const head = db.lines.slice(0, 7).join('\n');
  const cleanup = db.lines.slice(65, 75).join('\n'); // 66-77: 临时库清扫
  const regs = DB_SLICES.map(([rel]) => "require('./" + rel.replace(/^database\//, '') + "')(ctx);").join('\n');
  const wrapNames = ['save','mmApply','kdsSetState','kdsItemStatus','kdsUrge','kdsPollEvents','kdsPeekEvents','kdsClaimEvents','kdsAckEvents','kdsReleaseEvents','nonceConsume','nonceStore','nonceTake','kdsAddEvent','kdsApproveDevice','kdsRejectDevice','kdsRevokeDeviceToken','kdsUpsertEmployees','kdsSetMeta','waiterSetSnapshot','waiterAddOrder','waiterOpAdd','waiterPayCreate','waiterPayMarkPaid','bigDeleteMember','archiveOld'];
  const entry = head + '\n' +
    "const fs = require('fs');\nconst path = require('path');\nconst crypto = require('crypto');\nconst zlib = require('zlib');\n" +
    "const { IMG_RE, IMG_MIN, IMG_MAX_BYTES, imgMagicOk, sha256, todayStr } = require('./shared/image-validate');\n\n" +
    '/* split-deep 入口: createDb 建共享 ctx, 模块按原 db.js 行序注册,\n' +
    '   顶层执行顺序 (开库/预编译/待恢复图片) 与原版一致。 */\n' +
    'function createDb(opts) {\n' +
    '  const dataDir = opts.dataDir;\n' +
    '  const Database = opts.Database; // 注入以便测试; 主进程传 require(\'better-sqlite3\')\n' +
    "  const dbPath = path.join(dataDir, '点石成金.db');\n" +
    "  const imgDir = path.join(dataDir, '图片');\n" +
    "  const backupDir = path.join(dataDir, '备份');\n" +
    '  const ctx = { fs, path, crypto, zlib, dataDir, Database, dbPath, imgDir, backupDir,\n' +
    '    IMG_RE, IMG_MIN, IMG_MAX_BYTES, imgMagicOk, sha256, todayStr,\n' +
    "    db: null, lastBackup: '', recoveredFromCorrupt: '', recoveredFromBackup: '',\n" +
    '    corruptBlock: false, _bigRowCache: {}, SCHEMA_VERSION: 2,\n' +
    '    BACKUP_RE: /^(点石成金备份-\\d{4}-\\d{2}-\\d{2}(?:-\\d{6}(?:-\\d{3})?)?|恢复前-\\d+)\\.db$/ };\n' +
    cleanup + '\n' + regs + "\nrequire('./transactions/busy-close')(ctx);\n" +
    '  /* 原 3969-3995: 写操作 busyRetry 包装 (锁失败整单重试) */\n' +
    '  const _raw = {};\n' +
    '  for (const n of ' + JSON.stringify(wrapNames) + ') {\n' +
    '    _raw[n] = ctx[n];\n' +
    '    ctx[n] = function () { const a = arguments; return ctx.busyRetry(() => _raw[n].apply(null, a)); };\n' +
    '  }\n' +
    '  return { ok: true, dbPath, imgDir, backupDir,\n' +
    '    recoveredFromCorrupt: ctx.recoveredFromCorrupt, recoveredFromBackup: ctx.recoveredFromBackup,\n' +
    '    load: ctx.load, save: ctx.save, saveFields: ctx.saveFields, saveRows: ctx.saveRows,\n' +
    '    getField: ctx.getField, info: ctx.info, backupNow: ctx.backupNow, restoreBackup: ctx.restoreBackup,\n' +
    '    pruneBackups: ctx.pruneBackups, restoreBackupImages: ctx.restoreBackupImages,\n' +
    '    imageFile: ctx.imageFile, imageData: ctx.imageData, cleanupOrphanImages: ctx.cleanupOrphanImages,\n' +
    '    close: ctx.close, bigStats: ctx.bigStats, bigSearch: ctx.bigSearch, bigPage: ctx.bigPage,\n' +
    '    bigDeleteMember: ctx.bigDeleteMember, archiveOld: ctx.archiveOld,\n' +
    '    shardBackup: ctx.shardBackup, shardRestore: ctx.shardRestore, indexBig: ctx.indexBig,\n' +
    '    kds: ctx.kds, kdsSetState: ctx.kdsSetState, kdsGetOrders: ctx.kdsGetOrders,\n' +
    '    kdsGetHistory: ctx.kdsGetHistory, kdsItemStatus: ctx.kdsItemStatus, kdsUrge: ctx.kdsUrge,\n' +
    '    kdsPollEvents: ctx.kdsPollEvents, kdsPeekEvents: ctx.kdsPeekEvents,\n' +
    '    kdsClaimEvents: ctx.kdsClaimEvents, kdsAckEvents: ctx.kdsAckEvents,\n' +
    '    kdsReleaseEvents: ctx.kdsReleaseEvents, nonceConsume: ctx.nonceConsume,\n' +
    '    nonceStore: ctx.nonceStore, nonceTake: ctx.nonceTake, kdsAddEvent: ctx.kdsAddEvent,\n' +
    '    kdsApproveDevice: ctx.kdsApproveDevice, kdsRejectDevice: ctx.kdsRejectDevice,\n' +
    '    kdsRevokeDeviceToken: ctx.kdsRevokeDeviceToken, kdsGetDevice: ctx.kdsGetDevice,\n' +
    '    kdsGetItem: ctx.kdsGetItem, kdsListDevices: ctx.kdsListDevices,\n' +
    '    kdsDeviceByToken: ctx.kdsDeviceByToken, kdsUpsertEmployees: ctx.kdsUpsertEmployees,\n' +
    '    kdsGetEmployee: ctx.kdsGetEmployee, kdsGetMeta: ctx.kdsGetMeta, kdsSetMeta: ctx.kdsSetMeta,\n' +
    '    kdsInfo: ctx.kdsInfo, waiterSetSnapshot: ctx.waiterSetSnapshot,\n' +
    '    waiterGetSnapshot: ctx.waiterGetSnapshot, waiterAddOrder: ctx.waiterAddOrder,\n' +
    '    waiterOpAdd: ctx.waiterOpAdd, waiterOpStatus: ctx.waiterOpStatus,\n' +
    '    waiterPayCreate: ctx.waiterPayCreate, waiterPayGet: ctx.waiterPayGet,\n' +
    '    waiterPayMarkPaid: ctx.waiterPayMarkPaid, pruneEventTables: ctx.pruneEventTables,\n' +
    '    mmEnsureConfig: ctx.mmEnsureConfig, mmSetPairing: ctx.mmSetPairing, mmPair: ctx.mmPair,\n' +
    '    mmAuth: ctx.mmAuth, mmRevoke: ctx.mmRevoke, mmRotateToken: ctx.mmRotateToken,\n' +
    '    mmDeviceValid: ctx.mmDeviceValid, mmHashes: ctx.mmHashes, mmGetFields: ctx.mmGetFields,\n' +
    '    mmApply: ctx.mmApply, mmCrossMemberQuery: ctx.mmCrossMemberQuery,\n' +
    '    mmCrossMemberRedeem: ctx.mmCrossMemberRedeem,\n' +
    '    mmCrossInventorySummary: ctx.mmCrossInventorySummary,\n' +
    '    mmCrossInventoryTransfer: ctx.mmCrossInventoryTransfer,\n' +
    '    MM_EXCLUDE: ctx.MM_EXCLUDE, MM_ALLOW: ctx.MM_ALLOW, MM_HOST_ONLY: ctx.MM_HOST_ONLY,\n' +
    '    MM_BOSS_ONLY: ctx.MM_BOSS_ONLY, SCHEMA_VERSION: ctx.SCHEMA_VERSION };\n' +
    '}\n\nmodule.exports = { createDb, todayStr };\n';
  fs.writeFileSync(path.join(APP, 'database/db.js'), entry);
}

const manifest = { generatedFrom: { main: SRC_MAIN, db: SRC_DB },
  mainModules: main.manifest, dbModules: db.manifest,
  mainSharedFunctions: main.sharedFns.length, mainSharedVars: main.sharedVars,
  dbSharedFunctions: db.sharedFns.length, dbSharedVars: db.sharedVars };
fs.writeFileSync(path.join(HOME, 'workspace/proactivity/split-deep/manifest.json'),
  JSON.stringify(manifest, null, 2));
console.log('done');
