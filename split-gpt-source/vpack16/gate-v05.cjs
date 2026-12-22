'use strict';
/* V05 gate: function omission/duplication mapping for split-gpt tree.
   Depth-aware function-declaration extraction (strings/comments stripped).
   Originals: tracked vpack13/original/*.js; renderer vs deep2 map CSV in pack.
   Relative paths only. Overrides for neg-test copies: V05_PACK_ROOT/V05_SPLIT_ROOT */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const PACK = process.env.V05_PACK_ROOT ? path.resolve(process.env.V05_PACK_ROOT) : __dirname;
const SPLIT = process.env.V05_SPLIT_ROOT ? path.resolve(process.env.V05_SPLIT_ROOT) : path.join(PACK, '..');
const APP = path.join(SPLIT, 'app');
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log('PASS', n); } else { fail++; console.log('FAIL', n, x === undefined ? '' : JSON.stringify(x).slice(0, 500)); } };
function walk(d, o = []) { for (const n of fs.readdirSync(d).sort()) { const p = path.join(d, n); fs.statSync(p).isDirectory() ? walk(p, o) : o.push(p); } return o; }
function strip(s) {
  return s.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' '))
    .replace(/\/\/[^\n]*/g, m => ' '.repeat(m.length))
    .replace(/'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`/g, m => m.replace(/[^\n]/g, ' '));
}
function fns(file) {
  const s = strip(fs.readFileSync(file, 'utf8')); const out = []; let depth = 0;
  const re = /[{}]|\bfunction\s*\*?\s*([A-Za-z_$][\w$]*)\s*\(/g; let m;
  while (m = re.exec(s)) {
    if (m[0] === '{') depth++; else if (m[0] === '}') depth--;
    else out.push({ name: m[1], depth, line: s.slice(0, m.index).split('\n').length });
  }
  return out;
}
const js = walk(APP).filter(f => f.endsWith('.js'));
const inv = [];
for (const f of js) for (const x of fns(f)) inv.push({ name: x.name, file: path.relative(APP, f).split(path.sep).join('/'), line: x.line, depth: x.depth });
inv.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line || a.name.localeCompare(b.name));
const byDomain = {};
for (const r of inv) { const d = r.file.split('/')[0]; byDomain[d] = (byDomain[d] || 0) + 1; }
console.log('INVENTORY files=' + js.length + ' functions=' + inv.length + ' unique=' + new Set(inv.map(r => r.name)).size + ' byDomain=' + JSON.stringify(byDomain));
ok('js files 183', js.length === 183, js.length);
const csv = fs.readFileSync(path.join(SPLIT, 'domain-manifest.csv'), 'utf8').trim().split('\n').slice(1);
ok('domain manifest covers all js', csv.length === js.length, [csv.length, js.length]);
const loader = fs.readFileSync(path.join(APP, 'renderer/app/loader.js'), 'utf8');
const mods = [...loader.match(/var MODULES=\[(.*?)\];/s)[1].matchAll(/"([^"]+)"/g)].map(x => x[1]);
ok('loader entries exist ' + mods.length, mods.every(m => fs.existsSync(path.join(APP, 'renderer', m))),
  mods.filter(m => !fs.existsSync(path.join(APP, 'renderer', m))));

/* committed inventory CSV must equal recomputation exactly */
const invCsv = 'name,file,line,depth\n' + inv.map(r => [r.name, r.file, r.line, r.depth].join(',')).join('\n') + '\n';
const committed = fs.readFileSync(path.join(PACK, 'function-inventory.csv'), 'utf8');
ok('function-inventory.csv exact recompute rows=' + inv.length, committed === invCsv,
  { committedSha: crypto.createHash('sha256').update(committed).digest('hex'), recomputedSha: crypto.createHash('sha256').update(invCsv).digest('hex') });

/* duplicates: top-level (depth 0) per domain */
function topDup(domain) {
  const m = {};
  for (const r of inv) if (r.depth === 0 && r.file.startsWith(domain + '/')) (m[r.name] = m[r.name] || []).push(r.file + ':' + r.line);
  return Object.entries(m).filter(([, v]) => v.length > 1).map(([k, v]) => k + ' x' + v.length).sort();
}
console.log('TOPDUP main=' + JSON.stringify(topDup('main')) + ' database=' + JSON.stringify(topDup('database')) + ' renderer=' + JSON.stringify(topDup('renderer')));
ok('top-level dup main only register(module-scoped)', JSON.stringify(topDup('main')) === JSON.stringify(['register x15']), topDup('main'));
ok('top-level dup database only register(module-scoped)', JSON.stringify(topDup('database')) === JSON.stringify(['register x14']), topDup('database'));
ok('top-level dup renderer only md5hex x2 (global override finding)', JSON.stringify(topDup('renderer')) === JSON.stringify(['md5hex x2']), topDup('renderer'));
const dupNames = {};
for (const r of inv) (dupNames[r.name] = dupNames[r.name] || []).push(r);
const dupList = Object.entries(dupNames).filter(([, v]) => v.length > 1);
console.log('DUPNAMES total=' + dupList.length + ' (mostly closure-scoped; see duplicates.csv)');
const dupCsv = 'name,count,locations\n' + dupList.sort((a, b) => a[0].localeCompare(b[0]))
  .map(([k, v]) => k + ',' + v.length + ',' + v.map(r => r.file + ':' + r.line + '@' + r.depth).join('|')).join('\n') + '\n';
ok('duplicates.csv exact recompute names=' + dupList.length, fs.readFileSync(path.join(PACK, 'duplicates.csv'), 'utf8') === dupCsv);

/* original vs split name sets */
function nameSet(files) { const s = new Set(); for (const f of files) for (const x of fns(f)) s.add(x.name); return s; }
const ORIG = path.join(SPLIT, 'vpack13', 'original');
const splitSet = d => nameSet(js.filter(f => path.relative(APP, f).split(path.sep)[0] === d));
function cmp(label, origFile, domain, expectMissing) {
  const a = nameSet([path.join(ORIG, origFile)]), b = splitSet(domain);
  const missing = [...a].filter(x => !b.has(x)).sort();
  const extra = [...b].filter(x => !a.has(x)).sort();
  console.log('CMP ' + label + ' origUnique=' + a.size + ' splitUnique=' + b.size + ' missing=' + JSON.stringify(missing) + ' extra=' + extra.length);
  ok(label + ' missing exactly ' + JSON.stringify(expectMissing), JSON.stringify(missing) === JSON.stringify(expectMissing), missing);
  return { missing, extra };
}
cmp('db.js->database', 'db.js', 'database', []);
const tools = cmp('tools-agent.js->tools-agent', 'tools-agent.js', 'tools-agent', []);
ok('tools-agent extra 0 (exact)', tools.extra.length === 0, tools.extra);
cmp('devices.js->main', 'devices.js', 'main', []);
cmp('main.js->main', 'main.js', 'main', ['baseVersion', 'fullFallback', 'hotRoot', 'initHotState']);
const hot = cmp('hot-update.js->main (known gap: not yet in split tree)', 'hot-update.js', 'main',
  ['downloadHot', 'downloadHotOnce', 'fetchHotManifest', 'hotDir', 'initHotState', 'isVer', 'loadHotState', 'markHotGood', 'markerFile', 'readBounded', 'readMarker', 'rollbackHot', 'sha256', 'stateOf', 'usablePrev', 'validateManifest', 'validFiles', 'verifyDir', 'writeMarker'].filter(x => x !== 'initHotState').sort());
const setup = cmp('setup-fallback.js->main (known gap: not yet in split tree)', 'setup-fallback.js', 'main',
  ['downloadSetup', 'downloadSetupOnce', 'fetchSetupManifest', 'isVer', 'probeAsset', 'readBounded', 'safeUrl', 'sha256', 'validateSetupManifest', 'verifyFile', 'writeAtomic'].sort());

/* renderer vs deep2 function map (committed copy in pack) */
const mapRows = fs.readFileSync(path.join(PACK, 'deep2-function-map.csv'), 'utf8').trim().split('\n').slice(1).map(l => l.split(','));
const mapNames = new Set(mapRows.map(r => r[0]));
const rendNames = splitSet('renderer');
const rMissing = [...mapNames].filter(x => !rendNames.has(x)).sort();
const rExtra = [...rendNames].filter(x => !mapNames.has(x)).sort();
console.log('RENDERER mapUnique=' + mapNames.size + ' splitUnique=' + rendNames.size + ' missing=' + rMissing.length + ' extra=' + rExtra.length);
console.log('RENDERER_MISSING ' + JSON.stringify(rMissing));
console.log('RENDERER_EXTRA ' + JSON.stringify(rExtra));
const missCsv = 'kind,name\n' + rMissing.map(n => 'missing_vs_deep2,' + n).join('\n') + '\n' + rExtra.map(n => 'extra_vs_deep2,' + n).join('\n') + '\n';
ok('renderer-vs-deep2.csv exact recompute missing=' + rMissing.length + ' extra=' + rExtra.length,
  fs.readFileSync(path.join(PACK, 'renderer-vs-deep2.csv'), 'utf8') === missCsv);

/* giant functions registry cross-check */
const giant = fs.readFileSync(path.join(SPLIT, 'giant-functions.csv'), 'utf8').trim().split('\n').slice(1).map(l => l.split(','));
const giantMissing = giant.filter(g => !inv.some(r => r.name === g[2] && r.file === g[1]));
ok('giant-functions registry all present ' + giant.length, giantMissing.length === 0, giantMissing);

/* hash manifests */
function checkManifest(name) {
  const rows = fs.readFileSync(path.join(PACK, name), 'utf8').trim().split('\n').slice(1).filter(Boolean);
  let bad = [];
  for (const row of rows) {
    const [rel, bytes, sha] = row.split(',');
    const p = path.join(PACK, rel);
    if (!fs.existsSync(p)) { bad.push(rel + ':missing'); continue; }
    const buf = fs.readFileSync(p);
    if (buf.length !== +bytes || crypto.createHash('sha256').update(buf).digest('hex') !== sha) bad.push(rel);
  }
  ok('hash manifest ' + name + ' rows=' + rows.length, bad.length === 0, bad);
}
checkManifest('HASHES.csv');
checkManifest('LOG-SHA256.csv');

console.log('NOTE boundary: function-declaration口径 only; arrow/assignment/method functions not counted; renderer original index.html not in repo, deep2 map used; hot-update/setup-fallback not yet in split tree (known gap above); headless, not real-device');
console.log('RESULT ' + (fail ? 'FAIL' : 'PASS') + ' pass=' + pass + ' fail=' + fail);
process.exit(fail ? 1 : 0);
