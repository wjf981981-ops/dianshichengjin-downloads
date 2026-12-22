'use strict';
/* V02 closed-loop verifier. Usage: node vpack2/verify-v02.cjs [split-gpt-source-dir]
   Recomputes bytes/sha256/git-blob for every file in HASHES-ALL.csv, enumerates
   the actual tree, and requires: missing=0, mismatch=0, uncovered exactly
   [vpack2/HASHES-ALL.csv] (its anchor is the commit tree blob). */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const sha256 = b => crypto.createHash('sha256').update(b).digest('hex');
const blobSha = b => crypto.createHash('sha1')
  .update(Buffer.concat([Buffer.from('blob ' + b.length + '\0'), b])).digest('hex');
function walk(d, base, out) {
  for (const n of fs.readdirSync(d).sort()) {
    if (n === '.git') continue;
    const p = path.join(d, n), rel = base ? base + '/' + n : n;
    if (fs.statSync(p).isDirectory()) walk(p, rel, out); else out.push(rel);
  } return out;
}
const rows = fs.readFileSync(path.join(ROOT, 'vpack2/HASHES-ALL.csv'), 'utf8')
  .trim().split('\n').slice(1).map(l => { const [p, bytes, sha, blob, origin] = l.split(',');
    return { p, bytes: +bytes, sha, blob, origin }; });
const actual = walk(ROOT, '', []);
const listed = new Set(rows.map(r => r.p));
let missing = 0, mismatch = 0, blobMismatch = 0;
for (const r of rows) {
  const fp = path.join(ROOT, r.p);
  if (!fs.existsSync(fp)) { missing++; console.log('MISSING', r.p); continue; }
  const b = fs.readFileSync(fp);
  if (b.length !== r.bytes || sha256(b) !== r.sha) { mismatch++; console.log('MISMATCH', r.p); }
  if (blobSha(b) !== r.blob) { blobMismatch++; console.log('BLOB-MISMATCH', r.p); }
}
const uncovered = actual.filter(f => !listed.has(f));
const upstream = rows.filter(r => r.origin === 'upstream').length;
console.log('V02-VERIFY upstream_commit=596ce4b417c60c3e486c37733d6826d7e9976020');
console.log('listed=' + rows.length + ' upstream=' + upstream + ' vpack2=' + (rows.length - upstream) +
  ' actual=' + actual.length);
console.log('missing=' + missing + ' mismatch=' + mismatch + ' blob_mismatch=' + blobMismatch);
console.log('uncovered=' + uncovered.length + ' [' + uncovered.join(',') + ']');
const pass = missing === 0 && mismatch === 0 && blobMismatch === 0 && upstream === 286 &&
  uncovered.length === 1 && uncovered[0] === 'vpack2/HASHES-ALL.csv';
console.log(pass ? 'RESULT PASS' : 'RESULT FAIL');
process.exit(pass ? 0 : 1);
