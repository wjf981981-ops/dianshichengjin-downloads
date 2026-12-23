'use strict';
/* V09 U04 GPT 阻塞探针(第五轮): Setup 兜底身份/完整性/启动结果 +
   守卫/延迟模块缺失运行时负测。隔离临时目录真文件, Linux
   headless, openPath 以注入模拟 Electron 返回, 非真机。 */
const fs = require('fs'); const os = require('os'); const path = require('path');
const crypto = require('crypto');
const APP = process.env.DSCJ_APP || path.join(__dirname, '..', '..', '.dscj-build', 'app');
const S = require(path.join(APP, 'rollback-setup.js'));
const setupFb = require(path.join(APP, 'setup-fallback.js'));
const mainSrc = fs.readFileSync(path.join(APP, 'main.js'), 'utf8');
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('PASS', name); }
  else { fail++; console.log('FAIL', name, extra || ''); }
}
function sha(buf) { return crypto.createHash('sha256').update(buf).digest('hex'); }
function align4(n) { return (n + 3) & ~3; }
function versionBlock(key, type, value, children) {
  const k = Buffer.from(key + '\u0000', 'utf16le');
  const v = value || Buffer.alloc(0);
  const c = Buffer.concat((children || []).map(child => {
    const padded = Buffer.alloc(align4(child.length)); child.copy(padded); return padded;
  }));
  const vo = align4(6 + k.length), co = align4(vo + v.length), total = co + c.length;
  const b = Buffer.alloc(total);
  b.writeUInt16LE(total, 0); b.writeUInt16LE(type === 1 ? v.length / 2 : v.length, 2);
  b.writeUInt16LE(type, 4); k.copy(b, 6); v.copy(b, vo); c.copy(b, co);
  return b;
}
function makePe(fv, pn) {
  const str = (k, v) => versionBlock(k, 1, Buffer.from(v + '\u0000', 'utf16le'), []);
  const table = versionBlock('040904B0', 1, Buffer.alloc(0), [str('FileVersion', fv), str('ProductName', pn)]);
  const sfi = versionBlock('StringFileInfo', 1, Buffer.alloc(0), [table]);
  const vi = versionBlock('VS_VERSION_INFO', 0, Buffer.alloc(52), [sfi]);
  const b = Buffer.alloc(2 * 1024 * 1024);
  b.write('MZ', 0, 'ascii'); b.writeUInt32LE(0x80, 0x3c); b.write('PE\0\0', 0x80, 'binary');
  b.writeUInt16LE(0x8664, 0x84); b.writeUInt16LE(1, 0x86); b.writeUInt16LE(240, 0x94);
  const opt = 0x98;
  b.writeUInt16LE(0x20b, opt); b.writeUInt32LE(0x2000, opt + 56);
  b.writeUInt32LE(0x200, opt + 60); b.writeUInt32LE(16, opt + 108);
  b.writeUInt32LE(0x1000, opt + 112 + 16); b.writeUInt32LE(0x400, opt + 112 + 20);
  const sec = opt + 240;
  b.write('.rsrc', sec, 'ascii'); b.writeUInt32LE(0x400, sec + 8);
  b.writeUInt32LE(0x1000, sec + 12); b.writeUInt32LE(0x400, sec + 16); b.writeUInt32LE(0x200, sec + 20);
  const root = 0x200;
  b.writeUInt16LE(1, root + 14); b.writeUInt32LE(16, root + 16); b.writeUInt32LE(0x80000018, root + 20);
  b.writeUInt16LE(1, root + 24 + 14); b.writeUInt32LE(1, root + 24 + 16); b.writeUInt32LE(0x80000030, root + 24 + 20);
  b.writeUInt16LE(1, root + 48 + 14); b.writeUInt32LE(1033, root + 48 + 16); b.writeUInt32LE(72, root + 48 + 20);
  b.writeUInt32LE(0x1100, root + 72); b.writeUInt32LE(vi.length, root + 76); vi.copy(b, 0x300);
  return b;
}

function mkSetup(version, body) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'v09u04fix5-'));
  const dir = path.join(root, 'setup-download', version);
  fs.mkdirSync(dir, { recursive: true });
  /* fix7 适配: 合成包带 PE 版本资源(FileVersion/ProductName) */
  const vi = Buffer.from('FileVersion\u0000\u0000' + version + '\u0000ProductName\u0000\u0000点食成金\u0000', 'utf16le');
  const buf = body || makePe(version, '点食成金');
  const name = 'Dianshichengjin-Setup-' + version + '.exe';
  fs.writeFileSync(path.join(dir, name), buf);
  const manifest = { version, filename: name, size: buf.length, sha256: sha(buf) };
  return { root, dir, buf, name, manifest };
}

(async () => {
  /* 项1: Setup 身份/完整性 */
  {
    const t = mkSetup('1.0.88');
    ok('S01 无sidecar拒绝(任意exe不打开)',
      S.verifyPreviousSetup(t.root, '1.0.88').error === 'sidecar_missing');
    S.writeSetupSidecar(t.dir, t.manifest);
    const v = S.verifyPreviousSetup(t.root, '1.0.88');
    ok('S02 sidecar齐全且哈希对放行', v.ok && v.version === '1.0.88');
    ok('S03 版本不符拒绝', S.verifyPreviousSetup(t.root, '1.0.87').ok === false);
    const p = path.join(t.dir, t.name);
    const orig = fs.readFileSync(p);
    const tampered = Buffer.from(orig); tampered[100] ^= 0xff;
    fs.writeFileSync(p, tampered);
    ok('S04 同大小篡改哈希拒绝',
      S.verifyPreviousSetup(t.root, '1.0.88').error === 'hash_mismatch');
    fs.writeFileSync(p, orig.subarray(0, orig.length - 10));
    ok('S05 截断包大小拒绝',
      S.verifyPreviousSetup(t.root, '1.0.88').error === 'size_mismatch');
    const notPe = Buffer.alloc(2 * 1024 * 1024, 9);
    fs.writeFileSync(p, notPe);
    S.writeSetupSidecar(t.dir, { version: '1.0.88', filename: t.name,
      size: notPe.length, sha256: sha(notPe) });
    ok('S06 非PE文件拒绝', S.verifyPreviousSetup(t.root, '1.0.88').error === 'invalid_pe_version_resource');
    S.writeSetupSidecar(t.dir, { version: '1.0.88', filename: '../evil.exe',
      size: orig.length, sha256: sha(orig) });
    ok('S07 sidecar文件名穿越拒绝',
      S.verifyPreviousSetup(t.root, '1.0.88').error === 'bad_filename');
    fs.writeFileSync(p, orig);
    S.writeSetupSidecar(t.dir, t.manifest);
    fs.rmSync(p); fs.symlinkSync('/etc/hostname', p);
    ok('S08 符号链接拒绝',
      S.verifyPreviousSetup(t.root, '1.0.88').error === 'not_regular_file');
    ok('S09 previous非法拒绝', S.verifyPreviousSetup(t.root, '../x').ok === false);
  }
  /* 项2: 启动结果 await 检查 */
  {
    ok('L01 openPath空串成功',
      (await S.launchSetup(async () => '', '/x.exe')).ok === true);
    const r = await S.launchSetup(async () => 'Failed to open path', '/x.exe');
    ok('L02 openPath错误字符串报失败', r.ok === false && /Failed/.test(r.error));
    const r2 = await S.launchSetup(async () => { throw new Error('boom'); }, '/x.exe');
    ok('L03 openPath抛错报失败', r2.ok === false && /boom/.test(r2.error));
    let resolved = false;
    const slow = S.launchSetup(() => new Promise(res =>
      setTimeout(() => { resolved = true; res(''); }, 30)), '/x.exe');
    ok('L04 launchSetup真await不提前返回', resolved === false);
    await slow;
    ok('L05 await完成后才返回', resolved === true);
  }
  /* 项3: downloadSetup 落 sidecar(假 fetch 分片) */
  {
    const buf = makePe('1.0.88', '点食成金');
    const half = Math.floor(buf.length / 2);
    const shards = [buf.subarray(0, half), buf.subarray(half)];
    const manifest = { version: '1.0.88', filename: 'Dianshichengjin-Setup-1.0.88.exe',
      size: buf.length, sha256: sha(buf),
      shards: shards.map((b, i) => ({ name: 'shard' + i, size: b.length,
        sha256: sha(b), urls: ['https://example.invalid/shard' + i] })) };
    const dest = fs.mkdtempSync(path.join(os.tmpdir(), 'v09u04fix5dl-'));
    const fakeFetch = async url => {
      const i = Number(url.slice(-1));
      return { ok: true, headers: { get: () => null },
        arrayBuffer: async () => shards[i].buffer.slice(
          shards[i].byteOffset, shards[i].byteOffset + shards[i].length) };
    };
    const r = await setupFb.downloadSetup(manifest, path.join(dest, 'setup-download'), fakeFetch, null);
    ok('D01 分片下载整包校验成功', r.ok === true, JSON.stringify(r));
    ok('D02 sidecar已落盘', fs.existsSync(path.join(dest, 'setup-download', '1.0.88', S.SIDECAR)));
    ok('D03 下载的包可被回滚兜底核验放行',
      S.verifyPreviousSetup(dest, '1.0.88').ok === true);
    const r2 = await setupFb.downloadSetup(manifest, path.join(dest, 'setup-download'), fakeFetch, null);
    ok('D04 断点恢复路径同样落sidecar', r2.ok && r2.resumed === true &&
      S.verifyPreviousSetup(dest, '1.0.88').ok === true);
  }
  /* 项4: main.js 接线静态核验(守卫缺失/异步/启动失败fail-closed) */
  {
    ok('M01 rbBootCheck/rbExecuteRollback异步',
      /async function rbBootCheck/.test(mainSrc) &&
      /async function rbExecuteRollback/.test(mainSrc));
    ok('M02 回滚链await openPath启动结果',
      /await rbSetup\.launchSetup\(p => shell\.openPath\(p\), setup\.path\)/.test(mainSrc));
    ok('M03 不再有未await的shell.openPath(setup)',
      !/shell\.openPath\(setup\)/.test(mainSrc));
    ok('M04 Setup校验/启动失败落fail-closed尾部',
      mainSrc.includes('version-setup-verify-failed') &&
      mainSrc.includes('version-setup-launch-failed'));
    ok('M05 守卫缺失fail-closed', mainSrc.includes('版本校验组件缺失'));
    ok('M06 延迟模块缺失+journal在fail-closed',
      mainSrc.includes('rollback-deferred.json') && mainSrc.includes('版本回退组件缺失'));
    ok('M07 whenReady await rbBootCheck',
      /app\.whenReady\(\)\.then\(async \(\) => \{\s*\n\s*if \(await rbBootCheck\(\)\)/.test(mainSrc));
    ok('M08 崩溃回退按钮等rbBootCheck结果',
      /rbBootCheck\(true\)\.then\(blocked =>/.test(mainSrc));
    ok('M09 findPreviousSetup旧未核路径已弃用',
      !/findPreviousSetup\(root/.test(mainSrc));
  }
  console.log('TOTAL pass=' + pass + ' fail=' + fail);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log('FAIL probe exception', e && e.stack || e); process.exit(1); });
