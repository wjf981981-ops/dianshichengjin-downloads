'use strict';
/* V04 negative tests: copy split tree to temp, tamper REAL files, rerun gate
   subprocess, require exit 1 + specific FAIL line. Baseline copy must exit 0. */
const fs = require('fs'), os = require('os'), path = require('path');
const { spawnSync } = require('child_process');
const PACK = __dirname, SPLIT = path.join(PACK, '..');
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log('PASS', n); } else { fail++; console.log('FAIL', n, x || ''); } };
function makeCopy() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'v04-neg-'));
  const split = path.join(root, 'split-gpt-source');
  fs.mkdirSync(split, { recursive: true });
  for (const d of ['app', 'tests', 'vpack13', 'vpack15'])
    fs.cpSync(path.join(SPLIT, d), path.join(split, d), { recursive: true });
  fs.copyFileSync(path.join(SPLIT, 'domain-manifest.csv'), path.join(split, 'domain-manifest.csv'));
  return { root, split, pack: path.join(split, 'vpack15') };
}
function runGate(c) {
  const r = spawnSync(process.execPath, [path.join(c.pack, 'gate-v04.cjs')],
    { encoding: 'utf8', timeout: 120000, env: { ...process.env, V04_PACK_ROOT: c.pack, V04_SPLIT_ROOT: c.split } });
  return { code: r.status, out: (r.stdout || '') + (r.stderr || '') };
}
function edit(file, from, to) {
  const s = fs.readFileSync(file, 'utf8');
  if (!s.includes(from)) throw new Error('tamper anchor missing in ' + file + ': ' + from);
  fs.writeFileSync(file, s.replace(from, to));
}
const cases = [
  ['N1 channel renamed in split main ipc', c =>
    edit(path.join(c.split, 'app/main/ipc/db-ipc.js'), "'dscj-db-info'", "'dscj-db-info-TAMPERED'"),
    /FAIL main channels equal/],
  ['N2 db todayStr shifted in split database', c =>
    edit(path.join(c.split, 'app/database/shared/image-validate.js'),
      'return d.getFullYear()', 'return (d.getFullYear()+1)'),
    /FAIL db double-run identical/],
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
