#!/usr/bin/env node
'use strict';
/* File-size gate with full evidence (GPT cx4 requirement):
 * scans EVERY file under app/ recursively, prints per-file
 * path/type/lines/threshold/verdict, exclusions with reasons,
 * failure list and exit code. Thresholds: js/html <=500, css <=600.
 * Other types are listed as excluded (not silently skipped).
 * Usage: node check-file-size.cjs [--root app] [--csv file-gate.csv]
 * Exit 0 = no oversize, 1 = oversize found, 2 = scan error. */
const fs = require('fs');
const path = require('path');
const args = process.argv.slice(2);
const argVal = (n, d) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
const ROOT = path.resolve(argVal('--root', path.join(__dirname, 'app')));
const CSV = argVal('--csv', null);
const LIMITS = { '.js': 500, '.html': 500, '.css': 600 };
function walk(dir, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : 1)) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.isFile()) out.push(p);
    else console.log(`EXCLUDED ${path.relative(ROOT, p)} reason=not-regular-file`);
  }
  return out;
}
let files;
try { files = walk(ROOT, []); } catch (e) { console.error('SCAN-ERROR ' + e.message); process.exit(2); }
const rows = [], failures = [], excluded = [];
const byType = {};
for (const f of files) {
  const rel = path.relative(ROOT, f).split(path.sep).join('/');
  const ext = path.extname(f).toLowerCase() || '(none)';
  const buf = fs.readFileSync(f);
  const text = buf.toString('utf8');
  const lines = text.length === 0 ? 0 : text.split('\n').length - (text.endsWith('\n') ? 1 : 0);
  const limit = LIMITS[ext];
  byType[ext] = (byType[ext] || 0) + 1;
  if (limit == null) {
    excluded.push({ rel, ext, lines, reason: 'non-code asset, no line threshold' });
    rows.push([rel, ext, lines, '-', 'EXCLUDED', 'non-code asset']);
  } else if (lines > limit) {
    failures.push({ rel, ext, lines, limit });
    rows.push([rel, ext, lines, limit, 'FAIL', 'oversize']);
  } else {
    rows.push([rel, ext, lines, limit, 'PASS', '']);
  }
}
console.log(`root=${ROOT}`);
console.log(`thresholds js<=${LIMITS['.js']} html<=${LIMITS['.html']} css<=${LIMITS['.css']}`);
console.log(`scanned_total=${files.length} by_type=${JSON.stringify(byType)}`);
console.log(`checked=${rows.filter(r => r[4] !== 'EXCLUDED').length} excluded=${excluded.length} failures=${failures.length}`);
for (const r of rows) console.log(`${r[4]} ${r[0]} type=${r[1]} lines=${r[2]} limit=${r[3]}${r[5] ? ' reason=' + r[5] : ''}`);
for (const x of excluded) console.log(`EXCLUDED ${x.rel} type=${x.ext} lines=${x.lines} reason=${x.reason}`);
for (const x of failures) console.log(`FAILURE ${x.rel} type=${x.ext} lines=${x.lines} limit=${x.limit}`);
if (CSV) {
  const csv = 'path,type,lines,limit,verdict,reason\n' + rows.map(r => r.join(',')).join('\n') + '\n';
  fs.writeFileSync(path.resolve(CSV), csv);
  console.log(`csv=${path.resolve(CSV)} rows=${rows.length}`);
}
console.log(failures.length ? `FILE-GATE FAIL oversize=${failures.length}` : 'FILE-GATE PASS oversize=0');
process.exit(failures.length ? 1 : 0);
