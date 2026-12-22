'use strict';
/* 文件门禁90修复: 把 app 内 >500行 JS/HTML、>600行 CSS 拆到限以下。
   做法与现有 merges.json 一致: X.js -> X.parts/part-NN.js + merges 条目,
   build.cjs 拼接回原目标路径, loader/require 路径不变。
   - JS 切点只取顶层语句结束行 (acorn), 每块可独立解析, 拼接逐字节等于原文件。
   - 例外 i18n 数据数组 (单语句 516-803行): 语义拆 var/push 两段, 条目顺序不变,
     每块可独立解析 (拼接多一行闭合+一行 push 开头)。
   - waiter.html: 行边界拼接, 逐字节等于原文件。
   - 已在 *.parts 内的超限文件: 在同目录拆成多块并改父 merges 的 parts 列表。
   幂等性: 只处理仍超限的文件; 重跑无超限则无改动。 */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
function loadAcorn(){const c=[];if(process.env.ACORN_PATH)c.push(process.env.ACORN_PATH);
c.push('acorn');c.push(path.join(__dirname,'vendor/acorn/dist/acorn.js'));
for(const x of c){try{return require(x)}catch(_){}}
throw new Error('acorn not found; set ACORN_PATH')}
const acorn = loadAcorn();
const ROOT = __dirname, APP = path.join(ROOT, 'app');
const TARGET = 450; // JS/HTML 块目标行数 (<500 留余量)
const TARGET_CSS = 550;
const merges = JSON.parse(fs.readFileSync(path.join(ROOT, 'merges.json'), 'utf8'));
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const lineCount = t => t.split('\n').length - (t.endsWith('\n') ? 1 : 0);

function walk(d, out = []) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
}
// 按行切块: cuts 为每块的结束行号(1-based, 含), 返回 Buffer 数组, 拼接逐字节等于原文
function chunkByLines(buf, cuts) {
  const lines = buf.toString('utf8').split('\n');
  // 若原文以 \n 结尾, split 末尾多一个 ''; 拼回时靠 join 还原
  const chunks = []; let start = 0;
  for (const c of cuts) { chunks.push(lines.slice(start, c).join('\n') + '\n'); start = c; }
  if (start < lines.length) chunks.push(lines.slice(start).join('\n'));
  return chunks.filter(x => x.length).map(x => Buffer.from(x, 'utf8'));
}
// 顶层语句结束行集合
function stmtEndLines(src) {
  const ast = acorn.parse(src, { ecmaVersion: 2022 });
  const ends = new Set();
  let line = 1, scanned = 0;
  const lineOf = off => { while (scanned < off) { if (src[scanned] === '\n') line++; scanned++; } return line; };
  for (const s of ast.body) ends.add(lineOf(s.end));
  return [...ends].sort((a, b) => a - b);
}
// 贪心均衡切点: 块数 n=ceil(total/target), 每块尽量接近 total/n, 切点须在候选集内且块<=limit
function pickCuts(total, candidates, target, limit) {
  const n = Math.ceil(total / target), cuts = [];
  let start = 1;
  for (let i = 0; i < n - 1; i++) {
    const ideal = Math.round(total * (i + 1) / n);
    const remaining = total - start + 1;
    const mustCutBy = start + limit - 1;
    const cand = candidates.filter(c => c >= start && c <= mustCutBy && total - c >= 1);
    if (!cand.length) return null;
    // 选最接近 ideal 的, 但保证剩余行数能装进剩余块数
    const feasible = cand.filter(c => total - c <= limit * (n - i - 1));
    const pool = feasible.length ? feasible : cand;
    const cut = pool.reduce((a, b) => Math.abs(b - ideal) < Math.abs(a - ideal) ? b : a);
    cuts.push(cut); start = cut + 1;
    if (remaining <= limit) break;
  }
  return cuts;
}

const report = [];
const oversize = walk(APP)
  .filter(p => /\.(js|html|css)$/.test(p))
  .map(p => ({ p, rel: path.relative(APP, p), ext: path.extname(p) }))
  .map(o => ({ ...o, lines: lineCount(fs.readFileSync(o.p, 'utf8')) }))
  .filter(o => o.lines > (o.ext === '.css' ? 600 : 500))
  .sort((a, b) => a.rel.localeCompare(b.rel));
console.log('oversize before:', oversize.length);

for (const o of oversize) {
  const buf = fs.readFileSync(o.p), src = buf.toString('utf8');
  const limit = o.ext === '.css' ? 600 : 500;
  const target = o.ext === '.css' ? TARGET_CSS : TARGET;
  let chunks, mode;
  const isI18n = /05-i18n\/part-0[2-6]\.js$/.test(o.rel);
  if (isI18n) {
    // 单语句数据数组: header 行 + 条目行(每行一条) + 闭合行
    const lines = src.split('\n');
    const openIdx = lines.findIndex(l => /^(var I18N_EXTRA=\[|I18N_EXTRA\.push\()$/.test(l));
    const closeIdx = lines.findIndex((l, i) => i > openIdx && /^(\];|\);)$/.test(l));
    if (openIdx < 0 || closeIdx < 0) throw new Error('i18n shape unexpected: ' + o.rel);
    const head = lines.slice(0, openIdx + 1), entries = lines.slice(openIdx + 1, closeIdx);
    const close = lines[closeIdx], tail = lines.slice(closeIdx + 1);
    const n = Math.ceil(o.lines / target), per = Math.ceil(entries.length / n);
    chunks = [];
    for (let i = 0; i < n; i++) {
      const part = entries.slice(i * per, (i + 1) * per);
      // 非末块条目末行须带逗号(原末条目无逗号只会落在末块, 安全)
      const body = part.map((l, j) => (j === part.length - 1 && i < n - 1 && !l.endsWith(',') ? l + ',' : l));
      const open = i === 0 ? head : ['I18N_EXTRA.push('];
      const shut = i === 0 && close === '];' ? '];' : ');';
      const all = [...open, ...body, shut, ...(i === n - 1 ? tail : [])];
      const txt=all.join('\n'); chunks.push(Buffer.from(txt.endsWith('\n')?txt:txt+'\n','utf8'));
    }
    mode = 'i18n-push-semantic';
  } else if (o.ext === '.js') {
    const cuts = pickCuts(o.lines, stmtEndLines(src), target, limit - 20);
    if (!cuts) throw new Error('no statement-boundary cut: ' + o.rel);
    chunks = chunkByLines(buf, cuts);
    mode = 'stmt-boundary-byte-identical';
  } else { // html/css: 行边界均衡切
    const n = Math.ceil(o.lines / target), cuts = [];
    for (let i = 1; i < n; i++) cuts.push(Math.round(o.lines * i / n));
    chunks = chunkByLines(buf, cuts);
    mode = 'line-boundary-byte-identical';
  }
  for (const c of chunks) {
    const lc = lineCount(c.toString('utf8'));
    if (lc > limit) throw new Error(`chunk still oversize ${lc}>${limit}: ${o.rel}`);
  }
  if (mode !== 'i18n-push-semantic' && sha(Buffer.concat(chunks)) !== sha(buf))
    throw new Error('concat not byte-identical: ' + o.rel);

  const parentDir = path.dirname(o.rel), base = path.basename(o.rel);
  const inParts = parentDir.endsWith('.parts');
  let partNames;
  if (inParts) {
    // 同目录拆块, 改父 merges 条目的 parts 列表
    const stem = base.replace(/\.(js|html|css)$/, '');
    partNames = chunks.map((c, i) => {
      const name = `${stem}-${String(i + 1).padStart(2, '0')}${o.ext}`;
      fs.writeFileSync(path.join(APP, parentDir, name), c);
      return name;
    });
    const parentTarget = parentDir.replace(/\.parts$/, '') + '.js';
    const entry = merges.find(m => m.target === parentTarget);
    if (!entry) throw new Error('parent merge not found for ' + o.rel + ' -> ' + parentTarget);
    const idx = entry.parts.indexOf(base);
    if (idx < 0) throw new Error('part not in parent merge: ' + o.rel);
    entry.parts.splice(idx, 1, ...partNames);
  } else {
    const partsDirRel = o.rel.replace(/\.(js|html|css)$/, '.parts');
    fs.mkdirSync(path.join(APP, partsDirRel), { recursive: true });
    partNames = chunks.map((c, i) => {
      const name = `part-${String(i + 1).padStart(2, '0')}${o.ext}`;
      fs.writeFileSync(path.join(APP, partsDirRel, name), c);
      return name;
    });
    if (merges.some(m => m.target === o.rel)) throw new Error('merge already exists: ' + o.rel);
    merges.push({ target: o.rel, parts: partNames });
  }
  fs.rmSync(o.p);
  report.push({ file: o.rel, lines: o.lines, chunks: chunks.map(c => lineCount(c.toString('utf8'))), mode, parts: partNames });
  console.log('SPLIT', o.rel, o.lines, '->', report[report.length - 1].chunks.join('+'), mode);
}
merges.sort((a, b) => a.target.localeCompare(b.target));
fs.writeFileSync(path.join(ROOT, 'merges.json'), JSON.stringify(merges, null, 1) + '\n');
fs.writeFileSync(path.join(ROOT, 'logs', 'split-report.json'),
  JSON.stringify({ oversizeBefore: oversize.length, split: report }, null, 1));
console.log('split done:', report.length, 'merges total:', merges.length);
