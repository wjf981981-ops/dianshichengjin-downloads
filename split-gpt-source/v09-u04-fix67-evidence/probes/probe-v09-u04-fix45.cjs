'use strict';
/* U04 fix45 probe: GPT fix44 static NO-GO single item --
   U02 Windows non-ASCII fake encoding unreliable: .cmd was
   written UTF-8 with Arabic-Indic digits, cmd.exe /c had no
   codepage set, Node decoded utf8 (lossy) while Python
   text=True used locale encoding: exact-output assertion
   could garble on Windows, rejection could be encoding
   noise instead of version-format rejection.
   fix45: fake SOURCE pure ASCII both platforms emitting
   exact UTF-8 bytes (Windows .cmd invokes pinned python
   absolute path writing byte tuple; POSIX sh printf octal);
   candidate output captured as bytes and decoded strict
   UTF-8 in BOTH pinned modules (TextDecoder fatal /
   bytes.decode('utf-8')), invalid => fail closed.
   V01 static byte/strict rules + same-class scan,
   V02 fake starts, exact non-ASCII bytes, source ASCII,
   V03 ASCII controls dual-accept, non-ASCII dual-reject
       by format through same verify functions,
   V04 invalid UTF-8 rejected both; launch failure proven
       distinct and never counted as format rejection,
   V05 HASHES full coverage incl hidden files,
   V06 workflow parent=fix60, audit fix67, timeout70,
       dual runner + ASCII pinned regression.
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
const AR = '١٠'; /* Arabic-Indic 10 */
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true })
  .flatMap((e) => e.isDirectory()
    ? (e.name === '__pycache__' ? [] : walk(path.join(dir, e.name)))
    : [path.join(dir, e.name)]);

/* V01 static encoding rules + same-class scan */
{
  const js = read('pinned-exec.cjs'), py = read('pinned_exec.py');
  const jsOk = /function decodeUtf8Strict/.test(js) &&
    /TextDecoder\('utf-8', \{ fatal: true \}\)/.test(js) &&
    !/encoding: 'utf8'/.test(js) &&
    /decodeUtf8Strict\(r\.stdout\)/.test(js);
  const pyOk = /def _decode_utf8_strict/.test(py) &&
    /\.decode\('utf-8'\)/.test(py) &&
    !/text=True/.test(py) &&
    /_decode_utf8_strict\(r\.stdout\)/.test(py);
  /* same-class: every text=True in evidence py pins
     encoding='utf-8' on the same call line; no .cmd fake
     template embeds raw output text (echo + output) */
  const files = walk(ROOT).filter((f) => /\.(py|cjs)$/.test(f));
  const badText = files.filter((f) => f.endsWith('.py'))
    .filter((f) => fs.readFileSync(f, 'utf8').split('\n')
      .some((l) => /text=True/.test(l) &&
        !/encoding='utf-8'/.test(l)));
  const badFake = files.filter((f) => {
    const s = fs.readFileSync(f, 'utf8');
    return /echo ' \+ output/.test(s) ||
      /echo "' \+ output/.test(s);
  });
  const p42 = fs.existsSync(path.join(ROOT, 'probes', 'probe-v09-u04-fix42.cjs'))
    ? fs.readFileSync(path.join(ROOT, 'probes', 'probe-v09-u04-fix42.cjs'), 'utf8')
    : read('probe-v09-u04-fix42.cjs');
  const p44 = fs.existsSync(path.join(ROOT, 'probes', 'probe-v09-u04-fix44.cjs'))
    ? fs.readFileSync(path.join(ROOT, 'probes', 'probe-v09-u04-fix44.cjs'), 'utf8')
    : read('probe-v09-u04-fix44.cjs');
  const fakeOk = [p42, p44].every((s) =>
    /sys\.stdout\.buffer\.write\(bytes\(/.test(s) &&
    /printf/.test(s) && /exactOut/.test(s) &&
    /Buffer\.from\(output \+ '\\n', 'utf8'\)/.test(s));
  t('V01 byte capture+strict utf8 both modules, text=True pinned, no raw-echo fake files=' +
    files.length + (badText.length ? ' badText=' + badText.join(',') : '') +
    (badFake.length ? ' badFake=' + badFake.join(',') : ''),
    jsOk && pyOk && badText.length === 0 &&
    badFake.length === 0 && fakeOk);
}

/* shared fake harness (same construction as probe42/44) */
const d = fs.mkdtempSync(path.join(os.tmpdir(), 'u04-fake45-'));
const win = process.platform === 'win32';
const makeFakeBytes = (name, bytes) => {
  const f = path.join(d, name + (win ? '.cmd' : ''));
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
const makeFake = (name, output) =>
  makeFakeBytes(name, [...Buffer.from(output + '\n', 'utf8')]);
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

/* V02 fake starts, exact non-ASCII bytes, ASCII source */
{
  const srcAscii = [fN, fP, fAN, fAP].every((f) =>
    [...fs.readFileSync(f)].every((b) => b < 128));
  const ok = srcAscii &&
    exactOut(runFake(fN), nodeOut) &&
    exactOut(runFake(fP), pyOut) &&
    exactOut(runFake(fAN), 'v22.10.0') &&
    exactOut(runFake(fAP), '3.12.10 15.0.0');
  t('V02 fake source pure ASCII, exact UTF-8 bytes out (non-ASCII+ASCII)', ok);
}

/* V03 dual accept ASCII / dual reject non-ASCII by format */
{
  const script = [
    'import sys', 'sys.path.insert(0, sys.argv[1])',
    'from pinned_exec import _verify',
    'print(_verify("node", sys.argv[2], "toolcache"))',
    'print(_verify("python", sys.argv[3], "toolcache"))',
    'print(_verify("node", sys.argv[4], "toolcache"))',
    'print(_verify("python", sys.argv[5], "toolcache"))',
  ].join('\n');
  const r = spawnSync(pyAbs, ['-c', script, ROOT, fAN, fAP, fN, fP],
    { encoding: 'utf8', timeout: 30000,
      env: { PYTHONDONTWRITEBYTECODE: '1', PATH: pinned.fixedPath() } });
  const jsAN = pinned.verifyNode(fAN, true);
  const jsAP = pinned.verifyPython(fAP);
  const ok = !!jsAN && jsAN.version === 'v22.10.0' &&
    !!jsAP && jsAP.version === '3.12.10' &&
    jsAP.unicodedata === '15.0.0' &&
    pinned.verifyNode(fN, true) === null &&
    pinned.verifyPython(fP) === null &&
    r.status === 0 && r.stdout.trim().replace(/\r\n/g, '\n') === 'True\nTrue\nFalse\nFalse';
  t('V03 ASCII dual-accept, non-ASCII dual-reject by format (JS+Python)', ok);
  if (!ok) console.log('py=' + r.stdout + (r.stderr || ''));
}

/* V04 invalid UTF-8 + launch failure distinction */
{
  const badBytes = [0x76, 0x32, 0x32, 0x2e, 0xff, 0xfe, 0x2e, 0x30, 0x0a];
  const fBad = makeFakeBytes('bad', badBytes);
  const rBad = runFake(fBad);
  const badExact = rBad.status === 0 && !rBad.error &&
    rBad.stdout.equals(Buffer.from(badBytes)) &&
    pinned.decodeUtf8Strict(rBad.stdout) === null;
  const script = [
    'import sys', 'sys.path.insert(0, sys.argv[1])',
    'from pinned_exec import _verify, _decode_utf8_strict',
    'print(_decode_utf8_strict(bytes([255,254])))',
    'print(_verify("node", sys.argv[2], "toolcache"))',
  ].join('\n');
  const r = spawnSync(pyAbs, ['-c', script, ROOT, fBad],
    { encoding: 'utf8', timeout: 30000,
      env: { PYTHONDONTWRITEBYTECODE: '1', PATH: pinned.fixedPath() } });
  /* launch failure: missing candidate must NOT be counted
     as format rejection -- execution proof above (status 0,
     exact bytes) is what separates the two. */
  const missing = path.join(d, 'no-such-fake' + (win ? '.cmd' : ''));
  const rMiss = runFake(missing);
  const launchFailed = !!rMiss.error || rMiss.status !== 0;
  const ok = badExact &&
    pinned.verifyNode(fBad, true) === null &&
    r.status === 0 && r.stdout.trim().replace(/\r\n/g, '\n') === 'None\nFalse' &&
    launchFailed;
  t('V04 invalid UTF-8 exact bytes rejected both, launch failure distinct', ok);
  if (!ok) console.log('badExact=' + badExact + ' py=' + r.stdout +
    (r.stderr || '') + ' missStatus=' + rMiss.status);
}
fs.rmSync(d, { recursive: true, force: true });

/* V05 HASHES full coverage incl hidden files */
{
  const hashesPath = path.join(ROOT, 'HASHES.csv');
  let ok = false, detail = 'no HASHES.csv at ROOT (local pre-assemble)';
  if (fs.existsSync(hashesPath)) {
    const rows = fs.readFileSync(hashesPath, 'utf8').trim().split('\n');
    const listed = rows.map((r) => r.split(',')[0].replace(/^\.\//, ''));
    const walkRel = (dir, rel) => fs.readdirSync(dir, { withFileTypes: true })
      .flatMap((e) => {
        const r = rel ? rel + '/' + e.name : e.name;
        return e.isDirectory() ? walkRel(path.join(dir, e.name), r) : [r];
      });
    const actual = walkRel(ROOT, '');
    const hidden = actual.filter((f) => f.split('/').some((s) => s.startsWith('.')));
    ok = listed.includes('.gitattributes') &&
      hidden.every((f) => listed.includes(f)) &&
      actual.every((f) => listed.includes(f)) &&
      listed.length === actual.length &&
      rows.filter((r) => r.startsWith('./HASHES.csv,')).length === 1;
    detail = 'files=' + actual.length + ' rows=' + listed.length +
      ' checked=' + (listed.length - 1) + ' hidden=' + hidden.join('|');
  }
  t('V05 HASHES covers all files incl .gitattributes ' + detail, ok);
}

/* V06 workflow assertions + ASCII regression */
{
  const all = [...wf.matchAll(/timeout-minutes:\s*([0-9]+)/g)]
    .map((m) => Number(m[1]));
  const ok = all[0] === 70 &&
    /34446040ae6118b59cd534ef5b3db91acd9ea751/.test(wf) &&
    /audit\/v09-u04-fix67-rerun/.test(wf) &&
    /v09-u04-fix67-evidence/.test(wf) &&
    /ubuntu-24\.04/.test(wf) && /windows-2022/.test(wf) &&
    !!pinned.pinnedPython() && !!pinned.pinnedNode() &&
    pinned.PY_PREFIX === '3.12.' && pinned.NODE_PREFIX === '22.';
  t('V06 workflow timeout70 parent=fix60 audit fix67 dual runner, pinned resolve', ok);
}

console.log('SUMMARY pass=' + pass + ' fail=' + fail);
process.exit(fail ? 1 : 0);
