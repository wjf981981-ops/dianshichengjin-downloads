'use strict';
/* U04 fix41 probe: GPT fix39 NO-GO static blockers --
   Q01 no hardcoded toolcache python version path anywhere,
       probe39/38/regression use unified pinned-exec.cjs,
   Q02 versionDirs numeric sort + Python 3.12.x only,
   Q03 candidate executed+verified (3.12.x + unicodedata
       15.0.0) before use; fake interpreter rejected,
   Q04 no string sort().reverse() version selection in
       run-probes/independent-recalc/pinned_exec.py,
   Q05 workflow: no bare node/python, real toolcache path
       resolution + version verification + toolchain log,
   Q06 main protection historical snapshot vs current
       ruleset readback distinguished,
   Q07 21:41 raw log permanently missing, not PASS;
       unsigned submission recorded,
   Q08 proxy selftest via unified pinned python.
   Local/headless only; independent Actions still required. */
const fs = require('fs'), os = require('os'), path = require('path');
const { spawnSync } = require('child_process');
const HERE = __dirname;
const ROOT = fs.existsSync(path.join(HERE, 'workflow-u04-fix52.yml'))
  ? HERE : path.join(HERE, '..');
let pass = 0, fail = 0;
const t = (n, c) => { c ? pass++ : fail++; console.log((c ? 'PASS ' : 'FAIL ') + n); };
const read = (n) => fs.readFileSync(path.join(ROOT, n), 'utf8');
const pinned = require(path.join(ROOT, 'pinned-exec.cjs'));
const pyAbs = pinned.pinnedPython();

/* Q01 no hardcoded version path; unified module everywhere */
{
  const files = fs.readdirSync(ROOT).filter((n) => /\.(cjs|py)$/.test(n));
  const probeDir = path.join(ROOT, 'probes');
  if (fs.existsSync(probeDir))
    for (const n of fs.readdirSync(probeDir))
      if (n.endsWith('.cjs')) files.push('probes/' + n);
  const bad = files.filter((f) =>
    /Python\\\\3\.12\.[0-9]+/.test(read(f)) ||
    /Python\/3\.12\.[0-9]+\//.test(read(f)));
  const p39 = fs.existsSync(path.join(ROOT, 'probes',
      'probe-v09-u04-fix39.cjs'))
    ? read('probes/probe-v09-u04-fix39.cjs')
    : read('probe-v09-u04-fix39.cjs');
  const ok = bad.length === 0 && /pinned-exec\.cjs/.test(p39) &&
    /pinnedPython\(\)/.test(p39);
  t('Q01 no hardcoded python version path, unified resolver', ok);
  if (!ok) console.log('  bad=' + bad.join(','));
}

/* Q02 numeric version sort, 3.12 only */
{
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'u04-ver-'));
  for (const v of ['3.9.9', '3.12.10', '3.12.2', '3.13.0', 'junk'])
    fs.mkdirSync(path.join(d, v));
  const only = pinned.versionDirs(d, '3.12.'); /* fix41 prefix API */
  const all = pinned.versionDirs(d, null);
  fs.rmSync(d, { recursive: true, force: true });
  const ok = JSON.stringify(only) ===
      JSON.stringify(['3.12.10', '3.12.2']) &&
    JSON.stringify(all) ===
      JSON.stringify(['3.13.0', '3.12.10', '3.12.2', '3.9.9']);
  t('Q02 versionDirs numeric-desc, python restricted 3.12.x', ok);
}

/* Q03 verify before use; fake rejected */
{
  const info = pinned.pinnedPythonInfo();
  const node = pinned.pinnedNodeInfo();
  let fakeOk = true;
  if (process.platform !== 'win32') {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), 'u04-fake-'));
    const fake = path.join(d, 'python3');
    fs.writeFileSync(fake, '#!/bin/sh\necho "3.13.0 16.0.0"\n');
    fs.chmodSync(fake, 0o755);
    fakeOk = pinned.verifyPython(fake) === null;
    fs.rmSync(d, { recursive: true, force: true });
  }
  const ok = !!info && /^3\.12\.[0-9]+$/.test(info.version) &&
    info.unicodedata === '15.0.0' && path.isAbsolute(info.path) &&
    !!node && /^v[0-9]+\.[0-9]+\.[0-9]+$/.test(node.version) &&
    path.isAbsolute(node.path) && fakeOk && pyAbs === info.path;
  t('Q03 python/node executed+version-verified, fake rejected', ok);
  console.log('  toolchain python=' + (info && info.path) + ' ' +
    (info && info.version) + ' unicodedata=' +
    (info && info.unicodedata) + ' node=' + (node && node.path) +
    ' ' + (node && node.version));
}

/* Q04 no string-sort version selection */
{
  const both = read('run-probes.cjs') + read('independent-recalc.cjs');
  const py = read('pinned_exec.py');
  const ok = !/sort\(\)\.reverse\(\)/.test(both) &&
    !/sorted\(glob\.glob/.test(py) &&
    /versionDirs/.test(read('pinned-exec.cjs')) &&
    /_version_dirs/.test(py) && /PY_PREFIX/.test(py) && /NODE_PREFIX/.test(py) &&
    /pinned-exec\.cjs/.test(both);
  t('Q04 no string-sort version selection anywhere', ok);
}

/* Q05 workflow absolute paths + verification + evidence */
{
  const wf = read('workflow-u04-fix52.yml');
  const bare = /(^|\s)(node|python3?)\s+"/m.test(wf);
  const ok = !bare && /RUNNER_TOOL_CACHE/.test(wf) &&
    /sort -V/.test(wf) && /\^3\\\.12\\\./.test(wf) &&
    /U04_NODE/.test(wf) && /U04_PYTHON/.test(wf) &&
    /toolchain-evidence\.log/.test(wf) &&
    /15\\\.0\\\.0/.test(wf) && /v22/.test(wf) &&
    /audit\/v09-u04-fix52-rerun/.test(wf) &&
    /dcb3353b5599d1bda56b480e14e20745cdf0c4a9/.test(wf);
  t('Q05 workflow resolved absolute node/python + verified', ok);
}

/* Q06 main protection historical vs current */
{
  const e = read('MAIN-PROTECTION-EVIDENCE.md');
  const cur = read('logs/main-protection-current.log');
  const hist = read('logs/main-protection-readback.log');
  const ok = /历史快照/.test(e) && /当前状态/.test(e) &&
    /protected=true/.test(cur) && /30341435/.test(cur) &&
    /deletion,non_fast_forward/.test(cur) &&
    /bypass_actors=\[\]/.test(cur) &&
    /protected=false/.test(hist) &&
    /P01 的 PASS 只证明/.test(e);
  t('Q06 main historical false vs current protected=true', ok);
}

/* Q07 21:41 missing + unsigned */
{
  const d = read('LOG-DIFF-2141.md');
  const r = read('REPORT.md');
  const ok = /永久缺失/.test(d) && /不计 PASS/.test(d) &&
    /unsigned/.test(r) && /21:41/.test(r);
  t('Q07 21:41 log missing admitted, unsigned recorded', ok);
}

/* Q08 proxy selftest via unified pinned python */
{
  const r = spawnSync(pyAbs,
    [path.join(ROOT, 'fetch-recalc-setup-shards.py'),
     '--self-test-proxy-credentials'],
    { encoding: 'utf8', timeout: 60000,
      env: Object.assign({}, process.env, {
        https_proxy: 'http://eviluser:evilpass@127.0.0.1:9',
        PYTHONDONTWRITEBYTECODE: '1' }) });
  const out = (r.stdout || '') + (r.stderr || '');
  const ok = r.status === 0 &&
    /proxy-credentials-selftest PASS cases=12/.test(out) &&
    !/evilpass/.test(out);
  t('Q08 proxy selftest via unified pinned python', ok);
  if (!ok) console.log(out.slice(-800));
}

console.log('SUMMARY pass=' + pass + ' fail=' + fail);
process.exit(fail ? 1 : 0);
