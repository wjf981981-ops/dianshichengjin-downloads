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
  for (const d of ['app', 'tests', 'vpack13', 'vpack17'])
    fs.cpSync(path.join(SPLIT, d), path.join(split, d), { recursive: true });
  fs.copyFileSync(path.join(SPLIT, 'domain-manifest.csv'), path.join(split, 'domain-manifest.csv'));
  return { root, split, pack: path.join(split, 'vpack17') };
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

  ['N6 HASHES.csv deleted', c => fs.unlinkSync(path.join(c.pack, 'HASHES.csv')),
    /FAIL hash manifest HASHES\.csv.*missing/],
  ['N7 LOG-SHA256.csv deleted', c => fs.unlinkSync(path.join(c.pack, 'LOG-SHA256.csv')),
    /FAIL hash manifest LOG-SHA256\.csv.*missing/],
  ['N8 HASHES.csv emptied', c => fs.writeFileSync(path.join(c.pack, 'HASHES.csv'), ''),
    /FAIL hash manifest HASHES\.csv.*empty/],
  ['N9 LOG-SHA256.csv emptied', c => fs.writeFileSync(path.join(c.pack, 'LOG-SHA256.csv'), ''),
    /FAIL hash manifest LOG-SHA256\.csv.*empty/],
  ['N10 HASHES.csv header only', c => fs.writeFileSync(path.join(c.pack, 'HASHES.csv'), 'path,bytes,sha256\n'),
    /FAIL hash manifest HASHES\.csv.*row-count=0/],
  ['N11 LOG-SHA256.csv header only', c => fs.writeFileSync(path.join(c.pack, 'LOG-SHA256.csv'), 'path,bytes,sha256\n'),
    /FAIL hash manifest LOG-SHA256\.csv.*row-count=0/],
  ['N12 HASHES.csv one record deleted', c => {
    const f = path.join(c.pack, 'HASHES.csv'); const l = fs.readFileSync(f, 'utf8').trim().split('\n');
    fs.writeFileSync(f, l.slice(0, -1).join('\n') + '\n');
  }, /FAIL hash manifest HASHES\.csv.*missing-record/],
  ['N13 LOG-SHA256.csv one record deleted', c => {
    const f = path.join(c.pack, 'LOG-SHA256.csv'); const l = fs.readFileSync(f, 'utf8').trim().split('\n');
    fs.writeFileSync(f, l.slice(0, -1).join('\n') + '\n');
  }, /FAIL hash manifest LOG-SHA256\.csv.*missing-record/],
  ['N14 HASHES.csv duplicate record appended', c => {
    const f = path.join(c.pack, 'HASHES.csv'); const l = fs.readFileSync(f, 'utf8').trim().split('\n');
    fs.writeFileSync(f, l.join('\n') + '\n' + l[1] + '\n');
  }, /FAIL hash manifest HASHES\.csv.*duplicate/],
  ['N15 LOG-SHA256.csv duplicate record appended', c => {
    const f = path.join(c.pack, 'LOG-SHA256.csv'); const l = fs.readFileSync(f, 'utf8').trim().split('\n');
    fs.writeFileSync(f, l.join('\n') + '\n' + l[1] + '\n');
  }, /FAIL hash manifest LOG-SHA256\.csv.*duplicate/],
  ['N16 HASHES.csv malformed sha', c => {
    const f = path.join(c.pack, 'HASHES.csv');
    fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/,[0-9a-f]{64}/, ',not-a-sha256'));
  }, /FAIL hash manifest HASHES\.csv.*bad-sha256/],
  ['N17 LOG-SHA256.csv malformed bytes', c => {
    const f = path.join(c.pack, 'LOG-SHA256.csv');
    fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/,([0-9]+),/, ',many,'));
  }, /FAIL hash manifest LOG-SHA256\.csv.*bad-bytes/],
  ['N18 HASHES.csv extra record appended', c =>
    fs.appendFileSync(path.join(c.pack, 'HASHES.csv'),
      'extra.txt,0,e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855\n'),
    /FAIL hash manifest HASHES\.csv.*unexpected-path/],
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
