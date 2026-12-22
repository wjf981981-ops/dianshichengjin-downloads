'use strict';
// Negative tests: tampered verdict/items must be rejected by gate-v22 (exit 1).
const fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const here = __dirname;
let v21 = path.join(here, '..', 'vpack21');
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) if (argv[i] === '--v21') v21 = argv[++i];
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'v22neg-'));
const verdict = fs.readFileSync(path.join(here, '834-GATE-VERDICT.csv'), 'utf8');
const items = fs.readFileSync(path.join(v21, '834-ITEM-BOUND.csv'), 'utf8');
function run(extra) {
  const r = spawnSync(process.execPath, [path.join(here, 'gate-v22.cjs'), '--v21', v21, ...extra], { encoding: 'utf8' });
  return r.status;
}
let pass = 0, fail = 0;
function neg(name, file, content, flag) {
  const p = path.join(tmp, file); fs.writeFileSync(p, content);
  const code = run([flag, p]);
  if (code === 1) { pass++; console.log('PASS neg_' + name + ' rejected exit=1'); }
  else { fail++; console.log('FAIL neg_' + name + ' exit=' + code); }
}
const base = run([]);
if (base === 0) { pass++; console.log('PASS neg_baseline exit=0'); } else { fail++; console.log('FAIL neg_baseline exit=' + base); }
neg('flip_verdict_pass_to_blocked', 'v1.csv', verdict.replace(',PASS_item,', ',BLOCKED_no_executable_probe,'), '--verdict');
neg('flip_verdict_fail_to_pass', 'v2.csv', verdict.replace(',FAIL_item,', ',PASS_item,'), '--verdict');
neg('delete_verdict_row', 'v3.csv', verdict.split('\n').filter((_, i) => i !== 5).join('\n'), '--verdict');
neg('tamper_fail_lines_count', 'v4.csv', verdict.replace(/,FAIL_item,(\d+),(\d+),/, ',FAIL_item,$1,0,'), '--verdict');
neg('flip_items_verdict', 'i1.csv', items.replace(',PASS_item,', ',FAIL_item,'), '--items');
neg('delete_items_row', 'i2.csv', items.split('\n').filter((_, i) => i !== 5).join('\n'), '--items');
console.log('RESULT ' + (fail === 0 ? 'PASS' : 'FAIL') + ' neg=' + pass + '/' + (pass + fail));
process.exit(fail === 0 ? 0 : 1);
