'use strict';
/* kdsReject / token=NULL sweep regression (headless, node:sqlite adapter).
   Usage: node kds-reject-db.cjs [path-to-db.js]  (default ../source-snapshot/db.js) */
const fs = require('fs'), os = require('os'), path = require('path');
const { DatabaseSync } = require('node:sqlite');
const norm = a => a.map(x => x === undefined ? null : (typeof x === 'boolean' ? (x ? 1 : 0) : x));
class FakeDatabase {
  constructor(f) { this.db = new DatabaseSync(f); }
  prepare(s) { const st = this.db.prepare(s); return { run: (...a) => st.run(...norm(a)), get: (...a) => st.get(...norm(a)), all: (...a) => st.all(...norm(a)) }; }
  exec(s) { this.db.exec(s); }
  pragma(s, o) { const r = this.db.prepare('PRAGMA ' + s).all(); if (o && o.simple) return r[0] ? Object.values(r[0])[0] : undefined; return r; }
  transaction(fn) { const self = this; const run = m => (...a) => { self.db.exec('BEGIN' + (m ? ' ' + m : '')); try { const r = fn(...a); self.db.exec('COMMIT'); return r; } catch (e) { try { self.db.exec('ROLLBACK'); } catch (_) {} throw e; } }; const f = run(''); f.immediate = run('IMMEDIATE'); f.deferred = run('DEFERRED'); f.exclusive = run('EXCLUSIVE'); return f; }
  async backup(d) { this.db.exec("VACUUM INTO '" + String(d).replace(/'/g, "''") + "'"); }
  close() { try { this.db.close(); } catch (e) {} }
}
let pass = 0, fail = 0;
function t(name, cond, detail) { console.log((cond ? 'PASS ' : 'FAIL ') + name + (detail ? ' :: ' + detail : '')); cond ? pass++ : fail++; }
const dbPath = process.argv[2] ? path.resolve(process.argv[2]) : path.join(__dirname, '../source-snapshot/db.js');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kdsrej-'));
const { createDb } = require(dbPath);
const db = createDb({ dataDir: dir, Database: FakeDatabase });
t('createDb ok', db.ok === true, db.error || '');
// approve existing flow + reject approved device (core bug: was NOT NULL token failure, token stayed valid)
let r = db.kdsApproveDevice('dev1', 'KDS1', 'tok-abc', 'E1', 'kitchen');
t('approve with token', r.ok && r.device.status === 'approved' && !!r.device.token_hash);
t('byToken before reject finds device', !!(db.kdsDeviceByToken('tok-abc').device));
r = db.kdsRejectDevice('dev1', '');
t('reject approved device ok', r.ok === true, r.error || '');
t('rejected status + token cleared', r.ok && r.device.status === 'rejected' && !r.device.token_hash && r.device.approved_at === null);
t('byToken after reject null (old token dead)', db.kdsDeviceByToken('tok-abc').device === null);
r = db.kdsRejectDevice('dev1', '');
t('re-reject idempotent', r.ok === true && r.device.status === 'rejected');
// tombstone for unknown id (pre-ban), V06 assertion口径
r = db.kdsRejectDevice('no-such', '');
t('reject unknown id creates rejected tombstone', r.ok === true && r.device.status === 'rejected' && !r.device.token_hash, r.error || '');
t('reject empty id fails', db.kdsRejectDevice('', '').ok === false);
// approve sweep: unknown without token still device_not_found; approve tombstone = admin un-ban
t('approve unknown no-token device_not_found', db.kdsApproveDevice('ghost', '', '', '', '').error === 'device_not_found');
r = db.kdsApproveDevice('no-such', '', '', '', '');
t('approve rejected tombstone flips approved (admin un-ban)', r.ok === true && r.device.status === 'approved');
// revoke sweep (token=NULL site)
db.kdsApproveDevice('dev2', 'KDS2', 'tok-def', 'E2', 'kitchen');
r = db.kdsRevokeDeviceToken('dev2');
t('revoke token ok', r.ok === true && r.revoked === 1, r.error || '');
t('byToken after revoke null, status kept', db.kdsDeviceByToken('tok-def').device === null && db.kdsGetDevice('dev2').device.status === 'approved');
// upsertEmployees sweep: disable/remove employee kicks device token (token=NULL sites)
db.kdsUpsertEmployees([{ emp_no: 'E3', name: 'A', title: '', dept: '', pin_hash: 'h', salt: 's', login_salt: 'ls', login_key: 'lk', disabled: 0 }]);
db.kdsApproveDevice('dev3', 'KDS3', 'tok-ghi', 'E3', 'kitchen');
r = db.kdsUpsertEmployees([{ emp_no: 'E3', name: 'A', title: '', dept: '', pin_hash: 'h', salt: 's', login_salt: 'ls', login_key: 'lk', disabled: 1 }]);
t('disable employee upsert ok', r.ok === true, r.error || '');
t('disabled employee device token kicked', db.kdsDeviceByToken('tok-ghi').device === null);
db.kdsApproveDevice('dev4', 'KDS4', 'tok-jkl', 'E9', 'kitchen');
r = db.kdsUpsertEmployees([{ emp_no: 'E3', name: 'A', title: '', dept: '', pin_hash: 'h', salt: 's', login_salt: 'ls', login_key: 'lk', disabled: 1 }]);
t('roster without E9 upsert ok', r.ok === true, r.error || '');
t('removed employee device rejected+token cleared', db.kdsDeviceByToken('tok-jkl').device === null && db.kdsGetDevice('dev4').device.status === 'rejected');
// list sweep
r = db.kdsListDevices();
t('list devices ok', r.ok === true && Array.isArray(r.devices) && r.devices.length >= 4);
console.log('TALLY PASS=' + pass + ' FAIL=' + fail);
process.exit(fail ? 1 : 0);
