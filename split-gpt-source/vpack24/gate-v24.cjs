'use strict';
// vpack24 gate: stderr sha256 binding + exit binding on top of vpack22 item re-derivation.
// Rule (fail-closed): PASS_item requires >=1 PASS line naming the item AND
// every probe contributing a PASS line exited 0 AND none of those probes has
// fatal stderr. PASS lines from a non-zero-exit / fatal-stderr / timed-out
// probe are downgraded to BLOCKED_probe_nonzero_exit (not PASS, not FAIL:
// the assertions printed before the crash are not trusted as a completed run).
// Any FAIL line naming the item => FAIL_item regardless of probe exit.
// T747 => EXPECTED_REJECTION only if result JSON parses to
// ok=false + schema_too_new + dbKept=true.
// Probe exit values are the maintainer record in vpack21 probe-runs.csv;
// this gate binds verdicts to that record plus the actual stdout/stderr log
// bytes/hashes. It cannot independently prove a recorded exit code from logs
// alone; that boundary is stated in README/SUMMARY.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const here = __dirname;
let v21 = path.join(here, '..', 'vpack21');
let verdictFile = path.join(here, '834-EXIT-VERDICT.csv');
let itemsFile = null, runsFile = null, probeDir = null;
let stderrManifestFile = path.join(here, 'probe-stderr-manifest.csv');
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === '--v21') v21 = argv[++i];
  else if (argv[i] === '--verdict') verdictFile = argv[++i];
  else if (argv[i] === '--items') itemsFile = argv[++i];
  else if (argv[i] === '--runs') runsFile = argv[++i];
  else if (argv[i] === '--probe-dir') probeDir = argv[++i];
  else if (argv[i] === '--stderr-manifest') stderrManifestFile = argv[++i];
  else { console.error('FAIL unknown arg ' + argv[i]); process.exit(2); }
}
if (!itemsFile) itemsFile = path.join(v21, '834-ITEM-BOUND.csv');
if (!runsFile) runsFile = path.join(v21, 'probe-runs.csv');
if (!probeDir) probeDir = path.join(v21, 'logs', 'probes');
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
const FATAL = /(TypeError|ReferenceError|SyntaxError|RangeError|ERR_INVALID_ARG_TYPE|PROBE FATAL|TIMEOUT\d*|UnhandledPromiseRejection|uncaughtException)/;

const items = parseCsv(fs.readFileSync(itemsFile, 'utf8'));
const verdicts = parseCsv(fs.readFileSync(verdictFile, 'utf8'));
const runs = parseCsv(fs.readFileSync(runsFile, 'utf8'));
check('items_total_834', items.length === 834, 'n=' + items.length);
check('verdict_total_834', verdicts.length === 834, 'n=' + verdicts.length);
const ids = items.map(r => r.id);
check('items_unique_ids', new Set(ids).size === 834);
check('verdict_same_id_order', verdicts.every((r, i) => r.id === ids[i]));
check('probe_runs_38', runs.length === 38, 'n=' + runs.length);
const runMap = new Map(runs.map(r => [r.probe, r]));

// Bind probe-runs record to actual log files: stdout bytes+sha256, stderr bytes.
let logBad = 0; const fatalProbes = new Set();
for (const run of runs) {
  const outP = path.join(probeDir, run.probe + '.stdout.log');
  const errP = path.join(probeDir, run.probe + '.stderr.log');
  if (!fs.existsSync(outP) || !fs.existsSync(errP)) { logBad++; continue; }
  const out = fs.readFileSync(outP), err = fs.readFileSync(errP);
  if (out.length !== Number(run.stdout_bytes) || sha256(out) !== run.stdout_sha256) logBad++;
  if (err.length !== Number(run.stderr_bytes)) logBad++;
  if (!/^-?\d+$/.test(String(run.exit))) logBad++;
  if (FATAL.test(err.toString('utf8'))) fatalProbes.add(run.probe);
}
check('probe_runs_bound_to_logs_38', logBad === 0, 'bad=' + logBad);
// vpack24: stderr sha256 binding. Every probe stderr log must match
// path/bytes/sha256 in probe-stderr-manifest.csv AND vpack21
// evidence-manifest.csv AND probe-runs stderr_bytes; fatal flag and exit
// in the manifest must match recomputation / probe-runs. Fail-closed:
// missing/extra/duplicate manifest rows are rejected.
let stderrRows = [];
try { stderrRows = parseCsv(fs.readFileSync(stderrManifestFile, 'utf8')); } catch (e) { stderrRows = []; }
const evMan = parseCsv(fs.readFileSync(path.join(v21, 'evidence-manifest.csv'), 'utf8'));
const evMap = new Map(evMan.map(r => [r.path, r]));
let stderrSetBad = 0;
{
  const probes = stderrRows.map(r => r.probe);
  if (stderrRows.length !== 38) stderrSetBad++;
  if (new Set(probes).size !== probes.length) stderrSetBad++;
  for (const run of runs) if (!probes.includes(run.probe)) stderrSetBad++;
  for (const p of probes) if (!runMap.has(p)) stderrSetBad++;
}
check('stderr_manifest_38_exact', stderrSetBad === 0, 'rows=' + stderrRows.length + ' bad=' + stderrSetBad);
let stderrBad = 0;
for (const row of stderrRows) {
  const run = runMap.get(row.probe);
  const expectPath = 'logs/probes/' + row.probe + '.stderr.log';
  const fp = path.join(probeDir, row.probe + '.stderr.log');
  if (!run || row.path !== expectPath || !fs.existsSync(fp)) { stderrBad++; continue; }
  const buf = fs.readFileSync(fp);
  const ev = evMap.get(expectPath);
  if (buf.length !== Number(row.bytes) || sha256(buf) !== row.sha256) stderrBad++;
  else if (!ev || ev.sha256 !== row.sha256 || Number(ev.bytes) !== buf.length) stderrBad++;
  else if (Number(run.stderr_bytes) !== buf.length || String(run.exit) !== String(row.exit)) stderrBad++;
  else if ((FATAL.test(buf.toString('utf8')) ? '1' : '0') !== String(row.fatal)) stderrBad++;
}
check('probe_stderr_sha256_bound_38', stderrRows.length === 38 && stderrBad === 0,
  'rows=' + stderrRows.length + ' bad=' + stderrBad);
console.log('INFO fatal_stderr_probes=' + [...fatalProbes].sort().join(','));
console.log('INFO nonzero_exit_probes=' + runs.filter(r => Number(r.exit) !== 0).map(r => r.probe + ':' + r.exit).join(','));

// Re-derive hits with source probe attribution.
const hits = new Map(ids.map(id => [id, { PASS: [], FAIL: [] }]));
let stdoutFiles = 0;
for (const fn of fs.readdirSync(probeDir).sort()) {
  if (!fn.endsWith('.stdout.log')) continue;
  stdoutFiles++;
  const probe = fn.slice(0, -'.stdout.log'.length);
  for (const line of fs.readFileSync(path.join(probeDir, fn), 'utf8').split('\n')) {
    const m = line.match(/^(PASS|FAIL)\s+([A-Z]\d{3})(?:[- ]|$)(.*)$/);
    if (m && hits.has(m[2])) hits.get(m[2])[m[1]].push({ probe, line: line.slice(0, 160) });
  }
}
check('stdout_logs_present', stdoutFiles === 38, 'n=' + stdoutFiles);

// T747 expected rejection: parse JSON structure, not substring trust.
let t747ok = false;
try {
  const j = JSON.parse(fs.readFileSync(path.join(probeDir, 'R8-db2-results.json'), 'utf8'));
  const t = j && j.T747;
  t747ok = !!t && t.ok === false && typeof t.error === 'string' &&
    t.error.includes('schema_too_new') && t.dbKept === true;
} catch (e) { t747ok = false; }
check('t747_expected_rejection_json', t747ok);

const derived = new Map(), downgraded = [];
for (const r of items) {
  const h = hits.get(r.id);
  const passProbes = [...new Set(h.PASS.map(x => x.probe))];
  const badPassProbe = passProbes.some(p => {
    const run = runMap.get(p);
    return !run || Number(run.exit) !== 0 || fatalProbes.has(p);
  });
  let d;
  if (r.id === 'T747') d = t747ok ? 'EXPECTED_REJECTION' : 'FAIL_item';
  else if (h.FAIL.length) d = 'FAIL_item';
  else if (h.PASS.length && !badPassProbe) d = 'PASS_item';
  else if (h.PASS.length && badPassProbe) { d = 'BLOCKED_probe_nonzero_exit'; downgraded.push(r.id); }
  else if (r.probe) d = 'BLOCKED_suite_no_item_verdict';
  else d = 'BLOCKED_no_executable_probe';
  derived.set(r.id, d);
}
const EXPECT_DOWNGRADED = ['T557','T558','T559','T562','T566','T567','T577','T581','T589','T590','T591','T619'];
check('nonzero_pass_downgraded_exact_12',
  JSON.stringify(downgraded) === JSON.stringify(EXPECT_DOWNGRADED),
  'ids=' + downgraded.join(','));

// No PASS_item may rest on a non-zero / fatal probe (explicit, by construction + assert).
let passExitBad = 0;
for (const r of items) {
  if (derived.get(r.id) !== 'PASS_item') continue;
  for (const x of hits.get(r.id).PASS) {
    const run = runMap.get(x.probe);
    if (!run || Number(run.exit) !== 0 || fatalProbes.has(x.probe)) passExitBad++;
  }
}
check('pass_requires_exit0_no_fatal_stderr', passExitBad === 0, 'bad=' + passExitBad);

// Timed-out probe contributed no item verdict lines.
let timeoutHits = 0;
for (const h of hits.values()) for (const x of [...h.PASS, ...h.FAIL]) if (x.probe === 'R8-db.cjs') timeoutHits++;
const r8 = runMap.get('R8-db.cjs');
check('timeout_probe_no_item_verdict', !!r8 && Number(r8.exit) === -9 && timeoutHits === 0,
  'exit=' + (r8 && r8.exit) + ' hits=' + timeoutHits);

// Derived vs this pack's verdict CSV (verdict + line counts + pass probe exits).
let mismVerdict = 0;
for (let i = 0; i < items.length; i++) {
  const v = verdicts[i], h = hits.get(items[i].id);
  const passProbes = [...new Set(h.PASS.map(x => x.probe))];
  const exits = passProbes.map(p => { const run = runMap.get(p); return run ? String(run.exit) : '?'; }).join(';');
  if (!v || v.gate_verdict !== derived.get(items[i].id)) mismVerdict++;
  else if (Number(v.pass_lines) !== h.PASS.length || Number(v.fail_lines) !== h.FAIL.length) mismVerdict++;
  else if ((v.pass_probes || '') !== passProbes.join(';')) mismVerdict++;
  else if ((v.pass_probe_exits || '') !== exits) mismVerdict++;
}
check('derived_matches_verdict_csv_834', mismVerdict === 0, 'mismatch=' + mismVerdict);

// Derived vs vpack21 registry: exactly the 12 downgrades may differ.
let mismItems = 0; const diffIds = [];
for (const r of items) if (derived.get(r.id) !== r.rerun_verdict) { mismItems++; diffIds.push(r.id); }
check('derived_matches_items_except_downgraded_12',
  mismItems === 12 && JSON.stringify(diffIds) === JSON.stringify(EXPECT_DOWNGRADED) &&
  items.filter(r => diffIds.includes(r.id)).every(r => r.rerun_verdict === 'PASS_item'),
  'mismatch=' + mismItems + ' ids=' + diffIds.join(','));

const counts = {};
for (const d of derived.values()) counts[d] = (counts[d] || 0) + 1;
const expect = { PASS_item: 74, FAIL_item: 14, EXPECTED_REJECTION: 1, BLOCKED_probe_nonzero_exit: 12, BLOCKED_no_executable_probe: 611, BLOCKED_suite_no_item_verdict: 122 };
check('verdict_counts_exact', Object.keys(expect).every(k => counts[k] === expect[k]) &&
  Object.keys(counts).length === Object.keys(expect).length, JSON.stringify(counts));
const hist = {};
for (const r of items) hist[r.historical_status] = (hist[r.historical_status] || 0) + 1;
check('historical_unchanged_749_75_5_5',
  hist['通过'] === 749 && hist['阻塞'] === 75 && hist['未测试'] === 5 &&
  Object.entries(hist).filter(([k]) => k.startsWith('失败')).reduce((a, [, v]) => a + v, 0) === 5,
  JSON.stringify(hist));

// Evidence binding for the 89 decided items under exit-bound verdicts.
const manifest = parseCsv(fs.readFileSync(path.join(v21, 'evidence-manifest.csv'), 'utf8'));
const manMap = new Map(manifest.map(r => [r.path, r]));
let evBad = 0, decided = 0;
for (const r of items) {
  if (!['PASS_item', 'FAIL_item', 'EXPECTED_REJECTION'].includes(derived.get(r.id))) continue;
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
check('decided_89_evidence_bound', decided === 89 && evBad === 0, 'decided=' + decided + ' bad=' + evBad);

// command/exit consistency with probe-runs.csv for decided items.
let cmdBad = 0;
for (const r of items) {
  if (!['PASS_item', 'FAIL_item', 'EXPECTED_REJECTION'].includes(derived.get(r.id))) continue;
  const probes = r.probe.split(';'), exits = r.exit.split(';');
  probes.forEach((p, i) => { const run = runMap.get(p); if (!run || String(run.exit) !== String(exits[i])) cmdBad++; });
}
check('command_exit_matches_probe_runs', cmdBad === 0, 'bad=' + cmdBad + ' probes=' + runs.length);

// Source binding flag + recompute committed source hashes.
let bound = false;
try { const b = JSON.parse(fs.readFileSync(path.join(v21, 'source-binding.json'), 'utf8')); bound = b.bound === true || b.bound_to_fixed_sha === true || b.bound_to_committed_source === true; } catch (e) {}
check('source_bound_true', bound);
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
  ' pass_item=74 downgraded_nonzero=12 blocked_total=745');
process.exit(fail === 0 ? 0 : 1);
