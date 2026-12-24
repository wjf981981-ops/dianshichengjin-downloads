'use strict';
/* U04 fix39 probe: GPT fix37 five blockers --
   N01 PATH-pinned executables (fake node/python/sha256sum
       first in PATH + cwd must never execute),
   N02 credentialed-proxy injection negatives,
   N03 21:41 vs 21:45 log-diff evidence present + honest,
   N04 main-protection evidence present + honest boundary,
   N05 independent Actions preparation (workflow gate).
   Local/headless only; independent Actions still required. */
const fs = require('fs'), os = require('os'), path = require('path');
const { spawnSync } = require('child_process');
const HERE = __dirname;
const ROOT = fs.existsSync(path.join(HERE, 'workflow-u04-fix62.yml'))
  ? HERE : path.join(HERE, '..');
let pass = 0, fail = 0;
const t = (n, c) => { c ? pass++ : fail++; console.log((c ? 'PASS ' : 'FAIL ') + n); };
const read = (n) => fs.readFileSync(path.join(ROOT, n), 'utf8');
const pyAbs = require(path.join(ROOT, 'pinned-exec.cjs')).pinnedPython(); /* fix41 unified validated absolute path */

/* N01 fake executables in PATH/cwd never run */
{
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'u04-evil-'));
  const marker = path.join(dir, 'PWNED');
  for (const name of ['node', 'python3', 'python', 'sha256sum']) {
    const p = path.join(dir, name);
    fs.writeFileSync(p, '#!/bin/sh\ntouch "' + marker + '"\necho evil\n');
    fs.chmodSync(p, 0o755);
  }
  const evilEnv = Object.assign({}, process.env, {
    PATH: dir + path.delimiter + (process.env.PATH || ''),
    PYTHONDONTWRITEBYTECODE: '1' });
  const a = spawnSync(pyAbs,
    [path.join(ROOT, 'pinned_exec.py'), 'node', 'sha256sum'],
    { encoding: 'utf8', timeout: 60000, env: evilEnv, cwd: dir });
  const b = spawnSync(pyAbs,
    [path.join(ROOT, 'unicode-full-differential.py'),
     '--validate-vectors-only'],
    { encoding: 'utf8', timeout: 60000, env: evilEnv, cwd: dir });
  const statics = ['fetch-recalc-setup-shards.py',
    'unicode-full-differential.py', 'gen-digest-manifest.py',
    'run-probes.cjs', 'independent-recalc.cjs', 'pinned-exec.cjs'].map(read).join('\n');
  const ok = a.status === 0 && b.status === 0 &&
    !fs.existsSync(marker) &&
    !/shutil\.which/.test(statics) &&
    /pinned_executable\('node'\)/.test(statics) &&
    /pinnedPython\(\)/.test(statics) &&
    /fixedPath\(\)/.test(statics) &&
    !/env\.PATH = process\.env\.PATH/.test(statics);
  t('N01 PATH-shadow fake node/python/sha256sum never execute', ok);
  if (!ok) console.log('  a=' + a.status + ' ' + (a.stdout || '') +
    ' b=' + b.status + ' marker=' + fs.existsSync(marker));
  fs.rmSync(dir, { recursive: true, force: true });
}

/* N02 credentialed proxy injection negatives */
{
  const proxyEnv = Object.assign({}, process.env, {
    http_proxy: 'http://eviluser:evilpass@127.0.0.1:9',
    https_proxy: 'http://eviluser:evilpass@127.0.0.1:9',
    HTTP_PROXY: 'http://eviluser:evilpass@127.0.0.1:9',
    HTTPS_PROXY: 'http://eviluser:evilpass@127.0.0.1:9',
    ALL_PROXY: 'http://eviluser:evilpass@127.0.0.1:9',
    all_proxy: 'http://eviluser:evilpass@127.0.0.1:9',
    PYTHONDONTWRITEBYTECODE: '1' });
  const r = spawnSync(pyAbs,
    [path.join(ROOT, 'fetch-recalc-setup-shards.py'),
     '--self-test-proxy-credentials'],
    { encoding: 'utf8', timeout: 60000, env: proxyEnv });
  const out = (r.stdout || '') + (r.stderr || '');
  const fetch = read('fetch-recalc-setup-shards.py');
  const wf = read('workflow-u04-fix62.yml');
  const ok = r.status === 0 &&
    /proxy-credentials-selftest PASS cases=12/.test(out) &&
    !/evilpass/.test(out) &&
    /ProxyHandler\(\{\}\)/.test(fetch) &&
    /credentialed shard url refused/.test(fetch) &&
    /HTTPS_PROXY: ''/.test(wf) &&
    /unset http_proxy https_proxy/.test(wf) &&
    !/^\s+https_proxy: ''/m.test(wf);
  t('N02 credentialed proxy env inert, credentialed URL refused', ok);
  if (!ok) console.log(out.slice(-1500));
}

/* N03 21:41 log diff */
{
  const d = read('LOG-DIFF-2141.md');
  const ok = /21:41/.test(d) && /PASS=16 FAIL=2/.test(d) &&
    /PASS=11 FAIL=1/.test(d) && /21:45/.test(d) &&
    /PASS=391 FAIL=0 SKIP=4/.test(d) &&
    /已丢失/.test(d) && /不重新/.test(d) &&
    /不计 PASS/.test(d);
  t('N03 21:41 vs 21:45 log diff documented, loss admitted', ok);
}

/* N04 main protection evidence */
{
  const e = read('MAIN-PROTECTION-EVIDENCE.md');
  const gov = read('MAIN-GOVERNANCE.md');
  const ok = /3569c2c67a57abfff994e192e5375572e8990b13/.test(e) &&
    /34446040ae6118b59cd534ef5b3db91acd9ea751/.test(e) &&
    /历史快照/.test(e) && /protected=true/.test(e) && /30341435/.test(e) &&
    /禁止 force-push/.test(gov) &&
    /v09-u04-fix62-evidence/.test(gov);
  t('N04 main protection current readback + historical snapshot', ok);
}

/* N05 independent Actions preparation */
{
  const wf = read('workflow-u04-fix62.yml');
  const inst = read('INSTALL-ACTIONS.md');
  const ok = /audit\/v09-u04-fix62-rerun/.test(wf) &&
    /34446040ae6118b59cd534ef5b3db91acd9ea751/.test(wf) &&
    wf.indexOf('Independent HASHES') <
      wf.indexOf('Run U04 probes') &&
    /RECALC_OUTCOME/.test(wf) && /SHARDS_OUTCOME/.test(wf) &&
    /ubuntu-24\.04/.test(wf) && /windows-2022/.test(wf) &&
    /audit\/v09-u04-fix62-rerun/.test(inst);
  t('N05 independent Actions dual-runner gate prepared', ok);
}

console.log('SUMMARY pass=' + pass + ' fail=' + fail);
process.exit(fail ? 1 : 0);
