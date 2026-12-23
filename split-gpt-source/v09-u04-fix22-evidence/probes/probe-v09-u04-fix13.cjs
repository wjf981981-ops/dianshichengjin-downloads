'use strict';
/* U04 fix13 探针: GPT fix12 复审唯一优先。
   PE 身份严格边界 + 标记回读失败故障注入。
   Linux headless, 非 Windows 真机。 */
const fs = require('fs'), os = require('os'), path = require('path');
const APP = process.env.DSCJ_APP || path.join(__dirname, '..', '..', '.dscj-build', 'app');
const { parsePeIdentity } = require(path.join(APP, 'pe-identity.js'));
const D = require(path.join(APP, 'rollback-deferred.js'));
const M = require(path.join(APP, 'rollback-manifest.js'));
let pass = 0, fail = 0;
function t(name, cond) { cond ? pass++ : fail++; console.log((cond ? 'PASS ' : 'FAIL ') + name); }
function rejects(buf) { try { parsePeIdentity(buf); return false; } catch (e) { return /^pe_parse:/.test(e.message); } }
const align4 = n => (n + 3) & ~3;
function u16le(s) { return Buffer.from(s + '\0', 'utf16le'); }
function block(key, valueBuf, type, valueLen) {
  const head = Buffer.alloc(6);
  const kb = u16le(key);
  const body = Buffer.concat([kb, Buffer.alloc(align4(6 + kb.length) - 6 - kb.length), valueBuf]);
  head.writeUInt16LE(6 + body.length, 0);
  head.writeUInt16LE(valueLen, 2); head.writeUInt16LE(type, 4);
  const whole = Buffer.concat([head, body]);
  return Buffer.concat([whole, Buffer.alloc(align4(whole.length) - whole.length)]);
}
function versionInfo(fileVersion, productName) {
  const [a, b, c, d] = fileVersion.split('.').map(Number);
  const fixed = Buffer.alloc(52);
  fixed.writeUInt32LE(0xFEEF04BD, 0);
  fixed.writeUInt32LE(((a << 16) | b) >>> 0, 8);
  fixed.writeUInt32LE(((c << 16) | d) >>> 0, 12);
  fixed.writeUInt32LE(1, 36); /* fix13: dwFileType=APP 真包值 */
  const str = (k, v) => block(k, u16le(v), 1, v.length + 1);
  const table = block('040904b0', Buffer.concat([
    str('FileVersion', fileVersion), str('ProductName', productName),
    str('CompanyName', '点食成金')]), 1, 0);
  const sfi = block('StringFileInfo', table, 1, 0);
  return block('VS_VERSION_INFO', Buffer.concat([fixed, Buffer.alloc(align4(52) - 52), sfi]), 0, 52);
}
/* 最小 PE32+: DOS+PE+1 节(.rsrc), 资源 RT_VERSION->1->1033 */
function buildPe(fileVersion, productName, padBytes) {
  const vi = versionInfo(fileVersion, productName);
  const rsrcRva = 0x1000, hdrSize = 0x200;
  const dirSize = 16 * 3 + 8 * 3 + 16;
  const viOff = dirSize;
  const rsrc = Buffer.alloc(align4(viOff + vi.length) + (padBytes || 0));
  const level = (off, name, target) => {
    rsrc.writeUInt16LE(0, off + 12); rsrc.writeUInt16LE(1, off + 14);
    rsrc.writeUInt32LE(name, off + 16); rsrc.writeUInt32LE(target >>> 0, off + 20);
  };
  level(0, 16, 0x80000000 | 24);
  level(24, 1, 0x80000000 | 48);
  level(48, 1033, 72);
  rsrc.writeUInt32LE(rsrcRva + viOff, 72);
  rsrc.writeUInt32LE(vi.length, 76);
  vi.copy(rsrc, viOff);
  const buf = Buffer.alloc(hdrSize + rsrc.length);
  buf[0] = 0x4d; buf[1] = 0x5a;
  buf.writeUInt32LE(0x80, 0x3c);
  buf.write('PE\0\0', 0x80, 'latin1');
  const coff = 0x84;
  buf.writeUInt16LE(0x8664, coff); buf.writeUInt16LE(1, coff + 2);
  buf.writeUInt16LE(240, coff + 16);
  const opt = coff + 20;
  buf.writeUInt16LE(0x20b, opt);
  buf.writeUInt32LE(16, opt + 108);
  buf.writeUInt32LE(hdrSize, opt + 60); /* fix13: SizeOfHeaders 真包必备 */
  const dd = opt + 112;
  buf.writeUInt32LE(rsrcRva, dd + 16); buf.writeUInt32LE(rsrc.length, dd + 20);
  const sec = opt + 240;
  buf.write('.rsrc\0\0\0', sec, 'latin1');
  buf.writeUInt32LE(rsrc.length, sec + 8); buf.writeUInt32LE(rsrcRva, sec + 12);
  buf.writeUInt32LE(rsrc.length, sec + 16); buf.writeUInt32LE(hdrSize, sec + 20);
  rsrc.copy(buf, hdrSize);
  return buf;
}

/* 自定义 VI 的 PE(与 buildPe 同布局) */
function makePe(vi, pad) {
  const rsrcRva = 0x1000, hdrSize = 0x200, viOff = 88;
  const rsrc = Buffer.alloc(align4(viOff + vi.length) + (pad || 2048));
  const level = (off, name, target) => {
    rsrc.writeUInt16LE(1, off + 14);
    rsrc.writeUInt32LE(name, off + 16);
    rsrc.writeUInt32LE(target >>> 0, off + 20);
  };
  level(0, 16, 0x80000000 | 24); level(24, 1, 0x80000000 | 48);
  level(48, 1033, 72);
  rsrc.writeUInt32LE(rsrcRva + viOff, 72);
  rsrc.writeUInt32LE(vi.length, 76);
  vi.copy(rsrc, viOff);
  const buf = Buffer.alloc(hdrSize + rsrc.length);
  buf[0] = 0x4d; buf[1] = 0x5a; buf.writeUInt32LE(0x80, 0x3c);
  buf.write('PE\0\0', 0x80, 'latin1');
  const coff = 0x84;
  buf.writeUInt16LE(0x8664, coff); buf.writeUInt16LE(1, coff + 2);
  buf.writeUInt16LE(240, coff + 16);
  const opt = coff + 20;
  buf.writeUInt16LE(0x20b, opt); buf.writeUInt32LE(16, opt + 108);
  buf.writeUInt32LE(hdrSize, opt + 60);
  const dd = opt + 112;
  buf.writeUInt32LE(rsrcRva, dd + 16); buf.writeUInt32LE(rsrc.length, dd + 20);
  const sec = opt + 240;
  buf.write('.rsrc\0\0\0', sec, 'latin1');
  buf.writeUInt32LE(rsrc.length, sec + 8); buf.writeUInt32LE(rsrcRva, sec + 12);
  buf.writeUInt32LE(rsrc.length, sec + 16); buf.writeUInt32LE(hdrSize, sec + 20);
  rsrc.copy(buf, hdrSize);
  return buf;
}
function viWith(strs, extraChild) {
  const fixed = Buffer.alloc(52);
  fixed.writeUInt32LE(0xFEEF04BD, 0); fixed.writeUInt32LE(0x10000, 4);
  fixed.writeUInt32LE((1 << 16) | 0, 8); fixed.writeUInt32LE((89 << 16) | 0, 12);
  fixed.writeUInt32LE((1 << 16) | 0, 16); fixed.writeUInt32LE((89 << 16) | 0, 20);
  fixed.writeUInt32LE(1, 36);
  const str = (k, v) => block(k, u16le(v), 1, v.length + 1);
  const table = block('040904b0', Buffer.concat(strs.map(([k, v]) => str(k, v))), 1, 0);
  const sfi = block('StringFileInfo', table, 1, 0);
  const kids = extraChild ? Buffer.concat([sfi, extraChild]) : sfi;
  return block('VS_VERSION_INFO', Buffer.concat([fixed, kids]), 0, 52);
}
const GOOD_STR = [['FileVersion', '1.0.89.0'], ['ProductName', '点食成金']];
const good = makePe(viWith(GOOD_STR));
t('P01 严格解析合成PE放行', (() => { try {
  const id = parsePeIdentity(good);
  return id.fileVersion === '1.0.89.0' && id.signed === false;
} catch (e) { console.log(e.message); return false; } })());
t('P02 重复FileVersion键拒绝(不后写覆盖)',
  rejects(makePe(viWith([...GOOD_STR, ['FileVersion', '9.9.9.0']]))));
t('P03 未知版本子块拒绝',
  rejects(makePe(viWith(GOOD_STR, block('EvilInfo', Buffer.alloc(8), 0, 0)))));
t('P04 第二个StringFileInfo拒绝',
  rejects(makePe(viWith(GOOD_STR,
    block('StringFileInfo', block('040904b0', Buffer.alloc(0), 1, 0), 1, 0)))));
{
  /* 子块长度截断: 把 StringFileInfo 长度改小, 不许 break 跳过 */
  const b = Buffer.from(good);
  const needle = Buffer.from('StringFileInfo', 'utf16le');
  const at = b.indexOf(needle);
  b.writeUInt16LE(20, at - 6);
  t('P05 版本子块截断拒绝不静默跳过', rejects(b));
}
{
  /* 字符串值无 NUL 结尾 */
  const vi = viWith(GOOD_STR);
  const b = makePe(vi);
  const needle = Buffer.from('1.0.89.0', 'utf16le');
  const at = b.indexOf(needle);
  b.writeUInt16LE(0x58, at + needle.length); /* 覆盖结尾 NUL 为 X */
  t('P06 字符串值无NUL结尾拒绝', rejects(b));
}
{
  const b = Buffer.from(good);
  b.writeUInt32LE(0x80000010, 0x200 + 16); /* 命名条目冒充 ID16 */
  t('P07 命名资源条目冒充RT_VERSION拒绝', rejects(b));
}
{
  const b = Buffer.from(good);
  b.writeUInt32LE((0x80000000 | 0x7ff0) >>> 0, 0x200 + 20); /* 目标越出资源节 */
  t('P08 资源目录目标越出资源节拒绝', rejects(b));
}
{
  const b = Buffer.from(good);
  b.writeUInt32LE(0x40, 0x200 + 72); /* dataRva 指向文件头区 */
  t('P09 版本数据RVA在资源节外拒绝', rejects(b));
}
{
  const b = Buffer.from(good);
  const sec = 0x84 + 20 + 240;
  b.writeUInt32LE(0x9000, sec + 8); /* vSize 远大于 rawSize */
  const dd = 0x84 + 20 + 112;
  b.writeUInt32LE(0x1000 + b.readUInt32LE(sec + 16) + 0x100, dd + 16);
  t('P10 RVA落入vSize零填充区拒绝', rejects(b));
}
{
  const b = Buffer.from(good);
  const coff = 0x84, sec = coff + 20 + 240;
  b.writeUInt16LE(2, coff + 2);
  b.copy(b, sec + 40, sec, sec + 40); /* 第二节与第一节完全重叠 */
  t('P11 节虚拟/原始范围重叠拒绝', rejects(b));
}
{
  const b = Buffer.from(good);
  b.writeUInt32LE(0x82, 0x3c); /* e_lfanew 非4对齐 */
  const c = Buffer.from(good);
  c.writeUInt32LE(99, 0x84 + 20 + 108); /* numDirs>16 */
  const d = Buffer.from(good);
  d.writeUInt32LE(1, 0x200 + 72 + 12); /* dataEntry reserved 非0 */
  t('P12 e_lfanew未对齐/numDirs超限/reserved非0拒绝',
    rejects(b) && rejects(c) && rejects(d));
}
{
  /* 证书表: 半截/坏 revision/坏 type/长度链断 拒绝; 合法结构 signed */
  const dd = 0x84 + 20 + 112;
  const withCert = (mut) => {
    const cert = Buffer.alloc(16);
    cert.writeUInt32LE(16, 0); cert.writeUInt16LE(0x0200, 4);
    cert.writeUInt16LE(0x0002, 6);
    const b = Buffer.concat([good, Buffer.alloc(align4(good.length) - good.length), cert]);
    const certOff = b.length - 16;
    b.writeUInt32LE(certOff, dd + 32); b.writeUInt32LE(16, dd + 36);
    if (mut) mut(b, certOff);
    return b;
  };
  let signedOk = false;
  try { signedOk = parsePeIdentity(withCert()).signed === true; } catch (e) {}
  const half = Buffer.from(good); half.writeUInt32LE(0x400, dd + 32);
  t('P13 证书表结构合法signed/半截坏revision坏type拒绝',
    signedOk && rejects(half) &&
    rejects(withCert((b, o) => b.writeUInt16LE(0x0100, o + 4))) &&
    rejects(withCert((b, o) => b.writeUInt16LE(0x0001, o + 6))) &&
    rejects(withCert((b, o) => b.writeUInt32LE(8, o))));
}
{
  /* 多语言条目歧义拒绝: level3 count 改2(第二条目越界亦拒绝) */
  const b = Buffer.from(good);
  b.writeUInt16LE(2, 0x200 + 48 + 14);
  t('P14 版本资源多条目歧义拒绝', rejects(b));
}

/* ---- 标记回读故障注入 ---- */
function tree(dir, body) {
  fs.mkdirSync(path.join(dir, 'resources/app'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'Dianshichengjin.exe'), body);
  fs.writeFileSync(path.join(dir, 'resources/app/main.js'), '//main');
  fs.writeFileSync(path.join(dir, 'resources/app/rollback-guard.js'), '//g');
}
function scenario() {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'u04f13-'));
  const root = path.join(base, 'userData'); fs.mkdirSync(root, { recursive: true });
  const target = path.join(base, 'install'); tree(target, 'FAILED');
  const backup = path.join(root, 'stable-backup', '1.0.88'); tree(backup, 'STABLE');
  const files = M.buildManifest(['Dianshichengjin.exe',
    'resources/app/main.js', 'resources/app/rollback-guard.js']
    .map(n => ({ name: n, path: path.join(backup, n) })));
  const st = D.stageDeferredRollback(root, backup, target, files, '1.0.88');
  if (!st.ok) throw new Error('stage ' + st.error);
  const jf = D.journalFile(root);
  const j = JSON.parse(fs.readFileSync(jf, 'utf8')); j.phase = 'DONE';
  fs.writeFileSync(jf, JSON.stringify(j));
  return { base, root, target, j,
    marker: { transactionId: j.transactionId, version: '1.0.88', digest: j.digest },
    journalBytes: fs.readFileSync(jf, 'utf8') };
}
{
  const s = scenario();
  const orig = fs.readFileSync;
  fs.readFileSync = function (f, ...a) {
    if (String(f) === D.verifiedMarkerFile(s.root)) throw new Error('EIO');
    return orig.call(fs, f, ...a);
  };
  let err = '';
  try { D.finalizeVerifiedRollback(s.root, s.target, s.marker); }
  catch (e) { err = e.message; } finally { fs.readFileSync = orig; }
  const kept = fs.readFileSync(D.journalFile(s.root), 'utf8') === s.journalBytes;
  const fin = D.finalizeVerifiedRollback(s.root, s.target, s.marker);
  t('P15 标记回读抛错保journal/恢复后重试终结',
    err === 'verified_marker_readback_failed' && kept && fin.ok &&
    fin.journalCleared);
  fs.rmSync(s.base, { recursive: true, force: true });
}
{
  const s = scenario();
  const orig = fs.readFileSync;
  fs.readFileSync = function (f, ...a) {
    const r = orig.call(fs, f, ...a);
    if (String(f) === D.verifiedMarkerFile(s.root)) {
      const o = JSON.parse(r); o.extra = 1; o.at += 1;
      return JSON.stringify(o);
    }
    return r;
  };
  let err = '';
  try { D.finalizeVerifiedRollback(s.root, s.target, s.marker); }
  catch (e) { err = e.message; } finally { fs.readFileSync = orig; }
  t('P16 标记回读多字段/at不一致拒绝保journal',
    err === 'verified_marker_readback_mismatch' &&
    fs.readFileSync(D.journalFile(s.root), 'utf8') === s.journalBytes);
  fs.rmSync(s.base, { recursive: true, force: true });
}
{
  /* 部分写: writeSync 每次只写3字节, 标记内容仍完整 */
  const s = scenario();
  const orig = fs.writeSync;
  fs.writeSync = function (fd, buf, off, len) {
    return orig.call(fs, fd, buf, off, Math.min(3, len));
  };
  let fin;
  try { fin = D.finalizeVerifiedRollback(s.root, s.target, s.marker); }
  finally { fs.writeSync = orig; }
  const marker = JSON.parse(fs.readFileSync(D.verifiedMarkerFile(s.root), 'utf8'));
  t('P17 writeSync部分写循环补全标记完整',
    fin.ok && marker.transactionId === s.j.transactionId &&
    marker.digest === s.j.digest);
  fs.rmSync(s.base, { recursive: true, force: true });
}
console.log('TOTAL ' + pass + '/' + (pass + fail));
process.exit(fail ? 1 : 0);
