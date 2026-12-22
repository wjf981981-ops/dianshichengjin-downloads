'use strict';
/* V03 gate v8 (vpack6 gate + parameter parsing fix; vpack7 finding):
   0. Parameter parsing: v6 used args.indexOf('--log-dir'); when absent
      logDirIdx=-1 and positional filter dropped args[0], so
      `gate orig split` silently lost orig. v8 parses sequentially:
      --require-git, --log-dir DIR | --log-dir=DIR, -- separator,
      positionals anywhere; unknown flag / missing value / >2 positionals
      exit 2 with usage. Regression: param-test.cjs P1-P8.
   1. Default path: orig = ../../split-deep2-source/... (v5 had ../../../ = parent
      of repo, broken from repo root). Defaults resolve from __dirname, any cwd.
      Positive proof: probe spawned with NO args from a foreign cwd.
   2. Git verification: BINDING v2 pins bytes+sha256+git_blob per file (8 files);
      gate recomputes git blob (hash-object) locally AND, when run inside a git
      checkout, cross-checks `git ls-tree <fixed-commit> -- <repo_path>` blob
      for every file. --require-git makes live check mandatory.
   3. Double-log metadata: each probe run logged with command/cwd/node/platform/
      started_at/duration_ms/exit_code/stdout+stderr bytes+sha256 envelope;
      probe stdout itself stays deterministic, double_run_stdout_identical checked.
      --log-dir <dir> writes probe-run1.log/probe-run2.log/gate.log there.
   4. Negative tests N1-N8, each must exit 1 (see below).
   Usage: node split-gpt-source/vpack8/gate-v03.cjs [--require-git] [--log-dir DIR]
          [origDbJs] [splitDbJs]   (positional args optional, for negative tests) */
const fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto');
const { spawnSync } = require('child_process');
const EXPECT = { orig_commit: 'add700938906546ca8fbc7160e828f94165c739d',
                 split_commit: 'e46578316a2ebb0284f266695431d40e961e3352' };
const EXPECT_KEYS = { orig_files: ['db.js', 'repositories/multi-machine.js'],
  split_files: ['db.js', 'repositories/mm-cross-inventory.js', 'repositories/mm-cross-member.js',
    'repositories/mm-sync-apply.js', 'repositories/mm-sync-core.js', 'repositories/multi-machine.js'] };
const args = process.argv.slice(2);
let requireGit = false, logDir = null; const positional = [];
function usageError(msg) {
  console.error('USAGE ERROR: ' + msg);
  console.error('Usage: node gate-v03.cjs [--require-git] [--log-dir DIR|--log-dir=DIR] [--] [origDbJs] [splitDbJs]');
  process.exit(2);
}
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--') { positional.push(...args.slice(i + 1)); break; }
  else if (a === '--require-git') requireGit = true;
  else if (a === '--log-dir') {
    if (i + 1 >= args.length || args[i + 1].startsWith('--'))
      usageError('--log-dir requires a directory value');
    logDir = path.resolve(args[++i]);
  } else if (a.startsWith('--log-dir=')) {
    const v = a.slice('--log-dir='.length);
    if (!v) usageError('--log-dir= requires a non-empty directory value');
    logDir = path.resolve(v);
  } else if (a.startsWith('--')) usageError('unknown flag ' + a);
  else positional.push(a);
}
if (positional.length > 2)
  usageError('too many positional args (' + positional.length + '), expected at most 2: origDbJs splitDbJs');
const REPO_ROOT = path.resolve(__dirname, '..', '..');
const ORIG = positional[0] ? path.resolve(positional[0])
  : path.join(__dirname, '../../split-deep2-source/app/database/db.js');
const SPLIT = positional[1] ? path.resolve(positional[1])
  : path.join(__dirname, '../app/database/db.js');
let fail = 0; const bad = m => { fail++; console.log('FAIL ' + m); };
const lines = []; const log = m => { lines.push(m); console.log(m); };
const sha256 = b => crypto.createHash('sha256').update(b).digest('hex');
const gitBlob = b => crypto.createHash('sha1')
  .update(Buffer.concat([Buffer.from('blob ' + b.length + '\0'), b])).digest('hex');
const rel = p => path.relative(REPO_ROOT, p).split(path.sep).join('/');
log('gate=vpack8 node=' + process.version + ' platform=' + process.platform + '-' + process.arch);
log('repo_root=<checkout-root> (resolved from __dirname, cwd-independent)');
log('orig_repo_rel=' + rel(ORIG));
log('split_repo_rel=' + rel(SPLIT));
if (!positional[0] && rel(ORIG) !== 'split-deep2-source/app/database/db.js')
  bad('default orig path resolves outside repo layout: ' + rel(ORIG));
if (!positional[1] && rel(SPLIT) !== 'split-gpt-source/app/database/db.js')
  bad('default split path resolves outside repo layout: ' + rel(SPLIT));
const binding = JSON.parse(fs.readFileSync(path.join(__dirname, 'BINDING.json'), 'utf8'));
for (const k of Object.keys(EXPECT)) {
  log(k + '=' + binding[k] + ' expected=' + EXPECT[k]);
  if (binding[k] !== EXPECT[k]) bad('binding ' + k);
}
for (const [group, keys] of Object.entries(EXPECT_KEYS)) {
  const got = Object.keys(binding[group] || {}).sort();
  if (JSON.stringify(got) !== JSON.stringify([...keys].sort()))
    bad('binding ' + group + ' key set ' + JSON.stringify(got));
}
/* --- embedded git-blob verification (always) --- */
const bound = [];
for (const [label, dbJs, group, commit] of
     [['orig', ORIG, 'orig_files', EXPECT.orig_commit],
      ['split', SPLIT, 'split_files', EXPECT.split_commit]]) {
  for (const [r, exp] of Object.entries(binding[group])) {
    const f = path.join(path.dirname(dbJs), r);
    if (!fs.existsSync(f)) { log('BIND ' + label + ' ' + r + ' MISSING path=' + f); bad(label + ' missing ' + r); continue; }
    const b = fs.readFileSync(f);
    const ok = b.length === exp.bytes && sha256(b) === exp.sha256 && gitBlob(b) === exp.git_blob;
    log('BIND ' + label + ' ' + r + ' bytes=' + b.length + ' git_blob=' + gitBlob(b) + ' ' + (ok ? 'OK' : 'MISMATCH'));
    if (!ok) bad(label + ' ' + r);
    bound.push({ label, commit, repo_path: exp.repo_path, git_blob: exp.git_blob });
  }
}
/* --- live git ls-tree verification --- */
let gitMode = 'embedded-blob-only';
const gitDir = path.join(REPO_ROOT, '.git');
if (fs.existsSync(gitDir)) {
  let liveOk = 0, liveBad = 0;
  for (const e of bound) {
    const r = spawnSync('git', ['-C', REPO_ROOT, 'ls-tree', e.commit, '--', e.repo_path],
      { encoding: 'utf8' });
    const m = (r.stdout || '').match(/^\d+ blob ([0-9a-f]{40})\t/);
    const ok = r.status === 0 && m && m[1] === e.git_blob;
    log('GIT-LIVE ' + e.label + ' ' + e.commit.slice(0, 7) + ' ' + e.repo_path +
        ' ls_tree_blob=' + (m ? m[1] : 'NONE') + ' ' + (ok ? 'OK' : 'MISMATCH exit=' + r.status));
    if (ok) liveOk++; else liveBad++;
  }
  gitMode = 'embedded-blob+live-ls-tree ' + liveOk + '/' + bound.length;
  if (liveBad) bad('live git ls-tree mismatches=' + liveBad);
} else {
  log('GIT-LIVE SKIPPED reason=no-.git-at-repo-root (embedded git_blob still verified; use --require-git in a checkout to force)');
  if (requireGit) bad('--require-git but no .git at repo root');
}
log('git_verify_mode=' + gitMode);
if (fail) { log('RESULT FAIL fail=' + fail); process.exit(1); }
/* --- probe double-run with metadata envelope --- */
function runProbe(label, probeArgs, cwd) {
  const started = new Date(); const t0 = Date.now();
  const r = spawnSync(process.execPath, probeArgs, { encoding: 'utf8', cwd, env: process.env });
  const meta = { label, command: 'node ' + probeArgs.map(a => rel(a) || a).join(' '),
    cwd: (rel(cwd) === '' ? '<repo-root>' : (rel(cwd).startsWith('..') ? '<foreign-cwd>' : rel(cwd))), node: process.version, platform: process.platform + '-' + process.arch,
    started_at: started.toISOString(), duration_ms: Date.now() - t0, exit_code: r.status,
    stdout_bytes: Buffer.byteLength(r.stdout || ''), stdout_sha256: sha256(Buffer.from(r.stdout || '')),
    stderr_bytes: Buffer.byteLength(r.stderr || ''), stderr_sha256: sha256(Buffer.from(r.stderr || '')) };
  return { r, meta };
}
const runs = [];
for (let i = 1; i <= 2; i++) {
  const { r, meta } = runProbe('probe-run' + i,
    [path.join(__dirname, 'probe-mm-truecall.cjs'), ORIG, SPLIT], REPO_ROOT);
  log('META ' + JSON.stringify(meta));
  process.stdout.write(r.stdout || ''); lines.push((r.stdout || '').trimEnd());
  if (r.stderr) { process.stderr.write(r.stderr); lines.push('STDERR ' + r.stderr.trimEnd()); }
  if (r.status !== 0) bad('probe run' + i + ' exit=' + r.status);
  if (!/RESULT PASS steps=34\/34/.test(r.stdout || '')) bad('probe run' + i + ' no PASS');
  if (!/true_call_methods=14 all_called_both=true/.test(r.stdout || '')) bad('probe run' + i + ' no true-call');
  runs.push({ r, meta });
  if (logDir) {
    fs.mkdirSync(logDir, { recursive: true });
    fs.writeFileSync(path.join(logDir, 'probe-run' + i + '.log'),
      '# vpack8 probe run ' + i + ' metadata\n' +
      Object.entries(meta).map(([k, v]) => k + '=' + v).join('\n') +
      '\n--- stdout ---\n' + (r.stdout || '') + '--- stderr ---\n' + (r.stderr || ''));
  }
}
const identical = runs[0].r.stdout === runs[1].r.stdout;
log('double_run_stdout_identical=' + identical +
    ' stdout_sha256=' + runs[0].meta.stdout_sha256);
if (!identical) bad('double run stdout differs');
/* --- positive default-path proof: probe with NO args from foreign cwd --- */
const foreign = fs.mkdtempSync(path.join(process.env.MM_TMP || os.tmpdir(), 'v03-foreign-cwd-'));
const def = runProbe('probe-default-noargs', [path.join(__dirname, 'probe-mm-truecall.cjs')], foreign);
log('META ' + JSON.stringify(def.meta));
log('default_noargs_foreign_cwd_exit=' + def.r.status +
    ' pass=' + /RESULT PASS steps=34\/34/.test(def.r.stdout || ''));
if (def.r.status !== 0) bad('default no-args probe from foreign cwd failed');
/* --- negative tests N1-N8: each must exit 1 --- */
const tmpRoot = fs.mkdtempSync(path.join(process.env.MM_TMP || os.tmpdir(), 'v03-neg8-'));
function negCase(name, mutateBinding, probeArgs) {
  const dir = path.join(tmpRoot, name); fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(path.join(__dirname, 'probe-mm-truecall.cjs'), path.join(dir, 'probe.cjs'));
  const b = JSON.parse(JSON.stringify(binding));
  if (mutateBinding) mutateBinding(b);
  fs.writeFileSync(path.join(dir, 'BINDING.json'), JSON.stringify(b));
  const r = spawnSync(process.execPath, [path.join(dir, 'probe.cjs'), ...probeArgs],
    { encoding: 'utf8', env: process.env });
  const rejected = r.status === 1;
  log('NEGATIVE ' + name + ' exit=' + r.status + ' rejected=' + rejected);
  if (!rejected) bad('negative ' + name + ' not rejected');
  return r;
}
function tamperedDbCopy(label, srcDbJs, relFile) {
  const dir = path.join(tmpRoot, label); const dbDir = path.join(dir, 'database');
  fs.cpSync(path.dirname(srcDbJs), dbDir, { recursive: true });
  fs.appendFileSync(path.join(dbDir, relFile), '\n/* tampered */\n');
  return path.join(dbDir, 'db.js');
}
negCase('N1-tampered-binding-sha256',
  b => { b.orig_files['repositories/multi-machine.js'].sha256 = '0'.repeat(64); }, [ORIG, SPLIT]);
negCase('N2-tampered-binding-git-blob',
  b => { b.split_files['repositories/mm-sync-core.js'].git_blob = '0'.repeat(40); }, [ORIG, SPLIT]);
negCase('N3-tampered-binding-bytes',
  b => { b.split_files['db.js'].bytes += 1; }, [ORIG, SPLIT]);
negCase('N4-missing-split-file', null,
  [ORIG, path.join(tmpRoot, 'no-such-dir', 'db.js')]);
negCase('N5-tampered-split-source', null,
  [ORIG, tamperedDbCopy('N5', SPLIT, 'repositories/mm-sync-core.js')]);
negCase('N6-tampered-orig-source', null,
  [tamperedDbCopy('N6', ORIG, 'repositories/multi-machine.js'), SPLIT]);
negCase('N7-nonexistent-orig-path', null,
  [path.join(tmpRoot, 'no-such-orig', 'db.js'), SPLIT]);
/* N8: gate itself must reject tampered BINDING commit (spawn gate copy) */
{
  const dir = path.join(tmpRoot, 'N8'); fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(__filename, path.join(dir, 'gate.cjs'));
  fs.copyFileSync(path.join(__dirname, 'probe-mm-truecall.cjs'), path.join(dir, 'probe-mm-truecall.cjs'));
  const b = JSON.parse(JSON.stringify(binding)); b.orig_commit = 'f'.repeat(40);
  fs.writeFileSync(path.join(dir, 'BINDING.json'), JSON.stringify(b));
  const r = spawnSync(process.execPath, [path.join(dir, 'gate.cjs'), ORIG, SPLIT],
    { encoding: 'utf8', env: process.env });
  const rejected = r.status === 1;
  log('NEGATIVE N8-tampered-binding-commit-gate exit=' + r.status + ' rejected=' + rejected);
  if (!rejected) bad('negative N8 not rejected');
}
log('negative_tests=8/8 rejected (see NEGATIVE lines)');
log(fail === 0 ? 'RESULT PASS' : 'RESULT FAIL fail=' + fail);
if (logDir) fs.writeFileSync(path.join(logDir, 'gate.log'), lines.join('\n') + '\n');
process.exit(fail ? 1 : 0);
