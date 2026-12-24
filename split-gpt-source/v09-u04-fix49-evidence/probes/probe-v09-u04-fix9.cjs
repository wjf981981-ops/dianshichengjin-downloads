'use strict';
/* U04 fix9 探针: 安装包身份信任 P0。
   - 真实 PE 资源解析(VS_VERSIONINFO), 字符串拼接伪造拒绝
   - 信任锚: sidecar+exe 一起被换、无锚、锚不符一律拒绝
   - 锚一致+PE 身份一致才放行 */
const fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto');
const APP = process.env.DSCJ_APP || path.join(__dirname, '..', '..', '.dscj-build', 'app');
const { parsePeIdentity } = require(path.join(APP, 'pe-identity.js'));
const rbSetup = require(path.join(APP, 'rollback-setup.js'));
const trust = require(path.join(APP, 'setup-trust.js'));
let pass = 0, fail = 0;
function t(name, cond) { if (cond) { pass++; console.log('PASS', name); } else { fail++; console.log('FAIL', name); } }
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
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

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'u04fix9-'));
try {
  const good = buildPe('1.0.89.0', '点食成金', 1024 * 1024 + 4096);
  let id; try { id = parsePeIdentity(good); } catch (e) { id = { error: e.message }; console.log('P01ERR', e.message); }
  t('P01 合成PE真实解析版本/产品', id.fileVersion === '1.0.89.0' && id.productName === '点食成金' && id.signed === false);
  /* 字符串拼接伪造: MZ + 明文 UTF-16 键值, 无 PE 结构 */
  const fake = Buffer.concat([Buffer.from('MZ'), Buffer.alloc(1024),
    Buffer.from('FileVersion\0' + '\0'.repeat(4) + '1.0.89.0\0ProductName\0点食成金', 'utf16le'),
    Buffer.alloc(1024 * 1024)]);
  let fakeRejected = false;
  try { parsePeIdentity(fake); } catch (e) { fakeRejected = /^pe_parse:/.test(e.message); }
  t('P02 字符串拼接伪造PE拒绝', fakeRejected);
  const trunc = good.subarray(0, 600);
  let truncRejected = false;
  try { parsePeIdentity(Buffer.from(trunc)); } catch (e) { truncRejected = true; }
  t('P03 截断PE拒绝', truncRejected);
  const tampered = Buffer.from(good);
  tampered.writeUInt32LE(0x20000000, 0x3c);
  let tamperRejected = false;
  try { parsePeIdentity(tampered); } catch (e) { tamperRejected = true; }
  t('P04 e_lfanew篡改拒绝', tamperRejected);

  /* 缓存 Setup 场景 */
  const root = path.join(tmp, 'userData');
  const dir = path.join(root, 'setup-download', '1.0.89');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'Dianshichengjin-Setup.exe'), good);
  rbSetup.writeSetupSidecar(dir, { version: '1.0.89', filename: 'Dianshichengjin-Setup.exe',
    size: good.length, sha256: sha(good) });
  const anchor = [{ version: '1.0.89', filename: 'Dianshichengjin-Setup.exe',
    size: good.length, sha256: sha(good) }];
  const okRes = rbSetup.verifyPreviousSetup(root, '1.0.89', { anchorTable: anchor });
  t('P05 锚一致+PE一致放行', okRes.ok === true && okRes.anchored === true);
  const noAnchor = rbSetup.verifyPreviousSetup(root, '1.0.89', { anchorTable: [] });
  t('P06 无锚条目拒绝', noAnchor.ok === false && noAnchor.error === 'no_trust_anchor');
  const embedded = rbSetup.verifyPreviousSetup(root, '1.0.89');
  t('P07 合成包与应用内真实锚不符默认拒绝(fix16锚已登记)', embedded.ok === false && embedded.error === 'trust_anchor_mismatch');
  /* exe+sidecar 一起换成伪造包(自洽), 锚仍指向真包 */
  const evil = buildPe('1.0.89.0', '点食成金', 1024 * 1024 + 8192);
  fs.writeFileSync(path.join(dir, 'Dianshichengjin-Setup.exe'), evil);
  rbSetup.writeSetupSidecar(dir, { version: '1.0.89', filename: 'Dianshichengjin-Setup.exe',
    size: evil.length, sha256: sha(evil) });
  const swapped = rbSetup.verifyPreviousSetup(root, '1.0.89', { anchorTable: anchor });
  t('P08 exe+sidecar一起被换拒绝', swapped.ok === false && swapped.error === 'trust_anchor_mismatch');
  /* 锚被改成伪造包摘要但 PE 产品名不对 */
  const evil2 = buildPe('1.0.89.0', '别的软件', 1024 * 1024 + 4096);
  fs.writeFileSync(path.join(dir, 'Dianshichengjin-Setup.exe'), evil2);
  rbSetup.writeSetupSidecar(dir, { version: '1.0.89', filename: 'Dianshichengjin-Setup.exe',
    size: evil2.length, sha256: sha(evil2) });
  const anchor2 = [{ version: '1.0.89', filename: 'Dianshichengjin-Setup.exe',
    size: evil2.length, sha256: sha(evil2) }];
  const wrongProduct = rbSetup.verifyPreviousSetup(root, '1.0.89', { anchorTable: anchor2 });
  t('P09 PE产品名不符拒绝', wrongProduct.ok === false && /^pe_product_mismatch/.test(wrongProduct.error));
  /* PE 版本与 previous 不符 */
  const evil3 = buildPe('9.9.9.0', '点食成金', 1024 * 1024 + 4096);
  fs.writeFileSync(path.join(dir, 'Dianshichengjin-Setup.exe'), evil3);
  rbSetup.writeSetupSidecar(dir, { version: '1.0.89', filename: 'Dianshichengjin-Setup.exe',
    size: evil3.length, sha256: sha(evil3) });
  const anchor3 = [{ version: '1.0.89', filename: 'Dianshichengjin-Setup.exe',
    size: evil3.length, sha256: sha(evil3) }];
  const wrongVer = rbSetup.verifyPreviousSetup(root, '1.0.89', { anchorTable: anchor3 });
  t('P10 PE版本不符拒绝', wrongVer.ok === false && /^pe_version_mismatch/.test(wrongVer.error));
  /* 锚表结构校验 */
  t('P11 锚表重复版本整表作废', trust.validateAnchorTable({ setups: [anchor[0], anchor[0]] }) === null);
  t('P12 锚表坏摘要整表作废', trust.validateAnchorTable({ setups: [
    { version: '1.0.89', filename: 'a.exe', size: 2000000, sha256: 'zz' }] }) === null);
  t('P13 内嵌锚表可读且结构合法', Array.isArray(trust.loadAnchorTable(APP)));
  const manifest = require(path.join(APP, 'rollback-manifest.js'));
  t('P14 必需核心含pe-identity/setup-trust',
    ['pe-identity.js', 'setup-trust.js', 'setup-trust.json']
      .every(n => manifest.REQUIRED_CORE.includes(n)));
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
console.log(`RESULT ${pass}/${pass + fail}`);
process.exit(fail ? 1 : 0);
