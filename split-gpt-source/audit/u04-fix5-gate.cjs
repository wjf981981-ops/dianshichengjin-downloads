'use strict';
// This gate is intentionally blocking: unresolved U04 invariants fail CI.
const fs = require('fs');
const path = require('path');
const base = path.resolve(__dirname, '..', 'app');
const read = n => fs.readFileSync(path.join(base, n), 'utf8');
const main = read('main.js');
const helper = read('rollback-helper.js');
const deferred = read('rollback-deferred.js');
const guard = read('rollback-guard.js');
const manifest = read('rollback-manifest.js');
const checks = [];
function check(id, description, condition) {
  checks.push({ id, description, pass: !!condition });
}
check('U04-01', 'helper executable must not be process.execPath from target install tree',
  !/spawn\s*\(\s*process\.execPath/.test(main));
check('U04-02', 'helper launch must handle asynchronous spawn error and exit status',
  /child\.once\s*\(\s*['"]error['"]/.test(main) &&
  /child\.once\s*\(\s*['"]exit['"]/.test(main));
check('U04-03', 'helper must verify stable executable startup before reporting completion',
  /spawnSync|once\s*\(\s*['"]spawn['"]/.test(helper) &&
  /version|health|verify/i.test(helper));
check('U04-04', 'Setup fallback must await shell.openPath and inspect returned error',
  /await\s+shell\.openPath/.test(main) &&
  /openPathError|openError|openResult/.test(main));
check('U04-05', 'previous Setup must be bound to trusted version and cryptographic identity',
  /sha256|createHash/.test(guard) &&
  /signature|Authenticode|verifySignature/i.test(guard));
check('U04-06', 'journal must bind target and backup to trusted installation/userData roots',
  /realpathSync/.test(deferred) &&
  /opts\\.installTargetDir/.test(deferred) &&
  /path\\.join\\(rootReal, ['"]stable-backup['"]\\)/.test(deferred) &&
  /path\\.relative\\(backupRoot, backup\\)/.test(deferred));
const required = (manifest.match(/const REQUIRED_RUNTIME\s*=\s*\[([\s\S]*?)\]/) || [,''])[1]
  .match(/['"][^'"]+['"]/g) || [];
check('U04-07', 'all 23 Electron runtime files must be individually required',
  required.length === 23);
const report = {
  generatedAt: new Date().toISOString(),
  platform: process.platform,
  node: process.version,
  checks,
  passed: checks.filter(x => x.pass).length,
  failed: checks.filter(x => !x.pass).length
};
const out = path.resolve(__dirname, '..', 'u04-fix5-gate-results.json');
fs.writeFileSync(out, JSON.stringify(report, null, 2) + '\n');
for (const c of checks) console.log((c.pass ? 'PASS ' : 'FAIL ') + c.id + ' ' + c.description);
console.log('TOTAL ' + report.passed + '/' + checks.length + ' PASS; failed=' + report.failed);
process.exit(report.failed ? 1 : 0);
