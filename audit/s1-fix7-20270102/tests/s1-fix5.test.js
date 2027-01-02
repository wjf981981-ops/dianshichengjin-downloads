'use strict';
// fix5 故障注入：陈旧锁原子竞争多进程压力 / 锁初始化失败清理 /
// 目录 fsync 持续 EIO 回滚失败毒化停读写。隔离目录内运行。
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn, spawnSync } = require('child_process');
const { createFileStore } = require('../app/data/file-store');
let pass = 0;
async function okAsync(name, fn) {
  await fn(); pass++; console.log('PASS', name);
}
function deadPid() {
  const r = spawnSync(process.execPath, ['-e', '']);
  return r.pid;
}
function staleLock(dir, name) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, name), JSON.stringify({
    pid: deadPid(), host: os.hostname(), token: 'stale-' + name,
    createdAt: new Date().toISOString() }));
}
async function lockInitFailure(tmp, formal) {
  const dir = path.join(tmp, 'test-lock-init');
  await okAsync('lock init fsync failure leaves no lock', async () => {
    const orig = fs.fsyncSync; let armed = true;
    fs.fsyncSync = (fd) => {
      if (armed) { armed = false;
        const e = new Error('injected lock fsync EIO'); e.code = 'EIO';
        throw e; }
      return orig(fd); };
    try {
      await assert.rejects(() => createFileStore(dir, formal), /EIO/);
    } finally { fs.fsyncSync = orig; }
    assert.ok(!fs.existsSync(path.join(dir, 'store.lock')));
    assert.ok(!fs.existsSync(path.join(dir, 'store.lock.reclaim')));
    const st = await createFileStore(dir, formal);
    await st.put('orders', 'o1', { status: 'paid' });
    await st.close(); });
  const dir2 = path.join(tmp, 'test-lock-init-write');
  await okAsync('lock init write failure leaves no lock', async () => {
    const orig = fs.writeSync; let armed = true;
    fs.writeSync = (...args) => {
      if (armed) { armed = false;
        const e = new Error('injected lock write EIO'); e.code = 'EIO';
        throw e; }
      return orig(...args); };
    try {
      await assert.rejects(() => createFileStore(dir2, formal), /EIO/);
    } finally { fs.writeSync = orig; }
    assert.ok(!fs.existsSync(path.join(dir2, 'store.lock')));
    const st = await createFileStore(dir2, formal);
    await st.put('orders', 'o1', { status: 'paid' });
    await st.close(); });
}
async function staleReclaimMutex(tmp, formal) {
  const dir = path.join(tmp, 'test-stale-reclaim');
  staleLock(dir, 'store.lock');
  staleLock(dir, 'store.lock.reclaim');
  await okAsync('stale main+reclaim locks reclaimed', async () => {
    const st = await createFileStore(dir, formal);
    await st.put('orders', 'o1', { status: 'paid' });
    assert.ok(!fs.existsSync(path.join(dir, 'store.lock.reclaim')));
    await st.close();
    assert.ok(!fs.existsSync(path.join(dir, 'store.lock'))); });
}
function childScript(dir, formal, goFile) {
  const storePath = path.join(__dirname, '..', 'app/data/file-store');
  return [
    "const fs=require('fs');const path=require('path');",
    'const {createFileStore}=require(' + JSON.stringify(storePath) + ');',
    'const dir=' + JSON.stringify(dir) + ';',
    'const formal=' + JSON.stringify(formal) + ';',
    'const go=' + JSON.stringify(goFile) + ';',
    '(async()=>{',
    '  while(!fs.existsSync(go)) await new Promise(r=>setTimeout(r,5));',
    '  let st;',
    '  try { st=await createFileStore(dir,formal); }',
    '  catch(e){ console.log("LOCKED "+e.message); process.exit(3); }',
    '  const marker=path.join(dir,"holder-"+process.pid);',
    '  fs.writeFileSync(marker,"x",{flag:"wx"});',
    '  await new Promise(r=>setTimeout(r,250));',
    '  const holders=fs.readdirSync(dir)',
    '    .filter(f=>f.startsWith("holder-"));',
    '  if(holders.length!==1){ console.log("DUAL "+holders);',
    '    process.exit(9); }',
    '  await st.put("orders","child-"+process.pid,{status:"paid"});',
    '  fs.unlinkSync(marker); await st.close();',
    '  console.log("OK"); process.exit(0);',
    '})().catch(e=>{console.error(e);process.exit(1);});',
  ].join('\n');
}
// 压力三轮在脚本内显式循环：每轮全新目录+全新陈旧锁+全新 go
// 文件，8 子进程同刻争抢，逐轮断言并打印 round/wins 证据行。
async function multiProcessPressure(tmp, formal) {
  for (let round = 1; round <= 3; round++) {
    await pressureRound(tmp, formal, round);
  }
}
async function pressureRound(tmp, formal, round) {
  const dir = path.join(tmp, 'test-reclaim-race-' + round);
  staleLock(dir, 'store.lock');
  const goFile = path.join(tmp, 'go-reclaim-race-' + round);
  await okAsync('multi-process stale reclaim exclusive round ' + round +
    '/3', async () => {
    const script = childScript(dir, formal, goFile);
    const kids = [];
    for (let i = 0; i < 8; i++) {
      kids.push(spawn(process.execPath, ['-e', script],
        { stdio: ['ignore', 'pipe', 'pipe'] }));
    }
    const exits = kids.map((k) => new Promise((resolve) => {
      let out = '';
      k.stdout.on('data', (d) => { out += d; });
      k.stderr.on('data', (d) => { out += d; });
      k.on('exit', (code) => resolve({ code, out }));
    }));
    await new Promise((r) => setTimeout(r, 300));
    fs.writeFileSync(goFile, 'go');
    const results = await Promise.all(exits);
    const codes = results.map((r) => r.code);
    assert.ok(!codes.includes(9),
      'dual owner: ' + JSON.stringify(results));
    assert.ok(codes.every((c) => c === 0 || c === 3),
      'unexpected exits: ' + JSON.stringify(results));
    const wins = codes.filter((c) => c === 0).length;
    assert.ok(wins >= 1, 'no winner: ' + JSON.stringify(results));
    assert.ok(!fs.existsSync(path.join(dir, 'store.lock')));
    assert.ok(!fs.existsSync(path.join(dir, 'store.lock.reclaim')));
    const st = await createFileStore(dir, formal);
    assert.strictEqual((await st.list('orders')).length, wins);
    assert.strictEqual((await st.integrityCheck()).ok, true);
    await st.close();
    console.log('PRESSURE round=' + round + '/3 kids=8 wins=' + wins +
      ' locked=' + codes.filter((c) => c === 3).length + ' dual=0'); });
}
async function persistentDirFsync(tmp, formal) {
  const dir = path.join(tmp, 'test-fsync-poison');
  let st = await createFileStore(dir, formal);
  await st.put('orders', 'keep', { status: 'paid' });
  await okAsync('persistent dir fsync EIO poisons store', async () => {
    const orig = fs.fsyncSync;
    // 目录 fsync 持续 EIO：rename 已替换 store.json 后抛错，
    // 回滚持久同样在目录 fsync 抛错，不得吞错继续读写
    fs.fsyncSync = (fd) => {
      if (fs.fstatSync(fd).isDirectory()) {
        const e = new Error('injected persistent dir fsync EIO');
        e.code = 'EIO'; throw e; }
      return orig(fd); };
    try {
      await assert.rejects(
        () => st.put('orders', 'unknown', { status: 'paid' }),
        /store broken/);
    } finally { fs.fsyncSync = orig; }
    await assert.rejects(() => st.get('orders', 'keep'),
      /store broken, reopen required/);
    await assert.rejects(
      () => st.put('orders', 'after', {}), /store broken/);
    await assert.rejects(() => st.list('orders'), /store broken/);
    await st.close(); // close 仍可释放锁
    assert.ok(!fs.existsSync(path.join(dir, 'store.lock')));
    // 重开以磁盘为准：回滚 rename 已落地故 unknown 不在、keep 不丢，
    // 但目录 fsync 持续失败时 rename 持久性未证（断电可能复活任一
    // 状态），故当时必须毒化停读写；重开后审计链完整、恢复读写
    st = await createFileStore(dir, formal);
    assert.ok(await st.get('orders', 'keep'));
    assert.strictEqual(await st.get('orders', 'unknown'), null);
    assert.strictEqual(await st.get('orders', 'after'), null);
    assert.strictEqual((await st.integrityCheck()).ok, true);
    await st.put('orders', 'after', { status: 'paid' });
    await st.close(); });
}
(async () => {
  const tmp = fs.mkdtempSync(path.join(__dirname, 'dscj-test-'));
  const formal = path.join(tmp, 'formal-data');
  fs.mkdirSync(formal);
  try {
    await lockInitFailure(tmp, formal);
    await staleReclaimMutex(tmp, formal);
    await multiProcessPressure(tmp, formal);
    await persistentDirFsync(tmp, formal);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  console.log('TOTAL PASS ' + pass + ' FAIL 0');
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
