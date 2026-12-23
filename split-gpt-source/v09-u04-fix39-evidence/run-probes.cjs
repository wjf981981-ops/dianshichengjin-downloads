'use strict';
/* U04 独立复跑 wrapper(fix39): 干净 runner 上组装探针 app、
   双实现验 HASHES、逐探针运行并计数 PASS/FAIL/SKIP。
   任一 FAIL 或探针非零退出 => 本进程退出 1。SKIP 如实计数,
   不计 PASS。用法: node run-probes.cjs <evidenceDir> [probe...]
   默认探针集见 DEFAULT_PROBES; 显式传探针名(不带 .cjs)可覆盖,
   供 fix14 回归探针用假探针测计数逻辑。 */
const fs = require('fs'), os = require('os'), path = require('path');
const crypto = require('crypto'); /* fix39 log sha */
const { spawnSync } = require('child_process');
const E = path.resolve(process.argv[2] || '.');
const DEFAULT_PROBES = ['probe-v09-u04-fix39', 'probe-v09-u04-fix38', 'probe-v09-u04-fix37', 'probe-v09-u04-fix36', 'probe-v09-u04-fix34', 'probe-v09-u04-fix33', 'probe-v09-u04-fix32', 'probe-v09-u04-fix31', 'probe-v09-u04-fix30', 'probe-v09-u04-fix29', 'probe-v09-u04-fix28', 'probe-v09-u04-fix27', 'probe-v09-u04-fix26', 'probe-v09-u04-fix25', 'probe-v09-u04-fix24', 'probe-v09-u04-fix23', 'probe-v09-u04-fix22', 'probe-v09-u04-fix21', 'probe-v09-u04-fix20', 'probe-v09-u04-fix19', 'probe-v09-u04-fix18', 'probe-v09-u04-fix17', 'probe-v09-u04-fix16', 'probe-v09-u04-fix15', 'probe-v09-u04-fix14', 'probe-v09-u04-fix13',
  'probe-v09-u04-fix12', 'probe-v09-u04-fix11', 'probe-v09-u04-fix10',
  'probe-v09-u04-fix9', 'probe-regression-fix7', 'probe-regression-fix5',
  'probe-regression-fix4', 'probe-regression-fix3'];
const probes = process.argv.length > 3 ? process.argv.slice(3) : DEFAULT_PROBES;
const outDir = path.resolve(process.env.DSCJ_RUNNER_OUT || 'u04-runner-out');
/* fix39: output dir must stay inside cwd or the OS temp dir;
   an injected absolute path elsewhere is refused. */
{
  const roots = [process.cwd(), os.tmpdir()].map((r) =>
    path.resolve(r) + path.sep);
  if (!roots.some((r) => (outDir + path.sep).startsWith(r))) {
    console.log('FAIL runner-out outside cwd/tmp: ' + outDir);
    process.exit(1);
  }
}

/* fix39: PATH-independent pinned python + fixed child PATH.
   Inherited PATH is dropped: a writable PATH entry must not
   shadow python/node. Candidates are fixed system/toolcache
   dirs only; not found => fail closed (null). */
function pinnedPython() {
  const cands = [];
  if (process.platform === 'win32') {
    for (const base of ['C:\\hostedtoolcache\\windows\\Python'])
      try { for (const v of fs.readdirSync(base).sort().reverse())
        cands.push(path.join(base, v, 'x64', 'python.exe')); } catch (e) {}
    cands.push('C:\\Program Files\\Python312\\python.exe',
               'C:\\Windows\\System32\\python.exe');
  } else {
    try { for (const v of fs.readdirSync('/opt/hostedtoolcache/Python').sort().reverse())
      cands.push('/opt/hostedtoolcache/Python/' + v + '/x64/bin/python3'); } catch (e) {}
    cands.push('/usr/local/bin/python3', '/usr/bin/python3', '/bin/python3');
  }
  /* fix39: realpath must not land under cwd/evidence/home/tmp
     (a symlink in a fixed dir pointing into a writable tree is
     refused, same口径 as pinned_exec.py); must be executable. */
  const forbidden = [process.cwd(), __dirname, os.homedir(), os.tmpdir()]
    .map((r) => { try { return fs.realpathSync(r); } catch (e) {
      return path.resolve(r); } });
  for (const c of cands) {
    try { const real = fs.realpathSync(c);
      if (!fs.statSync(real).isFile()) continue;
      if (process.platform !== 'win32')
        fs.accessSync(real, fs.constants.X_OK);
      if (forbidden.some((r) => real === r ||
          real.startsWith(r + path.sep))) continue;
      return real; } catch (e) {}
  }
  return null;
}
function fixedPath() {
  if (process.platform === 'win32') {
    const parts = ['C:\\Windows\\System32', 'C:\\Windows',
      'C:\\Program Files\\nodejs', 'C:\\Program Files\\Git\\cmd',
      'C:\\Program Files\\Git\\usr\\bin'];
    for (const [base, sub] of [['C:\\hostedtoolcache\\windows\\node', 'x64'],
                               ['C:\\hostedtoolcache\\windows\\Python', 'x64']])
      try { for (const v of fs.readdirSync(base).sort().reverse())
        parts.push(path.join(base, v, sub)); } catch (e) {}
    return parts.join(';');
  }
  const parts = [];
  for (const tool of ['node', 'Python'])
    try { for (const v of fs.readdirSync('/opt/hostedtoolcache/' + tool).sort().reverse())
      parts.push('/opt/hostedtoolcache/' + tool + '/' + v + '/x64/bin'); } catch (e) {}
  parts.push('/usr/local/bin', '/usr/bin', '/bin');
  return parts.join(':');
}
const PINNED_PYTHON = pinnedPython();
if (!PINNED_PYTHON) {
  console.log('FAIL pinned python not found in fixed dirs');
  process.exit(1);
}
function childEnv(extra) {
  const env = {};
  for (const k of ['SystemRoot', 'WINDIR', 'TEMP', 'TMP',
                   'HOME', 'USERPROFILE', 'LANG', 'LC_ALL'])
    if (process.env[k]) env[k] = process.env[k];
  env.PATH = fixedPath();
  env.PYTHONDONTWRITEBYTECODE = '1';
  env.DSCJ_PYTHON = PINNED_PYTHON;
  return Object.assign(env, extra || {});
}
fs.mkdirSync(outDir, { recursive: true });
const lines = [];
function log(s) { lines.push(s); console.log(s); }
log('env platform=' + process.platform + ' arch=' + process.arch +
  ' node=' + process.version + ' os=' + os.type() + ' ' + os.release());
log('evidence=' + E);
/* 组装探针 app: 证据 source/app + 完整性占位(与 fix14 workflow 同口径) */
const app = path.join(outDir, 'u04app');
fs.mkdirSync(app, { recursive: true });
for (const n of fs.readdirSync(path.join(E, 'source', 'app')))
  if (/\.(js|json)$/.test(n))
    fs.copyFileSync(path.join(E, 'source', 'app', n), path.join(app, n));
for (const n of ['index.html', 'waiter.html', 'preload.js', 'db.js',
    'devices.js', 'tools-agent.js', 'hot-update.js', 'icon.ico'])
  if (!fs.existsSync(path.join(app, n)))
    fs.writeFileSync(path.join(app, n), 'stub');
fs.writeFileSync(path.join(app, 'package.json'), '{}');
let totalPass = 0, totalFail = 0, totalSkip = 0;
function count(out) {
  const c = { pass: 0, fail: 0, skip: 0 };
  for (const l of out.split(/\r?\n/)) {
    if (/^PASS /.test(l)) c.pass++;
    else if (/^FAIL /.test(l)) c.fail++;
    else if (/^SKIP /.test(l)) c.skip++;
  }
  return c;
}
function runCheck(name, cmd, args, env) {
  const startedAt = new Date().toISOString();
  const r = spawnSync(cmd, args, { encoding: 'utf8', timeout: 600000,
    maxBuffer: 64 * 1024 * 1024,
    env: childEnv(env) });
  let out = (r.stdout || '') + (r.stderr || '');
  if (r.error) out += '\nFAIL ' + name + ' subprocess-' +
    (r.error.code || r.error.message) + ' (timeout/spawn fail-closed)';
  /* fix39: per-check log carries header/footer with exit code;
     a previous run's log is rotated, never overwritten (the
     21:41 loss must not recur on the runner either). */
  const logPath = path.join(outDir, name + '.log');
  if (fs.existsSync(logPath)) {
    const stamp = startedAt.replace(/[:.]/g, '-');
    fs.renameSync(logPath,
      path.join(outDir, name + '.' + stamp + '.log'));
  }
  const framed = '# check=' + name + ' started=' + startedAt +
    ' platform=' + process.platform + '\n' + out +
    (out.endsWith('\n') ? '' : '\n') +
    '# exit=' + r.status + ' signal=' + (r.signal || '') + '\n';
  fs.writeFileSync(logPath, framed);
  const logSha256 = crypto.createHash('sha256')
    .update(framed).digest('hex');
  const c = count(out);
  const failed = r.error || r.status !== 0 || c.fail > 0;
  if (failed && c.fail === 0) c.fail = 1; /* 非零退出无 FAIL 行也算 FAIL */
  totalPass += c.pass; totalFail += c.fail; totalSkip += c.skip;
  log(name + ' exit=' + r.status + ' PASS=' + c.pass +
    ' FAIL=' + c.fail + ' SKIP=' + c.skip);
  return { name, exit: r.status, pass: c.pass, fail: c.fail, skip: c.skip,
    startedAt, logSha256 };
}
const results = [];
const python = PINNED_PYTHON;
const vhPy = runCheck('verify-hashes-py', python,
  [path.join(E, 'verify-hashes.py'), E]);
results.push(vhPy);
const vhCjs = runCheck('verify-hashes-cjs', process.execPath,
  [path.join(E, 'verify-hashes.cjs'), E]);
results.push(vhCjs);
/* HASHES count assertion on the runner itself (fix29): both
   verifiers must report checked == HASHES.csv non-self rows
   and mismatch=0; a verifier exiting 0 with a wrong/empty
   count must not pass the wrapper. */
{
  const rows = fs.readFileSync(path.join(E, 'HASHES.csv'), 'utf8')
    .split('\n').filter(r => r && !r.startsWith('./HASHES.csv,'));
  const grab = (name) => {
    const out = fs.readFileSync(path.join(outDir, name + '.log'), 'utf8');
    const m = out.match(/checked=(\d+) mismatch=(\d+)/);
    return m ? [Number(m[1]), Number(m[2])] : null;
  };
  const a = grab('verify-hashes-py'), b = grab('verify-hashes-cjs');
  const okCount = a && b && a[0] === rows.length && b[0] === rows.length
    && a[1] === 0 && b[1] === 0;
  if (okCount) { totalPass++; log('PASS hashes-count checked=' + rows.length); }
  else {
    totalFail++;
    log('FAIL hashes-count rows=' + rows.length +
      ' py=' + JSON.stringify(a) + ' cjs=' + JSON.stringify(b));
  }
  results.push({ name: 'hashes-count', exit: okCount ? 0 : 1,
    pass: okCount ? 1 : 0, fail: okCount ? 0 : 1, skip: 0 });
}
for (const p of probes)
  results.push(runCheck(p, process.execPath,
    [path.join(E, 'probes', p + '.cjs')],
    { DSCJ_APP: app,
      DSCJ_VERIFY_HASHES: path.join(E, 'verify-hashes.py') }));
const summary = { platform: process.platform, node: process.version,
  startedAt: new Date().toISOString(), evidence: E,
  pass: totalPass, fail: totalFail, skip: totalSkip, results };
log('SUMMARY PASS=' + totalPass + ' FAIL=' + totalFail +
  ' SKIP=' + totalSkip);
fs.writeFileSync(path.join(outDir, 'summary.json'),
  JSON.stringify(summary, null, 1) + '\n');
fs.writeFileSync(path.join(outDir, 'summary.txt'), lines.join('\n') + '\n');
process.exit(totalFail ? 1 : 0);
