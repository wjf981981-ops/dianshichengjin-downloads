'use strict';
/* U04 fix44 probe: GPT fix43 static NO-GO two items --
   U01 verifyNode/verifyPython/_verify route .cmd/.bat
       through fixed cmd.exe /c in BOTH modules (direct
       spawn of batch files fails on Windows = fake
       rejection); no other direct .cmd spawn path,
   U02 S04 ASCII positive controls complete: Node AND
       Python ASCII fakes accepted by same verify fns,
       non-ASCII executed output rejected (content, not
       launch failure),
   U03 HASHES.csv covers EVERY evidence file incl.
       hidden .gitattributes: rows = files, checked =
       files-1 (self row), no hidden file unlisted,
   U04 workflow parent=fix43 186f9bd7, audit fix44,
       timeout70, dual runner,
   U05 ASCII regression pinned resolve+verify.
   Local/headless only; independent Actions still required. */
const fs = require('fs'), os = require('os'), path = require('path');
const { spawnSync } = require('child_process');
const HERE = __dirname;
const ROOT = fs.existsSync(path.join(HERE, 'workflow-u04-fix67.yml'))
  ? HERE : path.join(HERE, '..');
let pass = 0, fail = 0;
const t = (n, c) => { c ? pass++ : fail++; console.log((c ? 'PASS ' : 'FAIL ') + n); };
const read = (n) => fs.readFileSync(path.join(ROOT, n), 'utf8');
const pinned = require(path.join(ROOT, 'pinned-exec.cjs'));
const pyAbs = pinned.pinnedPython();
const wf = read('workflow-u04-fix67.yml');
const AR = '١٠';

/* U01 cmd.exe /c routing both modules + same-class scan */
{
  const js = read('pinned-exec.cjs'), py = read('pinned_exec.py');
  const jsOk = /function runCandidate/.test(js) &&
    /cmd\|bat/.test(js) &&
    /System32/.test(js) && /cmd\.exe/.test(js) &&
/runCandidate\(real, \['-c', PY_PROBE\]/.test(js) &&
    /runCandidate\(real, \['--version'\]/.test(js) &&
    !/spawnSync\(real,/.test(js);
  const pyOk = /def _run_candidate/.test(py) &&
    /'\.cmd', '\.bat'/.test(py) &&
    /System32\\cmd\.exe/.test(py) &&
    /'\/c', real/.test(py) &&
    (py.match(/_run_candidate\(/g) || []).length >= 3 &&
    !/subprocess\.run\(\s*\[real/.test(py);
  /* same-class: no other evidence code spawns a .cmd/.bat
     path directly; batch fakes only via cmd.exe /c */
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true })
    .flatMap((e) => e.isDirectory()
      ? (e.name === '__pycache__' ? [] : walk(path.join(dir, e.name)))
      : [path.join(dir, e.name)]);
  const files = walk(ROOT).filter((f) => /\.(py|cjs)$/.test(f));
  const bad = files.filter((f) => {
    const s = fs.readFileSync(f, 'utf8');
    return /(spawnSync|execFileSync|subprocess\.run|check_output)\([^)]*\.cmd/.test(s) &&
      !/cmd\.exe/.test(s);
  });
  t('U01 verify .cmd/.bat via cmd.exe /c both modules, no direct batch spawn files=' +
    files.length + (bad.length ? ' bad=' + bad.join(',') : ''),
    jsOk && pyOk && bad.length === 0);
}

/* U02 ASCII controls complete + non-ASCII rejection live */
{
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'u04-fake44-'));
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
  const fN = makeFake('n', nodeOut), fP = makeFake('p', pyOut);
  const fAN = makeFake('an', 'v22.10.0'), fAP = makeFake('ap', '3.12.10 15.0.0');
  const executed = exactOut(runFake(fN), nodeOut) &&
    exactOut(runFake(fP), pyOut) &&
    exactOut(runFake(fAN), 'v22.10.0') &&
    exactOut(runFake(fAP), '3.12.10 15.0.0');
  const script = [
    'import sys', 'sys.path.insert(0, sys.argv[1])',
    'from pinned_exec import _verify',
    'print(_verify("node", sys.argv[2], "toolcache"))',
    'print(_verify("python", sys.argv[3], "toolcache"))',
    'print(_verify("node", sys.argv[4], "toolcache"))',
    'print(_verify("python", sys.argv[5], "toolcache"))',
  ].join('\n');
  const r = spawnSync(pyAbs, ['-c', script, ROOT, fN, fP, fAN, fAP],
    { encoding: 'utf8', timeout: 30000,
      env: { PYTHONDONTWRITEBYTECODE: '1', PATH: pinned.fixedPath() } });
  const jsAN = pinned.verifyNode(fAN, true), jsAP = pinned.verifyPython(fAP);
  const ok = executed &&
    pinned.verifyNode(fN, true) === null &&
    pinned.verifyPython(fP) === null &&
    !!jsAN && jsAN.version === 'v22.10.0' &&
    !!jsAP && jsAP.version === '3.12.10' && jsAP.unicodedata === '15.0.0' &&
    r.status === 0 && r.stdout.trim().replace(/\r\n/g, '\n') === 'False\nFalse\nTrue\nTrue';
  fs.rmSync(d, { recursive: true, force: true });
  t('U02 ASCII node+python controls accept, non-ASCII reject (content not launch)', ok);
  if (!ok) console.log('executed=' + executed + ' py=' + r.stdout + (r.stderr || ''));
}

/* U03 HASHES full coverage incl hidden files */
{
  const hashesPath = path.join(ROOT, 'HASHES.csv');
  let ok = false, detail = 'no HASHES.csv at ROOT (local pre-assemble)';
  if (fs.existsSync(hashesPath)) {
    const rows = fs.readFileSync(hashesPath, 'utf8').trim().split('\n');
    const listed = rows.map((r) => r.split(',')[0].replace(/^\.\//, ''));
    const walk = (dir, rel) => fs.readdirSync(dir, { withFileTypes: true })
      .flatMap((e) => {
        const r = rel ? rel + '/' + e.name : e.name;
        return e.isDirectory() ? walk(path.join(dir, e.name), r) : [r];
      });
    const actual = walk(ROOT, '');
    const hidden = actual.filter((f) => f.split('/').some((s) => s.startsWith('.')));
    ok = listed.includes('.gitattributes') &&
      hidden.every((f) => listed.includes(f)) &&
      actual.every((f) => listed.includes(f)) &&
      listed.length === actual.length &&
      rows.filter((r) => r.startsWith('./HASHES.csv,')).length === 1;
    detail = 'files=' + actual.length + ' rows=' + listed.length +
      ' checked=' + (listed.length - 1) + ' hidden=' + hidden.join('|');
  }
  t('U03 HASHES covers all files incl .gitattributes ' + detail, ok);
}

/* U04 workflow assertions */
{
  const all = [...wf.matchAll(/timeout-minutes:\s*([0-9]+)/g)]
    .map((m) => Number(m[1]));
  const ok = all[0] === 70 &&
    /34446040ae6118b59cd534ef5b3db91acd9ea751/.test(wf) &&
    /audit\/v09-u04-fix67-rerun/.test(wf) &&
    /v09-u04-fix67-evidence/.test(wf) &&
    /ubuntu-24\.04/.test(wf) && /windows-2022/.test(wf);
  t('U04 workflow timeout70 parent=fix60 audit fix67 dual runner', ok);
}

/* U05 ASCII regression */
{
  const ok = !!pinned.pinnedPython() && !!pinned.pinnedNode() &&
    pinned.PY_PREFIX === '3.12.' && pinned.NODE_PREFIX === '22.';
  t('U05 pinned python/node resolve, prefixes unchanged', ok);
}

console.log('SUMMARY pass=' + pass + ' fail=' + fail);
process.exit(fail ? 1 : 0);
