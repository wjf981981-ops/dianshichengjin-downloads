'use strict';
/* Build vpack3: V02 Git-tree full blob verification + V03 equivalence gate.
   Inputs (local, read-only): staging/split-gpt-source (= e465 tree), git-tree.json
   (API enumeration at fixed SHA), ../split-deep2/app (V03 reference base). */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { spawnSync } = require('child_process');
const HERE = __dirname;
const ROOT = path.join(HERE, 'staging/split-gpt-source');
const VP = path.join(ROOT, 'vpack3');
const DEEP2 = path.join(HERE, '..', 'split-deep2', 'app');
const SHA = 'e46578316a2ebb0284f266695431d40e961e3352';
const sha256 = b => crypto.createHash('sha256').update(b).digest('hex');
const blobSha = b => crypto.createHash('sha1').update(Buffer.concat([Buffer.from('blob ' + b.length + '\0'), b])).digest('hex');
function walk(d, base, out) {
  for (const n of fs.readdirSync(d).sort()) {
    const p = path.join(d, n), rel = base ? base + '/' + n : n;
    if (fs.statSync(p).isDirectory()) walk(p, rel, out); else out.push(rel);
  } return out;
}
fs.rmSync(VP, { recursive: true, force: true });
fs.mkdirSync(path.join(VP, 'logs'), { recursive: true });
const W = (rel, c) => fs.writeFileSync(path.join(VP, rel), c);

/* ---------- V02: actual Git tree at fixed SHA ---------- */
const tree = JSON.parse(fs.readFileSync(path.join(HERE, 'git-tree.json'), 'utf8'));
if (tree.commit !== SHA) throw new Error('tree commit mismatch');
W('git-tree-e465.csv', 'path,size,blob_sha1\n' + tree.files.map(f =>
  [f.path.replace(/^split-gpt-source\//, ''), f.size, f.sha].join(',')).join('\n') + '\n');
W('git-dirs-e465.csv', 'path,tree_sha1\n' + tree.dirs.map(d =>
  [d.path.replace(/^split-gpt-source\//, ''), d.sha].join(',')).join('\n') + '\n');
W('enumerate-tree.cjs', fs.readFileSync(path.join(HERE, 'enumerate-tree.cjs')));

W('verify-v02-tree.cjs', `'use strict';
/* V02 Git-tree full blob verification. Usage: node vpack3/verify-v02-tree.cjs [split-gpt-source-dir]
   Fixed commit ${SHA}. git-tree-e465.csv = actual GitHub tree enumeration at that
   commit (every file: size + blob sha1, incl. vpack2/HASHES-ALL.csv itself).
   Recomputes bytes/sha256/git-blob of every listed file from disk and cross-checks
   vpack2/HASHES-ALL.csv sha256 column. Extra files allowed only under vpack3/
   (added after the fixed commit). Any missing/extra/mismatch => exit 1. */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const sha256 = b => crypto.createHash('sha256').update(b).digest('hex');
const blobSha = b => crypto.createHash('sha1')
  .update(Buffer.concat([Buffer.from('blob ' + b.length + '\\0'), b])).digest('hex');
function walk(d, base, out) {
  for (const n of fs.readdirSync(d).sort()) {
    if (n === '.git') continue;
    const p = path.join(d, n), rel = base ? base + '/' + n : n;
    if (fs.statSync(p).isDirectory()) walk(p, rel, out); else out.push(rel);
  } return out;
}
const rows = fs.readFileSync(path.join(__dirname, 'git-tree-e465.csv'), 'utf8')
  .trim().split('\\n').slice(1).map(l => { const i = l.lastIndexOf(','), j = l.lastIndexOf(',', i - 1);
    return { p: l.slice(0, j), size: +l.slice(j + 1, i), blob: l.slice(i + 1) }; });
const hashes = {};
for (const l of fs.readFileSync(path.join(ROOT, 'vpack2/HASHES-ALL.csv'), 'utf8').trim().split('\\n').slice(1)) {
  const [p, bytes, sha, blob] = l.split(','); hashes[p] = { bytes: +bytes, sha, blob };
}
let missing = 0, sizeMismatch = 0, blobMismatch = 0, shaMismatch = 0, dup = 0;
const seen = new Set();
for (const r of rows) {
  if (seen.has(r.p)) { dup++; console.log('DUPLICATE', r.p); } seen.add(r.p);
  const fp = path.join(ROOT, r.p);
  if (!fs.existsSync(fp)) { missing++; console.log('MISSING', r.p); continue; }
  const b = fs.readFileSync(fp);
  if (b.length !== r.size) { sizeMismatch++; console.log('SIZE-MISMATCH', r.p, b.length, r.size); }
  if (blobSha(b) !== r.blob) { blobMismatch++; console.log('BLOB-MISMATCH', r.p); }
  const h = hashes[r.p];
  if (h && (h.bytes !== b.length || h.sha !== sha256(b) || h.blob !== r.blob)) {
    shaMismatch++; console.log('HASHES-ALL-MISMATCH', r.p);
  }
}
const actual = walk(ROOT, '', []);
const extra = actual.filter(f => !seen.has(f) && !f.startsWith('vpack3/'));
const hashesCovered = rows.filter(r => hashes[r.p]).length;
console.log('V02-TREE commit=${SHA}');
console.log('tree_files=' + rows.length + ' tree_bytes=' + rows.reduce((s, r) => s + r.size, 0));
console.log('missing=' + missing + ' duplicate=' + dup + ' size_mismatch=' + sizeMismatch +
  ' blob_mismatch=' + blobMismatch + ' hashes_all_mismatch=' + shaMismatch + ' extra_outside_vpack3=' + extra.length);
console.log('hashes_all_rows_covered_by_tree=' + hashesCovered + '/' + Object.keys(hashes).length +
  ' tree_only=' + (rows.length - hashesCovered) + ' (vpack2/HASHES-ALL.csv itself)');
const pass = rows.length === 315 && missing === 0 && dup === 0 && sizeMismatch === 0 &&
  blobMismatch === 0 && shaMismatch === 0 && extra.length === 0;
console.log(pass ? 'RESULT PASS' : 'RESULT FAIL');
process.exit(pass ? 0 : 1);
`);

/* ---------- V03: equivalence gate vs split-deep2 base ---------- */
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8'));
const gptApp = path.join(ROOT, 'app');
const deepFiles = walk(DEEP2, '', []), gptFiles = walk(gptApp, '', []);
const originSet = new Set(manifest.productsExtracted.map(x => 'renderer/' + x.file));
const refRows = ['path,relation,deep2_bytes,deep2_sha256,splitgpt_bytes,splitgpt_sha256'];
const counts = {};
for (const f of [...new Set([...deepFiles, ...gptFiles])].sort()) {
  const inD = deepFiles.includes(f), inG = gptFiles.includes(f);
  const dB = inD ? fs.readFileSync(path.join(DEEP2, f)) : null;
  const gB = inG ? fs.readFileSync(path.join(gptApp, f)) : null;
  let rel;
  if (inD && inG && sha256(dB) === sha256(gB)) rel = 'identical';
  else if (originSet.has(f)) rel = 'products-origin';
  else if (f === 'renderer/app/loader.js') rel = 'loader';
  else if (f === 'renderer/modules/products/INDEX.md') rel = 'products-index';
  else if (f === 'database/repositories/multi-machine.js') rel = 'multi-machine-entry';
  else if (!inD && /renderer\/modules\/products\/from-/.test(f)) rel = 'products-extracted';
  else if (!inD && /database\/repositories\/mm-/.test(f)) rel = 'multi-machine-part';
  else if (!inD && f === 'database/CTX.md') rel = 'ctx-doc';
  else rel = 'UNEXPLAINED';
  counts[rel] = (counts[rel] || 0) + 1;
  refRows.push([f, rel, dB ? dB.length : '', dB ? sha256(dB) : '', gB ? gB.length : '', gB ? sha256(gB) : ''].join(','));
}
if (counts.UNEXPLAINED) throw new Error('unexplained diffs: ' + counts.UNEXPLAINED);
W('V03-reference.csv', refRows.join('\n') + '\n');

/* extracted function table: name, origin, from-file, byte length, sha256 of verbatim text */
const fnRows = ['function,origin,from_file,text_bytes,text_chars,text_sha256'];
for (const x of manifest.productsExtracted) {
  const deepSrc = fs.readFileSync(path.join(DEEP2, 'renderer', x.file), 'utf8');
  const fromSrc = fs.readFileSync(path.join(gptApp, 'renderer', x.out), 'utf8');
  for (const name of x.functions) {
    // verbatim text = slice in deep2 origin; locate via from-file: text starts at 'function name'
    const start = fromSrc.indexOf('function ' + name + '(');
    if (start < 0) throw new Error('fn not in from-file ' + name);
    // length: next top-level function in from-file or EOF minus trailing newline; verify against deep2 substring
    let end = fromSrc.length;
    for (const other of x.functions) {
      if (other === name) continue;
      const i = fromSrc.indexOf('\nfunction ' + other + '(', start + 1);
      if (i > start && i + 1 < end) end = i + 1;
    }
    let text = fromSrc.slice(start, end);
    if (text.endsWith('\n')) text = text.slice(0, -1);
    if (!deepSrc.includes(text)) throw new Error('fn text not verbatim in deep2 origin: ' + name);
    fnRows.push([name, 'renderer/' + x.file, 'renderer/' + x.out,
      Buffer.byteLength(text), text.length, sha256(Buffer.from(text))].join(','));
  }
}
W('V03-functions.csv', fnRows.join('\n') + '\n');

/* loader reference: deep2 MODULES list */
const deepLoader = fs.readFileSync(path.join(DEEP2, 'renderer/app/loader.js'), 'utf8');
const deepMods = [...deepLoader.match(/var MODULES=\[(.*?)];/s)[1].matchAll(/"([^"]+)"/g)].map(x => x[1]);
W('V03-loader-deep2.json', JSON.stringify({
  deep2_modules: deepMods, deep2_loader_sha256: sha256(Buffer.from(deepLoader)),
  deep2_defer_index: +deepLoader.match(/if\(i===(\d+)&&/)[1],
}, null, 1) + '\n');

W('gate-v03.cjs', `'use strict';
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
const ref = fs.readFileSync(path.join(__dirname, 'V03-reference.csv'), 'utf8').trim().split('\\n').slice(1)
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
const fns = fs.readFileSync(path.join(__dirname, 'V03-functions.csv'), 'utf8').trim().split('\\n').slice(1)
  .map(l => { const [name, origin, from, bytes, chars, sha] = l.split(','); return { name, origin, from, bytes: +bytes, chars: +chars, sha }; });
const byOrigin = {}, byFrom = {};
for (const f of fns) { (byOrigin[f.origin] = byOrigin[f.origin] || []).push(f); (byFrom[f.from] = byFrom[f.from] || []).push(f); }
const fnText = {};
for (const [from, list] of Object.entries(byFrom)) {
  const src = fs.readFileSync(path.join(APP, from), 'utf8');
  const origin = list[0].origin.replace(/^renderer\\//, '');
  let expect = '/* split-gpt products 抽取: 原 ' + origin +
    ' 顶层函数逐字移入, loader 中紧贴原文件之前加载, 定义时点不晚于原版 */\\n';
  list.forEach((f, i) => {
    const start = src.indexOf('function ' + f.name + '(');
    if (start < 0) { bad('function missing in from-file ' + f.name); return; }
    const text = src.slice(start, start + f.chars);
    if (Buffer.byteLength(text) !== f.bytes || sha256(Buffer.from(text)) !== f.sha)
      bad('function text hash mismatch ' + f.name);
    fnText[f.name] = text;
    expect += (i ? '\\n' : '') + text;
  });
  expect += '\\n';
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
const mods = [...loader.match(/var MODULES=\\[(.*?)];/s)[1].matchAll(/"([^"]+)"/g)].map(x => x[1]);
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8'));
const expectMods = [...loaderRef.deep2_modules];
for (const x of manifest.productsExtracted) {
  const idx = expectMods.indexOf(x.file);
  if (idx < 0) { bad('origin not in deep2 loader ' + x.file); continue; }
  expectMods.splice(idx, 0, x.out);
}
if (JSON.stringify(mods) !== JSON.stringify(expectMods)) bad('loader MODULES != deep2 + insertions');
const patchIdx = mods.findIndex(m => /patch-01/.test(m));
const defer = +loader.match(/if\\(i===(\\d+)&&/)[1];
if (defer !== patchIdx) bad('defer index ' + defer + ' != patch-01 index ' + patchIdx);
const restored = loader
  .replace(/var MODULES=\\[.*?\\];/s, 'var MODULES=[' + loaderRef.deep2_modules.map(m => '"' + m + '"').join(', ') + '];')
  .replace(/if\\(i===\\d+&&/, 'if(i===' + loaderRef.deep2_defer_index + '&&');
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
`);

/* ---------- double-run both gates, raw logs ---------- */
function runTwice(name, args) {
  const outs = [];
  for (let run = 1; run <= 2; run++) {
    const r = spawnSync('node', args, { cwd: ROOT, encoding: 'utf8', timeout: 120000 });
    W(`logs/${name}-run${run}.log`,
      `$ node ${args.join(' ')}\nexit_code=${r.status}\n--- stdout ---\n${r.stdout || ''}--- stderr ---\n${r.stderr || ''}`);
    outs.push({ exit: r.status, out: r.stdout || '' });
    console.log(name, 'run' + run, 'exit', r.status);
    if (r.status !== 0) { console.log(r.stdout, r.stderr); throw new Error(name + ' failed'); }
  }
  if (outs[0].out !== outs[1].out) throw new Error(name + ' double-run stdout differs');
  return outs[0].out.trim().split('\n');
}
const v02 = runTwice('verify-v02-tree', ['vpack3/verify-v02-tree.cjs', '.']);
const v03 = runTwice('gate-v03', ['vpack3/gate-v03.cjs', '.']);

W('SUMMARY.json', JSON.stringify({
  fixed_commit: SHA, tree_files: tree.files.length, tree_dirs: tree.dirs.length,
  tree_bytes: tree.files.reduce((s, f) => s + f.size, 0),
  v02: v02, v03: v03, v03_relations: counts,
  products_functions: fnRows.length - 1,
  note: 'NO-GO maintained; evidence for GPT independent review, not a pass claim.',
}, null, 1) + '\n');

W('README-V02-V03.md', `# V02 Git Tree 全量 Blob 核验 + V03 等价门禁 (split-gpt-source/vpack3)

固定基准: wjf981981-ops/dianshichengjin-downloads main @ ${SHA} 的 split-gpt-source/
(315 文件 / 81 目录 / ${tree.files.reduce((s, f) => s + f.size, 0)} 字节)。本包 vpack3 随新 commit 推入, 不改基准一字节。

## V02 独立复算
\`\`\`
git clone https://github.com/wjf981981-ops/dianshichengjin-downloads.git
cd dianshichengjin-downloads && git checkout <含vpack3的新SHA>
git ls-tree -r ${SHA} split-gpt-source   # 与 vpack3/git-tree-e465.csv 逐项对 path/size/blob
node split-gpt-source/vpack3/verify-v02-tree.cjs split-gpt-source
# 期望: tree_files=315 missing=0 duplicate=0 size_mismatch=0 blob_mismatch=0
#       hashes_all_mismatch=0 extra_outside_vpack3=0 RESULT PASS
\`\`\`
git-tree-e465.csv 由 GitHub API 对固定 SHA 逐目录枚举生成(enumerate-tree.cjs 随包,
原始枚举日志 logs/enumerate-tree.log), 含 vpack2/HASHES-ALL.csv 自身的 blob,
闭合上一轮自引用缺口; verify 脚本同时交叉核 HASHES-ALL.csv 的 sha256 列。

## V03 等价门禁(基准 split-deep2, 参考哈希随包嵌入)
\`\`\`
node split-gpt-source/vpack3/gate-v03.cjs split-gpt-source
# 期望: RESULT PASS; 任一不等价 exit 1 并逐项打印 FAIL
\`\`\`
口径: app 271 文件逐项关系登记 V03-reference.csv(identical ${counts.identical} /
products-origin ${counts['products-origin']} / products-extracted ${counts['products-extracted']} /
loader 1 / products-index 1 / multi-machine-entry 1 / multi-machine-part ${counts['multi-machine-part']} / ctx-doc 1,
UNEXPLAINED 0)。products 42 函数逐字文本长度+sha256 钉在 V03-functions.csv,
指针替换重构 19 个 origin 与 deep2 原文件逐字节相等; loader 还原 deep2 逐字节相等。
multi-machine 四分是行为等价(probe-db 67/67 + probe-equiv, 见 vpack2 日志), 非逐字节, 如实标注。
deep2 与原可用版的等价链见 split-deep2-source/vpack/V03-diff.md(47 条目 46 逐字 + 05-i18n 例外探针等值)。

## 边界(如实)
内部 headless/静态验证, 非真机; 补丁大闭包/巨型函数内部未拆; 三版打包/真机/
真支付/真打印/双机/72h 未完成。正式放行维持 NO-GO, 待 GPT 以新 SHA 复核, 不自称通过。
双跑原始日志 logs/*-run1.log / *-run2.log(命令+exit_code+stdout+stderr, 双跑 stdout 一致)。
`);

W('REPORT-V02-V03.md', `# V02+V03 报告

- V02: 固定 ${SHA} Git tree 全量枚举 315 文件/81 目录, 逐文件 size+blob 复算,
  与 HASHES-ALL.csv sha256 交叉核, missing/duplicate/mismatch/extra 全 0, 双跑 RESULT PASS。
- V03: app 271 文件关系全登记 UNEXPLAINED 0; identical ${counts.identical};
  products 42 函数重构 19 origin 逐字节还原 deep2; loader 还原逐字节;
  multi-machine 行为等价非逐字节(标注)。门禁双跑 RESULT PASS, 不等价即 exit 1。
- 边界: NO-GO 维持, 待 GPT 复核新 SHA, 不自称通过。
`);
fs.copyFileSync(__filename, path.join(VP, 'build-vpack3.cjs'));
fs.copyFileSync(path.join(HERE, 'enumerate.log'), path.join(VP, 'logs/enumerate-tree.log'));
console.log('vpack3 files=' + walk(VP, '', []).length, 'relations=' + JSON.stringify(counts));
