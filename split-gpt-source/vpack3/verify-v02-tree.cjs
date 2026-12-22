'use strict';
/* V02 Git-tree full blob verification. Usage: node vpack3/verify-v02-tree.cjs [split-gpt-source-dir]
   Fixed commit e46578316a2ebb0284f266695431d40e961e3352. git-tree-e465.csv = actual GitHub tree enumeration at that
   commit (every file: size + blob sha1, incl. vpack2/HASHES-ALL.csv itself).
   Recomputes bytes/sha256/git-blob of every listed file from disk and cross-checks
   vpack2/HASHES-ALL.csv sha256 column. Extra files allowed only under vpack3/
   (added after the fixed commit). Any missing/extra/mismatch => exit 1. */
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
const rows = fs.readFileSync(path.join(__dirname, 'git-tree-e465.csv'), 'utf8')
  .trim().split('\n').slice(1).map(l => { const i = l.lastIndexOf(','), j = l.lastIndexOf(',', i - 1);
    return { p: l.slice(0, j), size: +l.slice(j + 1, i), blob: l.slice(i + 1) }; });
const hashes = {};
for (const l of fs.readFileSync(path.join(ROOT, 'vpack2/HASHES-ALL.csv'), 'utf8').trim().split('\n').slice(1)) {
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
console.log('V02-TREE commit=e46578316a2ebb0284f266695431d40e961e3352');
console.log('tree_files=' + rows.length + ' tree_bytes=' + rows.reduce((s, r) => s + r.size, 0));
console.log('missing=' + missing + ' duplicate=' + dup + ' size_mismatch=' + sizeMismatch +
  ' blob_mismatch=' + blobMismatch + ' hashes_all_mismatch=' + shaMismatch + ' extra_outside_vpack3=' + extra.length);
console.log('hashes_all_rows_covered_by_tree=' + hashesCovered + '/' + Object.keys(hashes).length +
  ' tree_only=' + (rows.length - hashesCovered) + ' (vpack2/HASHES-ALL.csv itself)');
const pass = rows.length === 315 && missing === 0 && dup === 0 && sizeMismatch === 0 &&
  blobMismatch === 0 && shaMismatch === 0 && extra.length === 0;
console.log(pass ? 'RESULT PASS' : 'RESULT FAIL');
process.exit(pass ? 0 : 1);
