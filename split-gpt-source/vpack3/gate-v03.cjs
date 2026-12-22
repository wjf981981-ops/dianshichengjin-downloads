'use strict';
/* V03 equivalence gate. Usage: node vpack3/gate-v03.cjs [split-gpt-source-dir]
   Base = split-deep2 app (reference hashes in V03-reference.csv, embedded).
   Checks, any failure => exit 1:
   1. Every app file matches its reference relation/hash; no unexplained/extra/missing.
   2. products-origin files: replacing each pointer comment with the verbatim
      extracted function text (length+sha256 pinned in V03-functions.csv)
      reconstructs the deep2 origin file byte-for-byte (sha256 equal).
   3. products from-* files: header + verbatim function texts joined by newline.
   4. loader: MODULES = deep2 list with each from-* inserted immediately before
      its origin; defer index = patch-01 position; rest of loader text identical
      to deep2 after restoring MODULES line and defer number (sha256 equal).
   5. multi-machine entry + 4 parts + CTX.md match pinned hashes (behavior
      equivalence by probe-db/probe-equiv, NOT byte equality - disclosed).
   6. All loader entries exist on disk; all app JS parses (vm.Script). */
const fs = require('fs'), path = require('path'), crypto = require('crypto'), vm = require('vm');
const ROOT = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const APP = path.join(ROOT, 'app');
const sha256 = b => crypto.createHash('sha256').update(b).digest('hex');
let fail = 0;
const bad = m => { fail++; console.log('FAIL', m); };
function walk(d, base, out) {
  for (const n of fs.readdirSync(d).sort()) {
    const p = path.join(d, n), rel = base ? base + '/' + n : n;
    if (fs.statSync(p).isDirectory()) walk(p, rel, out); else out.push(rel);
  } return out;
}
const ref = fs.readFileSync(path.join(__dirname, 'V03-reference.csv'), 'utf8').trim().split('\n').slice(1)
  .map(l => { const [p, relation, db, dsha, gb, gsha] = l.split(','); return { p, relation, db, dsha, gb, gsha }; });
const actual = walk(APP, '', []);
const refSet = new Set(ref.map(r => r.p));
for (const f of actual) if (!refSet.has(f)) bad('extra app file ' + f);
const relCounts = {};
for (const r of ref) {
  relCounts[r.relation] = (relCounts[r.relation] || 0) + 1;
  if (!r.gsha) { bad('reference expects missing file ' + r.p); continue; }
  const fp = path.join(APP, r.p);
  if (!fs.existsSync(fp)) { bad('missing ' + r.p); continue; }
  const b = fs.readFileSync(fp);
  if (b.length !== +r.gb || sha256(b) !== r.gsha) bad('hash mismatch ' + r.p);
  if (r.relation === 'identical' && r.dsha !== r.gsha) bad('identical relation hash differs ' + r.p);
}
console.log('reference_files=' + ref.length + ' actual_app_files=' + actual.length +
  ' relations=' + JSON.stringify(relCounts));
/* products reconstruction */
const fns = fs.readFileSync(path.join(__dirname, 'V03-functions.csv'), 'utf8').trim().split('\n').slice(1)
  .map(l => { const [name, origin, from, bytes, chars, sha] = l.split(','); return { name, origin, from, bytes: +bytes, chars: +chars, sha }; });
const byOrigin = {}, byFrom = {};
for (const f of fns) { (byOrigin[f.origin] = byOrigin[f.origin] || []).push(f); (byFrom[f.from] = byFrom[f.from] || []).push(f); }
const fnText = {};
for (const [from, list] of Object.entries(byFrom)) {
  const src = fs.readFileSync(path.join(APP, from), 'utf8');
  const origin = list[0].origin.replace(/^renderer\//, '');
  let expect = '/* split-gpt products 抽取: 原 ' + origin +
    ' 顶层函数逐字移入, loader 中紧贴原文件之前加载, 定义时点不晚于原版 */\n';
  list.forEach((f, i) => {
    const start = src.indexOf('function ' + f.name + '(');
    if (start < 0) { bad('function missing in from-file ' + f.name); return; }
    const text = src.slice(start, start + f.chars);
    if (Buffer.byteLength(text) !== f.bytes || sha256(Buffer.from(text)) !== f.sha)
      bad('function text hash mismatch ' + f.name);
    fnText[f.name] = text;
    expect += (i ? '\n' : '') + text;
  });
  expect += '\n';
  if (src !== expect) bad('from-file structure mismatch ' + from);
}
let reconstructed = 0;
for (const [origin, list] of Object.entries(byOrigin)) {
  let src = fs.readFileSync(path.join(APP, origin), 'utf8');
  for (const f of list) {
    const pointer = '/* split-gpt: ' + f.name + ' 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */';
    if (!src.includes(pointer)) { bad('pointer missing ' + f.name + ' in ' + origin); continue; }
    src = src.replace(pointer, () => fnText[f.name]);
  }
  const r = ref.find(x => x.p === origin);
  if (sha256(Buffer.from(src)) !== r.dsha) bad('reconstruction != deep2 origin ' + origin);
  else reconstructed++;
}
console.log('products_functions=' + fns.length + ' origins_reconstructed_byte_exact=' +
  reconstructed + '/' + Object.keys(byOrigin).length);
/* loader equivalence */
const loaderRef = JSON.parse(fs.readFileSync(path.join(__dirname, 'V03-loader-deep2.json'), 'utf8'));
const loader = fs.readFileSync(path.join(APP, 'renderer/app/loader.js'), 'utf8');
const mods = [...loader.match(/var MODULES=\[(.*?)];/s)[1].matchAll(/"([^"]+)"/g)].map(x => x[1]);
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8'));
const expectMods = [...loaderRef.deep2_modules];
for (const x of manifest.productsExtracted) {
  const idx = expectMods.indexOf(x.file);
  if (idx < 0) { bad('origin not in deep2 loader ' + x.file); continue; }
  expectMods.splice(idx, 0, x.out);
}
if (JSON.stringify(mods) !== JSON.stringify(expectMods)) bad('loader MODULES != deep2 + insertions');
const patchIdx = mods.findIndex(m => /patch-01/.test(m));
const defer = +loader.match(/if\(i===(\d+)&&/)[1];
if (defer !== patchIdx) bad('defer index ' + defer + ' != patch-01 index ' + patchIdx);
const restored = loader
  .replace(/var MODULES=\[.*?\];/s, 'var MODULES=[' + loaderRef.deep2_modules.map(m => '"' + m + '"').join(', ') + '];')
  .replace(/if\(i===\d+&&/, 'if(i===' + loaderRef.deep2_defer_index + '&&');
if (sha256(Buffer.from(restored)) !== loaderRef.deep2_loader_sha256)
  bad('loader restored != deep2 loader');
console.log('loader_entries=' + mods.length + ' deep2_entries=' + loaderRef.deep2_modules.length +
  ' defer=' + defer + ' loader_restored_byte_exact=' +
  (sha256(Buffer.from(restored)) === loaderRef.deep2_loader_sha256));
for (const m of mods)
  if (!fs.existsSync(path.join(APP, 'renderer', m))) bad('loader entry missing on disk ' + m);
let jsCount = 0;
for (const f of actual.filter(f => f.endsWith('.js'))) {
  jsCount++;
  try { new vm.Script(fs.readFileSync(path.join(APP, f), 'utf8'), { filename: f }); }
  catch (e) { bad('syntax ' + f + ' ' + e.message); }
}
console.log('app_js_syntax_parsed=' + jsCount);
console.log(fail === 0 ? 'RESULT PASS' : 'RESULT FAIL fail=' + fail);
process.exit(fail ? 1 : 0);
