'use strict';
/* U04 fix41 probe: GPT fix40 NO-GO three static blockers --
   R01 A workflow Resolve picks Node ONLY from 22.x
       candidates, numeric sort, asserts v22 (no all-version
       pick contradicting the v22 assertion),
   R02 B job timeout > step timeouts sum + prep margin,
   R03 C pinned-exec.cjs highest-matching-only selection,
       no-prefix-match fail-closed (no system fallback),
   R04 C pinned_exec.py same selection, identical outcomes,
   R05 C single-candidate verify: highest failing verify
       => null, lower version never tried (both modules,
       static no candidate-retry loop),
   R06 A+C consistency: workflow grep prefixes == module
       PY_PREFIX/NODE_PREFIX, fixedPath/clean_path highest
       matching only,
   R07 main protection historical vs current, 21:41 raw
       log permanently missing, unsigned recorded,
   R08 proxy selftest via unified pinned python.
   Local/headless only; independent Actions still required. */
const fs = require('fs'), os = require('os'), path = require('path');
const { spawnSync } = require('child_process');
const HERE = __dirname;
const ROOT = fs.existsSync(path.join(HERE, 'workflow-u04-fix61.yml'))
  ? HERE : path.join(HERE, '..');
let pass = 0, fail = 0;
const t = (n, c) => { c ? pass++ : fail++; console.log((c ? 'PASS ' : 'FAIL ') + n); };
const read = (n) => fs.readFileSync(path.join(ROOT, n), 'utf8');
const pinned = require(path.join(ROOT, 'pinned-exec.cjs'));
const pyAbs = pinned.pinnedPython();
const wf = read('workflow-u04-fix61.yml');

/* R01 A: node only from 22.x, numeric sort, v22 assert */
{
  const nodeLine = (wf.match(/NODE_VER=.*/) || [''])[0];
  const ok = /\^22\\\./.test(nodeLine) && /sort -V/.test(nodeLine) &&
    !/\^\[0-9\]/.test(nodeLine) &&
    /grep -E '\^v22\\\./.test(wf) &&
    /node-version: '22'/.test(wf) &&
    /\^3\\\.12\\\./.test((wf.match(/PY_VER=.*/) || [''])[0]);
  t('R01 workflow node from 22.x only numeric-highest, v22 assert', ok);
  if (!ok) console.log('  nodeLine=' + nodeLine);
}

/* R02 B: job timeout > steps sum + margin */
{
  const all = [...wf.matchAll(/timeout-minutes:\s*([0-9]+)/g)]
    .map((m) => Number(m[1]));
  const job = all[0], steps = all.slice(1);
  const sum = steps.reduce((a, b) => a + b, 0);
  const ok = job >= 60 && job > sum && job >= sum + 10 &&
    JSON.stringify(steps) === JSON.stringify([10, 25, 5, 15]); /* fix52 validate step */
  t('R02 job timeout ' + job + ' > steps ' + steps.join('+') +
    '=' + sum + ' + prep margin', ok);
}

/* R03 C: cjs highest-matching-only, fail-closed.
   fix61: system candidate is a deterministic temp file,
   never /usr/bin/node (absent on Ubuntu runner where node
   lives in toolcache -- fix54 Actions R03 failure). */
{
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'u04-pick-'));
  for (const v of ['20.19.0', '22.2.0', '22.10.0', '24.1.0'])
    fs.mkdirSync(path.join(d, v));
  const sysDir = fs.mkdtempSync(path.join(os.tmpdir(), 'u04-sys-'));
  const fakeSys = path.join(sysDir, 'node');
  fs.writeFileSync(fakeSys, 'x');
  const pick = pinned.pickCandidate(d, '22.',
    path.join('x64', 'bin', 'node'), [fakeSys]);
  const d2 = fs.mkdtempSync(path.join(os.tmpdir(), 'u04-pick2-'));
  for (const v of ['20.19.0', '24.1.0']) fs.mkdirSync(path.join(d2, v));
  const none = pinned.pickCandidate(d2, '22.',
    path.join('x64', 'bin', 'node'), [fakeSys]);
  const d3 = fs.mkdtempSync(path.join(os.tmpdir(), 'u04-pick3-'));
  for (const v of ['3.12.2', '3.12.10', '3.13.0'])
    fs.mkdirSync(path.join(d3, v));
  const pyPick = pinned.pickCandidate(d3, '3.12.',
    path.join('x64', 'bin', 'python3'), [fakeSys]);
  const empty = fs.mkdtempSync(path.join(os.tmpdir(), 'u04-pick4-'));
  const sys = pinned.pickCandidate(empty, '22.',
    path.join('x64', 'bin', 'node'),
    [path.join(sysDir, 'nonexistent-node'), fakeSys]);
  const noSys = pinned.pickCandidate(empty, '22.',
    path.join('x64', 'bin', 'node'),
    [path.join(sysDir, 'nonexistent-node')]);
  for (const x of [d, d2, d3, empty, sysDir])
    fs.rmSync(x, { recursive: true, force: true });
  const ok = !!pick && pick.versionDir === '22.10.0' &&
    pick.source === 'toolcache' && none === null &&
    !!pyPick && pyPick.versionDir === '3.12.10' &&
    !!sys && sys.source === 'system' &&
    sys.candidate === fakeSys && noSys === null;
  t('R03 cjs highest-matching-only, no-match fail-closed', ok);
}

/* R04 C: py same selection outcomes (fix61 deterministic
   fake system candidate, empty toolcache falls back to it,
   toolcache-without-match still fail-closed) */
{
  const script = [
    'import os,sys,tempfile,pathlib',
    'sys.path.insert(0, sys.argv[1])',
    'from pinned_exec import _pick_candidate',
    'def mk(vers):',
    '    d = tempfile.mkdtemp()',
    '    for v in vers: os.mkdir(os.path.join(d, v))',
    '    return d',
    'sd = tempfile.mkdtemp()',
    'fake = os.path.join(sd, "node")',
    'pathlib.Path(fake).write_text("x")',
    'd = mk(["20.19.0","22.2.0","22.10.0","24.1.0"])',
    'print(_pick_candidate(d, "22.", "x64/bin/node", [fake]))',
    'd2 = mk(["20.19.0","24.1.0"])',
    'print(_pick_candidate(d2, "22.", "x64/bin/node", [fake]))',
    'd3 = mk(["3.12.2","3.12.10","3.13.0"])',
    'print(_pick_candidate(d3, "3.12.", "x64/bin/python3", [fake]))',
    'empty = mk([])',
    'print(_pick_candidate(empty, "22.", "x64/bin/node",',
    '      [os.path.join(sd, "nonexistent-node"), fake]))',
  ].join('\n');
  const r = spawnSync(pyAbs, ['-c', script, ROOT],
    { encoding: 'utf8', timeout: 30000,
      env: { PYTHONDONTWRITEBYTECODE: '1', PATH: pinned.fixedPath() } });
  const out = r.stdout || '';
  const lines = out.trim().split(/\r?\n/); /* fix61 Windows CRLF */
  const ok = r.status === 0 && /22\.10\.0/.test(out) &&
    lines[1] === 'None' && /3\.12\.10/.test(out) &&
    /system/.test(lines[3] || '') &&
    !/24\.1\.0/.test(lines[0] || '');
  t('R04 py highest-matching-only, identical to cjs', ok);
}

/* R05 C: no candidate-retry loop in either module */
{
  const cjs = read('pinned-exec.cjs'), py = read('pinned_exec.py');
  const ok = !/for \(const c of .*Candidates\(\)\)/.test(cjs) &&
    !/pythonCandidates|nodeCandidates/.test(cjs) &&
    /pickCandidate/.test(cjs) && /_pick_candidate/.test(py) &&
    !/for d in dirs:/.test(py.split('def pinned_executable')[1]
      .split('def clean_path')[0].replace(
        /for d in dirs:\n            if os\.path\.exists[\s\S]*?break/, '')) &&
    /never a lower/i.test(cjs) && /NEVER tried/.test(py);
  t('R05 single candidate verified, no lower-version retry', ok);
}

/* R06 A+C prefix consistency across workflow + modules */
{
  const cjs = read('pinned-exec.cjs'), py = read('pinned_exec.py');
  const ok = pinned.NODE_PREFIX === '22.' &&
    pinned.PY_PREFIX === '3.12.' &&
    /NODE_PREFIX = '22\.'/.test(py) && /PY_PREFIX = '3\.12\.'/.test(py) &&
    /versionDirs\(nb, NODE_PREFIX\)/.test(cjs) &&
    /versionDirs\(pb, PY_PREFIX\)/.test(cjs) &&
    /_version_dirs\(base, prefix\)/.test(py) &&
    /\^22\\\./.test(wf) && /\^3\\\.12\\\./.test(wf);
  t('R06 node22/python3.12 prefixes consistent everywhere', ok);
}

/* R07 main historical vs current, 21:41, unsigned */
{
  const e = read('MAIN-PROTECTION-EVIDENCE.md');
  const cur = read('logs/main-protection-current.log');
  const d = read('LOG-DIFF-2141.md'), r = read('REPORT.md');
  const ok = /历史快照/.test(e) && /protected=true/.test(cur) &&
    /30341435/.test(cur) && /永久缺失/.test(d) &&
    /不计 PASS/.test(d) && /unsigned/.test(r) && /21:41/.test(r) &&
    /34446040ae6118b59cd534ef5b3db91acd9ea751/.test(wf);
  t('R07 main current/historical, 21:41 missing, unsigned', ok);
}

/* R08 proxy selftest via unified pinned python */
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
  t('R08 proxy selftest via unified pinned python', ok);
  if (!ok) console.log(out.slice(-800));
}

console.log('SUMMARY pass=' + pass + ' fail=' + fail);
process.exit(fail ? 1 : 0);
