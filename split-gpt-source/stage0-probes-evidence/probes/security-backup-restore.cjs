'use strict';
/* 备份恢复核实探针: 真实 db.js + node:sqlite 适配, 临时目录合成数据 */
const fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto'), zlib = require('zlib');
const APP = path.join(os.homedir(), 'workspace/.dscj-build/app');
const { DatabaseSync, backup: sqliteBackup } = require('node:sqlite');
class Database {
  constructor(file) { this.db = new DatabaseSync(file); }
  pragma(sql, opt) {
    if (/=/.test(sql)) { try { this.db.exec('PRAGMA ' + sql); } catch (e) {} return []; }
    const rows = this.db.prepare('PRAGMA ' + sql).all();
    if (opt && opt.simple) return rows.length ? Object.values(rows[0])[0] : undefined;
    return rows;
  }
  exec(sql) { this.db.exec(sql); }
  prepare(sql) { const st = this.db.prepare(sql); return {
    get: (...a) => st.get(...a), all: (...a) => st.all(...a),
    run: (...a) => { const r = st.run(...a);
      return { changes: Number(r.changes), lastInsertRowid: Number(r.lastInsertRowid) }; } }; }
  transaction(fn) {
    const run = mode => (...a) => { this.db.exec(mode === 'immediate' ? 'BEGIN IMMEDIATE' : 'BEGIN');
      try { const r = fn(...a); this.db.exec('COMMIT'); return r; }
      catch (e) { try { this.db.exec('ROLLBACK'); } catch (_) {} throw e; } };
    const f = run('deferred'); f.immediate = run('immediate'); return f;
  }
  backup(dest) { return sqliteBackup(this.db, dest); }
  close() { this.db.close(); }
}
const { createDb } = require(path.join(APP, 'db.js'));
let pass = 0, fail = 0;
function ck(name, cond, detail) {
  console.log((cond ? 'PASS ' : 'FAIL ') + name + ' :: ' + detail);
  cond ? pass++ : fail++;
}
const WORK = path.join(__dirname, 'work'); fs.mkdirSync(WORK, { recursive: true });
const tmp = tag => fs.mkdtempSync(path.join(WORK, 'bk-' + tag + '-'));
function fresh(tag) {
  const dir = tmp(tag);
  const db = createDb({ dataDir: dir, Database });
  if (!db.ok) throw new Error('createDb ' + JSON.stringify(db));
  return { dir, db };
}
function seed(db, marker) {
  const r = db.save('pcpos_v1', JSON.stringify({
    store: { name: marker }, members: [{ id: 'm1', name: '会员甲', phone: '13800001111', cardNo: '100001', balance: 88, points: 9 }],
    memberLedger: [], bills: [{ id: 'b1', total: 66 }], tables: [], dishes: []
  }), 0, 'probe', true);
  if (!r.ok) throw new Error('seed ' + JSON.stringify(r));
  return r;
}
function loadMarker(db) {
  try { const r = db.load('pcpos_v1'); return r.payload ? JSON.parse(r.payload).store.name : null; }
  catch (e) { return 'ERR:' + e.message; }
}
const sha = buf => crypto.createHash('sha256').update(buf).digest('hex');
const head8 = f => fs.readFileSync(f).subarray(0, 8).toString('latin1');

(async () => {
  /* 1 换机恢复: 只拷 备份/ 目录到新机(无主库无根密钥), 身份备份里有密钥 */
  {
    const a = fresh('dev1'); seed(a.db, '旧机店');
    const bk = await a.db.backupNow(true); a.db.close();
    const dir2 = tmp('dev2');
    fs.cpSync(path.join(a.dir, '备份'), path.join(dir2, '备份'), { recursive: true });
    const db2 = createDb({ dataDir: dir2, Database });
    const info = db2.ok ? db2.info() : {};
    ck('1 换机只拷备份目录自动恢复', db2.ok && !info.corruptBlock && loadMarker(db2) === '旧机店',
      `ok=${db2.ok} corruptBlock=${info.corruptBlock} marker=${db2.ok ? loadMarker(db2) : db2.error} bk=${bk.ok}`);
    if (db2.ok) db2.close();
  }
  /* 2 根密钥损坏 + 身份备份有完好密钥: 不许静默换新密钥废掉旧备份 */
  {
    const a = fresh('key'); seed(a.db, '密钥店');
    const bk = await a.db.backupNow(true); a.db.close();
    fs.writeFileSync(path.join(a.dir, '.dscj-backup-key'), 'abcd'); // 损坏截断
    const db2 = createDb({ dataDir: a.dir, Database });
    const bk2 = await db2.backupNow(true);
    const r = await db2.restoreBackup(path.basename(bk.file));
    ck('2 密钥损坏从身份备份找回旧备份可恢复', r.ok && loadMarker(db2) === '密钥店',
      `backup2=${bk2.ok} restoreOld=${JSON.stringify(r).slice(0, 160)} marker=${loadMarker(db2)}`);
    db2.close();
  }
  /* 3 分片备份不许明文会员/账单; 加密后恢复可用; 旧明文分片兼容 */
  {
    const a = fresh('shard'); seed(a.db, '分片店');
    const sb = a.db.shardBackup('pcpos_v1');
    const sdir = path.join(a.dir, '备份', '分片');
    let plainLeak = false;
    for (const n of fs.readdirSync(sdir)) {
      const buf = fs.readFileSync(path.join(sdir, n));
      if (buf.includes('13800001111') || buf.includes('会员甲')) plainLeak = true;
      try { if (zlib.gunzipSync(buf).toString().includes('13800001111')) plainLeak = true; } catch (e) {}
    }
    ck('3a 分片备份无明文会员', sb.ok && !plainLeak, `shard=${JSON.stringify(sb).slice(0,120)} leak=${plainLeak}`);
    // 改数据后分片恢复
    seed(a.db, '分片店'); // 同数据确保 big 表在
    const sr = await a.db.shardRestore('pcpos_v1');
    ck('3b 加密分片恢复可用', sr.ok && sr.counts.members === 1, JSON.stringify(sr).slice(0, 160));
    // 旧明文分片兼容: 把加密分片手工解密成明文 gz 再恢复
    const key = Buffer.from(fs.readFileSync(path.join(a.dir, '.dscj-backup-key'), 'utf8').trim(), 'hex');
    let converted = 0;
    for (const n of fs.readdirSync(sdir)) {
      if (!n.endsWith('.jsonl.gz')) continue;
      const raw = fs.readFileSync(path.join(sdir, n));
      if (raw.subarray(0, 8).toString() === 'DSCJENC1') {
        const dec = crypto.createDecipheriv('aes-256-gcm', key, raw.subarray(8, 20));
        dec.setAuthTag(raw.subarray(20, 36));
        fs.writeFileSync(path.join(sdir, n), Buffer.concat([dec.update(raw.subarray(36)), dec.final()]));
        converted++;
      }
    }
    const sr2 = await a.db.shardRestore('pcpos_v1');
    ck('3c 旧明文分片仍可恢复', sr2.ok && sr2.counts.members === 1,
      `converted=${converted} restore=${JSON.stringify(sr2).slice(0,120)}`);
    a.db.close();
  }
  /* 4 迁移前备份(db.js侧)不许明文, 且可恢复 */
  {
    const dir = tmp('mig');
    const raw = new Database(path.join(dir, '点石成金.db'));
    raw.exec("CREATE TABLE meta(k TEXT PRIMARY KEY, v TEXT); CREATE TABLE state_meta(store_key TEXT PRIMARY KEY, rev INTEGER, writer TEXT, updated_at INTEGER); CREATE TABLE state_fields(store_key TEXT, field TEXT, json TEXT, hash TEXT, PRIMARY KEY(store_key,field))");
    raw.prepare("INSERT INTO state_meta VALUES('pcpos_v1',1,'x',0)").run();
    raw.prepare("INSERT INTO state_fields VALUES('pcpos_v1','store',?, '')").run(JSON.stringify({ name: '迁移店SECRET999' }));
    raw.close();
    const db = createDb({ dataDir: dir, Database });
    const bdir = path.join(dir, '备份');
    const pres = fs.existsSync(bdir) ? fs.readdirSync(bdir).filter(n => /^恢复前-\d+\.db$/.test(n)) : [];
    const f = pres.length ? path.join(bdir, pres[0]) : '';
    const leak = f ? fs.readFileSync(f).includes('SECRET999') : true;
    ck('4a 迁移前备份加密无明文', db.ok && !!f && head8(f) === 'DSCJENC1' && !leak,
      `ok=${db.ok} pre=${pres} head=${f ? head8(f) : '-'} leak=${leak}`);
    if (db.ok && f) {
      const r = await db.restoreBackup(path.basename(f));
      ck('4b 迁移前备份可恢复', r.ok, JSON.stringify(r).slice(0, 160));
      db.close();
    } else ck('4b 迁移前备份可恢复', false, 'no pre backup');
  }
  /* 5 恢复中途 open 失败必须回滚到恢复前数据, 不留坏库 */
  {
    const a = fresh('rollback'); seed(a.db, '当前店V2');
    const bk = await a.db.backupNow(true);
    // 造一份 validate 能过但 open 会炸的备份: schema=1 + meta insert 触发器
    const evil = path.join(a.dir, '备份', '点石成金备份-2020-01-01.db');
    const key = Buffer.from(fs.readFileSync(path.join(a.dir, '.dscj-backup-key'), 'utf8').trim(), 'hex');
    const rawBak = fs.readFileSync(bk.file);
    const dec = crypto.createDecipheriv('aes-256-gcm', key, rawBak.subarray(8, 20));
    dec.setAuthTag(rawBak.subarray(20, 36));
    const plain = Buffer.concat([dec.update(rawBak.subarray(36)), dec.final()]);
    const tmpDb = path.join(a.dir, 'evil-plain.db'); fs.writeFileSync(tmpDb, plain);
    const edb = new Database(tmpDb);
    edb.prepare("UPDATE meta SET v='1' WHERE k='schema_version'").run();
    edb.exec("CREATE TRIGGER probe_boom BEFORE INSERT ON meta BEGIN SELECT RAISE(ABORT,'probe_boom'); END");
    edb.close();
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    const enc = Buffer.concat([cipher.update(fs.readFileSync(tmpDb)), cipher.final()]);
    fs.writeFileSync(evil, Buffer.concat([Buffer.from('DSCJENC1'), iv, cipher.getAuthTag(), enc]));
    fs.writeFileSync(evil + '.sha256', sha(fs.readFileSync(evil)) + '  ' + path.basename(evil) + '\n');
    fs.unlinkSync(tmpDb);
    const r = await a.db.restoreBackup(path.basename(evil));
    const marker = loadMarker(a.db);
    const saveR = a.db.save('pcpos_v1', JSON.stringify({ store: { name: '当前店V2' }, members: [], memberLedger: [], bills: [], tables: [], dishes: [] }), 99, 'probe', true);
    ck('5 恢复失败回滚当前数据且库可用', !r.ok && marker === '当前店V2' && saveR.ok,
      `restore=${JSON.stringify(r).slice(0,200)} marker=${marker} saveAfter=${saveR.ok}`);
    a.db.close();
  }
  /* 6 主库缺失+自动恢复拷贝抛错: 不许空库开业不阻断 */
  {
    const a = fresh('auto'); seed(a.db, '自动店');
    await a.db.backupNow(true); a.db.close();
    const dir2 = tmp('auto2');
    fs.cpSync(path.join(a.dir, '备份'), path.join(dir2, '备份'), { recursive: true });
    fs.copyFileSync(path.join(a.dir, '.dscj-backup-key'), path.join(dir2, '.dscj-backup-key'));
    fs.mkdirSync(path.join(dir2, '点石成金.db.restore-tmp')); // 占位目录让拷贝抛错
    const db2 = createDb({ dataDir: dir2, Database });
    const info = db2.ok ? db2.info() : {};
    const marker = db2.ok ? loadMarker(db2) : null;
    ck('6 自动恢复受阻不空库开业', !db2.ok || info.corruptBlock || marker === '自动店',
      `ok=${db2.ok} corruptBlock=${info.corruptBlock} marker=${marker}`);
    if (db2.ok) db2.close();
  }
  /* 7 backupNow 跳过逻辑: 最新备份是垃圾(校验和对但内容坏)不许报 skipped 成功 */
  {
    const a = fresh('skip'); seed(a.db, '跳过店');
    const now = new Date(); const p2 = n => String(n).padStart(2, '0');
    const today = now.getFullYear() + '-' + p2(now.getMonth() + 1) + '-' + p2(now.getDate());
    const stamp = p2(now.getHours()) + p2(now.getMinutes()) + p2(now.getSeconds()) + '-' + String(now.getMilliseconds()).padStart(3, '0');
    const fake = path.join(a.dir, '备份', `点石成金备份-${today}-${stamp}.db`);
    fs.mkdirSync(path.dirname(fake), { recursive: true });
    fs.writeFileSync(fake, Buffer.concat([Buffer.from('DSCJENC1'), crypto.randomBytes(80)]));
    fs.writeFileSync(fake + '.sha256', sha(fs.readFileSync(fake)) + '  ' + path.basename(fake) + '\n');
    const r = await a.db.backupNow(false);
    const realOk = r.ok && r.file && r.file !== fake && head8(r.file) === 'DSCJENC1';
    ck('7 坏的最新备份不跳过真备份', !!realOk, `r=${JSON.stringify(r).slice(0,200)}`);
    a.db.close();
  }
  /* 8 keepDays 负数不许删光备份 */
  {
    const a = fresh('prune'); seed(a.db, '保留店');
    const bk = await a.db.backupNow(true);
    const r = await a.db.backupNow(true, -5);
    ck('8 负保留天数钳制不删备份', r.ok && fs.existsSync(bk.file),
      `r.ok=${r.ok} removed=${r.removed} oldExists=${fs.existsSync(bk.file)}`);
    a.db.close();
  }
  /* 9 身份备份同步失败不许报备份成功(密钥没备上换机就恢复不了) */
  {
    const a = fresh('ident'); seed(a.db, '身份店');
    fs.mkdirSync(path.join(a.dir, '备份'), { recursive: true });
    fs.writeFileSync(path.join(a.dir, '备份', '身份文件-最新'), 'not a dir');
    const r = await a.db.backupNow(true);
    ck('9 身份同步失败不报成功', !r.ok && /identity/.test(String(r.error || '')),
      `r=${JSON.stringify(r).slice(0,220)}`);
    a.db.close();
  }
  /* 10 残留明文临时文件启动清扫 */
  {
    const dir = tmp('sweep');
    fs.writeFileSync(path.join(dir, '.dec-123-abc.db'), 'SECRET999');
    fs.writeFileSync(path.join(dir, '.validate-123-abc.db'), 'SECRET999');
    const db = createDb({ dataDir: dir, Database });
    const left = fs.readdirSync(dir).filter(n => /^\.(dec|validate)-/.test(n));
    ck('10 明文临时残留清扫', db.ok && left.length === 0, `left=${left}`);
    if (db.ok) db.close();
  }
  /* 11 正常链回归: 备份->改数据->恢复->数据回来; 篡改拒绝 */
  {
    const a = fresh('normal'); seed(a.db, '正常店V1');
    const bk = await a.db.backupNow(true);
    seed(a.db, '正常店V2');
    const r = await a.db.restoreBackup(path.basename(bk.file));
    ck('11a 正常恢复数据回来', r.ok && loadMarker(a.db) === '正常店V1',
      `r.ok=${r.ok} marker=${loadMarker(a.db)}`);
    const buf = fs.readFileSync(bk.file); buf[buf.length - 1] ^= 1; fs.writeFileSync(bk.file, buf);
    const r2 = await a.db.restoreBackup(path.basename(bk.file));
    ck('11b 篡改备份拒绝且数据不动', !r2.ok && loadMarker(a.db) === '正常店V1',
      `r2=${JSON.stringify(r2).slice(0,140)} marker=${loadMarker(a.db)}`);
    a.db.close();
  }
  /* 12 main.js 迁移前备份静态核查: 必须加密, 不拷 wal 明文 */
  {
    const main = fs.readFileSync(path.join(APP, 'main.js'), 'utf8');
    const seg = main.slice(main.indexOf('function preMigrationBackup'), main.indexOf('function markAppVersionSeen'));
    ck('12 main迁移备份加密无wal明文拷', /DSCJENC1|encrypt/.test(seg) && !/copyFileSync\(dbFile \+ suf/.test(seg),
      `segLen=${seg.length} enc=${/DSCJENC1|encrypt/.test(seg)} walCopy=${/copyFileSync\(dbFile \+ suf/.test(seg)}`);
  }
  console.log(`TOTAL ${pass}/${pass + fail}`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('PROBE ERROR', e); process.exit(2); });
