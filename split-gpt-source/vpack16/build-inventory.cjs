'use strict';
/* Regenerate function-inventory.csv / duplicates.csv / renderer-vs-deep2.csv
   from the split tree. Usage: node build-inventory.cjs [splitRoot] [packRoot] */
const fs = require('fs'), path = require('path');
const SPLIT = process.argv[2] ? path.resolve(process.argv[2]) : path.join(__dirname, '..');
const PACK = process.argv[3] ? path.resolve(process.argv[3]) : __dirname;
const APP = path.join(SPLIT, 'app');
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
fs.writeFileSync(path.join(PACK, 'function-inventory.csv'),
  'name,file,line,depth\n' + inv.map(r => [r.name, r.file, r.line, r.depth].join(',')).join('\n') + '\n');
const dupNames = {};
for (const r of inv) (dupNames[r.name] = dupNames[r.name] || []).push(r);
const dupList = Object.entries(dupNames).filter(([, v]) => v.length > 1).sort((a, b) => a[0].localeCompare(b[0]));
fs.writeFileSync(path.join(PACK, 'duplicates.csv'), 'name,count,locations\n' +
  dupList.map(([k, v]) => k + ',' + v.length + ',' + v.map(r => r.file + ':' + r.line + '@' + r.depth).join('|')).join('\n') + '\n');
const mapRows = fs.readFileSync(path.join(PACK, 'deep2-function-map.csv'), 'utf8').trim().split('\n').slice(1).map(l => l.split(','));
const mapNames = new Set(mapRows.map(r => r[0]));
const rendNames = new Set(inv.filter(r => r.file.startsWith('renderer/')).map(r => r.name));
const rMissing = [...mapNames].filter(x => !rendNames.has(x)).sort();
const rExtra = [...rendNames].filter(x => !mapNames.has(x)).sort();
fs.writeFileSync(path.join(PACK, 'renderer-vs-deep2.csv'), 'kind,name\n' +
  rMissing.map(n => 'missing_vs_deep2,' + n).join('\n') + '\n' + rExtra.map(n => 'extra_vs_deep2,' + n).join('\n') + '\n');
console.log('built inventory=' + inv.length + ' dupNames=' + dupList.length + ' rendererMissing=' + rMissing.length + ' rendererExtra=' + rExtra.length);
