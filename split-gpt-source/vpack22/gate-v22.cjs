'use strict';
// vpack22 gate: independently re-derive all 834 item verdicts from vpack21
// raw probe stdout logs (+T747 result JSON), compare item-by-item against
// vpack21 834-ITEM-BOUND.csv and this pack's 834-GATE-VERDICT.csv.
// Fail-closed: any mismatch, missing evidence, bad hash, wrong count => exit 1.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const here = __dirname;
let v21 = path.join(here, '..', 'vpack21');
let verdictFile = path.join(here, '834-GATE-VERDICT.csv');
let itemsFile = null;
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === '--v21') v21 = argv[++i];
  else if (argv[i] === '--verdict') verdictFile = argv[++i];
  else if (argv[i] === '--items') itemsFile = argv[++i];
  else { console.error('FAIL unknown arg ' + argv[i]); process.exit(2); }
}
if (!itemsFile) itemsFile = path.join(v21, '834-ITEM-BOUND.csv');
let pass = 0, fail = 0;
function check(name, ok, detail) {
  if (ok) { pass++; console.log('PASS ' + name + (detail ? ' ' + detail : '')); }
  else { fail++; console.log('FAIL ' + name + (detail ? ' ' + detail : '')); }
}
function parseCsv(text) {
  const rows = []; let row = [], cur = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cur); cur = ''; }
    else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
    else if (c !== '\r') cur += c;
  }
  if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
  const head = rows.shift();
  return rows.filter(r => r.length > 1).map(r => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
}
const sha256 = buf => crypto.createHash('sha256').update(buf).digest('hex');

const items = parseCsv(fs.readFileSync(itemsFile, 'utf8'));
const verdicts = parseCsv(fs.readFileSync(verdictFile, 'utf8'));
check('items_total_834', items.length === 834, 'n=' + items.length);
check('verdict_total_834', verdicts.length === 834, 'n=' + verdicts.length);
const ids = items.map(r => r.id);
check('items_unique_ids', new Set(ids).size === 834);
check('verdict_same_id_order', verdicts.every((r, i) => r.id === ids[i]));

// Re-derive from raw stdout logs only.
const hits = new Map(ids.map(id => [id, { PASS: [], FAIL: [] }]));
const probeDir = path.join(v21, 'logs', 'probes');
let stdoutFiles = 0;
for (const fn of fs.readdirSync(probeDir).sort()) {
  if (!fn.endsWith('.stdout.log')) continue;
  stdoutFiles++;
  for (const line of fs.readFileSync(path.join(probeDir, fn), 'utf8').split('\n')) {
    const m = line.match(/^(PASS|FAIL)\s+([A-Z]\d{3})(?:[- ]|$)(.*)$/);
    if (m && hits.has(m[2])) hits.get(m[2])[m[1]].push(fn + ': ' + line.slice(0, 160));
  }
}
check('stdout_logs_present', stdoutFiles === 38, 'n=' + stdoutFiles);
// T747 expected rejection from result JSON, parsed not trusted.
let t747ok = false;
try {
  const j = JSON.parse(fs.readFileSync(path.join(probeDir, 'R8-db2-results.json'), 'utf8'));
  const s = JSON.stringify(j);
  t747ok = s.includes('T747') && s.includes('schema_too_new') && s.includes('"ok":false') && s.includes('"dbKept":true');
} catch (e) { t747ok = false; }
check('t747_expected_rejection_json', t747ok);

const derived = new Map();
for (const r of items) {
  const h = hits.get(r.id);
  let d;
  if (r.id === 'T747') d = t747ok ? 'EXPECTED_REJECTION' : 'FAIL_item';
  else if (h.FAIL.length) d = 'FAIL_item';
  else if (h.PASS.length) d = 'PASS_item';
  else if (r.probe) d = 'BLOCKED_suite_no_item_verdict';
  else d = 'BLOCKED_no_executable_probe';
  derived.set(r.id, d);
}
let mismItems = 0, mismVerdict = 0;
for (let i = 0; i < items.length; i++) {
  if (derived.get(items[i].id) !== items[i].rerun_verdict) mismItems++;
  const v = verdicts[i], h = hits.get(v.id);
  if (!v || v.gate_verdict !== derived.get(v.id)) mismVerdict++;
  else if (Number(v.pass_lines) !== h.PASS.length || Number(v.fail_lines) !== h.FAIL.length) mismVerdict++;
}
check('derived_matches_items_834', mismItems === 0, 'mismatch=' + mismItems);
check('derived_matches_verdict_csv_834', mismVerdict === 0, 'mismatch=' + mismVerdict);

const counts = {};
for (const d of derived.values()) counts[d] = (counts[d] || 0) + 1;
const expect = { PASS_item: 86, FAIL_item: 14, EXPECTED_REJECTION: 1, BLOCKED_no_executable_probe: 611, BLOCKED_suite_no_item_verdict: 122 };
check('verdict_counts_exact', Object.keys(expect).every(k => counts[k] === expect[k]), JSON.stringify(counts));
const hist = {};
for (const r of items) hist[r.historical_status] = (hist[r.historical_status] || 0) + 1;
check('historical_unchanged_749_75_5_5',
  hist['通过'] === 749 && hist['阻塞'] === 75 && hist['未测试'] === 5 &&
  Object.entries(hist).filter(([k]) => k.startsWith('失败')).reduce((a, [, v]) => a + v, 0) === 5,
  JSON.stringify(hist));

// Evidence binding for the 101 decided items.
const manifest = parseCsv(fs.readFileSync(path.join(v21, 'evidence-manifest.csv'), 'utf8'));
const manMap = new Map(manifest.map(r => [r.path, r]));
let evBad = 0, decided = 0;
for (const r of items) {
  if (!['PASS_item', 'FAIL_item', 'EXPECTED_REJECTION'].includes(r.rerun_verdict)) continue;
  decided++;
  const paths = r.evidence_paths.split(';').filter(Boolean);
  const hashes = r.evidence_sha256.split(';').filter(Boolean);
  if (!paths.length || paths.length !== hashes.length || !r.command || r.exit === '') { evBad++; continue; }
  paths.forEach((p, i) => {
    const fp = path.join(v21, p);
    if (!fs.existsSync(fp)) { evBad++; return; }
    const buf = fs.readFileSync(fp);
    const man = manMap.get(p);
    if (sha256(buf) !== hashes[i] || !man || man.sha256 !== hashes[i] || Number(man.bytes) !== buf.length) evBad++;
  });
}
check('decided_101_evidence_bound', decided === 101 && evBad === 0, 'decided=' + decided + ' bad=' + evBad);

// command/exit consistency with probe-runs.csv
const runs = parseCsv(fs.readFileSync(path.join(v21, 'probe-runs.csv'), 'utf8'));
const runMap = new Map(runs.map(r => [r.probe, r]));
let cmdBad = 0;
for (const r of items) {
  if (!['PASS_item', 'FAIL_item', 'EXPECTED_REJECTION'].includes(r.rerun_verdict)) continue;
  const probes = r.probe.split(';'), exits = r.exit.split(';');
  probes.forEach((p, i) => { const run = runMap.get(p); if (!run || String(run.exit) !== String(exits[i])) cmdBad++; });
}
check('command_exit_matches_probe_runs', cmdBad === 0, 'bad=' + cmdBad + ' probes=' + runs.length);

// Source binding flag must be true in vpack21.
let bound = false;
try { const b = JSON.parse(fs.readFileSync(path.join(v21, 'source-binding.json'), 'utf8')); bound = b.bound === true || b.bound_to_fixed_sha === true || b.bound_to_committed_source === true; } catch (e) {}
check('source_bound_true', bound);
// Recompute committed source hashes (index.html via shard concatenation).
let srcBad = 0, srcN = 0;
try {
  const b = JSON.parse(fs.readFileSync(path.join(v21, 'source-binding.json'), 'utf8'));
  for (const f of b.files) {
    srcN++;
    let buf;
    if (f.committed_as_parts) buf = Buffer.concat(f.committed_as_parts.map(p => fs.readFileSync(path.join(v21, p.path))));
    else buf = fs.readFileSync(path.join(v21, f.path));
    if (buf.length !== f.bytes || sha256(buf) !== f.sha256) srcBad++;
  }
} catch (e) { srcBad++; }
check('source_files_hash_recomputed', srcN === 10 && srcBad === 0, 'files=' + srcN + ' bad=' + srcBad);

console.log('RESULT ' + (fail === 0 ? 'PASS' : 'FAIL') + ' gate=' + pass + '/' + (pass + fail) +
  ' derived_834 mismatch_items=' + mismItems + ' mismatch_verdict=' + mismVerdict);
process.exit(fail === 0 ? 0 : 1);
