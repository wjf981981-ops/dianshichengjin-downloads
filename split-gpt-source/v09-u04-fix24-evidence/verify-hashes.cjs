'use strict';
/* Fail-closed HASHES.csv verifier (Node, second implementation).
   Strictness parity with verify-hashes.py (GPT fix22 review):
   recursive scan incl. source/, unlisted anywhere = EXTRA;
   listed paths rejected when absolute/backslash/colon/control/
   non-NFC/dot segment/trailing dot-space/segment>255 bytes/
   DOS reserved; duplicates detected NFC+case-folded; malformed
   rows/fields, missing/duplicate HASHES.csv self-row, CR or
   blank lines in manifest, symlinks anywhere, missing/extra/
   content-size mismatch all fail. Exit 0 only checked>0 and
   mismatch==0. Usage: node verify-hashes.cjs <evidence-dir>. */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.resolve(process.argv[2] || __dirname);
const manifest = path.join(root, 'HASHES.csv');
function isSymlink(p) {
  try { return fs.lstatSync(p).isSymbolicLink(); } catch (e) { return false; }
}
if (!fs.existsSync(manifest) || isSymlink(manifest) ||
    !fs.statSync(manifest).isFile()) {
  console.log('MISMATCH HASHES.csv missing'); process.exit(1);
}
function badPath(rel) {
  if (!rel.startsWith('./')) return 'not-relative';
  const body = rel.slice(2);
  if (!body || body !== body.trim()) return 'empty-or-padded';
  if (body.includes('\\') || body.includes(':')) return 'backslash-or-colon';
  if (/[<>"|?*]/.test(body)) return 'windows-illegal-char';
  for (const c of body) {
    const o = c.codePointAt(0);
    if (o < 32 || o === 127) return 'control-char';
  }
  if (body !== body.normalize('NFC')) return 'non-nfc';
  for (const seg of body.split('/')) {
    if (seg === '' || seg === '.' || seg === '..') return 'dot-segment';
    if (seg.endsWith('.') || seg.endsWith(' ')) return 'windows-alias-segment';
    if (Buffer.byteLength(seg, 'utf8') > 255) return 'segment-too-long';
    if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9]|conin\$|conout\$)(\..*)?$/i.test(seg))
      return 'dos-reserved-name';
  }
  return null;
}
function escapes(body) {
  let cur = root;
  for (const seg of body.split('/')) {
    cur = path.join(cur, seg);
    if (isSymlink(cur)) return true;
  }
  const resolved = path.resolve(root, body);
  return resolved !== root && !resolved.startsWith(root + path.sep);
}
const FOLD = { 'ß': 'ss', 'ς': 'σ', 'ſ': 's', 'ﬀ': 'ff', 'ﬁ': 'fi',
  'ﬂ': 'fl', 'ﬃ': 'ffi', 'ﬄ': 'ffl', 'ﬅ': 'st', 'ﬆ': 'st' };
const keyOf = (s) => {
  /* Same fold as .py fold_key (fix24 parity). */
  let out = s.normalize('NFC').toLowerCase();
  for (const a of Object.keys(FOLD)) out = out.split(a).join(FOLD[a]);
  return out;
};
let text;
try {
  text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true })
    .decode(fs.readFileSync(manifest));
} catch (e) {
  console.log('MALFORMED manifest not utf-8');
  console.log('checked=0 mismatch=1'); process.exit(1);
}
let bad = 0, checked = 0, selfRows = 0;
if (text.startsWith('\ufeff')) {
  console.log('MALFORMED manifest bom'); bad++; text = text.slice(1);
}
const seen = new Set(), listed = new Set();
if (text.includes('\r') || !text.endsWith('\n')) {
  console.log('MALFORMED manifest line endings'); bad++;
}
const rows = text.split('\n');
if (rows.length && rows[rows.length - 1] === '') rows.pop();
for (const line of rows) {
  if (!line.trim()) { console.log('MALFORMED blank line'); bad++; continue; }
  const parts = line.split(',');
  if (parts.length !== 3) {
    console.log('MALFORMED', line.slice(0, 80)); bad++; continue;
  }
  const [rel, sha, size] = parts;
  const key = keyOf(rel);
  if (seen.has(key)) { console.log('DUPLICATE', rel); bad++; continue; }
  seen.add(key);
  if (rel === './HASHES.csv') {
    selfRows++;
    if (sha !== '' || size !== '0') {
      console.log('MALFORMED self-row', line.slice(0, 80)); bad++;
    }
    continue;
  }
  const why = badPath(rel);
  if (why) { console.log('TRAVERSAL', rel, why); bad++; continue; }
  if (!/^[0-9a-f]{64}$/.test(sha) || !/^(0|[1-9][0-9]{0,17})$/.test(size)) {
    console.log('MALFORMED fields', rel); bad++; continue;
  }
  const body = rel.slice(2);
  if (escapes(body)) {
    console.log('TRAVERSAL', rel, 'symlink-or-escape'); bad++; continue;
  }
  listed.add(body); checked++;
  const f = path.join(root, body);
  if (fs.existsSync(f) && fs.statSync(f).isFile()) {
    const buf = fs.readFileSync(f);
    const h = crypto.createHash('sha256').update(buf).digest('hex');
    if (buf.length !== Number(size) || h !== sha) {
      console.log('MISMATCH', rel); bad++;
    }
  } /* missing counted once as MISSING below, same as .py */
}
if (selfRows !== 1) { console.log('MALFORMED self-row missing'); bad++; }
const actual = new Set();
(function walk(dir, rel) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const r = rel ? rel + '/' + e.name : e.name;
    const p = path.join(dir, e.name);
    if (e.isSymbolicLink()) { console.log('SYMLINK', './' + r); bad++; }
    else if (e.isDirectory()) walk(p, r);
    else if (e.isFile() && r !== 'HASHES.csv') actual.add(r);
  }
})(root, '');
/* Exact-path match only (fix24), same as .py. */
for (const rel of [...actual].sort())
  if (!listed.has(rel)) { console.log('EXTRA', './' + rel); bad++; }
for (const rel of [...listed].sort())
  if (!actual.has(rel)) { console.log('MISSING', './' + rel); bad++; }
console.log('checked=' + checked + ' mismatch=' + bad);
process.exit(bad || checked === 0 ? 1 : 0);
