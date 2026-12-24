'use strict';
/* U04 fix29 probe: fix27 Actions run 51296919961 failures.
   Ubuntu probes FAIL=1 (fix10 ETXTBSY copying running node);
   Windows probes FAIL=8 (fsync read-only fd EPERM in formal
   rollback-guard/deferred, verify-hashes.py cp1252 stdout
   crash on non-ASCII path A03, probe24 a<b.txt ENOENT) and
   Windows shards step crash (fetch subprocess text=True
   decoded node PE JSON with cp1252). Local/headless only. */
const fs = require('fs'), os = require('os'), path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const HERE = __dirname;
const ROOT = fs.existsSync(path.join(HERE, 'workflow-u04-fix66.yml'))
  ? HERE : path.join(HERE, '..');
const APP = process.env.DSCJ_APP || path.join(ROOT, 'source', 'app');
const py = (process.platform === 'win32' ? 'python' : 'python3');
let pass = 0, fail = 0;
const t = (n, c) => { c ? pass++ : fail++; console.log((c ? 'PASS ' : 'FAIL ') + n); };
const read = (n) => fs.readFileSync(path.join(ROOT, n), 'utf8');
const readApp = (n) => fs.readFileSync(path.join(APP, n), 'utf8');
const readProbe = (n) => fs.readFileSync(fs.existsSync(path.join(ROOT,'probes',n)) ? path.join(ROOT,'probes',n) : path.join(ROOT,n), 'utf8');

/* 1) formal source: no fsync on read-only fd (win32 EPERM) */
{
  const g = readApp('rollback-guard.js'), d = readApp('rollback-deferred.js');
  t('E01 rollback copy fsync opens r+ (guard x2, deferred x1), no r-fsync copy',
    (g.match(/openSync\((dst|tmp), 'r\+'\)/g) || []).length === 2 &&
    (d.match(/openSync\(dst, 'r\+'\)/g) || []).length === 1 &&
    !/openSync\((dst|tmp), 'r'\)/.test(g + d));
}

/* 2) verify-hashes.py survives cp1252 stdout (functional) */
{
  const shaX = crypto.createHash('sha256').update('x').digest('hex');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'u04f29vh-'));
  fs.writeFileSync(path.join(dir, 'µ.txt'), 'x');
  fs.writeFileSync(path.join(dir, 'μ.txt'), 'x');
  fs.writeFileSync(path.join(dir, 'HASHES.csv'),
    './µ.txt,' + shaX + ',1\n./μ.txt,' + shaX + ',1\n./HASHES.csv,,0\n');
  const env = Object.assign({}, process.env,
    { PYTHONIOENCODING: 'cp1252', PYTHONUTF8: '0' });
  const a = spawnSync(py, [path.join(ROOT, 'verify-hashes.py'), dir],
    { encoding: 'utf8', env });
  const b = spawnSync(process.execPath,
    [path.join(ROOT, 'verify-hashes.cjs'), dir], { encoding: 'utf8' });
  const grab = (r) => {
    const m = ((r.stdout || '') + (r.stderr || ''))
      .match(/checked=([0-9]+) mismatch=([0-9]+)/);
    return m ? m[1] + '/' + m[2] : 'none';
  };
  t('E02 verify-hashes.py cp1252 stdout: counts present, parity with cjs',
    a.status !== 0 && b.status !== 0 &&
    grab(a) !== 'none' && grab(a) === grab(b) &&
    /stdout\.reconfigure\(encoding='utf-8'/.test(read('verify-hashes.py')));
}

/* 3) fetch subprocess utf-8 pinned */
{
  const f = read('fetch-recalc-setup-shards.py');
  t('E03 fetch node subprocess encoding utf-8 x2 + stdout reconfigure',
    (f.match(/text=True, encoding='utf-8', timeout=300/g) || []).length === 2 &&
    /stdout\.reconfigure\(encoding='utf-8'/.test(f) &&
    !/text=True, timeout/.test(f));
}

/* 4) probe10/8 helper runtime copy not copyFile(running node) */
{
  const p10 = readProbe('probe-v09-u04-fix10.cjs');
  t('E04 probe10 runtime exe read+write fallback, no copyFile execPath',
    /writeFileSync\(runtimeExe, fs\.readFileSync\(process\.execPath\)\)/.test(p10) &&
    !/copyFileSync\(process\.execPath/.test(p10));
}

/* 5) probe24 windows-illegal creation skipped on win32 */
{
  const p24 = readProbe('probe-v09-u04-fix24.cjs');
  t('E05 probe24 caseDir skips windows-illegal names on win32',
    /\[\<>:\"\|?\*\]/.test(p24) || p24.includes('/[<>:\"|?*]/'));
}

/* 6) workflow/install fix29 */
{
  const wf = read('workflow-u04-fix66.yml'), inst = read('INSTALL-ACTIONS.md');
  t('E06 workflow+install pin fix41 audit branch/blob binding',
    /audit\/v09-u04-fix66-rerun/.test(wf) &&
    /v09-u04-fix66-evidence\/workflow-u04-fix66\.yml/.test(wf) &&
    /audit\/v09-u04-fix66-rerun/.test(inst) &&
    !/22MB/.test(inst));
}

/* 7) source-diff current */
{
  const sd = fs.existsSync(path.join(ROOT, 'logs/source-diff.txt'))
    ? read('logs/source-diff.txt') : read('source-diff.txt');
  t('E07 source-diff current fix66 vs fix65', /^fix66 vs fix65/.test(sd));
}

console.log('SUMMARY pass=' + pass + ' fail=' + fail);
process.exit(fail ? 1 : 0);
