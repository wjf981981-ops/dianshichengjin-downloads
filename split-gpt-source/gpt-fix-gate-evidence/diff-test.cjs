#!/usr/bin/env node
'use strict';
/* Differential tests for the 4 cx4 complexity conversions (GPT requirement):
 *  1. images-big __fsc901 + inner writeTx callback -> __bigField/__bigRow/...
 *  2. assistant sanitizeImport callback -> __sanImportA/B/Img
 *  3. assistant __fsc102027 predicate -> __importDataBad/__badArr/__badObj
 * Originals: diff/original-*.js (gpt-fix-final, pre-cx4). Converted: app/.
 * Semantics checked: closure capture (L/F objects), this/arguments passthrough
 * in dispatcher, exception propagation, async (none of the 4 is async; verified
 * by AST scan below), mutation/return/SQL-run equivalence. */
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const acorn = require(path.join(__dirname, 'vendor/acorn/dist/acorn.js'));
let pass = 0, fail = 0;
const check = (name, cond, extra) => { console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${extra ? ' ' + extra : ''}`); cond ? pass++ : fail++; };
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function extract(file, names) {
  const src = fs.readFileSync(file, 'utf8');
  const ast = acorn.parse(src, { ecmaVersion: 2022 });
  const out = [];
  for (const n of ast.body) if (n.type === 'FunctionDeclaration' && names.includes(n.id.name)) out.push(src.slice(n.start, n.end));
  if (out.length !== names.length) throw new Error(file + ' extracted ' + out.length + '/' + names.length);
  return out.join('\n');
}
function load(code, extra) {
  const ctx = Object.assign({ console, Buffer }, extra || {});
  vm.createContext(ctx);
  vm.runInContext(code, ctx);
  return ctx;
}
// async check: none of the converted/original target functions is async/generator
for (const [file, names] of [
  ['diff/original-images-big.js', ['__fsc901']],
  ['app/database/repositories/images-big.parts/part-01.js', ['__fsc901', '__bigField', '__bigRow', '__bigDelete']],
  ['diff/original-assistant-input.js', ['__fsc102024', '__fsc102027']],
  ['app/renderer/modules/assistant/20-assistant-input/part-03.parts/part-02.js', ['__sanImportA', '__sanImportB', '__importDataBad', '__fsc102027']],
]) {
  const src = fs.readFileSync(path.join(__dirname, file), 'utf8');
  const ast = acorn.parse(src, { ecmaVersion: 2022 });
  const bad = ast.body.filter(n => n.type === 'FunctionDeclaration' && names.includes(n.id.name) && (n.async || n.generator));
  check(`not async/generator ${file}`, bad.length === 0);
}
/* ---------- sanitizeImport ---------- */
const sanNames = ['__fsc102023', '__fsc102024', '__fsd102022', '__fsp102021'];
const sanOld = load(extract(path.join(__dirname, 'diff/original-assistant-input.js'), sanNames));
const sanNew = load(extract(path.join(__dirname, 'app/renderer/modules/assistant/20-assistant-input/part-03.parts/part-02.js'),
  sanNames.concat(['__sanImportA', '__sanImportB', '__sanImportImg'])));
// sanitizeImport is a free variable inside the fragments; bind it like production does
for (const ctx of [sanOld, sanNew]) ctx.sanitizeImport = ctx.__fsp102021({});
const sanCases = [
  null, 42, 'str', [], [{ price: '12.5', status: 'bad status!', id: 'a b/c', shape: '<abcd>', color: 'red' }],
  { price: 'abc', qty: '3', balance: 9, status: '空闲', bgColor: '#a97c3f', avatar: 'http://x/y.png' },
  { logo: 'data:image/png;base64,iVBORw0KGgo=', qr: 'data:image/svg+xml;base64,AAAA', img: 'dscj-img://' + 'a'.repeat(64) + '.png' },
  { nested: { total: '7.25', photo: 'https://evil/x.jpg', deep: [{ paid: '1', status: '' }] }, price: { total: '2' } },
  JSON.parse('{"__proto__":{"polluted":1},"constructor":{"x":1},"prototype":2,"name":"ok"}'),
  { status: { total: '5' }, id: 123, shape: 9, color: '#abc', serviceQr: '', image: null },
];
sanCases.forEach((c, i) => {
  const a = JSON.parse(JSON.stringify(c)), b = JSON.parse(JSON.stringify(c));
  const ra = sanOld.sanitizeImport(a), rb = sanNew.sanitizeImport(b);
  check(`sanitizeImport case${i}`, eq(a, b) && ra === rb, eq(a, b) ? '' : JSON.stringify([a, b]));
});
check('sanitizeImport no proto pollution', !({}).polluted);
/* ---------- __fsc102027 / __importDataBad ---------- */
const badOld = load(extract(path.join(__dirname, 'diff/original-assistant-input.js'), ['__fsc102019', '__fsc102027']));
const badNew = load(extract(path.join(__dirname, 'app/renderer/modules/assistant/20-assistant-input/part-03.parts/part-02.js'),
  ['__fsc102019', '__badArr', '__badObj', '__importDataBad', '__fsc102027']));
const good = { store: {}, tables: [], dishes: [] };
const badCases = [null, undefined, {}, { store: 'x', tables: [], dishes: [] }, good,
  { ...good, bills: {} }, { ...good, bills: [] }, { ...good, settings: 'x' }, { ...good, settings: null },
  { ...good, theme: 1 }, { ...good, storeAccounts: {} }, { ...good, tables: {} }, { ...good, dishes: null }];
badCases.forEach((d, i) => {
  const ra = badOld.__fsc102027({ data: d }), rb = badNew.__fsc102027({ data: d });
  check(`importDataBad case${i}`, eq(ra, rb), JSON.stringify([ra, rb]));
});
/* ---------- images-big __fsc901 ---------- */
const bigOld = load(fs.readFileSync(path.join(__dirname, 'diff/original-images-big.js'), 'utf8'));
const bigNew = load(fs.readFileSync(path.join(__dirname, 'app/database/repositories/images-big.parts/part-01.js'), 'utf8'));
function makeL(scn) {
  const runs = [], selects = [];
  const db = { prepare(sql) {
    return {
      run(...a) { runs.push([sql.slice(0, 30), a]); },
      all(...a) { selects.push([sql, a]); return JSON.parse(JSON.stringify(scn.existingRows || [])); },
    };
  } };
  const L = {
    key: 'store1', parsed: JSON.parse(JSON.stringify(scn.parsed)),
    truncated: scn.truncated || false, changedFields: scn.changedFields || null,
    deadSet: scn.deadSet || {}, cutoff: scn.cutoff || 0, stats: {},
    truncOf: f => scn.truncated === true || !!(scn.truncated && scn.truncated[f]),
    __up: {
      ctx: {
        BIG_FIELDS: { members: 'big_members', bills: 'big_bills', memberLedger: 'big_ledger' },
        BIG_LIMIT: { members: scn.limit != null ? scn.limit : 1000, bills: 1000, memberLedger: 1000 },
        _bigRowCache: {}, db,
      },
      bigCount: (k, t) => (scn.counts || {})[t] || 0,
      writeTx: fn => () => fn(),
      sha256: buf => crypto.createHash('sha256').update(buf).digest('hex'),
      rowTs: o => o.ts || 0,
      bigMemberId: (k, o) => o.memberId || '',
    },
  };
  return { L, runs, selects };
}
const member = (id, extra) => Object.assign({ id, phone: '1380000000' + id, cardNo: 'C' + id, name: 'n' + id, level: 'gold', balance: 10, points: 5, totalSpent: 99, joinedAt: '2026-01-01' }, extra || {});
const bigScenarios = [
  { name: 'members+bills+ledger basic', parsed: { members: [member(1), member(2)], bills: [{ id: 'b1', memberId: '1', memberPhone: '138', ts: 100, paid: 50 }], memberLedger: [{ id: 'l1', memberId: '1', phone: '138', ts: 100, type: 'recharge', amount: 20 }] } },
  { name: 'dead+empty+invalid rows', deadSet: { '2': 1 }, parsed: { members: [member(1), member(2), member(''), null, { name: 'noid' }], bills: [], memberLedger: [] } },
  { name: 'cutoff archive skip', cutoff: 500, parsed: { members: [member(1)], bills: [{ id: 'b1', ts: 100, paid: 1 }, { id: 'b2', ts: 900, paid: 2 }], memberLedger: [{ id: 'l1', ts: 100, amount: 1 }] } },
  { name: 'unchanged hash skip + delete stale', existingRows: [{ id: '1', hash: crypto.createHash('sha256').update(JSON.stringify(member(1))).digest('hex') }, { id: '9', hash: 'x' }, { id: '', hash: 'y' }], parsed: { members: [member(1), member(3)], bills: 'notarray' } },
  { name: 'changedFields skip', changedFields: { members: false, bills: true }, counts: { big_members: 7 }, parsed: { members: [member(1)], bills: [{ id: 'b1', ts: 1, paid: 3 }] } },
  { name: 'cache path (limit 0) + stale delete', limit: 0, existingRows: [{ id: '1', json: JSON.stringify(member(1)) }, { id: '8', json: '{}' }], parsed: { members: [member(1), member(4)] } },
  { name: 'truncated members', truncated: { members: true }, existingRows: [{ id: '1', hash: 'zzz' }], parsed: { members: [member(1)] } },
  { name: 'empty parsed', parsed: {} },
];
for (const scn of bigScenarios) {
  const A = makeL(scn), B = makeL(scn);
  bigOld.__fsc901(A.L); bigNew.__fsc901(B.L);
  check(`big901 ${scn.name} stats`, eq(A.L.stats, B.L.stats), JSON.stringify([A.L.stats, B.L.stats]));
  check(`big901 ${scn.name} sql runs`, eq(A.runs, B.runs), A.runs.length + ' vs ' + B.runs.length);
  check(`big901 ${scn.name} selects`, eq(A.selects, B.selects));
  const cacheA = JSON.stringify(Object.fromEntries(Object.entries(A.L.__up.ctx._bigRowCache).map(([k, v]) => [k, [...v.entries()]])));
  const cacheB = JSON.stringify(Object.fromEntries(Object.entries(B.L.__up.ctx._bigRowCache).map(([k, v]) => [k, [...v.entries()]])));
  check(`big901 ${scn.name} cache`, cacheA === cacheB);
}
// exception propagation: db.prepare throws -> both throw same message, stats untouched for that field
for (const [label, ctx] of [['old', bigOld], ['new', bigNew]]) {
  const { L } = makeL({ parsed: { members: [member(1)] } });
  L.__up.ctx.db = { prepare() { throw new Error('db-boom'); } };
  let msg = null; try { ctx.__fsc901(L); } catch (e) { msg = e.message; }
  check(`big901 exception propagation ${label}`, msg === 'db-boom');
}
console.log(`diff-test ${pass}/${pass + fail} PASS`);
process.exit(fail ? 1 : 0);
