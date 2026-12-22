'use strict';
/* V03 gate parameter regression P1-P13 (vpack7 finding: v6 gate dropped
   positional[0] when --log-dir absent). Spawns the real gate beside this file.
   Usage: node split-gpt-source/vpack9/param-test.cjs [repoRoot] */
const fs = require('fs'), os = require('os'), path = require('path');
const { spawnSync } = require('child_process');
const REPO = process.argv[2] ? path.resolve(process.argv[2])
  : path.resolve(__dirname, '..', '..');
const ORIG = path.join(REPO, 'split-deep2-source/app/database/db.js');
const SPLIT = path.join(REPO, 'split-gpt-source/app/database/db.js');
const GATE = path.join(__dirname, 'gate-v03.cjs');
const tmpRoot = fs.mkdtempSync(path.join(process.env.MM_TMP || os.tmpdir(), 'v03-param9-'));
console.log('param_test node=' + process.version + ' platform=' + process.platform + '-' + process.arch);
console.log('gate_repo_rel=split-gpt-source/vpack9/gate-v03.cjs');
let fail = 0;
function run(label, gateArgs, expectExit, expectRe, cwd) {
  const r = spawnSync(process.execPath, [GATE, ...gateArgs],
    { encoding: 'utf8', cwd: cwd || REPO, env: process.env });
  const out = (r.stdout || '') + (r.stderr || '');
  const ok = r.status === expectExit && expectRe.test(out);
  console.log('PARAM ' + label + ' exit=' + r.status + ' expect_exit=' + expectExit +
    ' match=' + expectRe.test(out) + ' ok=' + ok);
  if (!ok) { fail++; console.log('FAIL ' + label + '\n' + out.slice(-2000)); }
}
/* P1 core regression: positionals, NO --log-dir (v6 dropped ORIG here) */
run('P1-positional-no-logdir', [ORIG, SPLIT], 0,
  /orig_repo_rel=split-deep2-source\/app\/database\/db\.js[\s\S]*RESULT PASS/);
/* P2 positionals before flags */
run('P2-positional-before-flags', [ORIG, SPLIT, '--require-git'], 0, /RESULT PASS/);
/* P3 --log-dir=DIR form */
run('P3-logdir-equals', ['--require-git', '--log-dir=' + path.join(tmpRoot, 'p3logs'), ORIG, SPLIT],
  0, /RESULT PASS/);
/* P4 -- separator */
run('P4-double-dash', ['--require-git', '--', ORIG, SPLIT], 0, /RESULT PASS/);
/* P5 unknown flag -> usage exit 2 */
run('P5-unknown-flag', ['--bogus', ORIG, SPLIT], 2, /USAGE ERROR: unknown flag --bogus/);
/* P6 --log-dir missing value -> exit 2 (must not swallow positional) */
run('P6-logdir-missing-value', ['--log-dir'], 2, /USAGE ERROR: --log-dir requires/);
/* P7 too many positionals -> exit 2 */
run('P7-too-many-positional', [ORIG, SPLIT, ORIG], 2, /USAGE ERROR: too many positional/);
/* P8 --log-dir= empty -> exit 2 */
run('P8-logdir-empty', ['--log-dir=', ORIG, SPLIT], 2, /USAGE ERROR: --log-dir= requires/);
run('P9-no-logdir-no-positional', ['--require-git'], 0, /RESULT PASS/);
run('P10-logdir-separate-positional', ['--require-git', '--log-dir', path.join(tmpRoot, 'p10logs'), ORIG, SPLIT], 0, /RESULT PASS/);
run('P11-single-dash-unknown', ['-x', ORIG, SPLIT], 2, /USAGE ERROR: unknown flag -x/);
run('P12-foreign-cwd-default', ['--require-git'], 0, /RESULT PASS/, tmpRoot);
run('P13-foreign-cwd-positional', [ORIG, SPLIT], 0, /RESULT PASS/, tmpRoot);
console.log('param_tests=' + (13 - fail) + '/13 ok (P1-P13)');
console.log(fail === 0 ? 'RESULT PASS' : 'RESULT FAIL fail=' + fail);
process.exit(fail ? 1 : 0);
