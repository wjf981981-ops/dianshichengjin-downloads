'use strict';
/* V03 extra negative tests N9-N11 (GPT vpack6 review gaps):
   N9 output-diff: patched split query returns balance+1 (state untouched)
      -> probe must exit 1 with out=DIFF.
   N10 state-diff: patched split redeem deducts extra 1 from stored balance
      but compensates returned balance/balanceAfter +1 (output same)
      -> probe must exit 1 with state=DIFF.
   N11 subprocess-exception: probe subprocess throws uncaught
      -> gate copy must exit 1 (not hang / not pass).
   Fault injection copies the split database tree to a temp dir, patches one
   file, and recomputes that file's BINDING entry so binding verification
   passes and the behavioural comparison is what must catch the fault.
   Usage: node split-gpt-source/vpack9/neg-extra.cjs [repoRoot]
   Default repoRoot = two levels up from this file (clean-clone layout). */
const fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto');
const { spawnSync } = require('child_process');
const REPO = process.argv[2] ? path.resolve(process.argv[2])
  : path.resolve(__dirname, '..', '..');
const ORIG = path.join(REPO, 'split-deep2-source/app/database/db.js');
const SPLIT = path.join(REPO, 'split-gpt-source/app/database/db.js');
const VP6 = __dirname; /* vpack9: gate/probe/BINDING beside this file */
const binding = JSON.parse(fs.readFileSync(path.join(VP6, 'BINDING.json'), 'utf8'));
const sha256 = b => crypto.createHash('sha256').update(b).digest('hex');
const gitBlob = b => crypto.createHash('sha1')
  .update(Buffer.concat([Buffer.from('blob ' + b.length + '\0'), b])).digest('hex');
console.log('neg_extra_repo_root=<clean-clone> node=' + process.version +
  ' platform=' + process.platform + '-' + process.arch);
console.log('orig_repo_rel=split-deep2-source/app/database/db.js');
console.log('split_repo_rel=split-gpt-source/app/database/db.js');
let fail = 0;
const tmpRoot = fs.mkdtempSync(path.join(process.env.MM_TMP || os.tmpdir(), 'v03-neg9x-'));

function patchedSplit(label, patches) {
  const dir = path.join(tmpRoot, label);
  const dbDir = path.join(dir, 'database');
  fs.cpSync(path.dirname(SPLIT), dbDir, { recursive: true });
  const b = JSON.parse(JSON.stringify(binding));
  for (const [rel, from, to] of patches) {
    const f = path.join(dbDir, rel);
    const src = fs.readFileSync(f, 'utf8');
    if (!src.includes(from)) throw new Error(label + ' patch anchor not found in ' + rel + ': ' + from);
    fs.writeFileSync(f, src.replace(from, to));
    const buf = fs.readFileSync(f);
    b.split_files[rel] = { ...b.split_files[rel], bytes: buf.length,
      sha256: sha256(buf), git_blob: gitBlob(buf) };
    console.log(label + ' patched ' + rel + ' binding_recomputed=true');
  }
  const probeDir = path.join(dir, 'probe'); fs.mkdirSync(probeDir, { recursive: true });
  fs.copyFileSync(path.join(VP6, 'probe-mm-truecall.cjs'), path.join(probeDir, 'probe.cjs'));
  fs.writeFileSync(path.join(probeDir, 'BINDING.json'), JSON.stringify(b));
  return { probe: path.join(probeDir, 'probe.cjs'), splitDb: path.join(dbDir, 'db.js') };
}
function runNeg(label, probe, splitDb, expectRe) {
  const r = spawnSync(process.execPath, [probe, ORIG, splitDb],
    { encoding: 'utf8', env: process.env });
  const out = (r.stdout || '') + (r.stderr || '');
  const diffLines = out.split('\n').filter(l => /DIFF|RESULT/.test(l));
  for (const l of diffLines) console.log(label + ' | ' + l);
  const rejected = r.status === 1 && expectRe.test(out);
  console.log('NEGATIVE ' + label + ' exit=' + r.status + ' rejected=' + rejected +
    ' expect=' + expectRe);
  if (!rejected) { fail++; console.log('FAIL ' + label + ' not rejected as expected'); }
}
/* N9: output-only diff (query return balance+1, stored state untouched) */
{
  const { probe, splitDb } = patchedSplit('N9', [[
    'repositories/mm-cross-member.js',
    "cardNo: m.cardNo || '', balance: +m.balance || 0,",
    "cardNo: m.cardNo || '', balance: (+m.balance || 0) + 1,"]]);
  runNeg('N9-output-diff', probe, splitDb, /FAIL cross-query-phone out=DIFF state=same/);
}
/* N10: state-only diff (stored balance -1 extra, returns compensated +1) */
{
  const { probe, splitDb } = patchedSplit('N10', [
    ['repositories/mm-cross-member.js',
     'if (amount) m.balance = Math.round((bal - amount) * 100) / 100;',
     'if (amount) m.balance = Math.round((bal - amount - 1) * 100) / 100;'],
    ['repositories/mm-cross-member.js',
     'balanceAfter: +m.balance || 0,',
     'balanceAfter: (+m.balance || 0) + 1,'],
    ['repositories/mm-cross-member.js',
     'out = { ok: true, storeKey: key, memberId: m.id, balance: m.balance,',
     'out = { ok: true, storeKey: key, memberId: m.id, balance: m.balance + 1,']]);
  runNeg('N10-state-diff', probe, splitDb, /FAIL redeem-ok out=same state=DIFF/);
}
/* N11 both modes: subprocess exception -> gate exit 1 with and without --log-dir */
for (const mode of ['no-logdir', 'with-logdir']) {
  const dir = path.join(tmpRoot, 'N11-' + mode); fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(path.join(VP6, 'gate-v03.cjs'), path.join(dir, 'gate.cjs'));
  fs.copyFileSync(path.join(VP6, 'BINDING.json'), path.join(dir, 'BINDING.json'));
  fs.writeFileSync(path.join(dir, 'probe-mm-truecall.cjs'),
    "'use strict';\nthrow new Error('injected subprocess crash N11');\n");
  const gateArgs = mode === 'with-logdir'
    ? ['--log-dir', path.join(dir, 'logs'), ORIG, SPLIT] : [ORIG, SPLIT];
  const r = spawnSync(process.execPath, [path.join(dir, 'gate.cjs'), ...gateArgs],
    { encoding: 'utf8', env: process.env });
  const out = (r.stdout || '') + (r.stderr || '');
  for (const l of out.split('\n').filter(l => /FAIL|RESULT|injected/.test(l)))
    console.log('N11-' + mode + ' | ' + l);
  const rejected = r.status === 1 && /probe run1 exit=1/.test(out);
  console.log('NEGATIVE N11-' + mode + ' exit=' + r.status + ' rejected=' + rejected);
  if (!rejected) { fail++; console.log('FAIL N11-' + mode + ' gate did not reject crashing probe'); }
}
console.log('negative_extra_tests=' + (4 - fail) + '/4 rejected (N9 output-diff, N10 state-diff, N11 no-logdir, N11 with-logdir)');
console.log(fail === 0 ? 'RESULT PASS' : 'RESULT FAIL fail=' + fail);
process.exit(fail ? 1 : 0);
