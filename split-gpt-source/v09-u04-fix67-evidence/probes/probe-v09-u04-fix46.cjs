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
       strengthened per GPT fix46 review) + exact probe
       list: length == DEFAULT_PROBES, name set equal,
       each exactly once, no duplicate/extra, both
       verify-hashes lines exactly once (fix48 per GPT
       fix47 review; negatives folded into W01) + every
       raw probe-/verify-hashes- line counted, malformed
       or unknown-type extra records rejected (fix50 per
       GPT fix48 review) + HASHES/SUMMARY complete-format
       and every raw line whitelisted (fix51 per GPT
       fix50 review),
   W02 REPORT two-run numbers == both log SUMMARYs,
   W03 same-class: every two-run claim backed by run1+run2,
       old single runner-sim-wrapper.log absent,
   W04 HASHES full coverage incl hidden + both run logs,
   W05 workflow chain-to-fix60, audit fix67, timeout70,
       dual runner, actual wrapper.log validated by
       probe46 --validate-log (same validateRun),
   W06 run logs distinct files/hashes/start times, each
       hashes-count == HASHES.csv non-self rows.
   Local/headless only; independent Actions still required. */
const fs = require('fs'), path = require('path');
const crypto = require('crypto');
const HERE = __dirname;
const ROOT = fs.existsSync(path.join(HERE, 'workflow-u04-fix67.yml'))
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
function parseRunText(s) {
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
function parseRun(p) {
  if (!exists(p)) return null;
  return parseRunText(read(p));
}
/* fix50: exact-list validator for W01 incl. its
   negative tests. Parsed probe names must equal
   DEFAULT_PROBES as a set with each exactly once (length,
   sorted-set equality, uniqueness); verify-hashes-py and
   verify-hashes-cjs each exactly once with exit=0 and no
   extra verify-hashes line; exactly one SUMMARY line.
   fix51: raw-record integrity -- every line starting
   with probe- must parse as a complete probe record
   (raw count == parsed count == DEFAULT_PROBES), and
   every line starting with verify-hashes- must be one
   of the two known records (raw count == 2); malformed
   or unknown-type extra records are rejected. */
function validateRun(r, defs) {
  if (!r || !r.started || !r.finished) return false;
  const names = r.probes.map(p => p.name);
  const count = (re) => (r.s.match(re) || []).length;
  const rawLines = r.s.split('\n');
  const rawProbe = rawLines.filter(l => l.startsWith('probe-')).length;
  const rawHashes = rawLines.filter(l =>
    l.startsWith('verify-hashes-')).length;
  const rawSummary = rawLines.filter(l =>
    l.startsWith('SUMMARY')).length;
  const rawHashCount = rawLines.filter(l =>
    l.startsWith('PASS hashes-count') ||
    l.startsWith('FAIL hashes-count')).length;
  /* fix51: every non-empty raw line must match a known
     complete record format; no prefix-only acceptance. */
  const LINE_OK = [
    ['run', /^# run=\S+ started=\S+ platform=\S+ wrapper=node run-probes\.cjs evidence=\S+$/],
    ['finished', /^# finished=\S+ exit=-?[0-9]+$/],
    ['env', /^env platform=\S+ arch=\S+ node=\S+ os=.+$/],
    ['evidence', /^evidence=.+$/],
    ['tc-python', /^toolchain python=.+ version=\S+ unicodedata=\S+$/],
    ['tc-node', /^toolchain node=.+ version=\S+$/],
    ['probe', /^probe-\S+ exit=-?[0-9]+ PASS=[0-9]+ FAIL=[0-9]+ SKIP=[0-9]+$/],
    ['vh-py', /^verify-hashes-py exit=0 PASS=[0-9]+ FAIL=0 SKIP=[0-9]+$/],
    ['vh-cjs', /^verify-hashes-cjs exit=0 PASS=[0-9]+ FAIL=0 SKIP=[0-9]+$/],
    ['hashes-count', /^PASS hashes-count checked=[0-9]+$/],
    ['summary', /^SUMMARY PASS=[0-9]+ FAIL=[0-9]+ SKIP=[0-9]+$/],
  ];
  const kinds = rawLines.filter(l => l.length > 0).map(l => {
    const hit = LINE_OK.find(([, re]) => re.test(l));
    return hit ? hit[0] : 'unknown';
  });
  const allLinesOk = !kinds.includes('unknown');
  /* fix51 (GPT fix50 review): whitelist alone does not
     bound structural record count/order. Require the
     exact wrapper output sequence: run, env, evidence,
     toolchain python, toolchain node, verify-hashes-py,
     verify-hashes-cjs, hashes-count, then DEFAULT_PROBES
     probe lines in DEFAULT_PROBES order, SUMMARY,
     finished -- each structural record exactly once, no
     duplicates, no reordering. */
  const expectKinds = ['run', 'env', 'evidence', 'tc-python',
    'tc-node', 'vh-py', 'vh-cjs', 'hashes-count',
    ...defs.map(() => 'probe'), 'summary', 'finished'];
  const structureOk = JSON.stringify(kinds) ===
      JSON.stringify(expectKinds) &&
    JSON.stringify(names) === JSON.stringify(defs);
  return r.exit === '0' && r.summary.length === 3 &&
    r.summary[1] === 0 && allLinesOk && structureOk &&
    rawSummary === 1 && rawHashCount === 1 &&
    count(/^SUMMARY PASS=[0-9]+ FAIL=[0-9]+ SKIP=[0-9]+$/gm) === 1 &&
    r.probes.length === defs.length &&
    JSON.stringify([...names].sort()) ===
      JSON.stringify([...defs].sort()) &&
    new Set(names).size === names.length &&
    r.probes.every(p => p.exit === 0 && p.fail === 0) &&
    count(/^verify-hashes-py exit=0 PASS=[0-9]+ FAIL=0 SKIP=[0-9]+$/gm) === 1 &&
    count(/^verify-hashes-cjs exit=0 PASS=[0-9]+ FAIL=0 SKIP=[0-9]+$/gm) === 1 &&
    count(/^verify-hashes-(py|cjs) exit=0 PASS=[0-9]+ FAIL=0 SKIP=[0-9]+$/gm) === 2 &&
    rawProbe === defs.length && r.probes.length === rawProbe &&
    rawHashes === 2 &&
    r.probes.reduce((a, p) => a + p.pass, 0) + 1 === r.summary[0] &&
    r.probes.reduce((a, p) => a + p.fail, 0) === r.summary[1] &&
    r.probes.reduce((a, p) => a + p.skip, 0) === r.summary[2] &&
    Date.parse(r.finished) >= Date.parse(r.started);
}
if (require.main !== module) {
  module.exports = { parseRunText, validateRun };
  return;
}
/* fix52: --validate-log <file> validates the wrapper log
   the independent runner ACTUALLY produced with this
   same validateRun (workflow validate step); rejection
   exits 1 so the job fails. */
if (process.argv[2] === '--validate-log') {
  const rp = read('run-probes.cjs');
  const defs = [...rp.match(/DEFAULT_PROBES = \[([^\]]+)\]/)[1]
    .matchAll(/'(probe-[^']+)'/g)].map(m => m[1]);
  /* fix67: missing wrapper.log (upstream recalc/probes
     never ran) is BLOCKED, not an independent wrapper
     FAIL -- but exit stays 1, job still fails. */
  if (!process.argv[3] || !fs.existsSync(process.argv[3])) {
    console.log('BLOCKED validate-wrapper-log file=' +
      process.argv[3] + ' probes=' + defs.length +
      ' summary=null reason=wrapper-log-missing');
    process.exit(1);
  }
  let ok = false, summary = null;
  try {
    const r = parseRunText(
      fs.readFileSync(process.argv[3], 'utf8'));
    summary = r.summary;
    ok = validateRun(r, defs);
  } catch (e) { ok = false; }
  console.log((ok ? 'PASS' : 'FAIL') +
    ' validate-wrapper-log file=' + process.argv[3] +
    ' probes=' + defs.length + ' summary=' + summary);
  process.exit(ok ? 0 : 1);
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
  /* fix50+fix51 negative tests: mutate the real run1 log;
     counts adjusted so only exact-list/exit constraints
     can catch each mutation; all must be rejected. */
  const lines = r1.s.split('\n');
  const probeIdx = lines.findIndex(l =>
    /^probe-\S+ exit=0 PASS=[0-9]+ FAIL=0 SKIP=[0-9]+$/.test(l));
  const pl = lines[probeIdx];
  const pm = pl.match(/PASS=([0-9]+) FAIL=0 SKIP=([0-9]+)/);
  const bump = (s, dp, ds) => s.replace(
    /^SUMMARY PASS=([0-9]+) FAIL=([0-9]+) SKIP=([0-9]+)$/m,
    (m, a, b, c) => 'SUMMARY PASS=' + (+a + dp) +
      ' FAIL=' + b + ' SKIP=' + (+c + ds));
  const drop = (idx) => lines.filter((l, i) => i !== idx).join('\n');
  const dup = (idx) => [...lines.slice(0, idx + 1), lines[idx],
    ...lines.slice(idx + 1)].join('\n');
  const pyIdx = lines.findIndex(l => /^verify-hashes-py exit=0 /.test(l));
  const cjsIdx = lines.findIndex(l => /^verify-hashes-cjs exit=0 /.test(l));
  const negatives = [
    bump(drop(probeIdx), -pm[1], -pm[2]),
    bump(dup(probeIdx), +pm[1], +pm[2]),
    r1.s.replace(/^SUMMARY /m,
      'probe-v09-u04-fix999 exit=0 PASS=0 FAIL=0 SKIP=0\nSUMMARY '),
    r1.s.replace(pl, pl.replace('exit=0', 'exit=1')),
    dup(pyIdx),
    drop(cjsIdx),
    r1.s.replace(/^verify-hashes-py exit=0 /m,
      'verify-hashes-py exit=1 '),
    /* fix51: malformed / unknown-type extra records */
    r1.s.replace(/^SUMMARY /m,
      'probe-bogus-format exit=zero PASS=0 FAIL=0 SKIP=0\nSUMMARY '),
    r1.s.replace(/^SUMMARY /m,
      'verify-hashes-other exit=0 PASS=0 FAIL=0 SKIP=0\nSUMMARY '),
    r1.s.replace(/^SUMMARY /m,
      'probe-v09-u04-fix999 exit=0 PASS=0 FAIL=0\nSUMMARY '),
    /* fix51: known-type malformed HASHES/SUMMARY records */
    r1.s.replace(/^verify-hashes-py exit=0 PASS=[0-9]+ FAIL=0 SKIP=[0-9]+$/m,
      'verify-hashes-py exit=0'),
    r1.s.replace(/^verify-hashes-cjs exit=0 PASS=[0-9]+ FAIL=0 SKIP=[0-9]+$/m,
      'verify-hashes-cjs exit=0 PASS=0 FAIL=0 SKIP=0 MALFORMED'),
    r1.s.replace(/^SUMMARY PASS=[0-9]+ FAIL=[0-9]+ SKIP=[0-9]+$/m,
      'SUMMARY PASS=452 FAIL=0'),
    r1.s + 'SUMMARY MALFORMED\n',
    r1.s.replace(/^PASS hashes-count checked=[0-9]+$/m,
      'PASS hashes-count checked=151 MALFORMED'),
    r1.s + 'unknown-record exit=0 PASS=0 FAIL=0 SKIP=0\n',
    /* fix51: structural records missing/duplicate/reordered.
       Each structural kind (# run/# finished/env/evidence/
       toolchain python/toolchain node) exactly once in
       wrapper order; duplicates or swaps must FAIL. */
    ...['# run=', '# finished=', 'env ', 'evidence=',
        'toolchain python=', 'toolchain node='].flatMap(pfx => {
      const i = lines.findIndex(l => l.startsWith(pfx));
      return [drop(i), dup(i)];
    }),
    (() => { const a = [...lines];
      [a[1], a[2]] = [a[2], a[1]]; return a.join('\n'); })(),
    (() => { const a = [...lines];
      const i = a.findIndex(l => l.startsWith('toolchain python='));
      [a[i], a[i + 1]] = [a[i + 1], a[i]]; return a.join('\n'); })(),
    (() => { const a = [...lines];
      const i = a.findIndex(l => l.startsWith('SUMMARY'));
      [a[i], a[i + 1]] = [a[i + 1], a[i]]; return a.join('\n'); })(),
    (() => { const a = [...lines];
      [a[probeIdx], a[probeIdx + 1]] =
        [a[probeIdx + 1], a[probeIdx]]; return a.join('\n'); })(),
    r1.s + lines[lines.length - 2] + '\n',
    /* fix52: old Actions output without head/foot */
    lines.slice(1, -2).join('\n') + '\n',
  ];
  const negOk = negatives.every(s =>
    !validateRun(parseRunText(s), defs));
  const ok = validateRun(r1, defs) && validateRun(r2, defs) &&
    negOk &&
    JSON.stringify(r1.summary) === JSON.stringify(r2.summary);
  t('W01 wrapper run1+run2 exact-list exit=0 FAIL=0 negatives rejected', ok,
    'run1=' + (r1 && r1.summary) + ' run2=' + (r2 && r2.summary) +
    ' probes=' + defs.length + ' negatives=' + negatives.length);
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
  const wf = read('workflow-u04-fix67.yml');
  const rp = read('run-probes.cjs');
  const vw = read(exists('probes/probe-v09-u04-fix46.cjs')
    ? 'probes/probe-v09-u04-fix46.cjs'
    : 'probe-v09-u04-fix46.cjs');
  const ok = /timeout-minutes: 70/.test(wf) &&
    /34446040ae6118b59cd534ef5b3db91acd9ea751/.test(wf) &&
    /fetch-depth: 12/.test(wf) && /995227004c731f765421fe2380097b1567bd0074/.test(wf) && /b1bf78e5e3f2e0949c96e0d601260439745f6eb8/.test(wf) && /0eec656903bf92e24293c565b379ebb06374ceec/.test(wf) && /881dd1d58060a693cc31d54d42b8233e7b7fad7f/.test(wf) && /c9632069fdd7d00f36a43cbf8aac7c7095dca050/.test(wf) && /f209c4387f117ace76b74ff8fd5c441cb336f5ff/.test(wf) && /2412b423af7f7b8ca840a1b55c6c9cb99ce57c1f/.test(wf) && /25282a89457cba882d4a39b172cc07b1f4b934ac/.test(wf) &&
    /audit\/v09-u04-fix67-rerun/.test(wf) &&
    /v09-u04-fix67-evidence/.test(wf) &&
    /ubuntu-24\.04/.test(wf) && /windows-2022/.test(wf) &&
    /* fix52: actual runner log head/foot + same-validator
       gate in workflow, final gate includes validate */
    /DSCJ_RUN_NAME: actions-wrapper/.test(wf) &&
    /probe-v09-u04-fix46\.cjs" --validate-log u04-runner-out\/wrapper\.log/.test(wf) &&
    /VALIDATE_OUTCOME: \$\{\{ steps\.validate\.outcome \}\}/.test(wf) &&
    /test "\$VALIDATE_OUTCOME" = "success"/.test(wf) &&
    /'# run=' \+ runName/.test(rp) &&
    /'# finished='/.test(rp) &&
    /process\.argv\[2\] === '--validate-log'/.test(vw) &&
    /ok = validateRun\(r, defs\);/.test(vw) &&
    /* fix67 missing wrapper.log = BLOCKED, exit 1 */
    /BLOCKED validate-wrapper-log/.test(vw) &&
    /reason=wrapper-log-missing/.test(vw);
  t('W05 workflow timeout70 chain fix66=c9632069 fix65=f209c438 fix64=2412b423 fix63=25282a89 fix62=881dd1d5 parent=99522700 grandparent=b1bf78e5 third=0eec6569 fourth=fix60 fetch-depth12 audit fix67 dual runner actual-log validated', ok);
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
