'use strict';
/* V03 gate parameter regression P1-P15. P14/P15 added in vpack11:
   --log-dir DIR / --log-dir=DIR with NO positional args (matrix cell
   GPT found missing in vpack9/vpack10). Spawns the real tracked gate.
   Usage: node split-gpt-source/vpack11/param-test.cjs [repoRoot] */
const fs = require('fs'), os = require('os'), path = require('path');
const { spawnSync } = require('child_process');
const REPO = process.argv[2] ? path.resolve(process.argv[2])
  : path.resolve(__dirname, '..', '..');
const ORIG = path.join(REPO, 'split-deep2-source/app/database/db.js');
const SPLIT = path.join(REPO, 'split-gpt-source/app/database/db.js');
const GATE_CANDIDATES = [
  path.join(__dirname, 'gate-v03.cjs'),
  path.join(REPO, 'split-gpt-source/vpack9/gate-v03.cjs'),
  path.resolve(__dirname, '..', 'vpack9', 'gate-v03.cjs'),
];
const GATE = GATE_CANDIDATES.find(p => fs.existsSync(p));
if (!GATE) { console.log('RESULT FAIL gate not found'); process.exit(1); }
const tmpRoot = fs.mkdtempSync(path.join(process.env.MM_TMP || os.tmpdir(), 'v03-param11-'));
console.log('param_test node=' + process.version + ' platform=' + process.platform + '-' + process.arch);
console.log('gate_path=' + GATE);
console.log('gate_repo_rel=' + path.relative(REPO, GATE));
console.log('repo_root=' + REPO);
let fail = 0;
function run(label, gateArgs, expectExit, expectRe, cwd) {
  const cmd = [process.execPath, GATE, ...gateArgs].join(' ');
  const r = spawnSync(process.execPath, [GATE, ...gateArgs],
    { encoding: 'utf8', cwd: cwd || REPO, env: process.env });
  const out = (r.stdout || '') + (r.stderr || '');
  const ok = r.status === expectExit && expectRe.test(out);
  console.log('PARAM ' + label + ' exit=' + r.status + ' expect_exit=' + expectExit +
    ' match=' + expectRe.test(out) + ' ok=' + ok);
  console.log('PARAM_CMD ' + label + ' ' + cmd + ' cwd=' + (cwd || REPO));
  if (!ok) { fail++; console.log('FAIL ' + label + '\n' + out.slice(-2000)); }
}
run('P1-positional-no-logdir', [ORIG, SPLIT], 0,
  /orig_repo_rel=split-deep2-source\/app\/database\/db\.js[\s\S]*RESULT PASS/);
run('P2-positional-before-flags', [ORIG, SPLIT, '--require-git'], 0, /RESULT PASS/);
run('P3-logdir-equals-positional', ['--require-git', '--log-dir=' + path.join(tmpRoot, 'p3logs'), ORIG, SPLIT],
  0, /RESULT PASS/);
run('P4-double-dash', ['--require-git', '--', ORIG, SPLIT], 0, /RESULT PASS/);
run('P5-unknown-flag', ['--bogus', ORIG, SPLIT], 2, /USAGE ERROR: unknown flag --bogus/);
run('P6-logdir-missing-value', ['--log-dir'], 2, /USAGE ERROR: --log-dir requires/);
run('P7-too-many-positional', [ORIG, SPLIT, ORIG], 2, /USAGE ERROR: too many positional/);
run('P8-logdir-empty', ['--log-dir=', ORIG, SPLIT], 2, /USAGE ERROR: --log-dir= requires/);
run('P9-no-logdir-no-positional', ['--require-git'], 0, /RESULT PASS/);
run('P10-logdir-separate-positional', ['--require-git', '--log-dir', path.join(tmpRoot, 'p10logs'), ORIG, SPLIT], 0, /RESULT PASS/);
run('P11-single-dash-unknown', ['-x', ORIG, SPLIT], 2, /USAGE ERROR: unknown flag -x/);
run('P12-foreign-cwd-default', ['--require-git'], 0, /RESULT PASS/, tmpRoot);
run('P13-foreign-cwd-positional', [ORIG, SPLIT], 0, /RESULT PASS/, tmpRoot);
/* P14/P15: the two missing matrix cells — log-dir present, NO positionals */
run('P14-logdir-separate-no-positional', ['--require-git', '--log-dir', path.join(tmpRoot, 'p14logs')], 0, /RESULT PASS/);
run('P15-logdir-equals-no-positional', ['--require-git', '--log-dir=' + path.join(tmpRoot, 'p15logs')], 0, /RESULT PASS/);
console.log('param_matrix logdir{none,separate,equals} x positional{yes,no} all covered P1,P3,P9,P10,P14,P15');
console.log('param_tests=' + (15 - fail) + '/15 ok (P1-P15)');
console.log(fail === 0 ? 'RESULT PASS' : 'RESULT FAIL fail=' + fail);
process.exit(fail ? 1 : 0);
