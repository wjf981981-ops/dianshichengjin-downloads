'use strict';
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { compose } = require('../app/shell/compose');
const { createMemoryStore, verifyChain } = require('../app/data/memory-store');
const { createFileStore } = require('../app/data/file-store');
const { assertIsolatedDir } = require('../app/data/isolation');
const { DIRECT, MORE } = require('../app/shell/tiles');
const { INDUSTRY } = require('../app/shell/ft10');
const gate = require('../tools/size-gate');
let pass = 0;
function ok(name, fn) { fn(); pass++; console.log('PASS', name); }
async function okAsync(name, fn) { await fn(); pass++; console.log('PASS', name); }
async function part1() {
  const app = compose(createMemoryStore());
  ok('login default tiles route', () => assert.strictEqual(app.initialRoute, 'tiles'));
  ok('tiles 11+11 no overlap', () => {
    assert.strictEqual(new Set([...DIRECT, ...MORE]).size, 22); });
  ok('ft10 nine industries config', () =>
    assert.strictEqual(Object.keys(INDUSTRY).length, 9));
  // FT10 数据源：orders+ledger 实时投影，押金不计、退款扣减
  await app.store.put('orders', 'o1',
    { industry: '中餐', status: 'paid', count: 128 });
  await app.store.put('orders', 'o2',
    { industry: '中餐', status: 'unpaid', pendingCount: 3 });
  await app.store.put('ledger', 'l1',
    { industry: '中餐', type: 'receipt', amount: 13000 });
  await app.store.put('ledger', 'l2',
    { industry: '中餐', type: 'refund', amount: 154 });
  await app.store.put('ledger', 'l3',
    { industry: '中餐', type: 'deposit', amount: 500 });
  await okAsync('ft10 from orders+ledger', async () => {
    const bar = await app.ft10Bar('中餐', { role: 'owner' }, {});
    assert.strictEqual(bar.amount, 12846);
    assert.strictEqual(bar.countText, '128单');
    assert.strictEqual(bar.pending, '待结账3桌');
    assert.strictEqual(bar.source, 'orders+ledger'); });
  await okAsync('ft10 staff amount hidden', async () => {
    const bar = await app.ft10Bar('中餐', { role: 'staff' },
      { staffCanSeeRevenue: false });
    assert.strictEqual(bar.amount, null); });
  ok('permission hide modules', () => {
    const mods = [{ name: '营业' }, { name: '财务', permission: 'finance' }];
    assert.strictEqual(
      app.identity.visibleModules({ role: 'staff', permissions: [] }, mods).length, 1); });
  // 审批原子 + 幂等 + 并发 decide 只有一个成功
  const rec = await app.approvals.request(
    { action: 'refund', requester: 's1', idempotencyKey: 'k1' });
  const dup = await app.approvals.request(
    { action: 'refund', requester: 's1', idempotencyKey: 'k1' });
  ok('approval idempotent request', () => assert.strictEqual(dup.id, rec.id));
  ok('pending final button disabled', () =>
    assert.strictEqual(app.approvals.finalButtonState(rec).disabled, true));
  await assert.rejects(() => app.approvals.assertApproved(rec.id));
  pass++; console.log('PASS execute before approval blocked');
  await okAsync('concurrent decide one wins', async () => {
    const rs = await Promise.allSettled([
      app.approvals.decide(rec.id,
        { id: 'm1', role: 'manager', permissions: ['approval.decide'] }, true),
      app.approvals.decide(rec.id,
        { id: 'm2', role: 'manager', permissions: ['approval.decide'] }, false)]);
    assert.strictEqual(rs.filter((r) => r.status === 'fulfilled').length, 1);
    assert.strictEqual(rs.filter((r) => r.status === 'rejected').length, 1); });
  await okAsync('transaction rollback', async () => {
    await assert.rejects(() => app.store.transaction(async (tx) => {
      await tx.put('orders', 'rollback-me', { industry: '中餐' });
      await tx.appendAudit({ type: 'should.rollback' });
      throw new Error('boom');
    }));
    assert.strictEqual(await app.store.get('orders', 'rollback-me'), null);
    const types = (await app.audit.list()).map((e) => e.type);
    assert.ok(!types.includes('should.rollback')); });
  // 审计不可改：put/delete 审计表被拒、哈希链可验、篡改可检
  await okAsync('audit put/delete rejected', async () => {
    await assert.rejects(() => app.store.put('audit', 'x', {}));
    await assert.rejects(() => app.store.delete('audit', 'x')); });
  await okAsync('audit hash chain verify', async () => {
    const v = await app.audit.verify();
    assert.strictEqual(v.ok, true); assert.ok(v.count >= 2);
    const tampered = await app.audit.list();
    tampered[0].actor = 'hacker';
    assert.strictEqual(verifyChain(tampered).ok, false); });
  return app;
}
async function part2(app) {
  const tmp = fs.mkdtempSync(path.join(__dirname, 'dscj-test-'));
  const formal = path.join(tmp, 'formal-data');
  fs.mkdirSync(formal);
  const link = path.join(tmp, 'test-link');
  fs.symlinkSync(formal, link);
  ok('isolation fail-closed basic', () => {
    assert.throws(() => assertIsolatedDir('', formal));
    assert.throws(() => assertIsolatedDir(formal, formal));
    assert.throws(() => assertIsolatedDir('/home/user/production-data', formal)); });
  ok('symlink to formal blocked', () => {
    assert.throws(() => assertIsolatedDir(link, formal));
    assert.throws(() => assertIsolatedDir(path.join(link, 'sub'), formal)); });
  ok('isolated dir ok', () =>
    assert.ok(assertIsolatedDir(path.join(tmp, 'test-data'), formal)));
  // 存储备份证据：文件店原子写、manifest、篡改拒绝、恢复前备份、不带会员
  const dir = path.join(tmp, 'test-store');
  let fstore = await createFileStore(dir, formal);
  await fstore.put('members', 'm1', { name: 'x' });
  await fstore.put('orders', 'o9', { industry: '零售', status: 'paid' });
  await fstore.appendAudit({ type: 'test.entry', actor: 'owner' });
  const bk = await fstore.backupToFile('backup.json');
  ok('backup manifest no members', () => {
    const snap = JSON.parse(fs.readFileSync(bk.file, 'utf8'));
    assert.ok(!('members' in snap.tables));
    assert.ok(/^[0-9a-f]{64}$/.test(snap.manifest.sha256));
    assert.strictEqual(snap.manifest.auditCount, 1); });
  await okAsync('file store reopen persists incl members', async () => {
    await fstore.close();
    fstore = await createFileStore(dir, formal);
    assert.ok(await fstore.get('orders', 'o9'));
    assert.deepStrictEqual(await fstore.get('members', 'm1'), { name: 'x' });
    assert.strictEqual((await fstore.integrityCheck()).ok, true); });
  await okAsync('tampered backup restore rejected', async () => {
    const snap = JSON.parse(fs.readFileSync(bk.file, 'utf8'));
    snap.tables.orders[0][1].status = 'hacked';
    const bad = path.join(dir, 'bad.json');
    fs.writeFileSync(bad, JSON.stringify(snap));
    await assert.rejects(() => fstore.restoreFromFile(bad));
    assert.ok(fs.existsSync(path.join(dir, 'pre-restore-backup.json')));
    assert.strictEqual((await fstore.get('orders', 'o9')).status, 'paid'); });
  await okAsync('good backup restore', async () => {
    await fstore.put('orders', 'o10', { industry: '零售' });
    const r = await fstore.restoreFromFile(bk.file);
    assert.strictEqual(r.restored, true);
    assert.strictEqual(await fstore.get('orders', 'o10'), null);
    // 对外备份不带会员，恢复它不得删会员；重开仍在
    assert.deepStrictEqual(await fstore.get('members', 'm1'), { name: 'x' });
    await fstore.close();
    fstore = await createFileStore(dir, formal);
    assert.deepStrictEqual(await fstore.get('members', 'm1'), { name: 'x' });
    await fstore.close(); });
  // AST 门禁自测（箭头/回调/getter/Vue/字符串误报）
  ok('ast gate selftest', () => assert.deepStrictEqual(gate.selfTest(), []));
  const cfg = await app.config.get();
  ok('config defaults staff hidden', () =>
    assert.strictEqual(cfg.staffCanSeeRevenue, false));
  await part3(tmp, formal);
  await part4(tmp, formal);
  await part5(tmp, formal);
  fs.rmSync(tmp, { recursive: true, force: true });
}
// 四类失败注入：持久失败回滚 / backup 穿越 / restore 失败回滚 / 隔离白名单
function failRenameOnce() {
  const orig = fs.renameSync; let armed = true;
  fs.renameSync = (a, b) => {
    if (armed && String(b).endsWith('store.json')) {
      armed = false; throw new Error('injected persist failure');
    }
    return orig(a, b);
  };
  return () => { fs.renameSync = orig; };
}
async function part3(tmp, formal) {
  const dir = path.join(tmp, 'test-store2');
  let st = await createFileStore(dir, formal);
  await st.put('orders', 'keep', { status: 'paid' });
  await st.put('members', 'm1', { name: 'x' });
  await okAsync('inject tx persist fail rolls back', async () => {
    const undo = failRenameOnce();
    try {
      await assert.rejects(() => st.transaction(async (tx) => {
        await tx.put('orders', 'tx-new', { status: 'paid' });
        await tx.appendAudit({ type: 'tx.should.rollback' });
      }), /injected persist failure/); } finally { undo(); }
    assert.strictEqual(await st.get('orders', 'tx-new'), null);
    assert.ok(await st.get('orders', 'keep'));
    assert.ok(await st.get('members', 'm1'));
    const types = (await st.list('audit')).map((e) => e.type);
    assert.ok(!types.includes('tx.should.rollback'));
    await st.close();
    st = await createFileStore(dir, formal);
    assert.strictEqual(await st.get('orders', 'tx-new'), null);
    assert.ok(!fs.readdirSync(dir).some((f) => f.includes('.tmp-'))); });
  await okAsync('inject put persist fail rolls back', async () => {
    const undo = failRenameOnce();
    try {
      await assert.rejects(() => st.put('orders', 'p-new', {}),
        /injected persist failure/); } finally { undo(); }
    assert.strictEqual(await st.get('orders', 'p-new'), null); });
  await okAsync('backup path traversal blocked', async () => {
    for (const bad of ['../evil.json', 'sub/evil.json', '/tmp/evil.json',
      '..\\evil.json', 'evil.txt', '..']) {
      await assert.rejects(() => st.backupToFile(bad));
    }
    assert.ok(!fs.existsSync(path.join(tmp, 'evil.json')));
    const outside = path.join(tmp, 'outside.json');
    fs.copyFileSync((await st.backupToFile('ok.json')).file, outside);
    await assert.rejects(() => st.restoreFromFile(outside));
    const link = path.join(dir, 'link.json');
    fs.symlinkSync(outside, link);
    await assert.rejects(() => st.restoreFromFile(link));
    await assert.rejects(() => st.restoreFromFile(
      path.join(dir, '..', 'outside.json'))); });
  await okAsync('inject restore persist fail rolls back', async () => {
    const bk = await st.backupToFile('snap.json');
    await st.put('orders', 'after', { status: 'paid' });
    const undo = failRenameOnce();
    try {
      await assert.rejects(() => st.restoreFromFile(bk.file),
        /injected persist failure/); } finally { undo(); }
    assert.ok(await st.get('orders', 'after'));
    assert.ok(await st.get('members', 'm1'));
    await st.close();
    st = await createFileStore(dir, formal);
    assert.ok(await st.get('orders', 'after'));
    const r = await st.restoreFromFile(bk.file);
    assert.strictEqual(r.restored, true);
    assert.strictEqual(await st.get('orders', 'after'), null); });
  await st.close();
  isolationWhitelist(tmp, formal);
}
function isolationWhitelist(tmp, formal) {
  ok('isolation whitelist real path', () => {
    // tmp 本身是 dscj-test 隔离根，其子目录合法；坏名须在隔离根外测
    for (const bad of ['contest-data', 'latest-data', 'production-test-data',
      'mytest', 'data']) {
      assert.throws(() => assertIsolatedDir(
        path.join(os.homedir(), bad), formal));
    }
    assert.ok(assertIsolatedDir(path.join(tmp, 'test-data'), formal));
    assert.ok(assertIsolatedDir(path.join(tmp, 'sandbox-a'), formal));
    // 显式白名单：真实路径在根内才放行，段名不再兜底
    const root = path.join(tmp, 'allowed');
    assert.ok(assertIsolatedDir(path.join(root, 'data'), formal, [root]));
    assert.throws(() => assertIsolatedDir(
      path.join(tmp, 'test-data'), formal, [root]));
    const link = path.join(root, 'link');
    fs.mkdirSync(root, { recursive: true });
    fs.symlinkSync(formal, link);
    assert.throws(() => assertIsolatedDir(link, formal, [root])); });
}
// fix3：串行临界区 + 内部快照含会员/对外备份不带会员
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function failRenameAt(n) {
  const orig = fs.renameSync; let count = 0;
  fs.renameSync = (a, b) => {
    if (String(b).endsWith('store.json') && ++count === n) {
      throw new Error('injected persist failure #' + n);
    }
    return orig(a, b);
  };
  return () => { fs.renameSync = orig; };
}
async function part4(tmp, formal) {
  await memberReopen(tmp, formal);
  await concurrentAll(tmp, formal);
  await concurrentFailMiddle(tmp, formal);
  await txIsolation(tmp, formal);
  await legacyMigration(tmp, formal);
  await memoryConcurrent();
}
async function memberReopen(tmp, formal) {
  const dir = path.join(tmp, 'test-members');
  let st = await createFileStore(dir, formal);
  const member = { name: '张三', phone: '13800000000', points: 42 };
  await st.put('members', 'm9', member);
  await st.put('orders', 'o9', { status: 'paid' });
  await okAsync('member write-close-reopen-read', async () => {
    const internal = JSON.parse(
      fs.readFileSync(path.join(dir, 'store.json'), 'utf8'));
    assert.strictEqual(internal.kind, 'internal-persist');
    assert.strictEqual(internal.manifest.includesMembers, true);
    assert.ok('members' in internal.tables);
    const bk = await st.backupToFile('ext.json');
    const external = JSON.parse(fs.readFileSync(bk.file, 'utf8'));
    assert.strictEqual(external.kind, 'external-backup');
    assert.ok(!('members' in external.tables));
    await st.close();
    st = await createFileStore(dir, formal);
    assert.deepStrictEqual(await st.get('members', 'm9'), member);
    await st.put('members', 'm10', { name: '李四' });
    await st.put('orders', 'o10', { status: 'paid' });
    await st.restoreFromFile(bk.file);
    assert.strictEqual(await st.get('orders', 'o10'), null);
    assert.deepStrictEqual(await st.get('members', 'm9'), member);
    assert.ok(await st.get('members', 'm10'));
    await st.close();
    st = await createFileStore(dir, formal);
    assert.ok(await st.get('members', 'm10'));
    await st.close(); });
}
async function concurrentAll(tmp, formal) {
  const dir = path.join(tmp, 'test-concurrent');
  const st = await createFileStore(dir, formal);
  await okAsync('concurrent puts+tx+audit all persist', async () => {
    const jobs = [];
    for (let i = 0; i < 30; i++) {
      jobs.push(st.put('orders', 'p' + i, { n: i }));
    }
    for (let i = 0; i < 10; i++) {
      jobs.push(st.transaction(async (tx) => {
        await tx.put('orders', 't' + i, { n: i });
        await tx.appendAudit({ type: 'conc.tx', i });
      }));
    }
    for (let i = 0; i < 10; i++) {
      jobs.push(st.appendAudit({ type: 'conc.audit', i }));
    }
    await Promise.all(jobs);
    assert.strictEqual((await st.list('orders')).length, 40);
    const log = await st.list('audit');
    assert.deepStrictEqual(log.map((e) => e.seq),
      Array.from({ length: 20 }, (_, i) => i + 1));
    assert.strictEqual((await st.verifyAudit()).ok, true);
    await st.close();
    const again = await createFileStore(dir, formal);
    assert.strictEqual((await again.list('orders')).length, 40);
    assert.strictEqual((await again.list('audit')).length, 20);
    await again.close(); });
}
async function concurrentFailMiddle(tmp, formal) {
  const dir = path.join(tmp, 'test-conc-fail');
  let st = await createFileStore(dir, formal);
  await st.put('orders', 'keep', { status: 'paid' });
  await st.put('members', 'm1', { name: 'x' });
  await okAsync('concurrent fail rollback keeps neighbours', async () => {
    // 第1次持久(put c1)成功、第2次(tx c2)注入失败、第3次回滚持久、
    // 第4次(put c3)成功；回滚不得抹掉 c1/c3/keep/members
    const undo = failRenameAt(2);
    let rs;
    try {
      rs = await Promise.allSettled([
        st.put('orders', 'c1', { status: 'paid' }),
        st.transaction(async (tx) => {
          await tx.put('orders', 'c2', { status: 'paid' });
          await tx.appendAudit({ type: 'conc.should.rollback' });
        }),
        st.put('orders', 'c3', { status: 'paid' })]); } finally { undo(); }
    assert.deepStrictEqual(rs.map((r) => r.status),
      ['fulfilled', 'rejected', 'fulfilled']);
    for (let round = 0; round < 2; round++) {
      const s = st;
      assert.ok(await s.get('orders', 'keep'));
      assert.ok(await s.get('orders', 'c1'));
      assert.strictEqual(await s.get('orders', 'c2'), null);
      assert.ok(await s.get('orders', 'c3'));
      assert.ok(await s.get('members', 'm1'));
      const types = (await s.list('audit')).map((e) => e.type);
      assert.ok(!types.includes('conc.should.rollback'));
      assert.strictEqual((await s.verifyAudit()).ok, true);
      await st.close();
      if (round === 0) st = await createFileStore(dir, formal);
    } });
}
async function txIsolation(tmp, formal) {
  const dir = path.join(tmp, 'test-tx-iso');
  const st = await createFileStore(dir, formal);
  await okAsync('outer write queued during transaction', async () => {
    let entered; let release;
    const enteredP = new Promise((r) => { entered = r; });
    const gateP = new Promise((r) => { release = r; });
    let insideOuter = 'unset';
    const txP = st.transaction(async (tx) => {
      await tx.put('orders', 'tx-row', { status: 'paid' });
      entered();
      await gateP;
      insideOuter = await tx.get('orders', 'outer-row'); });
    await enteredP;
    let outerDone = false;
    const putP = st.put('orders', 'outer-row', { status: 'paid' })
      .then(() => { outerDone = true; });
    await sleep(30);
    assert.strictEqual(outerDone, false);
    release();
    await Promise.all([txP, putP]);
    assert.strictEqual(insideOuter, null);
    await st.close();
    const again = await createFileStore(dir, formal);
    assert.ok(await again.get('orders', 'tx-row'));
    assert.ok(await again.get('orders', 'outer-row'));
    await again.close(); });
}
async function legacyMigration(tmp, formal) {
  const { sha256 } = require('../app/data/memory-store');
  const dir = path.join(tmp, 'test-legacy');
  fs.mkdirSync(dir, { recursive: true });
  const body = { schemaVersion: 1,
    tables: { orders: [['old', { status: 'paid' }]] }, audit: [] };
  const legacy = { ...body, manifest: { schemaVersion: 1,
    createdAt: new Date().toISOString(), tables: ['orders'], auditCount: 0,
    sha256: sha256(JSON.stringify(body)) } };
  fs.writeFileSync(path.join(dir, 'store.json'), JSON.stringify(legacy));
  await okAsync('legacy store.json migrates to internal', async () => {
    const st = await createFileStore(dir, formal);
    assert.ok(await st.get('orders', 'old'));
    await st.put('members', 'm1', { name: 'x' });
    const internal = JSON.parse(
      fs.readFileSync(path.join(dir, 'store.json'), 'utf8'));
    assert.strictEqual(internal.kind, 'internal-persist');
    await st.close();
    const again = await createFileStore(dir, formal);
    assert.ok(await again.get('orders', 'old'));
    assert.ok(await again.get('members', 'm1'));
    await again.close(); });
}
async function memoryConcurrent() {
  const st = createMemoryStore();
  await okAsync('memory store serial queue', async () => {
    const jobs = [];
    for (let i = 0; i < 20; i++) {
      jobs.push(st.transaction(async (tx) => {
        await sleep(1);
        await tx.put('orders', 'm' + i, { n: i });
        await tx.appendAudit({ type: 'mem.tx', i });
      }));
      jobs.push(st.put('orders', 's' + i, { n: i }));
    }
    await Promise.all(jobs);
    assert.strictEqual((await st.list('orders')).length, 40);
    assert.strictEqual((await st.verifyAudit()).ok, true);
    assert.strictEqual((await st.list('audit')).length, 20); });
}
// fix4：跨实例/跨进程独占锁 + 目录 fsync 错误处理
async function part5(tmp, formal) {
  const dir = path.join(tmp, 'test-lock');
  let st = await createFileStore(dir, formal);
  await st.put('orders', 'o1', { status: 'paid' });
  await okAsync('second instance same process blocked', async () => {
    await assert.rejects(() => createFileStore(dir, formal), /already open/);
    assert.ok(await st.get('orders', 'o1')); });
  await okAsync('close releases lock and blocks ops', async () => {
    await st.close(); await st.close();
    await assert.rejects(() => st.get('orders', 'o1'), /closed/);
    assert.ok(!fs.existsSync(path.join(dir, 'store.lock')));
    st = await createFileStore(dir, formal);
    assert.ok(await st.get('orders', 'o1')); });
  st = await crossProcessLock(dir, formal, st);
  st = await dirFsyncCases(dir, formal, st); await st.close();
}
async function crossProcessLock(dir, formal, st) {
  await okAsync('cross-process lock blocks, stale reclaimed', async () => {
    await st.close();
    const { spawn } = require('child_process');
    const script = "const {createFileStore}=require(" +
      JSON.stringify(path.join(__dirname, '..', 'app/data/file-store')) +
      ");(async()=>{const s=await createFileStore(" + JSON.stringify(dir) +
      ',' + JSON.stringify(formal) +
      ");await s.put('orders','child',{status:'paid'});" +
      "console.log('READY');setTimeout(()=>{},30000);})()" +
      ".catch(e=>{console.error(e);process.exit(1);});";
    const child = spawn(process.execPath, ['-e', script],
      { stdio: ['ignore', 'pipe', 'pipe'] });
    try {
      await new Promise((resolve, reject) => {
        child.stdout.on('data', (d) => {
          if (String(d).includes('READY')) resolve(); });
        child.on('exit', (c) => reject(new Error('child exit ' + c)));
        setTimeout(() => reject(new Error('child timeout')), 10000); });
      await assert.rejects(() => createFileStore(dir, formal), /locked by pid/);
    } finally { child.kill('SIGKILL');
      await new Promise((r) => child.on('exit', r)); }
    st = await createFileStore(dir, formal); // 死 pid 陈旧锁回收
    assert.ok(await st.get('orders', 'child'));
    assert.ok(await st.get('orders', 'o1')); });
  return st;
}
function failDirFsync(code) { // 第1次 tmp fsync 成功，第2次目录 fsync 注入
  const orig = fs.fsyncSync; let count = 0;
  fs.fsyncSync = (fd) => { if (++count === 2) {
      const e = new Error('injected dir fsync ' + code); e.code = code;
      throw e; } return orig(fd); };
  return () => { fs.fsyncSync = orig; };
}
async function dirFsyncCases(dir, formal, st) {
  await okAsync('dir fsync real error rolls back', async () => {
    const undo = failDirFsync('EIO');
    try { await assert.rejects(() => st.put('orders', 'fsync-new', {}), /EIO/); } finally { undo(); }
    assert.strictEqual(await st.get('orders', 'fsync-new'), null);
    await st.close(); st = await createFileStore(dir, formal);
    assert.strictEqual(await st.get('orders', 'fsync-new'), null);
    assert.ok(await st.get('orders', 'o1')); });
  await okAsync('dir fsync unsupported code tolerated', async () => {
    const undo = failDirFsync('EINVAL');
    try { await st.put('orders', 'fsync-ok', { status: 'paid' }); }
    finally { undo(); }
    await st.close(); st = await createFileStore(dir, formal);
    assert.ok(await st.get('orders', 'fsync-ok')); });
  return st;
}
(async () => { const app = await part1(); await part2(app);
  console.log(`TOTAL PASS ${pass} FAIL 0`); })().catch((e) => { console.error('FAIL', e); process.exit(1); });
