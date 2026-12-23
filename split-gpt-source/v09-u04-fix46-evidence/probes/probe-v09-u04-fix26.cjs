'use strict';
/* U04 fix28 probe: fix25 Actions run 51283672034 failed on both
   runners (probes + shards steps). Shards: maintainer repro got
   intermittent 35-byte 200 bodies from pages.dev shard hosts;
   3 attempts/2-4s sleeps exhausted in ~7s. Fix: 12 attempts,
   exponential backoff (Retry-After honored), small-body detail
   in retry log, identity encoding, pause between shards; exact
   size/SHA-256 acceptance unchanged. Probes: Windows cannot
   create DOS-reserved filenames (CON.txt/CONIN$.txt) that
   fix24/fix25 verifier-parity cases tried to write, crashing
   those probes on win32; skip only file creation there, listed
   row must still be rejected. fix10 timing margins widened for
   loaded runners. Workflow node 20 -> 22, FAIL lines surfaced
   in job summary. Local/headless only; not Actions PASS. */
const fs = require('fs'), os = require('os'), path = require('path');
const { spawnSync } = require('child_process');
const HERE = __dirname;
const ROOT = fs.existsSync(path.join(HERE, 'workflow-u04-fix46.yml'))
  ? HERE : path.join(HERE, '..');
const py = (process.platform === 'win32' ? 'python' : 'python3');
let pass = 0, fail = 0;
function t(name, cond) { cond ? pass++ : fail++; console.log((cond ? 'PASS ' : 'FAIL ') + name); }
const read = (n) => fs.readFileSync(path.join(ROOT, n), 'utf8');
const wf = read('workflow-u04-fix46.yml');
const inst = read('INSTALL-ACTIONS.md');
const fetch = read('fetch-recalc-setup-shards.py');

t('B01 workflow+install pin fix29 audit branch, node 22',
  /audit\/v09-u04-fix46-rerun/.test(wf) &&
  /audit\/v09-u04-fix46-rerun/.test(inst) &&
  /node-version: '22'/.test(wf));
t('B02 shard download: 12 attempts, backoff, small-body detail, identity',
  /range\(1, 13\)/.test(fetch) &&
  /min\(60, 5 \* \(2 \*\* \(attempt - 1\)\)\)/.test(fetch) &&
  /Retry-After/.test(fetch) &&
  /body=%r/.test(fetch) &&
  /Accept-Encoding': 'identity'/.test(fetch) &&
  /total > expected_size/.test(fetch));

/* Unit: download() survives small-body responses, never accepts them. */
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'u04f26-'));
const unit = path.join(tmp, 'unit.py');
fs.writeFileSync(unit, [
  'import importlib.util, io, pathlib, sys',
  'spec = importlib.util.spec_from_file_location(',
  '    "fetch", sys.argv[1])',
  'm = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)',
  'm.time.sleep = lambda s: None',
  'GOOD = b"G" * 1000',
  'class Res(io.BytesIO):',
  '    status = 200',
  '    headers = {}',
  '    def geturl(self): return "https://raw.githubusercontent.com/s.part01"',
  '    def __enter__(self): return self',
  '    def __exit__(self, *a): self.close()',
  'def opener_factory(bodies, counter):',
  '    class Opener:',
  '        def open(self, req, timeout=None):',
  '            counter[0] += 1',
  '            body = bodies[min(counter[0] - 1, len(bodies) - 1)]',
  '            return Res(body)',
  '    return lambda *a, **k: Opener()',
  'dest = pathlib.Path(sys.argv[2]) / "s.part01"',
  'counter = [0]',
  'm.urllib.request.build_opener = opener_factory(',
  '    [b"e" * 35, b"e" * 35, GOOD], counter)',
  'm.download("https://raw.githubusercontent.com/s.part01", dest, len(GOOD))',
  'assert dest.read_bytes() == GOOD and counter[0] == 3, counter',
  'print("small-body-then-good ok attempts=3")',
  'counter2 = [0]',
  'm.urllib.request.build_opener = opener_factory([b"e" * 35], counter2)',
  'try:',
  '    m.download("https://raw.githubusercontent.com/s.part01",',
  '               pathlib.Path(sys.argv[2]) / "t.part01", len(GOOD))',
  '    print("UNEXPECTED-ACCEPT"); sys.exit(1)',
  'except SystemExit as e:',
  '    assert counter2[0] == 12, counter2',
  '    print("always-small rejected attempts=12")',
  '',
].join('\n'));
const r = spawnSync(py, [unit, path.join(ROOT, 'fetch-recalc-setup-shards.py'), tmp],
  { encoding: 'utf8' });
t('B03 download unit: 35-byte bodies retried, never accepted, 12 cap',
  r.status === 0 && /small-body-then-good ok/.test(r.stdout) &&
  /always-small rejected attempts=12/.test(r.stdout) &&
  /body=b'e{10}/.test(r.stdout));
if (r.status !== 0) console.log('  detail ' + (r.stdout + r.stderr).slice(-400));

const readProbe = (n) => fs.existsSync(path.join(ROOT, n))
  ? read(n) : fs.readFileSync(path.join(ROOT, 'probes', n), 'utf8');
const p24 = readProbe('probe-v09-u04-fix24.cjs');
const p25 = readProbe('probe-v09-u04-fix25.cjs');
t('B04 win32 reserved-name file creation skipped in fix24/fix25 probes',
  /process\.platform === 'win32'/.test(p24) &&
  /conin/.test(p24) && /process\.platform === 'win32'/.test(p25));
const p10 = readProbe('probe-v09-u04-fix10.cjs');
t('B05 fix10 timing margins: sleep 30, good-case window 20000',
  /sleep 30/.test(p10) && /helperCase\(goodExe, null, 20000\)/.test(p10));
t('B06 workflow job summary surfaces FAIL lines',
  /FAIL lines/.test(wf) && /grep -h '\^FAIL '/.test(wf));
console.log('SUMMARY pass=' + pass + ' fail=' + fail);
process.exit(fail ? 1 : 0);
