'use strict';
/* split-deep2 生成器: 在 split-deep 副本基础上继续深拆剩余大文件。
   输入 ../split-deep/app (只读), 输出 ./app (整树复制后拆分)。
   渲染层: >900 行且非单 IIFE 的模块按顶层语句边界切成 <=~900 行的 part 文件,
   加载顺序与原模块内顺序完全一致; 函数体逐字不改, 拼接(去 part 头注释)与原文件逐字相等。
   例外: 05-i18n 的 I18N_EXTRA 数组按元素切成 var + push 段(内容/顺序不变, 探针验等值)。
   供应链(25 前两段 sp*) -> modules/supply/, 后厨 KDS 同步段(02 第二段) -> modules/kitchen/。
   数据层: migrateConstraints+validNumericText -> database/migrations/migrate-constraints.js。
   CSS: >800 行按顶层规则边界切两段, index.html link 顺序不变。
   loader: MODULES 展开为 part 列表; 延迟队列触发点 i===26 改为展开后的对应下标。 */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
let acorn;
try { acorn = require('acorn'); }
catch (e) { acorn = require(path.join(process.env.HOME, 'workspace/proactivity/code-scan-20261221/node_modules/acorn')); }

const SRC = path.join(__dirname, '..', 'split-deep', 'app');
const DST = path.join(__dirname, 'app');
const MAX = 900, TARGET = 800;

function sha(s) { return crypto.createHash('sha256').update(s).digest('hex'); }
function copyTree(a, b) {
  fs.mkdirSync(b, { recursive: true });
  for (const n of fs.readdirSync(a)) {
    const x = path.join(a, n), y = path.join(b, n);
    if (fs.statSync(x).isDirectory()) copyTree(x, y); else fs.copyFileSync(x, y);
  }
}
fs.rmSync(DST, { recursive: true, force: true });
copyTree(SRC, DST);

/* ---- 顶层立即引用分析(防切分破坏提升): 语句 i 立即引用同文件后面才声明的名字 ---- */
function immRefs(stmt) {
  const refs = new Set();
  (function rec(node) {
    if (!node || typeof node.type !== 'string') return;
    if (node.type === 'FunctionDeclaration' || node.type === 'FunctionExpression' || node.type === 'ArrowFunctionExpression') {
      if (node._iife) { rec(node.body); (node.params || []).forEach(rec); }
      return;
    }
    if (node.type === 'CallExpression' && node.callee &&
        (node.callee.type === 'FunctionExpression' || node.callee.type === 'ArrowFunctionExpression'))
      node.callee._iife = true;
    if (node.type === 'Identifier') { refs.add(node.name); return; }
    if (node.type === 'MemberExpression') { rec(node.object); if (node.computed) rec(node.property); return; }
    if (node.type === 'Property') { if (node.computed) rec(node.key); rec(node.value); return; }
    if (node.type === 'VariableDeclarator') { rec(node.init); return; }
    if (node.type === 'UnaryExpression' && node.operator === 'typeof') return;
    for (const k in node) {
      if (k === 'loc') continue; const v = node[k];
      if (Array.isArray(v)) v.forEach(rec);
      else if (v && typeof v.type === 'string') rec(v);
    }
  })(stmt);
  return refs;
}

/* 把一个模块源码切成 part 文本数组; 返回 {parts:[{text,fromLine,toLine,fns}], hazards} */
const FORCE_BREAK = {
  'modules/staff/02-login-cloud-kds.js': ['kdsEventSync', 'syncBucketOf'],
  'modules/staff/25-supply-security.js': ['secEnsure'],
};
function splitModule(src, rel, declaredBefore) {
  const ast = acorn.parse(src, { ecmaVersion: 2022, locations: true });
  const stmts = ast.body;
  const declAt = new Map();
  stmts.forEach((s, i) => {
    if (s.type === 'FunctionDeclaration' && s.id && !declAt.has(s.id.name)) declAt.set(s.id.name, i);
    if (s.type === 'VariableDeclaration') s.declarations.forEach(d => {
      if (d.id.type === 'Identifier' && !declAt.has(d.id.name)) declAt.set(d.id.name, i);
    });
  });
  // 禁止切分边界: 语句 i 立即引用后面声明且此前未声明的名字时, i..decl-1 之间不许切
  const forbidden = new Set(); const hazards = [];
  stmts.forEach((s, i) => {
    if (s.type === 'FunctionDeclaration') return;
    for (const r of immRefs(s)) {
      if (declAt.has(r) && declAt.get(r) > i && !declaredBefore.has(r)) {
        hazards.push({ line: s.loc.start.line, name: r, declLine: stmts[declAt.get(r)].loc.start.line });
        for (let b = i; b < declAt.get(r); b++) forbidden.add(b);
      }
    }
  });
  // 伪语句表: 普通语句 + I18N_EXTRA 数组元素段
  const units = []; // {start,end,fromLine,toLine,text?,fns:[],stmtIdx}
  stmts.forEach((s, stmtIdx) => {
    const isBigArray = s.type === 'VariableDeclaration' && s.declarations.length === 1 &&
      s.declarations[0].init && s.declarations[0].init.type === 'ArrayExpression' &&
      (s.loc.end.line - s.loc.start.line + 1) > MAX;
    if (!isBigArray) {
      units.push({ start: s.start, end: s.end, fromLine: s.loc.start.line, toLine: s.loc.end.line, stmtIdx,
        fns: s.type === 'FunctionDeclaration' ? [s.id.name] : [] });
      return;
    }
    const name = s.declarations[0].id.name, els = s.declarations[0].init.elements;
    let group = [], groupLines = 0, first = true;
    const flush = () => {
      if (!group.length) return;
      const body = group.map(e => src.slice(e.start, e.end)).join(',\n');
      const text = first ? `var ${name}=[\n${body}\n];\n` : `${name}.push(\n${body}\n);\n`;
      units.push({ start: group[0].start, end: group[group.length - 1].end, stmtIdx,
        fromLine: group[0].loc.start.line, toLine: group[group.length - 1].loc.end.line,
        text, fns: [], arrayPart: name });
      group = []; groupLines = 0; first = false;
    };
    for (const e of els) {
      const el = e.loc.end.line - e.loc.start.line + 1;
      if (group.length && groupLines + el > TARGET) flush();
      group.push(e); groupLines += el;
    }
    flush();
  });
  // 贪心分 part: 目标 TARGET, 硬上限 MAX(单 unit 超限独占); 边界避开 forbidden;
  // 数组段独占 part(合成文本), 普通 part 用原文件偏移切片, 拼接逐字相等
  const lineCount = t => t.split('\n').length - 1;
  const unitLines = units.map((u, i) => u.text !== undefined ? lineCount(u.text)
    : (i + 1 < units.length ? units[i + 1].fromLine : src.split('\n').length) - u.fromLine);
  const ranges = []; let cur = [], curLines = 0;
  units.forEach((u, ui) => {
    const tl = unitLines[ui];
    const boundaryForbidden = ui > 0 && forbidden.has(units[ui - 1].stmtIdx) &&
      units[ui - 1].stmtIdx !== u.stmtIdx;
    const arrayBreak = cur.length && (!!u.arrayPart !== !!cur[cur.length - 1].arrayPart);
    const forceBreak = (FORCE_BREAK[rel] || []).some(n => u.fns.includes(n));
    if (cur.length && !boundaryForbidden &&
        (forceBreak || arrayBreak || u.arrayPart || curLines + tl > MAX ||
         (curLines + tl > TARGET && curLines >= 300))) {
      ranges.push(cur); cur = []; curLines = 0;
    }
    cur.push(u); curLines += tl;
  });
  if (cur.length) ranges.push(cur);
  let offset = 0;
  const out = ranges.map((p, i) => {
    let text;
    if (p[0].arrayPart) {
      text = p.map(u => u.text).join('');
      offset = p[p.length - 1].end;
      // 跳过原数组语句收尾的 ]; 与换行, 下一普通 part 从其后开始
      const rest = src.slice(offset);
      const m = rest.match(/^[\s,]*\];?\n?/);
      if (i === ranges.length - 1 || !ranges[i + 1][0].arrayPart) offset += m ? m[0].length : 0;
    } else {
      const last = p[p.length - 1];
      let endOff = (i === ranges.length - 1) ? src.length : last.end;
      if (i < ranges.length - 1 && src[endOff] === '\n') endOff++;
      text = src.slice(offset, endOff);
      offset = endOff;
    }
    if (!text.endsWith('\n')) text += '\n';
    return { text, fromLine: p[0].fromLine, toLine: p[p.length - 1].toLine,
      fns: p.flatMap(u => u.fns), lines: lineCount(text),
      arrayParts: p.filter(u => u.arrayPart).length };
  });
  declAt.forEach((v, k) => declaredBefore.add(k));
  return { parts: out, hazards };
}

/* ---- 渲染层 ---- */
const rSrc = path.join(SRC, 'renderer'), rDst = path.join(DST, 'renderer');
const loaderSrc = fs.readFileSync(path.join(rSrc, 'app/loader.js'), 'utf8');
const modules = [...loaderSrc.match(/var MODULES=\[(.*?)\];/s)[1].matchAll(/"([^"]+)"/g)].map(m => m[1]);
const declaredBefore = new Set();
const manifest = { generated: 'split-deep2', maxPartLines: MAX, modules: [], css: [], notes: [] };
const newModules = [];
let deferAfter = -1;
// 整段归位: [原模块, part序号(1起), 目标目录, 新名]
const RELOCATE = {
  'modules/staff/02-login-cloud-kds.js#2': ['modules/kitchen', 'kds-sync.js'],
  'modules/staff/25-supply-security.js#1': ['modules/supply', 'supply.js'],
};
for (const rel of modules) {
  const src = fs.readFileSync(path.join(rSrc, rel), 'utf8');
  const lines = src.split('\n').length;
  const ast = acorn.parse(src, { ecmaVersion: 2022, locations: true });
  if (lines <= MAX || ast.body.length === 1) {
    // 不拆: 仍登记声明供后续 hazard 判断
    ast.body.forEach(s => {
      if (s.type === 'FunctionDeclaration' && s.id) declaredBefore.add(s.id.name);
      if (s.type === 'VariableDeclaration') s.declarations.forEach(d => { if (d.id.type === 'Identifier') declaredBefore.add(d.id.name); });
    });
    newModules.push(rel);
    manifest.modules.push({ file: rel, lines, parts: 1, kept: lines <= MAX ? 'under-max' : 'single-iife-closure' });
    if (rel === 'modules/shared/26-format-nop.js') deferAfter = newModules.length;
    continue;
  }
  const { parts, hazards } = splitModule(src, rel, declaredBefore);
  const dir = path.dirname(rel), base = path.basename(rel, '.js');
  const partFiles = [];
  parts.forEach((p, i) => {
    const reloc = RELOCATE[rel + '#' + (i + 1)];
    const partRel = reloc ? reloc[0] + '/' + reloc[1]
      : dir + '/' + base + '/part-' + String(i + 1).padStart(2, '0') + '.js';
    if (reloc && reloc[1] === 'kds-sync.js' && !p.text.includes('function kdsEventSync'))
      throw new Error('kitchen relocation content mismatch');
    if (reloc && reloc[1] === 'supply.js' && !(p.text.includes('function vSupply') && p.text.includes('function spModalSupplier') && !p.text.includes('function secEnsure')))
      throw new Error('supply relocation content mismatch');
    const header = '/* split-deep2: ' + rel + ' 第' + p.fromLine + '-' + p.toLine + '行 (part ' +
      (i + 1) + '/' + parts.length + '), 须按 loader 顺序加载, 函数体逐字未改 */\n';
    fs.mkdirSync(path.join(rDst, path.dirname(partRel)), { recursive: true });
    fs.writeFileSync(path.join(rDst, partRel), header + p.text);
    partFiles.push(partRel); newModules.push(partRel);
    p.file = partRel;
  });
  fs.rmSync(path.join(rDst, rel));
  // 拼接校验(无数组段时逐字相等; 有数组段时由探针验等值)
  const joined = parts.map(p => p.text).join('');
  const hasArray = parts.some(p => p.arrayParts);
  manifest.modules.push({ file: rel, lines, parts: parts.length, hazards,
    concatExact: hasArray ? 'array-split-probe' : (joined === src || joined === src + '\n'),
    partFiles: parts.map(p => ({ file: p.file, lines: p.lines + 1, fromLine: p.fromLine, toLine: p.toLine, fns: p.fns.length })) });
  if (rel === 'modules/shared/26-format-nop.js') deferAfter = newModules.length;
}
if (deferAfter < 0) throw new Error('deferAfter not found');
let loaderOut = loaderSrc.replace(/var MODULES=\[.*?\];/s,
  'var MODULES=[' + newModules.map(m => JSON.stringify(m)).join(', ') + '];');
if (!/if\(i===26&&/.test(loaderOut)) throw new Error('loader defer trigger not found');
loaderOut = loaderOut.replace('if(i===26&&', 'if(i===' + deferAfter + '&&');
fs.writeFileSync(path.join(rDst, 'app/loader.js'), loaderOut);
manifest.loaderModules = newModules.length;
manifest.deferAfterIndex = deferAfter;

/* ---- CSS >800 切两段 ---- */
const indexPath = path.join(rDst, 'index.html');
let indexHtml = fs.readFileSync(indexPath, 'utf8');
function splitCss(src) {
  // 顶层规则边界: 大括号深度回到 0 的行尾; 忽略注释/字符串内括号
  const lines = src.split('\n'); let depth = 0, inComment = false; const bounds = [];
  lines.forEach((ln, i) => {
    let j = 0;
    while (j < ln.length) {
      if (inComment) { if (ln.startsWith('*/', j)) { inComment = false; j += 2; } else j++; continue; }
      if (ln.startsWith('/*', j)) { inComment = true; j += 2; continue; }
      const c = ln[j];
      if (c === '"' || c === "'") { j++; while (j < ln.length && ln[j] !== c) { if (ln[j] === '\\') j++; j++; } j++; continue; }
      if (c === '{') depth++; else if (c === '}') depth--;
      j++;
    }
    if (depth === 0 && ln.trim()) bounds.push(i + 1);
  });
  const half = lines.length / 2;
  const cut = bounds.reduce((a, b) => Math.abs(b - half) < Math.abs(a - half) ? b : a, bounds[0]);
  return [lines.slice(0, cut).join('\n') + '\n', lines.slice(cut).join('\n')];
}
for (const m of [...indexHtml.matchAll(/shared\/css\/([A-Za-z0-9._-]+\.css)/g)]) {
  const name = m[1], p = path.join(rDst, 'shared/css', name);
  const src = fs.readFileSync(p, 'utf8'), lines = src.split('\n').length;
  if (lines <= 800) continue;
  const [a, b] = splitCss(src);
  const n1 = name.replace(/\.css$/, '-a.css'), n2 = name.replace(/\.css$/, '-b.css');
  fs.writeFileSync(path.join(rDst, 'shared/css', n1), a);
  fs.writeFileSync(path.join(rDst, 'shared/css', n2), b);
  fs.rmSync(p);
  indexHtml = indexHtml.replace('shared/css/' + name,
    'shared/css/' + n1 + '"><link rel="stylesheet" href="shared/css/' + n2);
  manifest.css.push({ file: name, lines, parts: [n1, n2], concatExact: a + b === src });
}
fs.writeFileSync(indexPath, indexHtml);

/* ---- 数据层: migrateConstraints 单独成文件 ---- */
{
  const schemaPath = path.join(DST, 'database/schema/schema-open.js');
  let schema = fs.readFileSync(schemaPath, 'utf8');
  const startMark = '  function validNumericText(v, isInt) {';
  const endMark = '\n  function open() {';
  const si = schema.indexOf(startMark), ei = schema.indexOf(endMark);
  if (si < 0 || ei < 0 || ei <= si) throw new Error('migrateConstraints slice not found');
  const body = schema.slice(si, ei).replace(/\n+$/, '\n');
  if (!body.includes('function migrateConstraints()')) throw new Error('migrateConstraints missing in slice');
  const mig = `'use strict';
/* split-deep2: 约束迁移单独成文件 (原 schema/schema-open.js 内 validNumericText+migrateConstraints 逐字抽出)。
   在 schema-open 之前注册; open() 经 ctx 转发调用, 执行顺序不变。 */
module.exports = function register(ctx) {
const { path } = ctx;
const createTriggers = (...a) => ctx.createTriggers(...a);
${body}  ctx.validNumericText = validNumericText;
  ctx.migrateConstraints = migrateConstraints;
};
`;
  fs.mkdirSync(path.join(DST, 'database/migrations'), { recursive: true });
  fs.writeFileSync(path.join(DST, 'database/migrations/migrate-constraints.js'), mig);
  schema = schema.slice(0, si) + schema.slice(ei + 1);
  const assignOld = 'Object.assign(ctx, { ensureSentinel, createTriggers, validNumericText, migrateConstraints, open, prepareStmts, writeTx });';
  if (!schema.includes(assignOld)) throw new Error('schema assign not found');
  schema = schema.replace(assignOld,
    'Object.assign(ctx, { ensureSentinel, createTriggers, open, prepareStmts, writeTx });');
  schema = schema.replace('validNumericText = function (...a) { return ctx.validNumericText(...a); };\n', '');
  schema = schema.replace('migrateConstraints = function (...a) { return ctx.migrateConstraints(...a); };\n', '');
  // 注册期 open() 会调 migrateConstraints->createTriggers, ctx 赋值须提前(原靠函数提升)
  if (!schema.includes('  function open() {')) throw new Error('schema open() not found');
  schema = schema.replace('  function open() {', '  ctx.createTriggers = createTriggers;\n  function open() {', 1);
  const fwdAnchor = 'const validateDbFile = (...a) => ctx.validateDbFile(...a);';
  if (!schema.includes(fwdAnchor)) throw new Error('schema fwd anchor not found');
  schema = schema.replace(fwdAnchor, fwdAnchor +
    '\nconst migrateConstraints = (...a) => ctx.migrateConstraints(...a);');
  fs.writeFileSync(schemaPath, schema);
  const dbPath = path.join(DST, 'database/db.js');
  let db = fs.readFileSync(dbPath, 'utf8');
  const anchor = "require('./schema/schema-open.js')(ctx);";
  if (!db.includes(anchor)) throw new Error('db.js schema require not found');
  db = db.replace(anchor, "require('./migrations/migrate-constraints.js')(ctx);\n" + anchor);
  fs.writeFileSync(dbPath, db);
  manifest.migrations = { file: 'database/migrations/migrate-constraints.js', lines: mig.split('\n').length };
}

/* ---- INDEX 更新: products/supply/kitchen ---- */
function fnIndex() {
  const map = {};
  for (const rel of newModules) {
    const src = fs.readFileSync(path.join(rDst, rel), 'utf8');
    for (const m of src.matchAll(/^function ([A-Za-z0-9_$]+)/gm)) (map[m[1]] = map[m[1]] || []).push(rel);
  }
  return map;
}
const fns = fnIndex();
function indexMd(title, note, pred) {
  const names = Object.keys(fns).filter(pred).sort();
  return '# ' + title + '\n\n' + note + '\n\n共 ' + names.length + ' 个函数:\n\n' +
    names.map(n => '- `' + n + '` — ' + fns[n].join(', ')).join('\n') + '\n';
}
fs.writeFileSync(path.join(rDst, 'modules/supply/INDEX.md'), indexMd('供应链 supply',
  '独立文件: `supply.js`(sp 核心/页面/弹窗全段), 原 25-supply-security.js 供应链段整段抽出, loader 顺序不变。其余供应相关函数散在库存/协作模块, 见下表。',
  n => /^sp[A-Z]/.test(n) || /supplier|supply/i.test(n)));
fs.writeFileSync(path.join(rDst, 'modules/kitchen/INDEX.md'), indexMd('后厨 kitchen',
  '独立文件: `kds-sync.js`(KDS 事件同步/局域网桥), 原 02-login-cloud-kds.js 第二段整段抽出, loader 顺序不变。其余 kds 函数见下表。',
  n => /^kds/i.test(n) || /kitchen/i.test(n)));
fs.writeFileSync(path.join(rDst, 'modules/products/INDEX.md'), indexMd('商品 products',
  '商品/菜品函数无连续整段(散在收银/设置/共享模块与补丁层), 强行抽出会改定义顺序, 故不抽文件; 下表为函数->文件索引, 按表定位。',
  n => /dish|menuPool|goods/i.test(n)));

manifest.totalFiles = 0;
(function count(d) { for (const n of fs.readdirSync(d)) { const p = path.join(d, n);
  if (fs.statSync(p).isDirectory()) count(p); else manifest.totalFiles++; } })(DST);
fs.writeFileSync(path.join(__dirname, 'manifest.json'), JSON.stringify(manifest, null, 1));
const split = manifest.modules.filter(m => m.parts > 1);
console.log('modules', modules.length, '-> loader entries', newModules.length, 'deferAfter', deferAfter);
console.log('split files', split.length, 'parts', split.reduce((a, m) => a + m.parts, 0));
console.log('concatExact false:', split.filter(m => m.concatExact === false).map(m => m.file).join(',') || 'none');
console.log('css split', manifest.css.length, 'total app files', manifest.totalFiles);
split.forEach(m => console.log(m.file, m.lines, '->', m.parts, 'parts max', Math.max(...m.partFiles.map(p => p.lines))));
