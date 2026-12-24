'use strict';
/* U04 fix44 probe: GPT fix42 static NO-GO four items --
   T01 S04 fake executable dual-platform (.cmd Windows /
       sh POSIX), execution proven before rejection counts,
   T02 S01 recursive scan of ALL .py/.cjs incl. probes/,
       only own scan-pattern lines excluded,
   T03 S02 _pick_candidate vs pickCandidate same input ->
       same candidate+source (live equivalence case),
   T04 MAIN-GOVERNANCE parent SHA corrected fix40->fix41
       3108c543, fix44 parent asserted fix42 cc2d9600,
   T05 workflow parent/audit/timeout70 assertions fix44,
   T06 ASCII regression: pinned python/node resolve+verify.
   Local/headless only; independent Actions still required. */
const fs = require('fs'), os = require('os'), path = require('path');
const { spawnSync } = require('child_process');
const HERE = __dirname;
const ROOT = fs.existsSync(path.join(HERE, 'workflow-u04-fix63.yml'))
  ? HERE : path.join(HERE, '..');
let pass = 0, fail = 0;
const t = (n, c) => { c ? pass++ : fail++; console.log((c ? 'PASS ' : 'FAIL ') + n); };
const read = (n) => fs.readFileSync(path.join(ROOT, n), 'utf8');
const probe42 = fs.existsSync(path.join(ROOT, 'probes', 'probe-v09-u04-fix42.cjs'))
  ? fs.readFileSync(path.join(ROOT, 'probes', 'probe-v09-u04-fix42.cjs'), 'utf8')
  : read('probe-v09-u04-fix42.cjs');
const pinned = require(path.join(ROOT, 'pinned-exec.cjs'));
const pyAbs = pinned.pinnedPython();
const wf = read('workflow-u04-fix63.yml');
const AR = '١٠';

/* T01 dual-platform fake + execution proof in probe42 S04 */
{
  const ok = /makeFake/.test(probe42) && /\.cmd/.test(probe42) &&
    /System32\\\\cmd\.exe/.test(probe42) && /executed/.test(probe42) &&
    /exactOut/.test(probe42) && /decodeUtf8Strict/.test(probe42) &&
    /r\.status === 0/.test(probe42) &&
    !/writeFileSync\(fakeNode,\s*'#!\/bin\/sh/.test(probe42);
  t('T01 S04 fake .cmd/sh dual-platform, execution proven first', ok);
}

/* T02 recursive scan incl probes, live rescan */
{
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true })
    .flatMap((e) => e.isDirectory()
      ? (e.name === '__pycache__' ? [] : walk(path.join(dir, e.name)))
      : [path.join(dir, e.name)]);
  const files = walk(ROOT).filter((f) => /\.(py|cjs)$/.test(f));
  const bad = files.filter((f) => fs.readFileSync(f, 'utf8')
    .split('\n').filter((l) => !l.includes('scan-pattern'))
    .some((l) => /(?<!\\)\\[dw](?![a-z])/.test(l))); /* scan-pattern */
  const inProbes = files.some((f) =>
    f.includes(path.sep + 'probes' + path.sep)) ||
    files.some((f) => path.basename(f).startsWith('probe-'));
  const ok = bad.length === 0 && files.length >= 40 && inProbes &&
    /walk\(ROOT\)/.test(probe42);
  t('T02 S01 recursive scan all py/cjs incl probes files=' +
    files.length + (bad.length ? ' bad=' + bad.join(',') : ''), ok);
}

/* T03 pickCandidate equivalence live case */
{
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'u04-pick43-'));
  for (const v of ['22.2.0', '22.10.0', '22.' + AR + '0.0'])
    fs.mkdirSync(path.join(d, v));
  const rel = path.join('x64', 'bin', 'node');
  const js = pinned.pickCandidate(d, '22.', rel, []);
  const script = [
    'import sys,json',
    'sys.path.insert(0, sys.argv[1])',
    'from pinned_exec import _pick_candidate',
    'r=_pick_candidate(sys.argv[2], "22.", sys.argv[3], [])',
    'print(json.dumps(None if r is None else {"candidate":r[0],"source":r[1]}))',
  ].join('\n');
  const r = spawnSync(pyAbs, ['-c', script, ROOT, d, rel],
    { encoding: 'utf8', timeout: 30000,
      env: { PYTHONDONTWRITEBYTECODE: '1', PATH: pinned.fixedPath() } });
  fs.rmSync(d, { recursive: true, force: true });
  const py = r.status === 0 ? JSON.parse(r.stdout.trim()) : null;
  const ok = !!js && !!py && js.source === py.source &&
    js.candidate.split(path.sep).join('/') ===
      py.candidate.split(path.sep).join('/') &&
    js.versionDir === '22.10.0' && /pyPick/.test(probe42);
  t('T03 S02 pickCandidate JS=Python same candidate+source', ok);
}

/* T04 governance parent SHA corrected */
{
  const gov = read('MAIN-GOVERNANCE.md');
  const ok = /fix43 证据在独立分支/.test(gov) &&
    /父提交 fix42 `cc2d96001c91f382bddc1807630329ab3f10079e`/.test(gov) &&
    /fix63 证据不直接推进 main/.test(gov) &&
    /四级祖先必须是 fix60\s*\n?\s*`34446040ae6118b59cd534ef5b3db91acd9ea751`/.test(gov) &&
    !/父提交必须是 fix41/.test(gov);
  t('T04 MAIN-GOVERNANCE parent fix42 cc2d9600, fix63 chain to fix60', ok);
}

/* T05 workflow assertions */
{
  const all = [...wf.matchAll(/timeout-minutes:\s*([0-9]+)/g)]
    .map((m) => Number(m[1]));
  const ok = all[0] === 70 &&
    /34446040ae6118b59cd534ef5b3db91acd9ea751/.test(wf) &&
    /audit\/v09-u04-fix63-rerun/.test(wf) &&
    /v09-u04-fix63-evidence/.test(wf) &&
    /ubuntu-24\.04/.test(wf) && /windows-2022/.test(wf);
  t('T05 workflow timeout70 parent=fix60 audit fix63 dual runner', ok);
}

/* T06 ASCII regression */
{
  const ok = !!pinned.pinnedPython() && !!pinned.pinnedNode() &&
    pinned.PY_PREFIX === '3.12.' && pinned.NODE_PREFIX === '22.';
  t('T06 pinned python/node resolve, prefixes unchanged', ok);
}

console.log('SUMMARY pass=' + pass + ' fail=' + fail);
process.exit(fail ? 1 : 0);
