'use strict';
/* U04 fix42 probe: GPT fix41 static NO-GO single blocker C --
   pinned_exec.py _VER_RE used \d (Python matches Unicode
   decimal digits) while JS \d is ASCII-only, so a toolcache
   dir like '22.١٠.0' (Arabic-Indic digits) was accepted by
   Python, rejected by CJS: divergent selection.
   S01 static: no \d/\w in pinned modules + evidence py/cjs
       (explicit [0-9] / [A-Za-z0-9_] everywhere),
   S02 Unicode-digit version dirs rejected by BOTH modules,
       identical versionDirs/_version_dirs output,
   S03 mixed ASCII+Unicode dirs: both pick same ASCII highest,
       Unicode dir never selected even if numerically higher,
   S04 version OUTPUT containing non-ASCII digits rejected by
       both verify paths (fake exe printing v22.١٠.0 /
       3.12.١٠ 15.0.0),
   S05 ASCII regression: normal dirs/outputs still accepted,
       prefixes/timeout/parent assertions unchanged (fix41
       A/B still hold, parent=fix41 SHA in workflow).
   Local/headless only; independent Actions still required. */
const fs = require('fs'), os = require('os'), path = require('path');
const { spawnSync } = require('child_process');
const HERE = __dirname;
const ROOT = fs.existsSync(path.join(HERE, 'workflow-u04-fix42.yml'))
  ? HERE : path.join(HERE, '..');
let pass = 0, fail = 0;
const t = (n, c) => { c ? pass++ : fail++; console.log((c ? 'PASS ' : 'FAIL ') + n); };
const read = (n) => fs.readFileSync(path.join(ROOT, n), 'utf8');
const pinned = require(path.join(ROOT, 'pinned-exec.cjs'));
const pyAbs = pinned.pinnedPython();
const wf = read('workflow-u04-fix42.yml');
const AR = '١٠'; /* Arabic-Indic 10 */
const FW = '２２'; /* fullwidth 22 */

function pyDirs(base, prefix) {
  const script = [
    'import sys,json',
    'sys.path.insert(0, sys.argv[1])',
    'from pinned_exec import _version_dirs',
    'print(json.dumps(_version_dirs(sys.argv[2], sys.argv[3] or None)))',
  ].join('\n');
  const r = spawnSync(pyAbs, ['-c', script, ROOT, base, prefix || ''],
    { encoding: 'utf8', timeout: 30000,
      env: { PYTHONDONTWRITEBYTECODE: '1', PATH: pinned.fixedPath() } });
  if (r.status !== 0) throw new Error(r.stderr);
  return JSON.parse(r.stdout.trim());
}

/* S01 static scan */
{
  const files = fs.readdirSync(ROOT).filter((f) =>
    /\.(py|cjs)$/.test(f) && !f.startsWith('probe-'));
  const bad = files.filter((f) => /\\d|\\w(?![a-z])/.test(read(f)));
  const py = read('pinned_exec.py'), cjs = read('pinned-exec.cjs');
  const ok = bad.length === 0 &&
    /_VER_RE = re\.compile\(r'\^\(\[0-9\]\+\)\\\.\(\[0-9\]\+\)\\\.\(\[0-9\]\+\)\$'\)/.test(py) &&
    /\^\[0-9\]\+\\\.\[0-9\]\+\\\.\[0-9\]\+\$/.test(cjs);
  t('S01 no \\d/\\w in evidence py/cjs, explicit [0-9] both modules' +
    (bad.length ? ' bad=' + bad.join(',') : ''), ok);
}

/* S02 Unicode-digit dirs rejected both, identical output */
{
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'u04-uni-'));
  for (const v of ['22.' + AR + '.0', FW + '.1.0', '3.12.' + AR])
    fs.mkdirSync(path.join(d, v));
  const jsAll = pinned.versionDirs(d, null);
  const pyAll = pyDirs(d, '');
  const jsPick = pinned.pickCandidate(d, '22.',
    path.join('x64', 'bin', 'node'), ['/usr/bin/node']);
  fs.rmSync(d, { recursive: true, force: true });
  const ok = jsAll.length === 0 && pyAll.length === 0 &&
    JSON.stringify(jsAll) === JSON.stringify(pyAll) &&
    (jsPick === null || jsPick.source === 'system'); /* no ASCII version dirs = toolcache absent, same both */
  t('S02 unicode-digit dirs rejected both modules, identical []', ok);
}

/* S03 mixed: same ASCII highest, unicode never wins */
{
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'u04-mix-'));
  for (const v of ['22.2.0', '22.10.0', '22.' + AR + '0.0', '24.1.0'])
    fs.mkdirSync(path.join(d, v));
  const js = pinned.versionDirs(d, '22.');
  const py = pyDirs(d, '22.');
  fs.rmSync(d, { recursive: true, force: true });
  const ok = JSON.stringify(js) === JSON.stringify(['22.10.0', '22.2.0']) &&
    JSON.stringify(js) === JSON.stringify(py);
  t('S03 mixed dirs: both pick ASCII 22.10.0 highest, identical', ok);
}

/* S04 non-ASCII version output rejected both verify paths */
{
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'u04-fake-'));
  const fakeNode = path.join(d, 'fakenode');
  fs.writeFileSync(fakeNode,
    '#!/bin/sh\necho "v22.' + AR + '.0"\n', { mode: 0o755 });
  const fakePy = path.join(d, 'fakepy');
  fs.writeFileSync(fakePy,
    '#!/bin/sh\necho "3.12.' + AR + ' 15.0.0"\n', { mode: 0o755 });
  const jsNode = pinned.verifyNode(fakeNode, true);
  const jsPy = pinned.verifyPython(fakePy);
  const script = [
    'import sys',
    'sys.path.insert(0, sys.argv[1])',
    'from pinned_exec import _verify',
    'print(_verify("node", sys.argv[2], "toolcache"))',
    'print(_verify("python", sys.argv[3], "toolcache"))',
  ].join('\n');
  const r = spawnSync(pyAbs, ['-c', script, ROOT, fakeNode, fakePy],
    { encoding: 'utf8', timeout: 30000,
      env: { PYTHONDONTWRITEBYTECODE: '1', PATH: pinned.fixedPath() } });
  fs.rmSync(d, { recursive: true, force: true });
  const ok = jsNode === null && jsPy === null && r.status === 0 &&
    r.stdout.trim() === 'False\nFalse';
  t('S04 non-ASCII version output rejected by both verify paths', ok);
  if (!ok) console.log('jsNode=' + jsNode + ' jsPy=' + jsPy +
    ' py=' + r.stdout + (r.stderr || ''));
}

/* S05 ASCII regression + fix41 A/B + parent assertion */
{
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'u04-ascii-'));
  for (const v of ['22.2.0', '22.10.0']) fs.mkdirSync(path.join(d, v));
  const js = pinned.versionDirs(d, '22.');
  const py = pyDirs(d, '22.');
  fs.rmSync(d, { recursive: true, force: true });
  const all = [...wf.matchAll(/timeout-minutes:\s*([0-9]+)/g)]
    .map((m) => Number(m[1]));
  const ok = JSON.stringify(js) === JSON.stringify(py) &&
    js[0] === '22.10.0' && !!pinned.pinnedPython() &&
    !!pinned.pinnedNode() && all[0] === 70 &&
    /3108c54396c8f9863d38cb6b85790f793464b6c0/.test(wf) &&
    /audit\/v09-u04-fix42-rerun/.test(wf);
  t('S05 ASCII accepted, timeout70, parent=fix41, audit branch fix42', ok);
}

console.log('SUMMARY pass=' + pass + ' fail=' + fail);
process.exit(fail ? 1 : 0);
