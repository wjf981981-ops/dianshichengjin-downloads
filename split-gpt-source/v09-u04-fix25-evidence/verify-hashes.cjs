'use strict';
/* Fail-closed HASHES.csv verifier (Node, second implementation).
   Strictness parity with verify-hashes.py: recursive scan incl.
   source/, unlisted anywhere = EXTRA. Listed paths must be
   printable ASCII only (fix25): full Unicode case folding is
   NOT equivalent between Node toLowerCase and Python
   casefold (U+00B5 vs U+03BC, context-sensitive final sigma),
   and NFC tables differ by Unicode version, so any non-ASCII
   path is rejected outright in both implementations before
   duplicate detection; duplicates then use only the explicit
   ASCII A-Z fold below, byte-identical in both. Also rejected:
   absolute/backslash/colon/control/Windows-illegal chars/dot
   segment/trailing dot-space/segment>255/DOS reserved/symlink
   component/escape. Malformed rows/fields, missing/duplicate
   HASHES.csv self-row, CR/blank lines, BOM, symlinks anywhere,
   unreadable files/directories, missing/extra/content-size
   mismatch all fail. Exit 0 only checked>0 and mismatch==0.
   Usage: node verify-hashes.cjs <evidence-dir>. */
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
function asciiFold(s) {
  /* Explicit A-Z fold only; identical in .py. Non-ASCII paths
     never reach here (badPath rejects them first). */
  let out = '';
  for (const c of s)
    out += (c >= 'A' && c <= 'Z')
      ? String.fromCharCode(c.charCodeAt(0) + 32) : c;
  return out;
}
function badPath(rel) {
  if (!rel.startsWith('./')) return 'not-relative';
  const body = rel.slice(2);
  if (!body || body[0] === ' ' || body[body.length - 1] === ' ')
    return 'empty-or-padded';
  for (const c of body)
    if (c.codePointAt(0) > 126) return 'non-ascii';
  if (body.includes('\\') || body.includes(':'))
    return 'backslash-or-colon';
  if (/[<>\"|?*]/.test(body)) return 'windows-illegal-char';
  for (const c of body) {
    const o = c.codePointAt(0);
    if (o < 32 || o === 127) return 'control-char';
  }
  for (const seg of body.split('/')) {
    if (seg === '' || seg === '.' || seg === '..') return 'dot-segment';
    if (seg.endsWith('.') || seg.endsWith(' '))
      return 'windows-alias-segment';
    if (seg.length > 255) return 'segment-too-long';
    if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9]|conin\$|conout\$)(\..*)?$/
        .test(asciiFold(seg)))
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
  if (/^[ \t]*$/.test(line)) {
    console.log('MALFORMED blank line'); bad++; continue;
  }
  const parts = line.split(',');
  if (parts.length !== 3) {
    console.log('MALFORMED', line.slice(0, 80)); bad++; continue;
  }
  const [rel, sha, size] = parts;
  if (rel === './HASHES.csv') {
    if (seen.has(asciiFold(rel))) {
      console.log('DUPLICATE', rel); bad++; continue;
    }
    seen.add(asciiFold(rel)); selfRows++;
    if (sha !== '' || size !== '0') {
      console.log('MALFORMED self-row', line.slice(0, 80)); bad++;
    }
    continue;
  }
  const why = badPath(rel);
  if (why) { console.log('TRAVERSAL', rel, why); bad++; continue; }
  const key = asciiFold(rel);
  if (seen.has(key)) { console.log('DUPLICATE', rel); bad++; continue; }
  seen.add(key);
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
    let buf = null;
    try { buf = fs.readFileSync(f); } catch (e) { /* counted below */ }
    if (buf === null) {
      console.log('MISMATCH', rel, 'unreadable'); bad++;
    } else {
      const h = crypto.createHash('sha256').update(buf).digest('hex');
      if (String(buf.length) !== size || h !== sha) {
        console.log('MISMATCH', rel); bad++;
      }
    }
  } /* missing counted once as MISSING below, same as .py */
}
if (selfRows !== 1) { console.log('MALFORMED self-row missing'); bad++; }
const actual = new Set();
(function walk(dir, rel) {
  let entries;
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); }
  catch (e) { console.log('UNREADABLE', dir); bad++; return; }
  for (const e of entries) {
    const r = rel ? rel + '/' + e.name : e.name;
    const p = path.join(dir, e.name);
    if (e.isSymbolicLink()) { console.log('SYMLINK', './' + r); bad++; }
    else if (e.isDirectory()) walk(p, r);
    else if (e.isFile() && r !== 'HASHES.csv') actual.add(r);
  }
})(root, '');
/* Exact-path match only (fix24), same as .py. Codepoint sort
   to match Python sorted() ordering in the log. */
const cpSort = (a, b) => {
  const x = [...a], y = [...b];
  for (let i = 0; i < Math.min(x.length, y.length); i++) {
    const d = x[i].codePointAt(0) - y[i].codePointAt(0);
    if (d) return d;
  }
  return x.length - y.length;
};
for (const rel of [...actual].sort(cpSort))
  if (!listed.has(rel)) { console.log('EXTRA', './' + rel); bad++; }
for (const rel of [...listed].sort(cpSort))
  if (!actual.has(rel)) { console.log('MISSING', './' + rel); bad++; }
console.log('checked=' + checked + ' mismatch=' + bad);
process.exit(bad || checked === 0 ? 1 : 0);
