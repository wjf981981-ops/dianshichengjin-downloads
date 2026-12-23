'use strict';
/* Independent recursive HASHES.csv verifier. Fail closed on duplicate,
   alias, traversal, symlink, special file, missing, extra or mismatch. */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const rootArg = process.argv[2];
if (!rootArg) { console.error('usage: node verify-hashes.cjs <evidence-dir>'); process.exit(2); }
const rootInput = path.resolve(rootArg);
const rootStat = fs.lstatSync(rootInput);
if (!rootStat.isDirectory() || rootStat.isSymbolicLink()) {
  console.error('MISMATCH evidence root unsafe'); process.exit(1);
}
const root = fs.realpathSync(rootInput);
const manifest = path.join(root, 'HASHES.csv');
const safeRel = rel => {
  if (typeof rel !== 'string' || !rel.startsWith('./')) return false;
  const body = rel.slice(2);
  if (!body || body !== body.trim() || body.includes(',') || body.includes('\\') ||
      body.includes(':') || /[\x00-\x1f\x7f]/.test(body) ||
      body !== body.normalize('NFC')) return false;
  for (const part of body.split('/')) {
    if (!part || part === '.' || part === '..' || /[. ]$/.test(part) ||
        Buffer.byteLength(part, 'utf8') > 255 ||
        /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?$/i.test(part)) return false;
  }
  return true;
};
const keyOf = s => s.normalize('NFC').toLowerCase();
const st = fs.lstatSync(manifest);
if (!st.isFile() || st.isSymbolicLink()) { console.error('MISMATCH HASHES.csv unsafe'); process.exit(1); }
const rows = fs.readFileSync(manifest, 'utf8').split(/\r?\n/).filter(line => line.trim().length > 0);
const listed = new Map();
const seenRows = new Set();
let bad = 0, checked = 0;
for (const line of rows) {
  const parts = line.split(',');
  if (parts.length !== 3) { console.error('MALFORMED', line.slice(0, 100)); bad++; continue; }
  const [rel, hash, sizeText] = parts;
  const rowKey = keyOf(rel);
  if (seenRows.has(rowKey)) { console.error('DUPLICATE', rel); bad++; continue; }
  seenRows.add(rowKey);
  if (rel === './HASHES.csv') {
    if (hash !== '' || sizeText !== '0') { console.error('MALFORMED self row'); bad++; }
    continue;
  }
  if (!safeRel(rel) || !/^[0-9a-f]{64}$/.test(hash) ||
      !/^(0|[1-9][0-9]{0,17})$/.test(sizeText)) {
    console.error('MALFORMED', rel); bad++; continue;
  }
  const size = Number(sizeText);
  if (!Number.isSafeInteger(size)) { console.error('MALFORMED size', rel); bad++; continue; }
  const key = keyOf(rel.slice(2));
  if (listed.has(key)) { console.error('DUPLICATE', rel); bad++; continue; }
  listed.set(key, { rel: rel.slice(2), hash, size });
}
const actual = new Map();
function walk(dir, rel) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const childRel = rel ? rel + '/' + ent.name : ent.name;
    const full = path.join(dir, ent.name);
    const ls = fs.lstatSync(full);
    if (ls.isSymbolicLink()) { console.error('SYMLINK', childRel); bad++; continue; }
    if (ls.isDirectory()) { walk(full, childRel); continue; }
    if (!ls.isFile()) { console.error('SPECIAL', childRel); bad++; continue; }
    if (childRel === 'HASHES.csv') continue;
    const key = keyOf(childRel);
    if (actual.has(key)) { console.error('ALIAS_DUPLICATE', childRel); bad++; continue; }
    actual.set(key, { rel: childRel, full });
  }
}
walk(root, '');
for (const [key, file] of actual) {
  const rec = listed.get(key);
  if (!rec) { console.error('EXTRA', file.rel); bad++; continue; }
  const buf = fs.readFileSync(file.full);
  const hash = crypto.createHash('sha256').update(buf).digest('hex');
  checked++;
  if (hash !== rec.hash || buf.length !== rec.size) { console.error('MISMATCH', file.rel); bad++; }
  listed.delete(key);
}
for (const rec of listed.values()) { console.error('MISSING', rec.rel); bad++; }
console.log('checked=' + checked + ' mismatch=' + bad);
process.exit(bad || checked === 0 ? 1 : 0);
