#!/usr/bin/env node
'use strict';
/* Negative tests: file-size gate, CODE_EXCEPTIONS validation, acorn vendor fallback. */
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process');
let pass = 0, fail = 0;
const check = (name, cond, extra) => { console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${extra ? ' ' + extra : ''}`); cond ? pass++ : fail++; };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-neg-'));
const run = (args, opts) => cp.spawnSync(process.execPath, args, Object.assign({ encoding: 'utf8' }, opts || {}));
// 1-3 file gate
const app1 = path.join(tmp, 'app1'); fs.mkdirSync(app1);
fs.writeFileSync(path.join(app1, 'ok.js'), 'x\n'.repeat(500));
let r = run([path.join(__dirname, 'check-file-size.cjs'), '--root', app1]);
check('file-gate 500-line js passes', r.status === 0, 'exit=' + r.status);
fs.writeFileSync(path.join(app1, 'big.js'), 'x\n'.repeat(501));
r = run([path.join(__dirname, 'check-file-size.cjs'), '--root', app1]);
check('file-gate 501-line js fails', r.status === 1 && /FAILURE big\.js/.test(r.stdout), 'exit=' + r.status);
fs.rmSync(path.join(app1, 'big.js'));
fs.writeFileSync(path.join(app1, 'big.css'), 'x\n'.repeat(601));
r = run([path.join(__dirname, 'check-file-size.cjs'), '--root', app1]);
check('file-gate 601-line css fails', r.status === 1, 'exit=' + r.status);
// 4-7 exception validation (copy checker+exceptions+vendor+qrcode into tmp)
const home = path.join(tmp, 'home');
fs.mkdirSync(path.join(home, 'app/renderer/shared'), { recursive: true });
for (const f of ['check-ast.cjs', 'CODE_EXCEPTIONS.json']) fs.copyFileSync(path.join(__dirname, f), path.join(home, f));
fs.cpSync(path.join(__dirname, 'vendor'), path.join(home, 'vendor'), { recursive: true });
fs.copyFileSync(path.join(__dirname, 'app/renderer/shared/00-qrcode.js'), path.join(home, 'app/renderer/shared/00-qrcode.js'));
const astArgs = [path.join(home, 'check-ast.cjs'), '--root', path.join(home, 'app'), '--out', path.join(tmp, 'f.csv'), '--summary', path.join(tmp, 's.json'), '--gate'];
r = run(astArgs);
check('exception valid passes', r.status === 0 && /EXCEPTION-OK/.test(r.stdout), 'exit=' + r.status);
const exFile = path.join(home, 'CODE_EXCEPTIONS.json');
const orig = fs.readFileSync(exFile, 'utf8');
for (const [name, mut] of [
  ['exception sha tamper fails', d => { d[0].sha256 = '0'.repeat(64); }],
  ['exception size tamper fails', d => { d[0].bytes += 1; }],
  ['exception license removed fails', d => { delete d[0].license; }],
]) {
  const d = JSON.parse(orig); mut(d); fs.writeFileSync(exFile, JSON.stringify(d));
  r = run(astArgs);
  check(name, r.status === 2 && /EXCEPTION-FAIL/.test(r.stderr + r.stdout), 'exit=' + r.status);
  fs.writeFileSync(exFile, orig);
}
// tamper the qrcode file itself (same size) -> sha mismatch must fail
const qr = path.join(home, 'app/renderer/shared/00-qrcode.js');
const buf = fs.readFileSync(qr); buf[10] = buf[10] === 65 ? 66 : 65; fs.writeFileSync(qr, buf);
r = run(astArgs);
check('exception file content tamper fails', r.status === 2, 'exit=' + r.status);
// 8 acorn vendor fallback: clean env, no NODE_PATH, cwd=tmp; global acorn must NOT resolve there, engine must still parse via vendor/
const cleanEnv = { PATH: process.env.PATH };
r = run(['-e', "try{require('acorn');console.log('global-acorn-found')}catch(e){console.log('no-global-acorn')}"], { cwd: tmp, env: cleanEnv });
console.log('INFO ' + r.stdout.trim());
r = run(['-e', `const e=require(${JSON.stringify(path.join(__dirname, 'engine.cjs'))});const a=e.parse('function f(a){return a+1}');console.log('engine-parse-ok',a.body[0].id.name)`], { cwd: tmp, env: cleanEnv });
check('engine acorn vendor fallback parses', r.status === 0 && /engine-parse-ok f/.test(r.stdout), 'exit=' + r.status + ' ' + (r.stderr || '').slice(0, 200));
console.log(`neg-test-gate ${pass}/${pass + fail} PASS`);
process.exit(fail ? 1 : 0);
