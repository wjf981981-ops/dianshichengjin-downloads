'use strict';
// Negative tests for gate-v24: every tamper must be rejected with exit 1 AND
// the expected FAIL diagnostic name in stdout (not exit code alone).
const fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const here = __dirname;
let v21 = path.join(here, '..', 'vpack21');
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) if (argv[i] === '--v21') v21 = argv[++i];
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'v23neg-'));
const verdict = fs.readFileSync(path.join(here, '834-EXIT-VERDICT.csv'), 'utf8');
const items = fs.readFileSync(path.join(v21, '834-ITEM-BOUND.csv'), 'utf8');
const runs = fs.readFileSync(path.join(v21, 'probe-runs.csv'), 'utf8');
const stderrMan = fs.readFileSync(path.join(here, 'probe-stderr-manifest.csv'), 'utf8');
function run(extra) {
  const r = spawnSync(process.execPath, [path.join(here, 'gate-v24.cjs'), '--v21', v21, ...extra], { encoding: 'utf8' });
  return { code: r.status, out: (r.stdout || '') + (r.stderr || '') };
}
let pass = 0, fail = 0;
function neg(name, extra, expectDiag) {
  const { code, out } = run(extra);
  const diagOk = out.includes('FAIL ' + expectDiag);
  if (code === 1 && diagOk) { pass++; console.log('PASS neg_' + name + ' rejected exit=1 diag=' + expectDiag); }
  else { fail++; console.log('FAIL neg_' + name + ' exit=' + code + ' diag_' + expectDiag + '=' + diagOk); }
}
function tmpFile(name, content) { const p = path.join(tmp, name); fs.writeFileSync(p, content); return p; }
function copyProbeDir(name, mutate) {
  const dir = path.join(tmp, name); fs.mkdirSync(dir);
  const src = path.join(v21, 'logs', 'probes');
  for (const fn of fs.readdirSync(src)) fs.copyFileSync(path.join(src, fn), path.join(dir, fn));
  mutate(dir);
  return dir;
}

const base = run([]);
if (base.code === 0 && base.out.includes('RESULT PASS')) { pass++; console.log('PASS neg_baseline exit=0'); }
else { fail++; console.log('FAIL neg_baseline exit=' + base.code); }

// 1. Flip a true PASS verdict to BLOCKED in verdict CSV.
neg('flip_verdict_pass_to_blocked',
  ['--verdict', tmpFile('v1.csv', verdict.replace(',PASS_item,', ',BLOCKED_no_executable_probe,'))],
  'derived_matches_verdict_csv_834');
// 2. Promote a downgraded non-zero-exit item back to PASS (the exact vpack22 flaw).
neg('promote_downgraded_to_pass',
  ['--verdict', tmpFile('v2.csv', verdict.replace(',BLOCKED_probe_nonzero_exit,', ',PASS_item,'))],
  'derived_matches_verdict_csv_834');
// 3. Delete a verdict row.
neg('delete_verdict_row',
  ['--verdict', tmpFile('v3.csv', verdict.split('\n').filter((_, i) => i !== 5).join('\n'))],
  'verdict_total_834');
// 4. Tamper recorded exit of a clean PASS probe (FC-probe 0 -> 1): its 13 PASS
//    items must stop deriving as PASS, so verdict CSV no longer matches.
neg('tamper_clean_probe_exit_to_1',
  ['--runs', tmpFile('runs1.csv', runs.replace('FC-probe.cjs,DSCJ_APP=<pack>/source-app node probes/FC-probe.cjs,0,',
    'FC-probe.cjs,DSCJ_APP=<pack>/source-app node probes/FC-probe.cjs,1,'))],
  'derived_matches_verdict_csv_834');
// 5. Forge FD-probe clean: exit 2 -> 0 in runs AND clear its fatal stderr log
//    (bytes kept consistent by also fixing stderr_bytes in the runs copy).
//    Only then would the 12 derive as PASS again -> must mismatch verdict CSV.
const runsForged = runs
  .replace('FD-probe.cjs,DSCJ_APP=<pack>/source-app node probes/FD-probe.cjs,2,',
    'FD-probe.cjs,DSCJ_APP=<pack>/source-app node probes/FD-probe.cjs,0,')
  .replace(/^(FD-probe\.cjs,[^,]*,[^,]*,[^,]*,[^,]*,[0-9a-f]{64},)333$/m, '$10');
const dirForged = copyProbeDir('probes-forged', dir => {
  fs.writeFileSync(path.join(dir, 'FD-probe.cjs.stderr.log'), '');
});
neg('forge_fd_exit0_and_clear_fatal_stderr',
  ['--runs', tmpFile('runs2.csv', runsForged), '--probe-dir', dirForged],
  'probe_stderr_sha256_bound_38');
// 6. T747 JSON semantic tamper: dbKept true -> false.
const dirT747 = copyProbeDir('probes-t747', dir => {
  const p = path.join(dir, 'R8-db2-results.json');
  const j = JSON.parse(fs.readFileSync(p, 'utf8'));
  j.T747.dbKept = false;
  fs.writeFileSync(p, JSON.stringify(j));
});
neg('tamper_t747_json_dbkept', ['--probe-dir', dirT747], 't747_expected_rejection_json');
// 7. Flip an items-registry verdict.
neg('flip_items_verdict',
  ['--items', tmpFile('i1.csv', items.replace(',PASS_item,', ',FAIL_item,'))],
  'derived_matches_items_except_downgraded_12');
// 8. Forge an evidence hash in items registry (first PASS_item row).
const itemLines = items.split('\n');
const passIdx = itemLines.findIndex(l => l.includes(',PASS_item,'));
itemLines[passIdx] = itemLines[passIdx].replace(/[0-9a-f]{64}/, '0'.repeat(64));
neg('forge_evidence_hash',
  ['--items', tmpFile('i2.csv', itemLines.join('\n'))],
  'decided_89_evidence_bound');


// 9. Tamper stderr content keeping same byte length (flip first byte of
//    FD stderr): bytes-only binding would miss this, sha256 must reject.
const dirStderrFlip = copyProbeDir('probes-stderr-flip', dir => {
  const p = path.join(dir, 'FD-probe.cjs.stderr.log');
  const b = fs.readFileSync(p); b[0] = b[0] ^ 1; fs.writeFileSync(p, b);
});
neg('tamper_stderr_same_bytes', ['--probe-dir', dirStderrFlip], 'probe_stderr_sha256_bound_38');
// 10. Forge a sha256 in stderr manifest.
neg('forge_stderr_manifest_sha',
  ['--stderr-manifest', tmpFile('sm1.csv', stderrMan.replace(/[0-9a-f]{64}/, '0'.repeat(64)))],
  'probe_stderr_sha256_bound_38');
// 11. Delete a stderr manifest row.
neg('delete_stderr_manifest_row',
  ['--stderr-manifest', tmpFile('sm2.csv', stderrMan.split('\n').filter((_, i) => i !== 3).join('\n'))],
  'stderr_manifest_38_exact');

console.log('RESULT ' + (fail === 0 ? 'PASS' : 'FAIL') + ' neg=' + pass + '/' + (pass + fail));
process.exit(fail === 0 ? 0 : 1);
