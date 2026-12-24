'use strict';
/* U04 fix47 probe: GPT fix46 static review -- probe46 raw
   log (444/2/4) contradicted final wrapper logs (446/0/4);
   W01 did not assert exit=0 / FAIL=0 / per-probe exit=0;
   GPT-PACKET + circled screenshot missing from commit.
   fix47: W01 strengthened, wrapper truly run twice and
   probe46/probe47 raw logs regenerated in the same round
   so REPORT / probe logs / wrapper logs agree; packet +
   screenshot inside evidence under HASHES coverage.
   X01 embedded run1/run2 exit=0 FAIL=0 per-probe
       exit=0/FAIL=0, W01 source carries the strict
       assertions (negative: failing logs rejected),
   X02 probe46 raw log W01/W02 numbers == wrapper
       SUMMARY == REPORT numbers (same round),
   X03 packet+screenshot present and HASHES-listed,
   X04 HASHES full coverage incl hidden + packet/shot,
   X05 workflow parent=fix46, audit fix47, timeout70,
       dual runner,
   X06 source-diff/governance + REPORT names logs,
       packet, screenshot.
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
function hashRows() {
  return read('HASHES.csv').trim().split('\n')
    .map(r => r.split(',')[0].replace(/^\.\//, ''));
}

/* X01: embedded wrapper logs strictly clean + W01 source
   carries exit=0/FAIL=0/per-probe assertions. */
function parseRun(p) {
  const s = read(p);
  const fin = s.match(/^# finished=\S+ exit=(-?[0-9]+)$/m);
  const sum = s.match(/^SUMMARY PASS=([0-9]+) FAIL=([0-9]+) SKIP=([0-9]+)$/m);
  const probes = [...s.matchAll(/^(probe-\S+) exit=(-?[0-9]+) PASS=([0-9]+) FAIL=([0-9]+) SKIP=([0-9]+)$/gm)]
    .map(m => ({ name: m[1], exit: +m[2], pass: +m[3], fail: +m[4], skip: +m[5] }));
  return { s, exit: fin && fin[1],
           summary: sum && sum.slice(1).map(Number), probes };
}
const r1 = parseRun('logs/runner-sim-wrapper-run1.log');
const r2 = parseRun('logs/runner-sim-wrapper-run2.log');
{
  const clean = (r) => r.exit === '0' && r.summary &&
    r.summary[1] === 0 && r.probes.length > 0 &&
    r.probes.every(p => p.exit === 0 && p.fail === 0) &&
    /^verify-hashes-py exit=0 /m.test(r.s) &&
    /^verify-hashes-cjs exit=0 /m.test(r.s);
  const w01 = read('probes/probe-v09-u04-fix46.cjs');
  const strict = w01.includes("r.exit === '0'") &&
    w01.includes('r.summary[1] === 0') &&
    w01.includes('p.exit === 0 && p.fail === 0');
  const ok = clean(r1) && clean(r2) && strict &&
    JSON.stringify(r1.summary) === JSON.stringify(r2.summary);
  t('X01 run1/run2 exit=0 FAIL=0 per-probe exit=0, W01 strict', ok,
    'run1=' + r1.summary + ' run2=' + r2.summary);
}

/* X02: probe46 raw log numbers == wrapper == REPORT. */
{
  const log = read('logs/probe-v09-u04-fix46.log');
  const w01 = log.match(/W01 .*run1=([0-9]+),([0-9]+),([0-9]+) run2=([0-9]+),([0-9]+),([0-9]+)/);
  const w02 = log.match(/W02 .*report=([0-9]+),([0-9]+),([0-9]+)/);
  const rep = read('REPORT.md')
    .match(/wrapper（模拟 runner）两遍 PASS=([0-9]+) FAIL=([0-9]+) SKIP=([0-9]+)/);
  const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const ok = w01 && w02 && rep &&
    eq(w01.slice(1, 4).map(Number), r1.summary) &&
    eq(w01.slice(4, 7).map(Number), r2.summary) &&
    eq(w02.slice(1, 4).map(Number), r1.summary) &&
    eq(rep.slice(1, 4).map(Number), r1.summary) &&
    /^PASS W01 /m.test(log) && /^PASS W02 /m.test(log);
  t('X02 probe46 log == wrapper SUMMARY == REPORT numbers', !!ok,
    'summary=' + r1.summary);
}

/* X04: HASHES full coverage incl hidden + packet/shot. */
{
  const all = [];
  (function walk(d, rel) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const r = rel ? rel + '/' + e.name : e.name;
      if (e.isDirectory()) walk(path.join(d, e.name), r);
      else all.push(r);
    }
  })(ROOT, '');
  const rows = hashRows();
  const ok = JSON.stringify([...rows].sort()) ===
      JSON.stringify([...all].sort()) &&
    rows.includes('.gitattributes') &&
    rows.includes('GPT-PACKET-fix47.md') &&
    rows.includes('shots/v09-u04-fix47-circled.png');
  t('X04 HASHES covers all files incl hidden+packet+shot', ok,
    'files=' + all.length + ' rows=' + rows.length);
}

/* X03: GPT-PACKET + circled screenshot in evidence. */
{
  const rows = hashRows();
  const shot = 'shots/v09-u04-fix47-circled.png';
  const png = exists(shot) &&
    fs.readFileSync(path.join(ROOT, shot)).subarray(0, 4)
      .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]));
  const ok = exists('GPT-PACKET-fix47.md') && png &&
    rows.includes('GPT-PACKET-fix47.md') && rows.includes(shot) &&
    /dabaa9001ef75f647013131c2167ba277ace19d8/
      .test(read('GPT-PACKET-fix47.md'));
  t('X03 GPT-PACKET + circled screenshot in evidence+HASHES', ok);
}

/* X05: workflow parent/audit/timeout/dual runner. */
{
  const wf = read('workflow-u04-fix47.yml');
  const ok = /timeout-minutes: 70/.test(wf) &&
    /dabaa9001ef75f647013131c2167ba277ace19d8/.test(wf) &&
    /audit\/v09-u04-fix47-rerun/.test(wf) &&
    /v09-u04-fix47-evidence/.test(wf) &&
    /ubuntu-24\.04/.test(wf) && /windows-2022/.test(wf);
  t('X05 workflow timeout70 parent=fix46 audit fix47 dual runner', ok);
}

/* X06: source-diff + governance parent assertion. */
{
  const sd = read('logs/source-diff.txt');
  const gov = read('MAIN-GOVERNANCE.md');
  const rep = read('REPORT.md');
  const ok = /^fix47 vs fix46/.test(sd) &&
    rep.includes('runner-sim-wrapper-run1.log') &&
    rep.includes('runner-sim-wrapper-run2.log') &&
    rep.includes('GPT-PACKET-fix47.md') &&
    rep.includes('v09-u04-fix47-circled.png') &&
    /父提交必须是 fix46\s*\n?\s*`dabaa9001ef75f647013131c2167ba277ace19d8`/
      .test(gov);
  t('X06 source-diff fix47 vs fix46, governance parent=fix46', ok);
}

console.log('SUMMARY pass=' + pass + ' fail=' + fail);
process.exit(fail ? 1 : 0);
