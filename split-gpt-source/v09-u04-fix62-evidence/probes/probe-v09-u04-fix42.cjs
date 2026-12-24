'use strict';
/* U04 fix42 probe (fix45 adapted): GPT fix41 static NO-GO single blocker C --
   pinned_exec.py _VER_RE used backslash-d (Python matches Unicode
   decimal digits) while JS backslash-d is ASCII-only, so a toolcache
   dir like '22.١٠.0' (Arabic-Indic digits) was accepted by
   Python, rejected by CJS: divergent selection.
   S01 static: no backslash-d/w in pinned modules + evidence py/cjs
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
const ROOT = fs.existsSync(path.join(HERE, 'workflow-u04-fix62.yml'))
  ? HERE : path.join(HERE, '..');
let pass = 0, fail = 0;
const t = (n, c) => { c ? pass++ : fail++; console.log((c ? 'PASS ' : 'FAIL ') + n); };
const read = (n) => fs.readFileSync(path.join(ROOT, n), 'utf8');
const pinned = require(path.join(ROOT, 'pinned-exec.cjs'));
const pyAbs = pinned.pinnedPython();
const wf = read('workflow-u04-fix62.yml');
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

/* S01 static scan (fix44: recursive, incl. probes/) */
{
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true })
    .flatMap((e) => e.isDirectory()
      ? (e.name === '__pycache__' ? [] : walk(path.join(dir, e.name)))
      : [path.join(dir, e.name)]);
  const files = walk(ROOT).filter((f) => /\.(py|cjs)$/.test(f));
  /* Only this probe family's own scan-pattern/test-string lines
     (marked scan-pattern) are excluded, never a whole probe. */
  const bad = files.filter((f) => fs.readFileSync(f, 'utf8')
    .split('\n').filter((l) => !l.includes('scan-pattern'))
    .some((l) => /(?<!\\)\\[dw](?![a-z])/.test(l))); /* scan-pattern */
  const py = read('pinned_exec.py'), cjs = read('pinned-exec.cjs');
  const ok = bad.length === 0 && files.length >= 40 &&
    /_VER_RE = re\.compile\(r'\^\(\[0-9\]\+\)\\\.\(\[0-9\]\+\)\\\.\(\[0-9\]\+\)\$'\)/.test(py) &&
    /\^\[0-9\]\+\\\.\[0-9\]\+\\\.\[0-9\]\+\$/.test(cjs);
  t('S01 recursive scan all py/cjs incl probes, explicit [0-9]' + /* scan-pattern */
    ' files=' + files.length +
    (bad.length ? ' bad=' + bad.map((f) => path.relative(ROOT, f)).join(',') : ''), ok);
}

/* S02 Unicode dirs rejected both + pickCandidate equivalence */
function pyPick(base, prefix, relExe, sysCands) {
  const script = [
    'import sys,json',
    'sys.path.insert(0, sys.argv[1])',
    'from pinned_exec import _pick_candidate',
    'r=_pick_candidate(sys.argv[2], sys.argv[3], sys.argv[4], json.loads(sys.argv[5]))',
    'print(json.dumps(None if r is None else {"candidate":r[0],"source":r[1]}))',
  ].join('\n');
  const r = spawnSync(pyAbs,
    ['-c', script, ROOT, base, prefix, relExe, JSON.stringify(sysCands)],
    { encoding: 'utf8', timeout: 30000,
      env: { PYTHONDONTWRITEBYTECODE: '1', PATH: pinned.fixedPath() } });
  if (r.status !== 0) throw new Error(r.stderr);
  return JSON.parse(r.stdout.trim());
}
{
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'u04-uni-'));
  const sysCand = path.join(d, 'sysnode');
  fs.writeFileSync(sysCand, 'x');
  const rel = path.join('x64', 'bin', 'node');
  const norm = (r) => r === null ? null
    : { candidate: r.candidate.split(path.sep).join('/'), source: r.source };
  const cases = [];
  const mk = (name, dirs) => {
    const b = path.join(d, name); fs.mkdirSync(b);
    for (const v of dirs) fs.mkdirSync(path.join(b, v));
    return b;
  };
  /* same input -> same candidate+source, JS vs Python */
  for (const [name, dirs, prefix] of [
    ['uni-only', ['22.' + AR + '.0', FW + '.1.0', '3.12.' + AR], '22.'],
    ['mixed', ['22.2.0', '22.10.0', '22.' + AR + '0.0', '24.1.0'], '22.'],
    ['no-match', ['24.1.0', '20.5.0'], '22.'],
    ['empty', [], '22.'],
    ['py-mixed', ['3.12.1', '3.12.10', '3.12.' + AR, '3.13.0'], '3.12.'],
  ]) {
    const b = mk(name, dirs);
    const js = norm(pinned.pickCandidate(b, prefix, rel,
      [path.join(d, 'nope'), sysCand]));
    const py = norm(pyPick(b, prefix, rel,
      [path.join(d, 'nope'), sysCand]));
    cases.push(JSON.stringify(js) === JSON.stringify(py));
    if (JSON.stringify(js) !== JSON.stringify(py))
      console.log('pick mismatch ' + name + ' js=' + JSON.stringify(js) +
        ' py=' + JSON.stringify(py));
  }
  const uni = path.join(d, 'uni-only');
  const jsAll = pinned.versionDirs(uni, null);
  const pyAll = pyDirs(uni, '');
  fs.rmSync(d, { recursive: true, force: true });
  const ok = jsAll.length === 0 && pyAll.length === 0 &&
    JSON.stringify(jsAll) === JSON.stringify(pyAll) &&
    cases.every(Boolean);
  t('S02 unicode dirs rejected both, pickCandidate JS=Python 5 cases', ok);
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

/* S04 non-ASCII version output rejected both verify paths.
   fix44: fake is genuinely executable on BOTH platforms
   (.cmd on Windows, sh on POSIX). Execution failure must
   NOT count as rejection, so first prove the fake really
   runs and prints the exact non-ASCII string (via cmd.exe
   /c on Windows, direct on POSIX), and that exact string
   fails both modules' verify regexes; only then require
   verifyNode/verifyPython/_verify to reject. ASCII fake
   positive control proves the harness itself works. */
{
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'u04-fake-'));
  const win = process.platform === 'win32';
  /* fix45: fake SOURCE is pure ASCII on both platforms and
     emits the exact UTF-8 BYTES of output+LF -- no non-ASCII
     text ever enters a .cmd (cmd.exe codepage cannot garble
     it) or sh script. Windows .cmd (ASCII only) invokes the
     pinned python by absolute path to write the byte tuple;
     POSIX sh printf octal escapes. Output captured as bytes
     and compared byte-exact + strict-UTF8 decoded. */
  const makeFake = (name, output) => {
    const f = path.join(d, name + (win ? '.cmd' : ''));
    const bytes = [...Buffer.from(output + '\n', 'utf8')];
    if (win) {
      fs.writeFileSync(f, '@echo off\r\n"' + pyAbs +
        '" -c "import sys;sys.stdout.buffer.write(bytes((' +
        bytes.join(',') + ')))"\r\n');
    } else {
      const oct = bytes.map((b) =>
        '\\' + b.toString(8).padStart(3, '0')).join('');
      fs.writeFileSync(f, "#!/bin/sh\nprintf '" + oct + "'\n",
        { mode: 0o755 });
    }
    return f;
  };
  const runFake = (f) => win
    ? spawnSync('C:\\Windows\\System32\\cmd.exe', ['/c', f],
        { timeout: 30000, env: { SystemRoot: 'C:\\Windows' } })
    : spawnSync(f, [], { timeout: 30000, env: {} });
  const exactOut = (r, output) => r.status === 0 && !r.error &&
    Buffer.isBuffer(r.stdout) &&
    r.stdout.equals(Buffer.from(output + '\n', 'utf8')) &&
    pinned.decodeUtf8Strict(r.stdout) === output + '\n';
  const nodeOut = 'v22.' + AR + '.0', pyOut = '3.12.' + AR + ' 15.0.0';
  const fakeNode = makeFake('fakenode', nodeOut);
  const fakePy = makeFake('fakepy', pyOut);
  const fakeAscii = makeFake('fakeascii', 'v22.10.0');
  const fakeAsciiPy = makeFake('fakeasciipy', '3.12.10 15.0.0');
  const rNode = runFake(fakeNode), rPy = runFake(fakePy),
        rAscii = runFake(fakeAscii), rAsciiPy = runFake(fakeAsciiPy);
  const executed = exactOut(rNode, nodeOut) &&
    exactOut(rPy, pyOut) &&
    exactOut(rAscii, 'v22.10.0') &&
    exactOut(rAsciiPy, '3.12.10 15.0.0');
  /* exact executed strings fail both verify regexes (JS+Python) */
  const jsRej = !/^v22\.[0-9]+\.[0-9]+$/.test(nodeOut) &&
    !/^(3\.12\.[0-9]+) (15\.0\.0)$/.test(pyOut) &&
    /^v22\.[0-9]+\.[0-9]+$/.test('v22.10.0');
  const script = [
    'import sys,re',
    'sys.path.insert(0, sys.argv[1])',
    'from pinned_exec import _verify',
    'print(bool(re.match(r"^v22\\.[0-9]+\\.[0-9]+$", sys.argv[4])))',
    'print(bool(re.match(r"^3\\.12\\.[0-9]+ 15\\.0\\.0$", sys.argv[5])))',
    'print(_verify("node", sys.argv[2], "toolcache"))',
    'print(_verify("python", sys.argv[3], "toolcache"))',
    'print(_verify("node", sys.argv[6], "toolcache"))',
    'print(_verify("python", sys.argv[7], "toolcache"))',
  ].join('\n');
  const r = spawnSync(pyAbs,
    ['-c', script, ROOT, fakeNode, fakePy, nodeOut, pyOut,
     fakeAscii, fakeAsciiPy],
    { encoding: 'utf8', timeout: 30000,
      env: { PYTHONDONTWRITEBYTECODE: '1', PATH: pinned.fixedPath() } });
  const jsNode = pinned.verifyNode(fakeNode, true);
  const jsPy = pinned.verifyPython(fakePy);
  /* fix44 ASCII positive controls through the SAME verify
     functions: acceptance proves harness+launch work, so
     non-ASCII rejection is version-content rejection,
     never launch failure. */
  const jsAsciiNode = pinned.verifyNode(fakeAscii, true);
  const jsAsciiPy = pinned.verifyPython(fakeAsciiPy);
  fs.rmSync(d, { recursive: true, force: true });
  const ok = executed && jsRej && jsNode === null && jsPy === null &&
    !!jsAsciiNode && jsAsciiNode.version === 'v22.10.0' &&
    !!jsAsciiPy && jsAsciiPy.version === '3.12.10' &&
    jsAsciiPy.unicodedata === '15.0.0' &&
    r.status === 0 &&
    r.stdout.trim().replace(/\r\n/g, '\n') ===
      'False\nFalse\nFalse\nFalse\nTrue\nTrue';
  t('S04 fake executes, ASCII controls accept, non-ASCII reject', ok);
  if (!ok) console.log('executed=' + executed + ' jsRej=' + jsRej +
    ' jsNode=' + jsNode + ' jsPy=' + jsPy + ' py=' + r.stdout +
    (r.stderr || '') + ' fakeOut=' + JSON.stringify(
      [rNode.stdout, rPy.stdout, rNode.status, rPy.status]));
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
    /34446040ae6118b59cd534ef5b3db91acd9ea751/.test(wf) &&
    /audit\/v09-u04-fix62-rerun/.test(wf);
  t('S05 ASCII accepted, timeout70, parent=fix60, audit branch fix45', ok);
}

console.log('SUMMARY pass=' + pass + ' fail=' + fail);
process.exit(fail ? 1 : 0);
