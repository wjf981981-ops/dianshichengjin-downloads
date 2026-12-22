'use strict';
/* V05 negative tests: copy split tree to temp, tamper REAL files, rerun gate
   subprocess, require exit 1 + specific FAIL line. Baseline copy must exit 0. */
const fs = require('fs'), os = require('os'), path = require('path');
const { spawnSync } = require('child_process');
const PACK = __dirname, SPLIT = path.join(PACK, '..');
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log('PASS', n); } else { fail++; console.log('FAIL', n, x || ''); } };
function makeCopy() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'v05-neg-'));
  const split = path.join(root, 'split-gpt-source');
  fs.mkdirSync(split, { recursive: true });
  for (const d of ['app', 'vpack13', 'vpack16'])
    fs.cpSync(path.join(SPLIT, d), path.join(split, d), { recursive: true });
  for (const f of ['domain-manifest.csv', 'giant-functions.csv'])
    fs.copyFileSync(path.join(SPLIT, f), path.join(split, f));
  return { root, split, pack: path.join(split, 'vpack16') };
}
function runGate(c) {
  const r = spawnSync(process.execPath, [path.join(c.pack, 'gate-v05.cjs')],
    { encoding: 'utf8', timeout: 120000, env: { ...process.env, V05_PACK_ROOT: c.pack, V05_SPLIT_ROOT: c.split } });
  return { code: r.status, out: (r.stdout || '') + (r.stderr || '') };
}
function edit(file, from, to) {
  const s = fs.readFileSync(file, 'utf8');
  if (!s.includes(from)) throw new Error('tamper anchor missing in ' + file + ': ' + from);
  fs.writeFileSync(file, s.replace(from, to));
}
const cases = [
  ['N1 function renamed in split database (todayStr)', c =>
    edit(path.join(c.split, 'app/database/shared/image-validate.js'),
      'function todayStr(d)', 'function todayStrTampered(d)'),
    /FAIL function-inventory\.csv exact recompute/],
  ['N2 duplicate top-level renderer function added (md5hex)', c =>
    fs.appendFileSync(path.join(c.split, 'app/renderer/modules/devices/16-devices-monitor/part-01.js'),
      '\nfunction md5hex(str){return str;}\n'),
    /FAIL (function-inventory\.csv exact recompute|top-level dup renderer)/],
  ['N3 real loader module deleted', c => {
    const loader = fs.readFileSync(path.join(c.split, 'app/renderer/app/loader.js'), 'utf8');
    const m = [...loader.match(/var MODULES=\[(.*?)\];/s)[1].matchAll(/"([^"]+)"/g)][0][1];
    fs.unlinkSync(path.join(c.split, 'app/renderer', m));
    console.log('N3 deleted loader module=' + m);
  }, /FAIL loader entries exist/],
  ['N4 HASHES.csv entry flipped', c => {
    const f = path.join(c.pack, 'HASHES.csv'); const s = fs.readFileSync(f, 'utf8');
    fs.writeFileSync(f, s.replace(/,([0-9a-f]{64})/, (m, h) => ',' + (h[0] === '0' ? '1' : '0') + h.slice(1)));
  }, /FAIL hash manifest HASHES\.csv/],
  ['N5 submitted log byte appended', c =>
    fs.appendFileSync(path.join(c.pack, 'logs/gate.stdout.log'), 'x'),
    /FAIL hash manifest LOG-SHA256\.csv/],
  ['N6 inventory row deleted', c => {
    const f = path.join(c.pack, 'function-inventory.csv');
    const lines = fs.readFileSync(f, 'utf8').split('\n'); lines.splice(1, 1);
    fs.writeFileSync(f, lines.join('\n'));
  }, /FAIL function-inventory\.csv exact recompute/],
];
{ const c = makeCopy(); const r = runGate(c);
  console.log('BASELINE copy gate exit=' + r.code);
  ok('baseline untampered copy gate exit 0', r.code === 0 && /RESULT PASS/.test(r.out), r.out.slice(-300));
  fs.rmSync(c.root, { recursive: true, force: true }); }
for (const [name, tamper, expect] of cases) {
  const c = makeCopy();
  try { tamper(c); } catch (e) { ok(name, false, String(e)); continue; }
  const r = runGate(c);
  const line = r.out.split('\n').filter(l => l.startsWith('FAIL')).join(' | ');
  console.log(name + ' gate exit=' + r.code + ' ' + line);
  ok(name + ' rejected', r.code === 1 && expect.test(r.out));
  fs.rmSync(c.root, { recursive: true, force: true });
}
console.log('RESULT ' + (fail ? 'FAIL' : 'PASS') + ' neg pass=' + pass + ' fail=' + fail);
process.exit(fail ? 1 : 0);
