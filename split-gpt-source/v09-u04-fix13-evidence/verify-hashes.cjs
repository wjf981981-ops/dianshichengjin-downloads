'use strict';
/* HASHES.csv 独立复算(第二实现, Node): 与 verify-hashes.py 交叉核对。
   用法 node verify-hashes.cjs <evidence-dir>; 不一致 exit 1。 */
const fs = require('fs'); const path = require('path'); const crypto = require('crypto');
const root = process.argv[2];
if (!root) { console.error('usage: verify-hashes.cjs <dir>'); process.exit(2); }
const rows = fs.readFileSync(path.join(root, 'HASHES.csv'), 'utf8').trim().split('\n');
const listed = new Map();
for (const line of rows) {
  const i = line.lastIndexOf(','), j = line.lastIndexOf(',', i - 1);
  listed.set(line.slice(0, j).replace(/^\.\//, ''), [line.slice(j + 1, i), Number(line.slice(i + 1))]);
}
let bad = 0, checked = 0;
function walk(d, rel) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const r = rel ? rel + '/' + e.name : e.name;
    if (e.isDirectory()) walk(path.join(d, e.name), r);
    else if (r !== 'HASHES.csv') {
      const rec = listed.get(r);
      if (!rec) { console.log('EXTRA', r); bad++; continue; }
      const buf = fs.readFileSync(path.join(d, e.name));
      const h = crypto.createHash('sha256').update(buf).digest('hex');
      checked++;
      if (h !== rec[0] || buf.length !== rec[1]) { console.log('MISMATCH', r); bad++; }
      listed.delete(r);
    }
  }
}
walk(root, '');
listed.delete('HASHES.csv');
for (const r of listed.keys()) { console.log('MISSING', r); bad++; }
console.log('checked=' + checked + ' mismatch=' + bad);
process.exit(bad ? 1 : 0);
