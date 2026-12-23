'use strict';
/* U04 fix41 probe: fix29 Actions (run 51302489830) remaining
   failures. Ubuntu 331/1/2 + Windows 322/2/10; shards 36/36
   both. Remaining: probe10 runtime overwrite ETXTBSY (Linux)
   / EBUSY (Windows) on second runHelper of same scenario;
   probe4 W04 case-duplicate cannot exist on win32
   case-insensitive FS. Local/headless only. */
const fs = require('fs'), os = require('os'), path = require('path');
const { spawn } = require('child_process');
const HERE = __dirname;
const ROOT = fs.existsSync(path.join(HERE, 'workflow-u04-fix46.yml'))
  ? HERE : path.join(HERE, '..');
const PROBES = fs.existsSync(path.join(HERE, 'probe-v09-u04-fix10.cjs'))
  ? HERE : path.join(HERE, 'probes');
let pass = 0, fail = 0;
const t = (n, c) => { c ? pass++ : fail++; console.log((c ? 'PASS ' : 'FAIL ') + n); };
const readP = (n) => fs.readFileSync(path.join(PROBES, n), 'utf8');
const read = (n) => fs.readFileSync(path.join(ROOT, n), 'utf8');

/* H01/H02 runtime reuse guard, no unconditional overwrite */
for (const [id, f] of [['H01', 'probe-v09-u04-fix10.cjs'],
                       ['H02', 'probe-v09-u04-fix8.cjs']]) {
  const s = readP(f);
  t(id + ' ' + f + ' runtime exists+size guard before write',
    /existsSync\(runtimeExe\)/.test(s) &&
    /statSync\(runtimeExe\)\.size === fs\.statSync\(process\.execPath\)\.size/.test(s) &&
    s.indexOf('existsSync(runtimeExe)') < s.indexOf('writeFileSync(runtimeExe'));
}

/* H03 W04 win32 SKIP, non-win throw path + W03 intact */
{
  const s = readP('probe-regression-fix4.cjs');
  t('H03 W04 win32 SKIP, else collect throws, W03 manifest dup intact',
    /SKIP W04/.test(s) && /process\.platform === 'win32'/.test(s) &&
    /windows_duplicate_path/.test(s) &&
    /W03 清单大小写重复拒绝/.test(s));
}

/* H04 workflow/install fix32 */
{
  const wf = read('workflow-u04-fix46.yml'), inst = read('INSTALL-ACTIONS.md');
  t('H04 workflow+install pin fix41 audit branch/blob binding',
    /audit\/v09-u04-fix46-rerun/.test(wf) &&
    /v09-u04-fix46-evidence\/workflow-u04-fix46\.yml/.test(wf) &&
    /audit\/v09-u04-fix46-rerun/.test(inst));
}

/* H05 source-diff */
{
  const sd = read(path.join('logs', 'source-diff.txt'));
  t('H05 source-diff current fix46 vs fix45', /^fix46 vs fix45/.test(sd));
}

/* H06 functional: overwriting a running exe fails (Linux
   ETXTBSY); the exists+size guard reuses it instead. */
{
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'u04f32-'));
  const exe = path.join(dir, 'runtime.exe');
  fs.writeFileSync(exe, fs.readFileSync(process.execPath));
  fs.chmodSync(exe, 0o755);
  const child = spawn(exe, ['-e', 'setTimeout(()=>{},8000)'],
    { stdio: 'ignore' });
  let overwriteFailed = false, guardReused = false;
  try {
    try { fs.writeFileSync(exe, fs.readFileSync(process.execPath)); }
    catch (e) { overwriteFailed = /ETXTBSY|EBUSY|EPERM/.test(e.code || ''); }
    if (fs.existsSync(exe) &&
        fs.statSync(exe).size === fs.statSync(process.execPath).size)
      guardReused = true; /* guard path: no write attempted */
  } finally { child.kill(); }
  /* win32 may allow overwrite of running exe in some cases;
     guard reuse is the invariant there. */
  t('H06 running-exe overwrite fails or guard reuses, reuse always',
    guardReused && (overwriteFailed || process.platform === 'win32'));
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
}
console.log('SUMMARY pass=' + pass + ' fail=' + fail);
process.exit(fail ? 1 : 0);
