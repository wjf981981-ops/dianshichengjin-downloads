'use strict';
/* U04 fix46 probe: GPT fix45 static review -- U02 encoding
   passed; sole blocker was wrapper two-run evidence
   incomplete: logs/runner-sim-wrapper.log held only ONE
   run while REPORT claimed two runs. fix46: wrapper truly
   run twice, each retained as independent raw log
   logs/runner-sim-wrapper-run1.log / -run2.log with
   started/finished timestamps, exit code and SUMMARY;
   REPORT numbers must match both logs; same-class scan
   for any other two-run claim without two logs.
   W01 both logs complete + equal SUMMARY + exit=0 +
       FAIL=0 + every probe exit=0/FAIL=0 (fix47
       strengthened per GPT fix46 review),
   W02 REPORT two-run numbers == both log SUMMARYs,
   W03 same-class: every two-run claim backed by run1+run2,
       old single runner-sim-wrapper.log absent,
   W04 HASHES full coverage incl hidden + both run logs,
   W05 workflow parent=fix46, audit fix47, timeout70,
       dual runner,
   W06 run logs distinct files/hashes/start times, each
       hashes-count == HASHES.csv non-self rows.
   Local/headless only; independent Actions still required. */
const fs = require('fs'), path = require('path');
const crypto = require('crypto');
const HERE = __dirname;
const ROOT = fs.existsSync(path.join(HERE, 'workflow-u04-fix47.yml'))
  ? HERE : path.join(HERE, '..');
let pass = 0, fail = 0;
function t(name, ok, extra) {
  if (ok) { pass++; console.log('PASS ' + name + (extra ? ' ' + extra : '')); }
  else { fail++; console.log('FAIL ' + name + (extra ? ' ' + extra : '')); }
}
function read(p) { return fs.readFileSync(path.join(ROOT, p), 'utf8'); }
function exists(p) { return fs.existsSync(path.join(ROOT, p)); }

const RUNS = ['logs/runner-sim-wrapper-run1.log',
              'logs/runner-sim-wrapper-run2.log'];
function parseRun(p) {
  if (!exists(p)) return null;
  const s = read(p);
  const started = (s.match(/^# run=\S+ started=(\S+) /m) || [])[1];
  const finished = (s.match(/^# finished=(\S+) exit=(-?[0-9]+)$/m) || []);
  const summary = (s.match(/^SUMMARY PASS=([0-9]+) FAIL=([0-9]+) SKIP=([0-9]+)$/m) || []);
  const probes = [...s.matchAll(/^(probe-\S+) exit=(-?[0-9]+) PASS=([0-9]+) FAIL=([0-9]+) SKIP=([0-9]+)$/gm)]
    .map(m => ({ name: m[1], exit: +m[2], pass: +m[3], fail: +m[4], skip: +m[5] }));
  const hashesCount = (s.match(/^PASS hashes-count checked=([0-9]+)$/m) || [])[1];
  return { s, started, finished: finished[1], exit: finished[2],
           summary: summary.slice(1).map(Number), probes,
           hashesCount: hashesCount && +hashesCount,
           sha256: crypto.createHash('sha256').update(s).digest('hex') };
}
const r1 = parseRun(RUNS[0]), r2 = parseRun(RUNS[1]);

/* W01: both independent raw logs complete: header/footer
   timestamps, exit code, SUMMARY, every default probe
   line present, per-probe counts sum (+hashes-count 1)
   equals SUMMARY, both SUMMARYs identical. fix47
   strengthened: each run exit must be 0, SUMMARY FAIL
   must be 0, every probe line exit=0 and FAIL=0, and
   both verify-hashes lines exit=0 -- a failing wrapper
   copied into REPORT can no longer pass W01/W02. */
{
  const rp = read('run-probes.cjs');
  const defs = [...rp.match(/DEFAULT_PROBES = \[([^\]]+)\]/)[1]
    .matchAll(/'(probe-[^']+)'/g)].map(m => m[1]);
  const complete = (r) => r && r.started && r.finished &&
    r.exit === '0' && r.summary.length === 3 &&
    r.summary[1] === 0 &&
    r.probes.every(p => p.exit === 0 && p.fail === 0) &&
    /^verify-hashes-py exit=0 /m.test(r.s) &&
    /^verify-hashes-cjs exit=0 /m.test(r.s) &&
    defs.every(d => r.probes.some(p => p.name === d)) &&
    r.probes.reduce((a, p) => a + p.pass, 0) + 1 === r.summary[0] &&
    r.probes.reduce((a, p) => a + p.fail, 0) === r.summary[1] &&
    r.probes.reduce((a, p) => a + p.skip, 0) === r.summary[2] &&
    Date.parse(r.finished) >= Date.parse(r.started);
  const ok = complete(r1) && complete(r2) &&
    JSON.stringify(r1.summary) === JSON.stringify(r2.summary);
  t('W01 wrapper run1+run2 complete exit=0 FAIL=0 per-probe exit=0', ok,
    'run1=' + (r1 && r1.summary) + ' run2=' + (r2 && r2.summary) +
    ' probes=' + defs.length);
}

/* W02: REPORT two-run claim numbers match both logs. */
{
  const rep = read('REPORT.md');
  const m = rep.match(/wrapper（模拟 runner）两遍 PASS=([0-9]+) FAIL=([0-9]+) SKIP=([0-9]+)/);
  const nums = m && m.slice(1).map(Number);
  const ok = nums && r1 && r2 &&
    JSON.stringify(nums) === JSON.stringify(r1.summary) &&
    JSON.stringify(nums) === JSON.stringify(r2.summary) &&
    rep.includes('runner-sim-wrapper-run1.log') &&
    rep.includes('runner-sim-wrapper-run2.log');
  t('W02 REPORT two-run numbers match run1+run2 SUMMARY', !!ok,
    'report=' + nums);
}

/* W03: same-class scan -- any two-run claim in evidence
   docs must name both run logs; old single log absent. */
{
  const docs = ['REPORT.md', 'INSTALL-ACTIONS.md',
    'MAIN-GOVERNANCE.md', 'MAIN-PROTECTION-EVIDENCE.md',
    'HASHES-PATH-SPEC.md', 'LOG-DIFF-2141.md'];
  let bad = [];
  for (const d of docs) {
    const s = read(d);
    if (/两遍/.test(s) &&
        !(s.includes('runner-sim-wrapper-run1.log') &&
          s.includes('runner-sim-wrapper-run2.log')))
      bad.push(d);
  }
  const ok = bad.length === 0 &&
    !exists('logs/runner-sim-wrapper.log');
  t('W03 same-class two-run claims backed, single log gone', ok,
    'bad=' + bad.join(','));
}

/* W04: HASHES full coverage incl hidden files + run logs. */
{
  const all = [];
  (function walk(d, rel) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const r = rel ? rel + '/' + e.name : e.name;
      if (e.isDirectory()) walk(path.join(d, e.name), r);
      else all.push(r);
    }
  })(ROOT, '');
  const rows = read('HASHES.csv').trim().split('\n')
    .map(r => r.split(',')[0].replace(/^\.\//, ''));
  const ok = JSON.stringify([...rows].sort()) ===
      JSON.stringify([...all].sort()) &&
    rows.includes('.gitattributes') &&
    rows.includes(RUNS[0]) && rows.includes(RUNS[1]);
  t('W04 HASHES covers all files incl hidden + run1/run2', ok,
    'files=' + all.length + ' rows=' + rows.length);
}

/* W05: workflow parent/audit/timeout/dual runner. */
{
  const wf = read('workflow-u04-fix47.yml');
  const ok = /timeout-minutes: 70/.test(wf) &&
    /dabaa9001ef75f647013131c2167ba277ace19d8/.test(wf) &&
    /audit\/v09-u04-fix47-rerun/.test(wf) &&
    /v09-u04-fix47-evidence/.test(wf) &&
    /ubuntu-24\.04/.test(wf) && /windows-2022/.test(wf);
  t('W05 workflow timeout70 parent=fix46 audit fix47 dual runner', ok);
}

/* W06: two runs are genuinely distinct records; each
   hashes-count equals HASHES.csv non-self rows. */
{
  const nonSelf = read('HASHES.csv').trim().split('\n')
    .filter(r => !r.startsWith('./HASHES.csv,')).length;
  const ok = r1 && r2 && r1.sha256 !== r2.sha256 &&
    r1.started !== r2.started &&
    r1.hashesCount === nonSelf && r2.hashesCount === nonSelf;
  t('W06 run1/run2 distinct, hashes-count matches HASHES', !!ok,
    'checked=' + nonSelf);
}

console.log('SUMMARY pass=' + pass + ' fail=' + fail);
process.exit(fail ? 1 : 0);
